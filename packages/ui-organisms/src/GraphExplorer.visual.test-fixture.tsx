import { GraphExplorer } from '@lemuel-manske/organisms';

import type { GraphExplorerAdapter } from '@lemuel-manske/organisms';

import { messages } from './GraphExplorer.visual.messages';

import styles from './GraphExplorer.visual.test-fixture.module.css';

const adapter: GraphExplorerAdapter = {
  async search() {
    return { items: [], hasMore: false };
  },

  async getRelationships() {
    return { items: [], hasMore: false };
  },
};

function VisualGraph() {
  return (
    <div className={styles.surface} data-ui-theme="castellani">
      <GraphExplorer adapter={adapter} messages={messages} />
    </div>
  );
}

export { VisualGraph };
