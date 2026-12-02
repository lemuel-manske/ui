import type {
  Notification as ServiceNotification,
  NotificationService,
} from '@lemuel-manske/services';
import type { ReactNode } from 'react';

import type { NotificationPlacement } from './options';

interface NotificationProps {
  /**
   * Notification content.
   * @remarks Type `ReactNode`.
   * @default None (required)
   */
  children: ReactNode;

  /**
   * Time remaining before automatic dismissal.
   * @remarks Type `number`, in milliseconds.
   * @default 5000
   */
  durationMs?: number;

  /**
   * Called when the notification is dismissed.
   * @remarks Type `() => void`.
   * @default undefined
   */
  onDismiss?: () => void;
}

interface NotificationHostProps {
  /**
   * Service providing the notification stack.
   * @remarks Type `NotificationService<ReactNode>`.
   * @default required
   */
  service: NotificationService<ReactNode>;

  /**
   * Placement of the notification stack.
   * @remarks Type `NotificationPlacement`.
   * @default 'below'
   */
  placement?: NotificationPlacement;
}

type NotificationEntry = ServiceNotification<ReactNode>;

export type { NotificationEntry, NotificationHostProps, NotificationProps };
