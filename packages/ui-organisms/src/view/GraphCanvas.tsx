import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { RefObject } from 'react';

import type { GraphExplorerState, GraphNodeId } from '../domain';
import { getNodeDegrees, getVisibleEdges, getZoomBand } from '../domain';
import type { GraphActions } from '../controller';
import type { GraphExplorerMessages } from '../ports';

import { GraphEdge } from './GraphEdge';
import { GraphNode } from './GraphNode';
import { getGraphEdgeAccent, getGraphNodeLabelLayout } from './options';
import styles from './GraphExplorer.module.css';

function getRightmostNodeId(
  nodeIds: GraphNodeId[],
  positions: GraphExplorerState['positions'],
): GraphNodeId | null {
  return nodeIds.reduce<GraphNodeId | null>((rightmost, nodeId) => {
    if (rightmost == null) {
      return nodeId;
    }

    const candidate = positions[nodeId];
    const current = positions[rightmost];

    if (candidate == null || current == null) {
      return rightmost;
    }

    return candidate.x > current.x ? nodeId : rightmost;
  }, null);
}

interface GraphCanvasProps {
  /** Current graph state. */
  state: GraphExplorerState;

  /** Stable reading order. */
  nodeIds: GraphNodeId[];

  /** ID of the visually hidden graph hint. */
  hintId: string;

  /** All user-facing copy. */
  messages: GraphExplorerMessages;

  /** Bound graph commands. */
  actions: GraphActions;

  /** Shared measured viewport used to space graph columns. */
  viewportRef: RefObject<{ width: number; height: number }>;
}

function GraphCanvas(props: GraphCanvasProps) {
  const { actions, hintId, messages, nodeIds, state, viewportRef } = props;
  const edges = getVisibleEdges(state);
  const degrees = getNodeDegrees(state);
  const zoomBand = getZoomBand(state);
  const defaultTabStop = nodeIds[0] ?? null;
  const rightmostId = getRightmostNodeId(nodeIds, state.positions);
  const { center, zoom } = state.camera;
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const previousFocusedIdRef = useRef(state.focusedId);
  const [surfaceSize, setSurfaceSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const surface = surfaceRef.current;

    if (surface == null) {
      return;
    }

    const updateSize = () => {
      const size = { width: surface.clientWidth, height: surface.clientHeight };

      viewportRef.current = size;
      setSurfaceSize(size);
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);

    observer.observe(surface);

    return () => observer.disconnect();
  }, [viewportRef]);

  useEffect(() => {
    const previous = previousFocusedIdRef.current;
    const targetId = state.focusedId;

    previousFocusedIdRef.current = targetId;

    const movedByKeyboard = previous != null && targetId != null && previous !== targetId;

    if (!movedByKeyboard || targetId == null) {
      return;
    }

    surfaceRef.current
      ?.querySelector<HTMLButtonElement>(`[data-atlas-node-id="${CSS.escape(targetId)}"]`)
      ?.focus();
  }, [state.focusedId]);

  return (
    <div
      className={styles.canvas}
      data-atlas-canvas
      role="region"
      aria-label={messages.graphLabel}
      aria-describedby={hintId}
    >
      <p id={hintId} className={styles.visuallyHidden}>
        {messages.graphHint}
      </p>

      <div
        ref={surfaceRef}
        className={styles.surface}
        data-atlas-surface
        style={{
          transform: `scale(${zoom}) translate(${-center.x}px, ${-center.y}px)`,
        }}
      >
        <svg
          className={styles.edges}
          viewBox={`${-surfaceSize.width / 2} ${-surfaceSize.height / 2} ${surfaceSize.width} ${surfaceSize.height}`}
          aria-hidden="true"
          focusable="false"
        >
          {edges.map((edge, index) => {
            const source = state.positions[edge.sourceId];
            const target = state.positions[edge.targetId];

            if (source == null || target == null) {
              return null;
            }

            return (
              <GraphEdge
                key={edge.id}
                accent={getGraphEdgeAccent(index)}
                edge={edge}
                source={source}
                target={target}
                showLabel={zoomBand === 'close'}
              />
            );
          })}
        </svg>

        {nodeIds.map((nodeId) => {
          const entry = state.nodes[nodeId];

          if (entry == null) {
            return null;
          }

          const position = state.positions[nodeId] ?? { x: 0, y: 0, pinning: 'layout' };
          const degree = degrees[nodeId] ?? { outgoing: 0, incoming: 0 };
          const labelLayout = getGraphNodeLabelLayout(
            degree.outgoing,
            degree.incoming,
            nodeId === rightmostId,
          );
          const isTabStop =
            state.focusedId === nodeId || (state.focusedId == null && nodeId === defaultTabStop);

          return (
            <GraphNode
              key={nodeId}
              node={entry.node}
              position={position}
              focusedId={state.focusedId}
              isTabStop={isTabStop}
              nodeIds={nodeIds}
              rootId={state.rootId}
              labelLayout={labelLayout}
              actions={actions}
            />
          );
        })}
      </div>
    </div>
  );
}

export { GraphCanvas };

export type { GraphCanvasProps };
