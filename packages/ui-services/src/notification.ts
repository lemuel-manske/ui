const DEFAULT_NOTIFICATION_DURATION = 5000;

interface Notification<T> {
  /** Stable identity used to dismiss the notification. */
  id: string;

  /** Application-owned content. */
  content: T;

  /** Time in milliseconds before automatic dismissal. */
  durationMs: number;

  /** Timestamp used by a visual countdown indicator. */
  createdAt: number;
}

interface NotificationInput<T> {
  /** Application-owned content. */
  content: T;

  /** Time in milliseconds before automatic dismissal. @default 5000 */
  durationMs?: number;

  /** Optional identity supplied by the application. */
  id?: string;
}

interface NotificationService<T> {
  /** Read the current notification stack. */
  getNotifications(): Notification<T>[];

  /** Add a notification to the top of the stack. */
  push(input: NotificationInput<T>): string;

  /** Remove one notification from the stack. */
  dismiss(id: string): void;

  /** Remove every notification from the stack. */
  clear(): void;

  /** Subscribe to stack changes. */
  subscribe(listener: (notifications: Notification<T>[]) => void): () => void;
}

function createNotificationService<T>(): NotificationService<T> {
  const notifications: Notification<T>[] = [];
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const listeners = new Set<(notifications: Notification<T>[]) => void>();

  let snapshot: Notification<T>[] = [];
  let nextId = 0;

  function notify() {
    snapshot = [...notifications];

    listeners.forEach((listener) => listener(snapshot));
  }

  function dismiss(id: string) {
    const index = notifications.findIndex((notification) => notification.id === id);

    if (index === -1) {
      return;
    }

    const timer = timers.get(id);

    if (timer != null) {
      clearTimeout(timer);
      timers.delete(id);
    }

    notifications.splice(index, 1);
    notify();
  }

  return {
    getNotifications: () => snapshot,
    push: (input) => {
      const id = input.id ?? `notification-${nextId++}`;
      const notification = {
        content: input.content,
        createdAt: Date.now(),
        durationMs: input.durationMs ?? DEFAULT_NOTIFICATION_DURATION,
        id,
      };

      notifications.push(notification);
      notify();

      if (notification.durationMs > 0) {
        timers.set(
          id,
          setTimeout(() => dismiss(id), notification.durationMs),
        );
      }

      return id;
    },
    dismiss,
    clear: () => {
      [...notifications].forEach((notification) => dismiss(notification.id));
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
  };
}

export { createNotificationService };
export type { Notification, NotificationInput, NotificationService };
