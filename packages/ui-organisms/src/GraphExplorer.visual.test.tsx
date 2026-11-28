import { expect, visualTest as test } from '@lemuel-manske/config-playwright';

import { messages } from './GraphExplorer.visual.messages';

import { VisualGraph } from './GraphExplorer.visual.test-fixture';

test('VIS-01 empty session has a stable canvas and command', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await expect(graph.getByRole('combobox', { name: messages.searchLabel })).toBeVisible();

  await expect(graph.getByRole('region', { name: messages.graphLabel })).toBeVisible();

  await expect(graph.getByRole('listbox')).toHaveCount(0);

  await expect(graph.getByRole('button')).toHaveCount(0);

  await expect(graph).toHaveScreenshot('empty-session.png');
});
