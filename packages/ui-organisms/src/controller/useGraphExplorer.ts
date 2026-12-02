import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RefObject } from 'react';

import {
  DEFAULT_GRAPH_LIMITS,
  createEmptyState,
  createExpansionPlan,
  graphReducer,
  type CameraState,
  type GraphCameraReason,
  type GraphChange,
  type GraphErrorCode,
  type GraphError,
  type GraphExplorerState,
  type GraphLimits,
  type GraphNodeId,
  type GraphSite,
} from '../domain';
import type { GraphExplorerAdapter, GraphExplorerMessages, GraphLayoutMode } from '../ports';
import {
  clampZoom,
  createCameraController,
  getGraphHorizontalStep,
  horizontalLayout,
  radialLayout,
  siteTimelineLayout,
} from '../services';

import type { GraphActions } from './graphActions';

interface UseGraphExplorerOptions {
  /** Application-owned data source. */
  adapter: GraphExplorerAdapter;

  /** Archived domains for the opening overview. */
  sites?: readonly GraphSite[];

  /** All user-facing copy. */
  messages: GraphExplorerMessages;

  /** Query used on first mount. */
  initialQuery?: string;

  /** Overrides for bounded disclosure limits. */
  limits?: Partial<GraphLimits>;

  /** Arrangement strategy used for newly revealed nodes. @default 'linear' */
  layout?: GraphLayoutMode;

  /** Measured canvas viewport, used to space graph columns. */
  viewportRef?: RefObject<{ width: number; height: number }>;

  /** Notified after every committed transition. */
  onStateChange?: (state: GraphExplorerState, change: GraphChange) => void;
}

interface GraphExplorerHandle {
  /** Read the latest committed state. */
  getState(): GraphExplorerState;

  /** Move focus to the command input. */
  focusCommand(): void;

  /** Move focus to a visible node. */
  focusNode(nodeId: GraphNodeId): void;

  /** Commit a camera transform. */
  setCamera(camera: CameraState, reason: GraphCameraReason): void;
}

interface UseGraphExplorerResult {
  /** Latest committed state. */
  state: GraphExplorerState;

  /** Layout for the opening overview, when supplied by the host. */
  timeline?: ReturnType<typeof siteTimelineLayout>;

  /** Bound commands for the view. */
  actions: GraphActions;

  /** Imperative surface for hosts and tests. */
  handle: GraphExplorerHandle;

  /** Polite and assertive announcement text. */
  announcements: { polite: string; assertive: string };

  /** Ref attached to the Explorer input by the view. */
  commandRef: RefObject<HTMLDivElement | null>;
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

function toGraphError(error: unknown, code: GraphErrorCode): GraphError {
  return {
    code,
    message: error instanceof Error ? error.message : 'Unknown error',
    retryable: true,
  };
}

function getViewportSize(viewportRef: UseGraphExplorerOptions['viewportRef']) {
  return viewportRef?.current ?? { width: 1200, height: 800 };
}

function useGraphExplorer(options: UseGraphExplorerOptions): UseGraphExplorerResult {
  const { sites } = options;
  const timeline = useMemo(() => (sites == null ? undefined : siteTimelineLayout(sites)), [sites]);
  const { adapter, messages, initialQuery = '', layout = 'linear', viewportRef } = options;
  const limits = useMemo(() => ({ ...DEFAULT_GRAPH_LIMITS, ...options.limits }), [options.limits]);
  const layoutEngine = useMemo(
    () => (layout === 'radial' ? radialLayout : horizontalLayout),
    [layout],
  );
  const onStateChange = options.onStateChange;

  const [state, setState] = useState(() => createEmptyState(limits));
  const stateRef = useRef(state);

  const commandRef = useRef<HTMLDivElement | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const expansionAbortRef = useRef<AbortController | null>(null);
  const searchRequestRef = useRef(0);
  const expansionRequestRef = useRef(0);
  const sessionRef = useRef(0);
  const pendingRef = useRef<GraphNodeId[]>([]);
  const visitedRef = useRef(new Set<GraphNodeId>());
  const messagesRef = useRef(messages);
  const onStateChangeRef = useRef(onStateChange);

  messagesRef.current = messages;
  onStateChangeRef.current = onStateChange;

  const commit = useCallback((action: Parameters<typeof graphReducer>[1], change?: GraphChange) => {
    const current = stateRef.current;
    const next = graphReducer(current, action);

    if (next === current) {
      return;
    }

    stateRef.current = next;
    setState(next);

    if (change != null) {
      onStateChangeRef.current?.(next, change);
    }
  }, []);

  const camera = useMemo(
    () =>
      createCameraController({
        getCamera: () => stateRef.current.camera,
        getPosition: (nodeId) => stateRef.current.positions[nodeId],
        setCamera: (next, reason) =>
          commit(
            { type: 'CAMERA_CHANGED', camera: next, reason },
            { kind: 'camera', camera: next, reason },
          ),
      }),
    [commit],
  );

  const runSearch = useCallback(
    async (query: string, requestId: number, signal: AbortSignal) => {
      try {
        const page = await adapter.search(query, {
          signal,
          limit: stateRef.current.limits.searchResultLimit,
        });

        if (signal.aborted || requestId !== searchRequestRef.current) {
          return;
        }

        const items = page.items.slice(0, stateRef.current.limits.searchResultLimit);
        const truncated = page.total != null && page.total > items.length;

        commit(
          { type: 'SEARCH_SUCCEEDED', requestId, page },
          { kind: 'search-succeeded', count: items.length, truncated },
        );
      } catch (error) {
        if (signal.aborted || requestId !== searchRequestRef.current || isAbortError(error)) {
          return;
        }

        const graphError = toGraphError(error, 'SEARCH_FAILED');

        commit(
          { type: 'SEARCH_FAILED', requestId, error: graphError },
          { kind: 'search-failed', error: graphError },
        );
      }
    },
    [adapter, commit],
  );

  const abortAllRequests = useCallback(() => {
    searchAbortRef.current?.abort();
    searchRequestRef.current += 1;
    expansionAbortRef.current?.abort();
    expansionAbortRef.current = null;
    expansionRequestRef.current += 1;
    sessionRef.current += 1;
    pendingRef.current = [];
    visitedRef.current = new Set();
  }, []);

  const loadPage = useCallback(
    async (nodeId: GraphNodeId, continuation: boolean): Promise<GraphNodeId[] | null> => {
      const current = stateRef.current;
      const expansion = current.expansions[nodeId];

      if (current.nodes[nodeId] == null) {
        return null;
      }

      if (!continuation && expansion?.status === 'expanded' && !expansion.hasMore) {
        return null;
      }

      if (continuation && (!expansion?.hasMore || expansion.cursor == null)) {
        return null;
      }

      if ((expansion?.loadedCount ?? 0) >= current.limits.maxExpandedNeighbors) {
        return null;
      }

      const controller = new AbortController();
      const requestId = ++expansionRequestRef.current;
      const generation = sessionRef.current;

      expansionAbortRef.current = controller;
      commit({ type: 'EXPANSION_STARTED', nodeId, requestId });

      try {
        const page = await adapter.getRelationships(nodeId, {
          signal: controller.signal,
          limit: current.limits.relationshipPageSize,
          cursor: continuation ? expansion?.cursor : undefined,
        });

        const isStale =
          controller.signal.aborted ||
          requestId !== expansionRequestRef.current ||
          generation !== sessionRef.current;

        if (isStale) {
          return null;
        }

        const beforeLayout = stateRef.current;
        const plan = createExpansionPlan(beforeLayout, nodeId, page);
        const layoutResult = layoutEngine({
          sourceId: nodeId,
          existingPositions: beforeLayout.positions,
          newNodes: plan.newNodes,
          newEdges: plan.newEdges,
          viewport: getViewportSize(viewportRef),
          reservedRects: [],
          config: beforeLayout.limits,
          seed: beforeLayout.layoutSeed + 1,
        });

        commit(
          { type: 'EXPANSION_SUCCEEDED', nodeId, requestId, page, layout: layoutResult },
          {
            kind: 'expand',
            nodeId,
            addedNodeIds: plan.newNodes.map((node) => node.id),
            addedEdgeIds: plan.newEdges.map((edge) => edge.id),
          },
        );

        if (plan.newNodes.length > 0) {
          if (layout === 'radial') {
            const viewport = getViewportSize(viewportRef);
            const radius = Object.values(stateRef.current.positions).reduce(
              (maximum, position) => Math.max(maximum, Math.hypot(position.x, position.y)),
              0,
            );
            const availableRadius = Math.min(viewport.width, viewport.height) / 2 - 96;
            const nextCamera: CameraState = {
              center: { x: 0, y: 0 },
              zoom: clampZoom(Math.min(1, availableRadius / Math.max(radius, 1))),
            };

            commit(
              { type: 'CAMERA_CHANGED', camera: nextCamera, reason: 'restore' },
              { kind: 'camera', camera: nextCamera, reason: 'restore' },
            );
          } else {
            camera.fitNodes(Object.keys(stateRef.current.nodes));
          }
        }

        return page.items.map((item) => item.relatedNode.id);
      } catch (error) {
        const isStale =
          controller.signal.aborted ||
          requestId !== expansionRequestRef.current ||
          generation !== sessionRef.current;

        if (isStale || isAbortError(error)) {
          return null;
        }

        const graphError = toGraphError(error, 'RELATIONSHIPS_FAILED');

        commit(
          { type: 'EXPANSION_FAILED', nodeId, requestId, error: graphError },
          { kind: 'expand-failed', nodeId, error: graphError },
        );

        return null;
      } finally {
        if (expansionAbortRef.current === controller) {
          expansionAbortRef.current = null;
        }
      }
    },
    [adapter, camera, commit, layout, layoutEngine, viewportRef],
  );

  const drainExpansions = useCallback(
    async (generation: number) => {
      while (generation === sessionRef.current) {
        const nodeId = pendingRef.current.shift();

        if (nodeId == null) {
          return;
        }

        if (visitedRef.current.has(nodeId)) {
          continue;
        }

        visitedRef.current.add(nodeId);

        const relatedIds = await loadPage(nodeId, false);

        if (generation !== sessionRef.current) {
          return;
        }

        if (relatedIds == null) {
          continue;
        }

        pendingRef.current.push(...relatedIds);

        let pageCount = 0;

        while (pageCount < 32 && generation === sessionRef.current) {
          const expansion = stateRef.current.expansions[nodeId];
          const hasContinuation =
            expansion?.status === 'expanded' && expansion.hasMore && expansion.cursor != null;

          if (!hasContinuation) {
            break;
          }

          pageCount += 1;

          const moreIds = await loadPage(nodeId, true);

          if (generation !== sessionRef.current) {
            return;
          }

          if (moreIds == null) {
            break;
          }

          pendingRef.current.push(...moreIds);
        }
      }
    },
    [loadPage],
  );

  const startExpansions = useCallback(
    (nodeId: GraphNodeId) => {
      abortAllRequests();

      const generation = sessionRef.current;

      pendingRef.current = [nodeId];
      visitedRef.current = new Set();

      void drainExpansions(generation);
    },
    [abortAllRequests, drainExpansions],
  );

  const actions = useMemo<GraphActions>(
    () => ({
      setQuery: (query) => {
        searchAbortRef.current?.abort();

        const requestId = ++searchRequestRef.current;
        const controller = new AbortController();

        searchAbortRef.current = controller;
        commit({ type: 'QUERY_CHANGED', query }, { kind: 'query', query });
        commit({ type: 'SEARCH_STARTED', requestId }, { kind: 'search-started' });
        void runSearch(query, requestId, controller.signal);
      },

      selectResult: (item) => {
        const node = stateRef.current.search.items.find((candidate) => candidate.id === item.id);

        if (node == null) {
          return;
        }

        const previousRootId = stateRef.current.rootId;

        abortAllRequests();

        commit(
          { type: 'ROOT_SELECTED', node },
          { kind: 'root-replaced', nodeId: node.id, previousRootId },
        );

        const cameraState = stateRef.current.camera;
        const startCenter =
          layout === 'radial'
            ? { x: 0, y: 0 }
            : {
                x: getGraphHorizontalStep(getViewportSize(viewportRef).width) / 2,
                y: cameraState.center.y,
              };
        const nextCamera: CameraState = {
          center: startCenter,
          zoom: cameraState.zoom,
        };

        commit(
          { type: 'CAMERA_CHANGED', camera: nextCamera, reason: 'restore' },
          { kind: 'camera', camera: nextCamera, reason: 'restore' },
        );

        startExpansions(node.id);
      },

      focusNode: (nodeId) => commit({ type: 'NODE_FOCUSED', nodeId }, { kind: 'focus', nodeId }),

      setCamera: (next, reason) =>
        commit(
          { type: 'CAMERA_CHANGED', camera: next, reason },
          { kind: 'camera', camera: next, reason },
        ),

      panBy: (delta) => camera.panBy(delta),

      zoomTo: (zoom, anchor) => camera.zoomTo(zoom, anchor),

      focusOn: (nodeId) => camera.focusOn(nodeId),

      fitNodes: (nodeIds) => camera.fitNodes(nodeIds),

      focusCommand: () => commandRef.current?.querySelector('input')?.focus(),
    }),
    [abortAllRequests, camera, commit, layout, runSearch, startExpansions, viewportRef],
  );

  const handle = useMemo<GraphExplorerHandle>(
    () => ({
      getState: () => stateRef.current,
      focusCommand: actions.focusCommand,
      focusNode: actions.focusNode,
      setCamera: (next, reason) => actions.setCamera(next, reason),
    }),
    [actions],
  );

  const announcements = useMemo(() => {
    const copy = messagesRef.current;
    let polite = '';
    let assertive = '';

    if (state.search.status === 'ready') {
      polite = copy.resultCount(state.search.items.length);
    }

    if (state.search.status === 'error' && state.search.error != null) {
      assertive = copy.errorAnnouncement(state.search.error.message);
    }

    const failure = Object.values(state.expansions).find((entry) => entry.status === 'failed');

    if (failure?.error != null) {
      assertive = copy.errorAnnouncement(failure.error.message);
    }

    const root = state.rootId == null ? null : state.nodes[state.rootId];

    if (root != null && state.phase === 'root') {
      polite = copy.rootAnnouncement(root.node.title);
    }

    if (root != null && state.phase === 'exploring') {
      polite = copy.expansionAnnouncement(root.node.title, Object.keys(state.nodes).length - 1);
    }

    return { polite, assertive };
  }, [state]);

  useEffect(() => {
    const isInitialQueryEmpty = initialQuery.trim().length === 0;

    if (isInitialQueryEmpty) {
      return;
    }

    const requestId = ++searchRequestRef.current;
    const controller = new AbortController();

    searchAbortRef.current = controller;
    commit({ type: 'SEARCH_STARTED', requestId }, { kind: 'search-started' });
    void runSearch(initialQuery, requestId, controller.signal);
  }, [commit, initialQuery, runSearch]);

  useEffect(
    () => () => {
      searchAbortRef.current?.abort();
      expansionAbortRef.current?.abort();
    },
    [],
  );

  return { state, timeline, actions, handle, announcements, commandRef };
}

export { useGraphExplorer };
export type { GraphExplorerHandle, UseGraphExplorerOptions, UseGraphExplorerResult };
