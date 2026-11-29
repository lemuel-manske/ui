import type { KeyboardEvent } from 'react';

import type { GraphNode as GraphNodeEntity, GraphNodeId, NodePosition } from '../domain';
import { handleGraphKeyDown, type GraphActions } from '../controller';

import { getNodeAccessibleName } from './a11y';
import type { GraphNodeLabelLayout, GraphNodeLabelPlacement } from './options';
import styles from './GraphExplorer.module.css';

interface GraphNodeProps {
  /** Node display data. */
  node: GraphNodeEntity;

  /** Stored graph-space position. */
  position: NodePosition;

  /** Whether this node owns the roving tab stop. */
  isTabStop: boolean;

  /** Focused node supplied to the keyboard policy. */
  focusedId: GraphNodeId | null;

  /** Root node supplied to the keyboard policy. */
  rootId: GraphNodeId | null;

  /** Stable reading order supplied to the keyboard policy. */
  nodeIds: GraphNodeId[];

  /** Placement and arrangement of the visible title and subtitle. */
  labelLayout: GraphNodeLabelLayout;

  /** Bound graph commands. */
  actions: GraphActions;
}

function getOppositePlacement(placement: GraphNodeLabelPlacement): GraphNodeLabelPlacement {
  switch (placement) {
    case 'above':
      return 'below';

    case 'below':
      return 'above';

    case 'left':
      return 'right';

    default:
      return 'left';
  }
}

function getStackedLabelClass(placement: GraphNodeLabelPlacement): string {
  switch (placement) {
    case 'above':
      return styles.nodeLabelAbove;

    case 'below':
      return styles.nodeLabelBelow;

    case 'left':
      return styles.nodeLabelLeft;

    default:
      return styles.nodeLabelRight;
  }
}

function getTitlePlacementClass(placement: GraphNodeLabelPlacement): string {
  switch (placement) {
    case 'above':
      return styles.titleAbove;

    case 'below':
      return styles.titleBelow;

    case 'left':
      return styles.titleLeft;

    default:
      return styles.titleRight;
  }
}

function getSubtitlePlacementClass(placement: GraphNodeLabelPlacement): string {
  switch (placement) {
    case 'above':
      return styles.subtitleAbove;

    case 'below':
      return styles.subtitleBelow;

    case 'left':
      return styles.subtitleLeft;

    default:
      return styles.subtitleRight;
  }
}

function GraphNode(props: GraphNodeProps) {
  const { actions, focusedId, isTabStop, labelLayout, node, nodeIds, position, rootId } = props;
  const isStacked = labelLayout.arrangement === 'stacked';
  const labelClassName = isStacked
    ? `${styles.nodeLabel} ${getStackedLabelClass(labelLayout.placement)}`
    : `${styles.nodeLabel} ${styles.nodeLabelSplit}`;
  const titleClassName = isStacked
    ? styles.nodeTitle
    : `${styles.nodeTitle} ${getTitlePlacementClass(labelLayout.placement)}`;
  const subtitleClassName = isStacked
    ? styles.nodeSubtitle
    : `${styles.nodeSubtitle} ${getSubtitlePlacementClass(
        getOppositePlacement(labelLayout.placement),
      )}`;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    handleGraphKeyDown(event, actions, { focusedId, nodeIds, rootId });
  }

  return (
    <div
      className={styles.nodeContainer}
      style={{ left: `calc(50% + ${position.x}px)`, top: `calc(50% + ${position.y}px)` }}
    >
      <button
        type="button"
        className={styles.node}
        data-atlas-node-id={node.id}
        aria-label={getNodeAccessibleName(node)}
        aria-current={focusedId === node.id ? true : undefined}
        tabIndex={isTabStop ? 0 : -1}
        onFocus={() => actions.focusNode(node.id)}
        onClick={() => actions.focusNode(node.id)}
        onKeyDown={handleKeyDown}
      >
        <span className={styles.nodeMarker} aria-hidden="true">
          <span />
        </span>
      </button>

      <span className={labelClassName}>
        <span className={titleClassName}>{node.title}</span>
        <span className={subtitleClassName}>{node.type}</span>
      </span>
    </div>
  );
}

export { GraphNode };
export type { GraphNodeProps };
