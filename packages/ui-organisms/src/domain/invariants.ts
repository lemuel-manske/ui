import type {
  ExpansionState,
  GraphEdge,
  GraphNode,
  GraphNodeId,
  GraphRelationship,
  GraphRelationshipPage,
} from './entities';
import type { GraphExplorerState } from './state';

interface ExpansionPlan {
  /** Relationships accepted after validation and limit checks. */
  accepted: GraphRelationship[];

  /** Nodes absent from the current session. */
  newNodes: GraphNode[];

  /** Edges absent from the current session. */
  newEdges: GraphEdge[];

  /** Expansion state after the page is applied. */
  nextExpansion: ExpansionState;
}

function isValidRelationship(relationship: GraphRelationship, sourceId: GraphNodeId) {
  const { edge, relatedNode, relatedEndpoint } = relationship;

  if (relatedNode.id === sourceId) {
    return false;
  }

  if (edge.sourceId !== sourceId && edge.targetId !== sourceId) {
    return false;
  }

  if (relatedEndpoint === 'source') {
    return edge.sourceId === relatedNode.id && edge.targetId === sourceId;
  }

  return edge.targetId === relatedNode.id && edge.sourceId === sourceId;
}

function createExpansionPlan(
  state: GraphExplorerState,
  nodeId: GraphNodeId,
  page: GraphRelationshipPage,
): ExpansionPlan {
  const source = state.nodes[nodeId];

  if (source == null) {
    return {
      accepted: [],
      newNodes: [],
      newEdges: [],
      nextExpansion: {
        nodeId,
        status: 'failed',
        hasMore: false,
        loadedCount: 0,
      },
    };
  }

  const current = state.expansions[nodeId];
  const seenNodeIds = new Set(Object.keys(state.nodes));
  const seenEdgeIds = new Set(Object.keys(state.edges));
  const accepted: GraphRelationship[] = [];
  const newNodes: GraphNode[] = [];
  const newEdges: GraphEdge[] = [];

  for (const item of page.items) {
    const loadedCount = (current?.loadedCount ?? 0) + accepted.length;

    if (!isValidRelationship(item, nodeId)) {
      continue;
    }

    if (loadedCount >= state.limits.maxExpandedNeighbors) {
      break;
    }

    const isNodeLimitReached =
      Object.keys(state.nodes).length + newNodes.length >= state.limits.maxVisibleNodes;

    if (!seenNodeIds.has(item.relatedNode.id) && isNodeLimitReached) {
      continue;
    }

    accepted.push(item);

    if (!seenNodeIds.has(item.relatedNode.id)) {
      seenNodeIds.add(item.relatedNode.id);
      newNodes.push(item.relatedNode);
    }

    if (!seenEdgeIds.has(item.edge.id)) {
      seenEdgeIds.add(item.edge.id);
      newEdges.push(item.edge);
    }
  }

  return {
    accepted,
    newNodes,
    newEdges,
    nextExpansion: {
      nodeId,
      status: 'expanded',
      cursor: page.nextCursor,
      hasMore: page.hasMore,
      loadedCount: (current?.loadedCount ?? 0) + accepted.length,
    },
  };
}

export { createExpansionPlan, isValidRelationship };

export type { ExpansionPlan };
