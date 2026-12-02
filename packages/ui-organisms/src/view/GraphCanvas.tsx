import type { RefObject } from 'react';

import type { GraphExplorerState, GraphNodeId } from '../domain';
import { useGraphCanvas, type GraphActions } from '../controller';
import type { GraphExplorerMessages } from '../ports';

import { GraphEdge } from './GraphEdge';
import { GraphNode } from './GraphNode';
import { getGraphEdgeAccent, getGraphNodeLabelLayout } from './options';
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

  /** Shared measured viewport used to space graph columns. */
  viewportRef: RefObject<{ width: number; height: number }>;

  /** Whether graph edges use generative path geometry. @default false */
  generativePaths?: boolean;
}

function GraphCanvas(props: GraphCanvasProps) {
  const { actions, generativePaths, hintId, messages, nodeIds, state, viewportRef } = props;
  const graphCanvas = useGraphCanvas({ nodeIds, state, viewportRef });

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
        ref={graphCanvas.surfaceRef}
        className={styles.surface}
        data-atlas-surface
        style={{
          ...graphCanvas.surfaceStyle,
        }}
      >
        <svg
          className={styles.edges}
          viewBox={`${-graphCanvas.surfaceSize.width / 2} ${
            -graphCanvas.surfaceSize.height / 2
          } ${graphCanvas.surfaceSize.width} ${graphCanvas.surfaceSize.height}`}
          aria-hidden="true"
          focusable="false"
        >
          {graphCanvas.edges.map((edge, index) => {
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
                showLabel={graphCanvas.zoomBand === 'close'}
                generative={generativePaths}
              />
            );
          })}
        </svg>

        {nodeIds.map((nodeId) => {
          const entry = state.nodes[nodeId];

          if (entry == null) {
            return null;
          }

          const position = graphCanvas.getPosition(nodeId);
          const degree = graphCanvas.degrees[nodeId] ?? { outgoing: 0, incoming: 0 };
          const labelLayout = getGraphNodeLabelLayout(degree.outgoing, degree.incoming);
          return (
            <GraphNode
              key={nodeId}
              node={entry.node}
              position={position}
              focusedId={state.focusedId}
              isTabStop={graphCanvas.isTabStop(nodeId)}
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
