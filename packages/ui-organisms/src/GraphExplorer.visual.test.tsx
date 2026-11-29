import { expect, visualTest as test } from '@lemuel-manske/config-playwright';

import type { Locator, Page } from '@playwright/test';

import { messages } from './GraphExplorer.visual.messages';

import { VisualGraph } from './GraphExplorer.visual.test-fixture';

test('explorer empty session is stable', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await expect(graph.getByRole('combobox', { name: messages.searchLabel })).toBeVisible();

  await expect(canvasOf(graph)).toBeVisible();

  await expect(graph.getByRole('listbox')).toHaveCount(0);

  await expect(graph.getByRole('button')).toHaveCount(0);

  await expect(graph).toHaveScreenshot('explorer-empty.png');
});

test('explorer search results are stable', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');

  await expect(graph.getByRole('listbox', { name: messages.resultsLabel })).toBeVisible();

  await expect(graph.getByRole('option')).toHaveCount(4);

  await expect(graph).toHaveScreenshot('explorer-search-results.png');
});

test('canvas root-only graph is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph variant="isolated" />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 1);

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('canvas-root-only.png');
});

test('canvas with one relationship is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph variant="single" />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 2);

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('canvas-one-edge.png');
});

test('canvas all-open fan-out is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph variant="branching" />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 5);

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('canvas-fan-out.png');
});

test('canvas keyboard-focused node is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph variant="branching" />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 5);

  await canvas.getByRole('button', { name: 'n3wth.com domain' }).focus();

  await page.keyboard.press('ArrowRight');

  await expect(canvas.getByRole('button', { name: 'n3wth.com/about page' })).toBeFocused();

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('canvas-keyboard-focus.png');
});

test('canvas contiguous node line is stable', async ({ render, page }) => {
  const graph = await render(<VisualGraph variant="chain" />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await expectNodeCount(canvas, 3);

  await parkPointer(page);

  await expect(canvas).toHaveScreenshot('canvas-contiguous-line.png');
});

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
