import type {
  GraphEdgeEntry,
  GraphEdgeId,
  GraphError,
  GraphLayoutResult,
  GraphNode,
  GraphNodeId,
  GraphRelationshipPage,
  GraphSearchPage,
} from './entities';
import { createExpansionPlan } from './invariants';
import { createEmptyState, type GraphExplorerState } from './state';
import type { GraphCameraReason } from './options';

type GraphAction =
  | { type: 'QUERY_CHANGED'; query: string }
  | { type: 'SEARCH_STARTED'; requestId: number }
  | { type: 'SEARCH_SUCCEEDED'; requestId: number; page: GraphSearchPage }
  | { type: 'SEARCH_FAILED'; requestId: number; error: GraphError }
  | { type: 'ROOT_SELECTED'; node: GraphNode }
  | { type: 'NODE_FOCUSED'; nodeId: GraphNodeId }
  | { type: 'NODE_PINNED'; nodeId: GraphNodeId; x: number; y: number }
  | { type: 'EXPANSION_STARTED'; nodeId: GraphNodeId; requestId: number }
  | {
      type: 'EXPANSION_SUCCEEDED';

      nodeId: GraphNodeId;

      requestId: number;

      page: GraphRelationshipPage;

      layout: GraphLayoutResult;
    }
  | { type: 'EXPANSION_FAILED'; nodeId: GraphNodeId; requestId: number; error: GraphError }
  | { type: 'CAMERA_CHANGED'; camera: GraphExplorerState['camera']; reason: GraphCameraReason };

function phaseFor(session: GraphExplorerState): GraphExplorerState['phase'] {
  if (session.rootId == null) {
    return 'empty';
  }

  const isExploring = Object.keys(session.nodes).length > 1;

  return isExploring ? 'exploring' : 'root';
}

function graphReducer(state: GraphExplorerState, action: GraphAction): GraphExplorerState {
  switch (action.type) {
    case 'QUERY_CHANGED': {
      const isEmpty = action.query.trim().length === 0;

      return {
        ...state,
        query: action.query,
        phase: isEmpty ? phaseFor(state) : 'searching',
        search: isEmpty ? { status: 'idle', items: [], hasMore: false } : state.search,
      };
    }

    case 'SEARCH_STARTED': {
      const isEmptyQuery = state.query.trim().length === 0;

      return {
        ...state,
        phase: isEmptyQuery ? state.phase : 'searching',
        search: { status: 'loading', items: [], hasMore: false },
        searchRequestId: action.requestId,
      };
    }

    case 'SEARCH_SUCCEEDED': {
      if (action.requestId !== state.searchRequestId) {
        return state;
      }

      const items = action.page.items.slice(0, state.limits.searchResultLimit);

      return {
        ...state,
        phase: phaseFor(state),
        search: {
          status: 'ready',
          items,
          hasMore:
            action.page.hasMore || (action.page.total != null && action.page.total > items.length),
        },
      };
    }

    case 'SEARCH_FAILED': {
      if (action.requestId !== state.searchRequestId) {
        return state;
      }

      return {
        ...state,
        phase: phaseFor(state),
        search: { status: 'error', items: [], hasMore: false, error: action.error },
      };
    }

    case 'ROOT_SELECTED': {
      if (state.rootId === action.node.id) {
        return state;
      }

      const session = createEmptyState(state.limits);
      const nodeId = action.node.id;

      return {
        ...session,
        rootId: nodeId,
        focusedId: nodeId,
        phase: 'root',
        nodes: {
          [nodeId]: { node: action.node },
        },
        positions: {
          [nodeId]: { ...session.camera.center, pinning: 'layout' },
        },
      };
    }

    case 'NODE_FOCUSED': {
      if (state.nodes[action.nodeId] == null) {
        return state;
      }

      return { ...state, focusedId: action.nodeId };
    }

    case 'NODE_PINNED': {
      if (state.nodes[action.nodeId] == null) {
        return state;
      }

      return {
        ...state,
        positions: {
          ...state.positions,
          [action.nodeId]: { x: action.x, y: action.y, pinning: 'user' },
        },
      };
    }

    case 'EXPANSION_STARTED': {
      if (state.nodes[action.nodeId] == null) {
        return state;
      }

      return {
        ...state,
        expansions: {
          ...state.expansions,
          [action.nodeId]: {
            nodeId: action.nodeId,
            status: 'loading',
            hasMore: state.expansions[action.nodeId]?.hasMore ?? false,
            loadedCount: state.expansions[action.nodeId]?.loadedCount ?? 0,
            cursor: state.expansions[action.nodeId]?.cursor,
          },
        },
        expansionRequestId: action.requestId,
      };
    }

    case 'EXPANSION_SUCCEEDED': {
      if (action.requestId !== state.expansionRequestId) {
        return state;
      }

      const plan = createExpansionPlan(state, action.nodeId, action.page);
      const nodes = { ...state.nodes };
      const edges: Record<GraphEdgeId, GraphEdgeEntry> = { ...state.edges };
      const positions = { ...state.positions };
      const expansions = { ...state.expansions };
      const layoutSeed = state.layoutSeed + 1;

      for (const relationship of plan.accepted) {
        const relatedId = relationship.relatedNode.id;

        if (nodes[relatedId] == null) {
          nodes[relatedId] = { node: relationship.relatedNode };
        }

        if (edges[relationship.edge.id] == null) {
          edges[relationship.edge.id] = { edge: relationship.edge };
        }
      }

      for (const node of plan.newNodes) {
        const position = action.layout.positions[node.id];

        if (position != null && positions[node.id] == null) {
          positions[node.id] = { x: position.x, y: position.y, pinning: 'layout' };
        }
      }

      expansions[action.nodeId] = plan.nextExpansion;

      const session: GraphExplorerState = {
        ...state,
        nodes,
        edges,
        positions,
        expansions,
        layoutSeed,
      };

      return { ...session, phase: phaseFor(session) };
    }

    case 'EXPANSION_FAILED': {
      if (action.requestId !== state.expansionRequestId) {
        return state;
      }

      return {
        ...state,
        expansions: {
          ...state.expansions,
          [action.nodeId]: {
            nodeId: action.nodeId,
            status: 'failed',
            hasMore: state.expansions[action.nodeId]?.hasMore ?? false,
            loadedCount: state.expansions[action.nodeId]?.loadedCount ?? 0,
            error: action.error,
          },
        },
      };
    }

    case 'CAMERA_CHANGED':
      return { ...state, camera: action.camera };
  }
}

export { graphReducer, type GraphAction };
