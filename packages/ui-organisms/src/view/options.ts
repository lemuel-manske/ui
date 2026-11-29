type GraphEdgeAccent = 'primary' | 'secondary' | 'tertiary';

type GraphNodeLabelPlacement = 'above' | 'below' | 'left' | 'right';

type GraphNodeLabelArrangement = 'stacked' | 'split';

interface GraphNodeLabelLayout {
  /** Side that owns the node title. */
  placement: GraphNodeLabelPlacement;

  /** Whether the subtitle follows the title or sits on the opposite side. */
  arrangement: GraphNodeLabelArrangement;
}

function getGraphEdgeAccent(index: number): GraphEdgeAccent {
  switch (index % 3) {
    case 0:
      return 'primary';

    case 1:
      return 'secondary';

    default:
      return 'tertiary';
  }
}

function getGraphNodeLabelLayout(
  outgoing: number,
  incoming: number,
  isRightmost: boolean,
): GraphNodeLabelLayout {
  if (outgoing === 0 && incoming === 0) {
    return { placement: 'right', arrangement: 'stacked' };
  }

  if (outgoing === 0) {
    return { placement: isRightmost ? 'left' : 'below', arrangement: 'stacked' };
  }

  if (outgoing > 1) {
    return { placement: 'below', arrangement: 'split' };
  }

  if (incoming === 0) {
    return { placement: 'below', arrangement: 'stacked' };
  }

  return { placement: 'above', arrangement: 'split' };
}

export { getGraphEdgeAccent, getGraphNodeLabelLayout };
export type {
  GraphEdgeAccent,
  GraphNodeLabelArrangement,
  GraphNodeLabelLayout,
  GraphNodeLabelPlacement,
};
