import { GraphExplorer } from '@lemuel-manske/organisms';

import { messages } from './GraphExplorer.visual.messages';

import { createVisualAdapter } from './GraphExplorer.visual.data';

import styles from './GraphExplorer.visual.test-fixture.module.css';

interface VisualGraphProps {
  /** Relationship fixture used by the adapter. @default 'branching' */
  variant?: 'isolated' | 'single' | 'branching';
}

function VisualGraph({ variant = 'branching' }: VisualGraphProps) {
  return (
    <div className={styles.surface} data-ui-theme="castellani">
      <GraphExplorer adapter={createVisualAdapter(variant)} messages={messages} />
    </div>
  );
}

export { VisualGraph };
