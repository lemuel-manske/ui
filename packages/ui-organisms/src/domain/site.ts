import type { GraphNodeId } from './entities';

/** An archived domain shown on the overview timeline. */
interface GraphSite {
  /** Stable graph node ID for the domain. */
  id: GraphNodeId;

  /** Domain name shown on the timeline. */
  domain: string;

  /** First capture date in ISO calendar date format (YYYY-MM-DD). */
  firstCaptureDate: string;

  /** Count of distinct captured paths, including nested paths and excluding snapshots. */
  pathCount: number;
}

export type { GraphSite };
