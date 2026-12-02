import type { CSSProperties } from 'react';

import type { NotificationProps } from './types';

interface UseNotificationResult {
  progressStyle: CSSProperties;

  dismiss(): void;
}

function useNotification(props: NotificationProps): UseNotificationResult {
  return {
    progressStyle: {
      '--ui-notification-duration': `${props.durationMs ?? 5000}ms`,
    } as CSSProperties,
    dismiss: () => props.onDismiss?.(),
  };
}

export { useNotification };
export type { UseNotificationResult };
