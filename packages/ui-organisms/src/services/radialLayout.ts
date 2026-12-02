import type { GraphLayoutResult, Point } from '../domain';
import type { LayoutInput } from '../ports';

const FULL_TURN = Math.PI * 2;
const MAX_ANGULAR_STEP = Math.PI / 2.4;
const COLLISION_DISTANCE = 148;

/** Distance between consecutive radial rings for the current viewport. */
function getRadialRingStep(width: number, height: number) {
  return Math.max(220, Math.min(320, Math.min(width, height) * 0.42));
}

function collidesWithExisting(point: Point, input: LayoutInput) {
  return Object.values(input.existingPositions).some((existing) => {
    const distance = Math.hypot(existing.x - point.x, existing.y - point.y);
    const isTooClose = distance < COLLISION_DISTANCE;

    return isTooClose;
  });
}

function radialLayout(input: LayoutInput): GraphLayoutResult {
  const source = input.existingPositions[input.sourceId] ?? { x: 0, y: 0, pinning: 'layout' };
  const sourceRadius = Math.hypot(source.x, source.y);
  const sourceAngle = sourceRadius < 1 ? -Math.PI / 2 : Math.atan2(source.y, source.x);
  const ringRadius = sourceRadius + getRadialRingStep(input.viewport.width, input.viewport.height);
  const count = input.newNodes.length;
  const angularStep = Math.min(FULL_TURN / Math.max(count, 1), MAX_ANGULAR_STEP);
  const spread = angularStep * Math.max(count - 1, 0);
  const startAngle = sourceAngle - spread / 2 + ((input.seed % 2) - 0.5) * 0.04;
  const positions: GraphLayoutResult['positions'] = {};

  input.newNodes.forEach((node, index) => {
    if (input.existingPositions[node.id] != null) {
      return;
    }

    let angle = count === 1 ? sourceAngle : startAngle + index * angularStep;
    let point = {
      x: Math.cos(angle) * ringRadius,
      y: Math.sin(angle) * ringRadius,
    };
    let attempts = 0;

    while (collidesWithExisting(point, input) && attempts < 8) {
      attempts += 1;
      angle += 0.12;
      point = {
        x: Math.cos(angle) * ringRadius,
        y: Math.sin(angle) * ringRadius,
      };
    }

    positions[node.id] = point;
  });

  return { positions, revealOrigin: { x: source.x, y: source.y } };
}

export { radialLayout };
