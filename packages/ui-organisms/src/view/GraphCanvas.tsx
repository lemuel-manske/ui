import { useEffect, useRef } from 'react';

import type { GraphExplorerState, GraphNodeId } from '../domain';
import { getVisibleEdges, getZoomBand } from '../domain';
import type { GraphActions } from '../controller';
import type { GraphExplorerMessages } from '../ports';

import { GraphEdge } from './GraphEdge';
import { GraphNode } from './GraphNode';
import { getGraphEdgeAccent } from './options';
import styles from './GraphExplorer.module.css';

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
}

function GraphCanvas(props: GraphCanvasProps) {
  const { actions, hintId, messages, nodeIds, state } = props;
  const edges = getVisibleEdges(state);
  const zoomBand = getZoomBand(state);
  const defaultTabStop = nodeIds[0] ?? null;
  const { center, zoom } = state.camera;
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const previousFocusedIdRef = useRef(state.focusedId);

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
        <svg className={styles.edges} aria-hidden="true" focusable="false">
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
