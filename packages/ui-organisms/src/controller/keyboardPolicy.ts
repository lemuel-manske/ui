import type { KeyboardEvent } from 'react';

import type { GraphNodeId } from '../domain';

import type { GraphActions } from './graphActions';

interface GraphKeyboardContext {
  /** Stable reading order for visible nodes. */
  nodeIds: GraphNodeId[];

  /** Currently focused node. */
  focusedId: GraphNodeId | null;

  /** Root of the current session. */
  rootId: GraphNodeId | null;
}

function moveFocus(
  actions: GraphActions,
  nodeIds: GraphNodeId[],
  focusedId: GraphNodeId | null,
  offset: number,
) {
  if (nodeIds.length === 0) {
    return;
  }

  const current = focusedId == null ? -1 : nodeIds.indexOf(focusedId);
  const next = (current + offset + nodeIds.length) % nodeIds.length;
  const target = nodeIds[next];

  if (target != null) {
    actions.focusNode(target);
  }
}

function handleGraphKeyDown(
  event: KeyboardEvent<HTMLElement>,
  actions: GraphActions,
  context: GraphKeyboardContext,
) {
  const { focusedId, nodeIds, rootId } = context;

  if (event.key === 'Escape') {
    event.preventDefault();
    actions.focusCommand();

    return;
  }

  if (focusedId == null) {
    return;
  }

  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault();
      moveFocus(actions, nodeIds, focusedId, -1);
      return;

    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault();
      moveFocus(actions, nodeIds, focusedId, 1);
      return;

    case 'Home': {
      event.preventDefault();
      const target = nodeIds[0];

      if (target != null) {
        actions.focusNode(target);
      }

      return;
    }

    case 'End': {
      event.preventDefault();
      const target = nodeIds[nodeIds.length - 1];

      if (target != null) {
        actions.focusNode(target);
      }

      return;
    }

    case '+':
      event.preventDefault();
      actions.zoomTo(1.2);
      return;

    case '-':
      event.preventDefault();
      actions.zoomTo(0.8);
      return;

    case '0':
      event.preventDefault();

      if (rootId != null) {
        actions.focusOn(rootId);
      }

      return;
  }
}

export { handleGraphKeyDown };
export type { GraphKeyboardContext };
