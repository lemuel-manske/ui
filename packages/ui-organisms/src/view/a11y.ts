import type { GraphNode } from '../domain';

function getNodeAccessibleName(node: GraphNode) {
  return `${node.title} ${node.type}`;
}

export { getNodeAccessibleName };
