import { expect, test } from '@lemuel-manske/config-playwright';

import type { Locator } from '@playwright/test';

import { messages } from './GraphExplorer.visual.messages';

import { VisualGraph } from './GraphExplorer.visual.test-fixture';

test('the overview orders archived domains by first capture date without searching', async ({
  render,
  page,
}) => {
  const graph = await render(
    <VisualGraph
      sites={[
        { id: 'second', domain: 'second.example', firstCaptureDate: '2026-11-20', pathCount: 6 },
        { id: 'first', domain: 'first.example', firstCaptureDate: '2026-11-18', pathCount: 0 },
      ]}
    />,
  );

  await page.keyboard.press('Escape');

  await expect(canvasOf(graph).getByRole('listitem')).toHaveText([
    /first\.example\s*2026-11-18/,
    /second\.example\s*2026-11-20/,
  ]);
});

test('Explorer receives focus on entry', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await expect(graph.getByRole('combobox', { name: messages.searchLabel })).toBeFocused();
});

test('Escape closes Explorer while results are visible', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');
  await expect(graph.getByRole('option')).toHaveCount(4);
  await page.keyboard.press('Escape');

  await expect(
    graph.getByRole('button', { name: messages.explorerLabel, exact: true }),
  ).toBeFocused();
});

test('Explorer can be reopened after it is closed', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await graph.getByRole('button', { name: messages.closeExplorerLabel }).click();
  await graph.getByRole('button', { name: messages.explorerLabel }).click();

  await expect(graph.getByRole('combobox', { name: messages.searchLabel })).toBeFocused();
});

test('Escape closes Explorer when the query is empty', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await page.keyboard.press('Escape');

  await expect(
    graph.getByRole('button', { name: messages.explorerLabel, exact: true }),
  ).toBeFocused();
});

test('keyboard focus stays in Explorer while it is open', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await page.keyboard.press('Tab');

  await expect(graph.getByRole('button', { name: messages.closeExplorerLabel })).toBeFocused();
});

test('selecting a root reveals its relationships without an expand control', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  await expect(canvasOf(graph).getByRole('button', { name: / (domain|page)$/ })).toHaveCount(5);
});

test('second-level relationships load automatically', async ({ render }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  await expect(
    canvasOf(graph).getByRole('button', { name: 'n3wth.com/about/projects page' }),
  ).toBeVisible();
});

test('radial layout opens the public Explorer from the center', async ({ render }) => {
  const graph = await render(<VisualGraph layout="radial" />);

  await selectRoot(graph);

  await expect(canvasOf(graph).getByRole('button', { name: / (domain|page)$/ })).toHaveCount(5);

  await expect(
    canvasOf(graph).getByRole('button', { name: 'n3wth.com/about/projects page' }),
  ).toBeVisible();
});

test('arrow keys move focus between graph nodes', async ({ render, page }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  const canvas = canvasOf(graph);

  await canvas.getByRole('button', { name: 'n3wth.com domain' }).focus();

  await page.keyboard.press('ArrowRight');

  await expect(canvas.getByRole('button', { name: 'n3wth.com/about page' })).toBeFocused();
});

test('contiguous line has no accessibility violations', async ({ page, render }) => {
  const graph = await render(<VisualGraph variant="chain" />);

  await selectRoot(graph);

  await expect(canvasOf(graph).getByRole('button', { name: / (domain|page)$/ })).toHaveCount(3);

  await expect(page).noAccessibilityViolations();
});

test('empty session has no accessibility violations', async ({ page, render }) => {
  await render(<VisualGraph />);

  await expect(page).noAccessibilityViolations();
});

test('search results have no accessibility violations', async ({ page, render }) => {
  const graph = await render(<VisualGraph />);

  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');

  await expect(graph.getByRole('option')).toHaveCount(4);

  await expect(page).noAccessibilityViolations();
});

test('all-open graph has no accessibility violations', async ({ page, render }) => {
  const graph = await render(<VisualGraph />);

  await selectRoot(graph);

  await expect(canvasOf(graph).getByRole('button', { name: / (domain|page)$/ })).toHaveCount(5);

  await expect(page).noAccessibilityViolations();
});

function canvasOf(graph: Locator) {
  return graph.getByRole('region', { name: messages.graphLabel });
}

async function selectRoot(graph: Locator) {
  await graph.getByRole('combobox', { name: messages.searchLabel }).fill('n3wth');

  await graph.getByRole('option', { name: 'n3wth.com Primary captured domain' }).click();
}
