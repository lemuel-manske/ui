import { expect, visualTest as test } from '@lemuel-manske/config-playwright';

import type { Locator, Page } from '@playwright/test';

import { messages } from './GraphExplorer.visual.messages';

import { VisualGraph } from './GraphExplorer.visual.test-fixture';

function canvasOf(graph: Locator) {
  return graph.getByRole('region', { name: messages.graphLabel });
}

async function selectRoot(graph: Locator) {
  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');

  await graph.getByRole('option', { name: 'n3wth.com Primary captured domain' }).click();
}

async function expectNodeCount(canvas: Locator, count: number) {
  await expect(canvas.getByRole('button', { name: / (domain|page)$/ })).toHaveCount(count);
}

async function parkPointer(page: Page) {
  await page.mouse.move(0, 0);
}

test('VIS-01 empty session has a stable canvas and command', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await expect(graph.getByRole('combobox', { name: messages.searchLabel })).toBeVisible();

  await expect(canvasOf(graph)).toBeVisible();

  await expect(graph.getByRole('listbox')).toHaveCount(0);

  await expect(graph.getByRole('button')).toHaveCount(0);

  await expect(graph).toHaveScreenshot('empty-session.png');
});

test('VIS-02 search results are stable', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');

  await expect(graph.getByRole('listbox', { name: messages.resultsLabel })).toBeVisible();

  await expect(graph.getByRole('option')).toHaveCount(4);

  await expect(graph).toHaveScreenshot('search-results.png');
});

test('VIS-03 root-only canvas is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 1);

  await expect(canvas.getByRole('button', { name: 'Expand n3wth.com' })).toBeVisible();

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('root-only-canvas.png');
});

test('VIS-04 inspected root is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await canvas.getByRole('button', { name: 'n3wth.com domain' }).click();

  await expect(graph.getByRole('group', { name: messages.previewLabel })).toBeVisible();

  await expectNodeCount(canvas, 1);

  await parkPointer(page);

  await expect(graph).toHaveScreenshot('root-inspected.png');
});

test('VIS-05 root with one relationship is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph relationshipPageSize={1} />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await canvas.getByRole('button', { name: 'Expand n3wth.com' }).click();

  await expectNodeCount(canvas, 2);

  await expect(canvas.getByRole('button', { name: 'Collapse n3wth.com' })).toBeVisible();

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('one-edge-canvas.png');
});

test('VIS-06 root fan-out is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await canvas.getByRole('button', { name: 'Expand n3wth.com' }).click();

  await expectNodeCount(canvas, 4);

  await expect(canvas.getByRole('button', { name: 'Collapse n3wth.com' })).toBeVisible();

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('fan-out-canvas.png');
});

test('VIS-07 second-level branch is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await canvas.getByRole('button', { name: 'Expand n3wth.com' }).click();

  await canvas.getByRole('button', { name: 'Expand n3wth.com/about' }).click();

  await expectNodeCount(canvas, 5);

  await expect(canvas.getByRole('button', { name: 'Collapse n3wth.com/about' })).toBeVisible();

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('second-level-canvas.png');
});

test('VIS-08 list view is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  await canvasOf(graph).getByRole('button', { name: 'Expand n3wth.com' }).click();

  await graph.getByRole('button', { name: messages.listViewLabel }).click();

  const list = graph.getByRole('list', { name: messages.nodeListLabel });

  await expect(list).toBeVisible();

  await expect(list.getByRole('listitem')).toHaveCount(4);

  await expect(canvasOf(graph)).toHaveCount(0);

  await parkPointer(page);

  await expect(graph).toHaveScreenshot('list-view.png');
});
