import type { GraphExplorerMessages } from '@lemuel-manske/organisms';

const previewMessages: GraphExplorerMessages = {
  explorerLabel: 'Explorer',

  closeExplorerLabel: 'Close',

  searchLabel: 'Search the archive',

  searchPlaceholder: 'Search a site, path, or snapshot…',

  clearSearchLabel: 'Clear search',

  resultsLabel: 'Archive results',

  loadingMessage: 'Searching the archive…',

  emptyMessage: 'No matching captures.',

  graphLabel: 'Captured archive graph',

  graphHint:
    'Search for a capture to place it at the center. Use Tab to enter the graph, then the arrow keys to move between nodes.',

  resultCount: (count) => `${count} ${count === 1 ? 'result' : 'results'}`,

  rootAnnouncement: (title) => `${title} is now the root of the graph.`,

  expansionAnnouncement: (title, count) => `${count} relationships revealed around ${title}.`,

  errorAnnouncement: (message) => message,
};

export { previewMessages };
