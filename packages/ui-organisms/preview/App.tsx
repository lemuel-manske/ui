import { GraphExplorer } from '@lemuel-manske/organisms';

import { previewMessages } from './messages';

import { archiveSites, createPreviewAdapter } from './scenarios';

import styles from './preview.module.css';

const adapter = createPreviewAdapter('archive');

function App() {
  return (
    <main className={styles.stage}>
      <GraphExplorer adapter={adapter} messages={previewMessages} sites={archiveSites} />
    </main>
  );
}

export { App };
