import type { GraphNode } from '../../domain';
import type { GraphExplorerMessages, GraphResultItem } from '../../ports';
import type { ExplorerMessages } from '../primitives';

function toExplorerItem(node: GraphNode): GraphResultItem {
  return {
    id: node.id,
    label: node.title,
    description: node.description,
    group: node.type,
  };
}

function toExplorerMessages(messages: GraphExplorerMessages): ExplorerMessages {
  return {
    searchLabel: messages.searchLabel,
    searchPlaceholder: messages.searchPlaceholder,
    clearSearchLabel: messages.clearSearchLabel,
    resultsLabel: messages.resultsLabel,
    loadingMessage: messages.loadingMessage,
    emptyMessage: messages.emptyMessage,
  };
}

export { toExplorerItem, toExplorerMessages };
