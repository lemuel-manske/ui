/** Fields Atlas passes unchanged to the `Explorer` primitive. */
interface ExplorerMessagePort {
  /** Accessible name for the search input. */
  searchLabel: string;

  /** Hint shown while the query is empty. */
  searchPlaceholder: string;

  /** Accessible name for the clear-query action. */
  clearSearchLabel: string;

  /** Accessible name for the results listbox. */
  resultsLabel: string;

  /** Status announced while results load. */
  loadingMessage: string;

  /** Message shown when a query has no results. */
  emptyMessage: string;
}

/** All user-facing copy owned by the host application. */
interface GraphExplorerMessages extends ExplorerMessagePort {
  /** Accessible name for the Explorer dialog and its reopen action. */
  explorerLabel: string;

  /** Accessible name for the action that closes Explorer. */
  closeExplorerLabel: string;

  /** Accessible name for the graph canvas region. */
  graphLabel: string;

  /** Hint associated with the graph canvas. */
  graphHint: string;

  /** Formats a result count. */
  resultCount: (count: number) => string;

  /** Announces a new root. */
  rootAnnouncement: (title: string) => string;

  /** Announces a loaded neighborhood. */
  expansionAnnouncement: (title: string, count: number) => string;

  /** Announces an error. */
  errorAnnouncement: (message: string) => string;
}

export type { ExplorerMessagePort, GraphExplorerMessages };
