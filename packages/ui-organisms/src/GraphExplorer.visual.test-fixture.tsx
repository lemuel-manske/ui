import { GraphExplorer } from '@lemuel-manske/organisms';

import { messages } from './GraphExplorer.visual.messages';

import { visualAdapter } from './GraphExplorer.visual.data';

import styles from './GraphExplorer.visual.test-fixture.module.css';

interface VisualGraphProps {
  /** Page size passed to the adapter through GraphExplorer limits. @default 8 */
  relationshipPageSize?: number;
}

function VisualGraph({ relationshipPageSize }: VisualGraphProps) {
  const limits = relationshipPageSize == null ? undefined : { relationshipPageSize };

  return (
    <div className={styles.surface} data-ui-theme="castellani">
      <GraphExplorer adapter={visualAdapter} limits={limits} messages={messages} />
    </div>
  );
}

export { VisualGraph };
