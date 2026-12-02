import type { GraphEdge as GraphEdgeEntity, Point } from '../domain';
import { useGraphEdge } from '../controller';

import type { GraphEdgeAccent } from './options';

import styles from './GraphExplorer.module.css';

interface GraphEdgeProps {
  /** Relationship to render. */
  edge: GraphEdgeEntity;

  /** Source position in graph units. */
  source: Point;

  /** Target position in graph units. */
  target: Point;

  /** Accent assigned to the relationship. */
  accent: GraphEdgeAccent;

  /** Whether the relationship label should be rendered. */
  showLabel: boolean;
}

function getAccentClass(accent: GraphEdgeAccent): string {
  switch (accent) {
    case 'primary':
      return styles.edgePrimary;

    case 'secondary':
      return styles.edgeSecondary;

    default:
      return styles.edgeTertiary;
  }
}

function GraphEdge(props: GraphEdgeProps) {
  const { accent, edge, showLabel, source, target } = props;
  const graphEdge = useGraphEdge({ edge, source, target });

  return (
    <g className={`${styles.edge} ${getAccentClass(accent)}`}>
      <path d={graphEdge.path} />

      {showLabel && (
        <text
          className={styles.edgeLabel}
          x={graphEdge.labelPosition.x}
          y={graphEdge.labelPosition.y}
          textAnchor="middle"
        >
          {edge.relation}
        </text>
      )}
    </g>
  );
}

export { GraphEdge };

export type { GraphEdgeProps };
