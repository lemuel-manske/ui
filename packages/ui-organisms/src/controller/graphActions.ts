import type { CameraState, GraphCameraReason, GraphNodeId, Point } from '../domain';
import type { GraphResultItem } from '../ports';

/** Bound commands emitted by the view and the imperative handle. */
interface GraphActions {
  /** Update the command query and start a bounded search. */
  setQuery(query: string): void;

  /** Replace the current session with one rooted at the selected result. */
  selectResult(item: GraphResultItem): void;

  /** Move keyboard focus to a visible node. */
  focusNode(nodeId: GraphNodeId): void;

  /** Commit a camera transform. */
  setCamera(camera: CameraState, reason: GraphCameraReason): void;

  /** Translate the camera center. */
  panBy(delta: Point): void;

  /** Zoom around an optional stable anchor. */
  zoomTo(zoom: number, anchor?: Point): void;

  /** Center a node and its immediate neighborhood. */
  focusOn(nodeId: GraphNodeId): void;

  /** Fit a set of nodes for recovery. */
  fitNodes(nodeIds: GraphNodeId[]): void;

  /** Move focus to the command input. */
  focusCommand(): void;
}

export type { GraphActions };
