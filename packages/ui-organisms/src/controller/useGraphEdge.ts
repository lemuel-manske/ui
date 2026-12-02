import type { GraphEdge as GraphEdgeEntity, Point } from '../domain';
import { createGenerativePath } from '@lemuel-manske/utils';

interface UseGraphEdgeOptions {
  edge: GraphEdgeEntity;

  source: Point;

  target: Point;

  generative?: boolean;
}

interface UseGraphEdgeResult {
  path: string;

  labelPosition: Point;
}

const MAX_SAG = 32;

function useGraphEdge(options: UseGraphEdgeOptions): UseGraphEdgeResult {
  const { generative = false, source, target } = options;
  const deltaX = target.x - source.x;
  const deltaY = target.y - source.y;
  const length = Math.hypot(deltaX, deltaY);
  const sag = Math.min(MAX_SAG, length * 0.06);
  const bend = length === 0 ? 0 : sag / length;
  const firstControl = { x: source.x + deltaX * 0.32, y: source.y + sag };
  const secondControl = { x: source.x + deltaX * 0.68, y: target.y + sag };

  return {
    path: generative
      ? createGenerativePath([source, target], { bend })
      : `M ${source.x} ${source.y} C ${firstControl.x} ${firstControl.y}, ` +
        `${secondControl.x} ${secondControl.y}, ${target.x} ${target.y}`,
    labelPosition: {
      x: (source.x + target.x) / 2,
      y: generative
        ? (source.y + target.y) / 2 - 8
        : (source.y + 3 * firstControl.y + 3 * secondControl.y + target.y) / 8 - 8,
    },
  };
}

export { useGraphEdge };
export type { UseGraphEdgeOptions, UseGraphEdgeResult };
