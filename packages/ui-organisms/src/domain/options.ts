type GraphPhase = 'empty' | 'searching' | 'root' | 'exploring';

type GraphSearchStatus = 'idle' | 'loading' | 'ready' | 'error';

type GraphExpansionStatus = 'loading' | 'expanded' | 'failed';

type GraphZoomBand = 'far' | 'mid' | 'close';

type GraphPinning = 'user' | 'layout';

type GraphRelatedEndpoint = 'source' | 'target';

type GraphErrorCode = 'SEARCH_FAILED' | 'RELATIONSHIPS_FAILED' | 'ABORTED';

type GraphCameraReason = 'focus' | 'pan' | 'zoom' | 'restore';

type GraphCameraSetReason = 'pan' | 'zoom' | 'focus';

type GraphEasing = 'standard' | 'emphasized';

export type {
  GraphCameraReason,
  GraphCameraSetReason,
  GraphEasing,
  GraphErrorCode,
  GraphExpansionStatus,
  GraphPhase,
  GraphPinning,
  GraphRelatedEndpoint,
  GraphSearchStatus,
  GraphZoomBand,
};
