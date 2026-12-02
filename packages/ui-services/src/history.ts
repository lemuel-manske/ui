type HistoryAction = 'push' | 'replace' | 'pop';

interface HistoryService<State> {
  /** Read the state associated with the current history entry. */
  getState(): State | null;

  /** Add a navigation entry. */
  push(state: State): void;

  /** Replace the current navigation entry. */
  replace(state: State): void;

  /** Ask the browser to navigate to the previous entry. */
  goBack(): void;

  /** Subscribe to browser and service navigation changes. */
  subscribe(listener: (state: State | null, action: HistoryAction) => void): () => void;
}

interface BrowserHistoryOptions {
  /** Key used to namespace service state inside `history.state`. @default 'application' */
  key?: string;
}

function createBrowserHistoryService<State>(
  options: BrowserHistoryOptions = {},
): HistoryService<State> {
  const { key = 'application' } = options;
  const listeners = new Set<(state: State | null, action: HistoryAction) => void>();

  function getState() {
    const state = globalThis.history.state;

    if (state == null || typeof state !== 'object') {
      return null;
    }

    return (state as Record<string, unknown>)[key] as State | null;
  }

  function notify(action: HistoryAction) {
    const state = getState();

    listeners.forEach((listener) => listener(state, action));
  }

  function write(state: State, action: 'push' | 'replace') {
    const currentState =
      globalThis.history.state != null && typeof globalThis.history.state === 'object'
        ? globalThis.history.state
        : {};
    const nextState = { ...currentState, [key]: state };

    if (action === 'push') {
      globalThis.history.pushState(nextState, '');
    } else {
      globalThis.history.replaceState(nextState, '');
    }

    notify(action);
  }

  const handlePopState = () => notify('pop');

  return {
    getState,
    push: (state) => write(state, 'push'),
    replace: (state) => write(state, 'replace'),
    goBack: () => globalThis.history.back(),
    subscribe: (listener) => {
      if (listeners.size === 0) {
        globalThis.addEventListener('popstate', handlePopState);
      }

      listeners.add(listener);

      return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
          globalThis.removeEventListener('popstate', handlePopState);
        }
      };
    },
  };
}

export { createBrowserHistoryService };
export type { BrowserHistoryOptions, HistoryAction, HistoryService };
