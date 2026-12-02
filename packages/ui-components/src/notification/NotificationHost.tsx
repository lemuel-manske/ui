import { useSyncExternalStore } from 'react';

import { Notification } from './Notification';
import type { NotificationPlacement } from './options';
import styles from './Notification.module.css';
import type { NotificationEntry, NotificationHostProps } from './types';

function getPlacementClass(placement: NotificationPlacement): string {
  switch (placement) {
    case 'center':
      return styles.center;

    case 'above':
      return styles.above;

    case 'upper-left':
      return styles.upperLeft;

    case 'upper-right':
      return styles.upperRight;

    case 'lower-left':
      return styles.lowerLeft;

    case 'lower-right':
      return styles.lowerRight;

    default:
      return styles.below;
  }
}

function NotificationHost(props: NotificationHostProps) {
  const { placement = 'below', service } = props;

  const notifications = useSyncExternalStore(
    service.subscribe,
    service.getNotifications,
    service.getNotifications,
  );

  return (
    <div className={`${styles.host} ${getPlacementClass(placement)}`} aria-live="polite">
      {notifications.map((notification: NotificationEntry) => (
        <Notification
          key={notification.id}
          durationMs={notification.durationMs}
          onDismiss={() => service.dismiss(notification.id)}
        >
          {notification.content}
        </Notification>
      ))}
    </div>
  );
}

export { NotificationHost };
