import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react';

import type { Ref } from 'react';

import { getNodeOrder } from '../domain';
import { useGraphExplorer } from '../controller';
import type { GraphExplorerHandle } from '../controller';
import type { GraphChange, GraphExplorerState, GraphLimits, GraphSite } from '../domain';
import type {
  GraphExplorerAdapter,
  GraphExplorerMessages,
  GraphLayoutMode,
  GraphResultItem,
} from '../ports';

import { GraphCanvas } from './GraphCanvas';
import { SiteTimeline } from './SiteTimeline';
import { toExplorerItem, toExplorerMessages } from './explorer/GraphCommandAdapter';
import { Explorer, useDialog } from './primitives';
import styles from './GraphExplorer.module.css';

interface GraphExplorerProps {
  /**
   * Application-owned source of search results and relationships.
   * @remarks Type `GraphExplorerAdapter`. Must supply stable IDs and honor `AbortSignal`.
   * @default required
   */
  adapter: GraphExplorerAdapter;

  /**
   * Archived domains shown on the opening timeline independently of search.
   * @remarks Type `readonly GraphSite[]`.
   * @default undefined
   */
  sites?: readonly GraphSite[];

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
    sites,
  } = props;
  const viewportRef = useRef({ width: 1200, height: 800 });
  const reopenRef = useRef<HTMLButtonElement>(null);
  const [explorerOpen, setExplorerOpen] = useState(true);
  const dialog = useDialog({
    open: explorerOpen,
    onOpenChange: setExplorerOpen,
    title: messages.explorerLabel,
    children: null,
  });
  const { actions, announcements, commandRef, handle, state, timeline } = useGraphExplorer({
    adapter,
    sites,
    initialQuery,
    layout,
    limits,
    messages,
    onStateChange,
    viewportRef,
  });

  useImperativeHandle(graphRef, () => handle, [handle]);

  useEffect(() => {
    if (explorerOpen) {
      actions.focusCommand();
    } else {
      const frame = requestAnimationFrame(() => reopenRef.current?.focus());

      return () => cancelAnimationFrame(frame);
    }
  }, [actions, explorerOpen]);

  const hintId = useId();
  const nodeIds = getNodeOrder(state);
  const results = state.search.items.map(toExplorerItem);

  return (
    <div className={styles.explorer} data-atlas-explorer>
      <button
        ref={reopenRef}
        type="button"
        className={styles.reopen}
        onClick={() => setExplorerOpen(true)}
      >
        {messages.explorerLabel}
      </button>

      <dialog
        {...dialog.props}
        className={styles.dialog}
        onClose={() => {
          dialog.props.onClose();
          reopenRef.current?.focus();
        }}
      >
        <h2 id={dialog.titleId} className={styles.visuallyHidden}>
          {messages.explorerLabel}
        </h2>
        <div ref={commandRef} className={styles.command} data-atlas-command>
          <Explorer
            size="small"
            closeLabel={messages.closeExplorerLabel}
            onClose={() => setExplorerOpen(false)}
            showCloseButton
            dismissOnEscape
            resultsInFlow
            query={state.query}
            results={results}
            messages={toExplorerMessages(messages)}
            loading={state.search.status === 'loading'}
            onQueryChange={actions.setQuery}
            onSelect={(item: GraphResultItem) => {
              actions.selectResult(item);
              setExplorerOpen(false);
            }}
          />
        </div>
      </dialog>

      <div className={styles.live} role="status">
        {announcements.polite}
      </div>

      <div className={styles.live} role="alert">
        {announcements.assertive}
      </div>

      {timeline != null && state.rootId == null ? (
        <SiteTimeline layout={timeline} label={messages.graphLabel} />
      ) : (
        <GraphCanvas
          actions={actions}
          hintId={hintId}
          messages={messages}
          nodeIds={nodeIds}
          state={state}
          viewportRef={viewportRef}
          generativePaths={generativePaths}
        />
      )}
    </div>
  );
}

export { GraphExplorer };

export type { GraphExplorerProps };
