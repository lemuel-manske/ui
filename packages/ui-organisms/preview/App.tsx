import { GraphExplorer } from '@lemuel-manske/organisms';

import { previewMessages } from './messages';

import { createPreviewAdapter } from './scenarios';

import styles from './preview.module.css';

const adapter = createPreviewAdapter('archive');

function App() {
  return (
    <main className={styles.stage}>
      <GraphExplorer adapter={adapter} messages={previewMessages} />
    </main>
  );
}

export { App };
