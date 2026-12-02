import { useId, useImperativeHandle, useRef } from 'react';

import type { Ref } from 'react';

import { getNodeOrder } from '../domain';
import { useGraphExplorer } from '../controller';
import type { GraphExplorerHandle } from '../controller';
import type { GraphChange, GraphExplorerState, GraphLimits } from '../domain';
import type {
  GraphExplorerAdapter,
  GraphExplorerMessages,
  GraphLayoutMode,
  GraphResultItem,
} from '../ports';

import { GraphCanvas } from './GraphCanvas';
import { toExplorerItem, toExplorerMessages } from './explorer/GraphCommandAdapter';
import { Explorer } from './primitives';
import styles from './GraphExplorer.module.css';

interface GraphExplorerProps {
  /**
   * Application-owned source of search results and relationships.
   * @remarks Type `GraphExplorerAdapter`. Must supply stable IDs and honor `AbortSignal`.
   * @default required
   */
  adapter: GraphExplorerAdapter;

  /**
   * All user-facing copy, including fields required by Explorer.
   * @remarks Type `GraphExplorerMessages`. Inherited Explorer messages pass through untouched.
   * @default required
   */
  messages: GraphExplorerMessages;

  /**
   * Query used on first mount.
   * @remarks Type `string`.
   * @default ''
   */
  initialQuery?: string;

  /**
   * Overrides for bounded disclosure limits.
   * @remarks Type `Partial<GraphLimits>`.
   * @default DEFAULT_GRAPH_LIMITS
   */
  limits?: Partial<GraphLimits>;

  /**
   * Arrangement used when relationships reveal new nodes.
   * @remarks Type `GraphLayoutMode`. `'linear'` spans left to right; `'radial'` opens from the center.
   * @default 'linear'
   */
  layout?: GraphLayoutMode;

  /**
   * Notified after every committed state transition.
   * @remarks Type `(state, change) => void`. Aborted requests are never reported.
   * @default undefined
   */
  onStateChange?: (state: GraphExplorerState, change: GraphChange) => void;

  /**
   * Imperative handle for hosts and tests.
   * @remarks Type `Ref<GraphExplorerHandle>`.
   * @default undefined
   */
  graphRef?: Ref<GraphExplorerHandle>;

  /**
   * Enables the experimental generative edge paths.
   * @remarks Type `boolean`.
   * @default false
   */
  generativePaths?: boolean;
}

function GraphExplorer(props: GraphExplorerProps) {
  const {
    adapter,
    generativePaths,
    graphRef,
    initialQuery,
    layout,
    limits,
    messages,
    onStateChange,
  } = props;
  const viewportRef = useRef({ width: 1200, height: 800 });
  const { actions, announcements, commandRef, handle, state } = useGraphExplorer({
    adapter,
    initialQuery,
    layout,
    limits,
    messages,
    onStateChange,
    viewportRef,
  });

  useImperativeHandle(graphRef, () => handle, [handle]);

  const hintId = useId();
  const nodeIds = getNodeOrder(state);
  const results = state.search.items.map(toExplorerItem);

  return (
    <div className={styles.explorer} data-atlas-explorer>
      <div
        ref={commandRef}
        className={`${styles.command} ${state.rootId == null ? styles.commandCentered : ''}`}
        data-atlas-command
        data-atlas-root={state.rootId != null ? 'true' : 'false'}
      >
        <Explorer
          query={state.query}
          results={results}
          messages={toExplorerMessages(messages)}
          loading={state.search.status === 'loading'}
          onQueryChange={actions.setQuery}
          onSelect={(item: GraphResultItem) => actions.selectResult(item)}
        />
      </div>

      <div className={styles.live} role="status">
        {announcements.polite}
      </div>

      <div className={styles.live} role="alert">
        {announcements.assertive}
      </div>

      <GraphCanvas
        actions={actions}
        hintId={hintId}
        messages={messages}
        nodeIds={nodeIds}
        state={state}
        viewportRef={viewportRef}
        generativePaths={generativePaths}
      />
    </div>
  );
}

export { GraphExplorer };

export type { GraphExplorerProps };
