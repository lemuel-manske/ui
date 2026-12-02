import { GraphExplorer, type GraphLayoutMode } from '@lemuel-manske/organisms';

import { messages } from './GraphExplorer.visual.messages';

import { createVisualAdapter, type VisualVariant } from './GraphExplorer.visual.data';

import styles from './GraphExplorer.visual.test-fixture.module.css';

interface VisualGraphProps {
  /** Relationship fixture used by the adapter. @default 'branching' */
  variant?: VisualVariant;

  /** Arrangement strategy passed to the public Explorer. @default 'linear' */
  layout?: GraphLayoutMode;
}

function VisualGraph({ layout = 'linear', variant = 'branching' }: VisualGraphProps) {
  return (
    <div className={styles.surface} data-ui-theme="castellani">
      <GraphExplorer adapter={createVisualAdapter(variant)} layout={layout} messages={messages} />
    </div>
  );
}

export { VisualGraph };
