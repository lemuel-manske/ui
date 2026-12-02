import type { GraphEdge as GraphEdgeEntity, Point } from '../domain';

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

const MAX_SAG = 32;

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
  const deltaX = target.x - source.x;
  const deltaY = target.y - source.y;
  const length = Math.hypot(deltaX, deltaY);
  const sag = Math.min(MAX_SAG, length * 0.06);
  const firstControl = { x: source.x + deltaX * 0.32, y: source.y + sag };
  const secondControl = { x: source.x + deltaX * 0.68, y: target.y + sag };
  const path =
    `M ${source.x} ${source.y} C ${firstControl.x} ${firstControl.y}, ` +
    `${secondControl.x} ${secondControl.y}, ${target.x} ${target.y}`;
  const midX = (source.x + target.x) / 2;
  const midY = (source.y + 3 * firstControl.y + 3 * secondControl.y + target.y) / 8;

  return (
    <g className={`${styles.edge} ${getAccentClass(accent)}`}>
      <path d={path} />

      {showLabel && (
        <text className={styles.edgeLabel} x={midX} y={midY - 8} textAnchor="middle">
          {edge.relation}
        </text>
      )}
    </g>
  );
}

export { GraphEdge };

export type { GraphEdgeProps };
