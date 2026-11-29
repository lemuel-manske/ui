import {
  DEFAULT_GRAPH_LIMITS,
  type CameraState,
  type ExpansionState,
  type GraphEdgeEntry,
  type GraphEdgeId,
  type GraphError,
  type GraphLimits,
  type GraphNode,
  type GraphNodeEntry,
  type GraphNodeId,
  type NodePosition,
} from './entities';
import type { GraphCameraReason, GraphPhase, GraphSearchStatus } from './options';

interface GraphSearchState {
  /** Current command result lifecycle. */
  status: GraphSearchStatus;

  /** Results available to the command surface. */
  items: GraphNode[];

  /** Whether more command results are available. */
  hasMore: boolean;

  /** Present when `status` is `error`. */
  error?: GraphError;
}

/** Complete runtime state of the graph layer. */
interface GraphExplorerState {
  /** High-level session stage. */
  phase: GraphPhase;

  /** Current command query. */
  query: string;

  /** Command result state. */
  search: GraphSearchState;

  /** Root node of the current session. */
  rootId: GraphNodeId | null;

  /** Node with keyboard focus. */
  focusedId: GraphNodeId | null;

  /** Visible nodes keyed by stable ID. */
  nodes: Record<GraphNodeId, GraphNodeEntry>;

  /** Visible edges keyed by stable ID. */
  edges: Record<GraphEdgeId, GraphEdgeEntry>;

  /** Stored positions for visible nodes. */
  positions: Record<GraphNodeId, NodePosition>;

  /** Expansion lifecycle per visited node. */
  expansions: Record<GraphNodeId, ExpansionState>;

  /** Current 2D camera transform. */
  camera: CameraState;

  /** Seed used by the next deterministic layout pass. */
  layoutSeed: number;

  /** Effective disclosure limits. */
  limits: GraphLimits;

  /** Latest search request token. */
  searchRequestId: number;

  /** Latest expansion request token. */
  expansionRequestId: number;
}

/** Cause emitted with a committed state transition. */
type GraphChange =
  | { kind: 'query'; query: string }
  | { kind: 'search-started' }
  | { kind: 'search-succeeded'; count: number; truncated: boolean }
  | { kind: 'search-failed'; error: GraphError }
  | { kind: 'root-replaced'; nodeId: GraphNodeId; previousRootId: GraphNodeId | null }
  | { kind: 'focus'; nodeId: GraphNodeId | null }
  | {
      kind: 'expand';

      nodeId: GraphNodeId;

      addedNodeIds: GraphNodeId[];

      addedEdgeIds: GraphEdgeId[];
    }
  | { kind: 'expand-failed'; nodeId: GraphNodeId; error: GraphError }
  | { kind: 'camera'; camera: CameraState; reason: GraphCameraReason };

function createEmptyState(limits: GraphLimits = DEFAULT_GRAPH_LIMITS): GraphExplorerState {
  return {
    phase: 'empty',
    query: '',
    search: { status: 'idle', items: [], hasMore: false },
    rootId: null,
    focusedId: null,
    nodes: {},
    edges: {},
    positions: {},
    expansions: {},
    camera: { center: { x: 0, y: 0 }, zoom: 1 },
    layoutSeed: 0,
    limits,
    searchRequestId: 0,
    expansionRequestId: 0,
  };
}

export { createEmptyState, type GraphChange, type GraphExplorerState, type GraphSearchState };
