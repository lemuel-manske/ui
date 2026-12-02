interface GenerativePathPoint {
  x: number;

  y: number;
}

interface GenerativePathOptions {
  /** Distance along each segment used to place the control points. @default 0.32 */
  tension?: number;

  /** Perpendicular curve offset as a proportion of each segment. @default 0 */
  bend?: number;

  /** Deterministic variation applied to the bend. @default 0 */
  variation?: number;

  /** Seed used to keep generated variation stable. @default 0 */
  seed?: number;
}

function getVariation(index: number, seed: number) {
  return (Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
}

function getTangent(points: GenerativePathPoint[], index: number) {
  const previous = points[Math.max(0, index - 1)] ?? points[index];
  const next = points[Math.min(points.length - 1, index + 1)] ?? points[index];
  const length = Math.hypot(next.x - previous.x, next.y - previous.y) || 1;

  return {
    x: (next.x - previous.x) / length,
    y: (next.y - previous.y) / length,
  };
}

function createGenerativePath(points: GenerativePathPoint[], options: GenerativePathOptions = {}) {
  const { bend = 0, seed = 0, tension = 0.32, variation = 0 } = options;
  const first = points[0];

  if (first == null) {
    return '';
  }

  if (points.length === 1) {
    return `M ${first.x} ${first.y}`;
  }

  let path = `M ${first.x} ${first.y}`;

  points.slice(0, -1).forEach((point, index) => {
    const next = points[index + 1];
    const segmentX = next.x - point.x;
    const segmentY = next.y - point.y;
    const segmentLength = Math.hypot(segmentX, segmentY) || 1;
    const perpendicular = {
      x: -segmentY / segmentLength,
      y: segmentX / segmentLength,
    };
    const bendAmount =
      segmentLength * bend * (1 + getVariation(index, seed) * Math.min(variation, 1));
    const startTangent = getTangent(points, index);
    const endTangent = getTangent(points, index + 1);
    const controlDistance = segmentLength * Math.min(Math.max(tension, 0), 0.5);
    const firstControl = {
      x: point.x + startTangent.x * controlDistance + perpendicular.x * bendAmount,
      y: point.y + startTangent.y * controlDistance + perpendicular.y * bendAmount,
    };
    const secondControl = {
      x: next.x - endTangent.x * controlDistance + perpendicular.x * bendAmount,
      y: next.y - endTangent.y * controlDistance + perpendicular.y * bendAmount,
    };

    path +=
      ` C ${firstControl.x} ${firstControl.y}, ` +
      `${secondControl.x} ${secondControl.y}, ${next.x} ${next.y}`;
  });

  return path;
}

export { createGenerativePath };
export type { GenerativePathOptions, GenerativePathPoint };
