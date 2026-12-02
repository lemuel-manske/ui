import type { GraphExplorerMessages } from '@lemuel-manske/organisms';

const messages: GraphExplorerMessages = {
  explorerLabel: 'Explorer',

  closeExplorerLabel: 'Close',

  searchLabel: 'Search captures',

  searchPlaceholder: 'Search a domain, page, or snapshot…',

  clearSearchLabel: 'Clear search',

  resultsLabel: 'Search results',

  loadingMessage: 'Searching…',

  emptyMessage: 'No captures found.',

  graphLabel: 'Capture graph',

  graphHint: 'Use the search field to place a root capture. Relationships load automatically.',

  resultCount: (count) => `${count} results`,

  rootAnnouncement: (title) => `${title} is now the root capture`,

  expansionAnnouncement: (title, count) => `${count} relationships revealed for ${title}`,

  errorAnnouncement: (message) => message,
};

export { messages };
