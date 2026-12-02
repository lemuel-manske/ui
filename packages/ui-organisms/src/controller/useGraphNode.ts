import type { KeyboardEvent } from 'react';

import type { GraphNode as GraphNodeEntity, GraphNodeId, NodePosition } from '../domain';

import type { GraphActions } from './graphActions';
import { handleGraphKeyDown } from './keyboardPolicy';

interface UseGraphNodeOptions {
  node: GraphNodeEntity;

  position: NodePosition;

  isTabStop: boolean;

  focusedId: GraphNodeId | null;

  rootId: GraphNodeId | null;

  nodeIds: GraphNodeId[];

  actions: GraphActions;
}

interface UseGraphNodeResult {
  isTabStop: boolean;

  isFocused: boolean;

  position: NodePosition;

  handleFocus(): void;

  handleClick(): void;

  handleKeyDown(event: KeyboardEvent<HTMLButtonElement>): void;
}

function useGraphNode(options: UseGraphNodeOptions): UseGraphNodeResult {
  const { actions, focusedId, isTabStop, node, nodeIds, rootId } = options;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    handleGraphKeyDown(event, actions, { focusedId, nodeIds, rootId });
  }

  return {
    isFocused: focusedId === node.id,
    isTabStop,
    position: options.position,
    handleClick: () => actions.focusNode(node.id),
    handleFocus: () => actions.focusNode(node.id),
    handleKeyDown,
  };
}

export { useGraphNode };
export type { UseGraphNodeOptions, UseGraphNodeResult };
