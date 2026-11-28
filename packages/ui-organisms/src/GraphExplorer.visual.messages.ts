import type { GraphExplorerMessages } from '@lemuel-manske/organisms';

const messages: GraphExplorerMessages = {
  searchLabel: 'Search captures',

  searchPlaceholder: 'Search a domain, page, or snapshot…',

  clearSearchLabel: 'Clear search',

  resultsLabel: 'Search results',

  loadingMessage: 'Searching…',

  emptyMessage: 'No captures found.',

  graphLabel: 'Capture graph',

  graphHint: 'Use the search field to place a root capture. Then expand its relationships.',

  nodeListLabel: 'Capture list',

  listViewLabel: 'List view',

  canvasViewLabel: 'Canvas view',

  inspectActionLabel: 'Inspect',

  expandActionLabel: 'Expand',

  collapseActionLabel: 'Collapse',

  showMoreActionLabel: 'Show more',

  detailActionLabel: 'Open detail',

  backActionLabel: 'Back',

  resetActionLabel: 'Reset',

  rootLabel: 'Root',

  relationshipLabel: 'Relationship',

  previewLabel: 'Capture preview',

  loadingRelationshipsMessage: 'Loading relationships…',

  emptyRelationshipsMessage: 'No relationships captured.',

  relationshipsErrorMessage: 'Relationships could not be loaded.',

  retryLabel: 'Retry',

  detailReturnLabel: 'Return to graph',

  resultCount: (count) => `${count} results`,

  truncatedResultCount: (shown, total) => `Showing ${shown} of ${total} results`,

  relationshipCount: (count, title) => `${count} relationships for ${title}`,

  rootAnnouncement: (title) => `${title} is now the root capture`,

  expansionAnnouncement: (title, count) => `${count} relationships revealed for ${title}`,

  previewAnnouncement: (title) => `Previewing ${title}`,

  errorAnnouncement: (message) => message,
};

export { messages };
