import { useNotification } from './useNotification';
import type { NotificationProps } from './types';

import { Button } from '../button';
import { Text } from '../text';

import styles from './Notification.module.css';

function Notification(props: NotificationProps) {
  const { children, onDismiss } = props;

  const notification = useNotification(props);

  return (
    <div className={styles.notification} role="status" style={notification.progressStyle}>
      <div className={styles.content}>
        <Text size="small">{children}</Text>
      </div>

      {onDismiss != null && (
        <div className={styles.dismiss}>
          <Button
            type="button"
            size="small"
            variant="tertiary"
            aria-label="Dismiss notification"
            onClick={notification.dismiss}
          >
            <Button.Label>Dismiss</Button.Label>
          </Button>
        </div>
      )}

      <span className={styles.progress} aria-hidden="true" />
    </div>
  );
}

export { Notification };
