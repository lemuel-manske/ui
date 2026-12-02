import { expect, test } from '@lemuel-manske/config-playwright';

import { Explorer } from './Explorer';

import { ControlledExplorer } from './ControlledExplorer';

import type { ExplorerItem } from './types';

const messages = {
  searchLabel: 'Search',
  searchPlaceholder: 'Search…',
  clearSearchLabel: 'Clear search',
  resultsLabel: 'Search results',
  loadingMessage: 'Searching…',
  emptyMessage: 'No results found.',
};

const results: ExplorerItem[] = [
  { id: 'first', label: 'First result', description: 'First description', group: 'Pages' },
  { id: 'second', label: 'Second result', group: 'Pages' },
];

test('Explorer hides the cancel button by default', async ({ render }) => {
  const explorer = await render(
    <Explorer
      query=""
      messages={messages}
      onQueryChange={() => {}}
      closeLabel="Close"
      onClose={() => {}}
    />,
  );

  await expect(explorer.getByRole('button', { name: 'Close' })).toHaveCount(0);
});

test('Explorer shows and invokes the cancel button when enabled', async ({ render }) => {
  let closed = false;

  const explorer = await render(
    <Explorer
      query=""
      messages={messages}
      onQueryChange={() => {}}
      closeLabel="Close"
      onClose={() => {
        closed = true;
      }}
      showCloseButton
    />,
  );

  await explorer.getByRole('button', { name: 'Close' }).click();

  await expect.poll(() => closed).toBe(true);
});

test('Explorer keeps clear search and cancel as separate actions', async ({ render }) => {
  const explorer = await render(
    <Explorer
      query="example"
      messages={messages}
      onQueryChange={() => {}}
      closeLabel="Close"
      onClose={() => {}}
      showCloseButton
    />,
  );

  await expect(explorer.getByRole('button', { name: 'Clear search' })).toBeVisible();
  await expect(explorer.getByRole('button', { name: 'Close' })).toBeVisible();
});

test('Explorer renders a persistent search input with application-provided messages', async ({
  render,
}) => {
  const explorer = await render(<Explorer query="" messages={messages} onQueryChange={() => {}} />);

  await expect(explorer.getByRole('combobox', { name: messages.searchLabel })).toHaveAttribute(
    'placeholder',
    messages.searchPlaceholder,
  );
});

test('Explorer reports query changes', async ({ render }) => {
  let query = '';

  const explorer = await render(
    <Explorer query={query} messages={messages} onQueryChange={(value) => (query = value)} />,
  );

  await explorer.getByRole('combobox', { name: messages.searchLabel }).fill('example');

  await expect.poll(() => query).toBe('example');
});

test('Explorer displays application-supplied results for a query', async ({ render }) => {
  const explorer = await render(
    <Explorer query="first" results={results} messages={messages} onQueryChange={() => {}} />,
  );

  await expect(explorer.getByRole('listbox', { name: messages.resultsLabel })).toBeVisible();
  await expect(
    explorer.getByRole('option', { name: 'First result First description' }),
  ).toBeVisible();
});

test('Explorer selects a result on pointer activation', async ({ render }) => {
  let selectedId = '';

  const explorer = await render(
    <Explorer
      query="first"
      results={results}
      messages={messages}
      onQueryChange={() => {}}
      onSelect={(item) => (selectedId = item.id)}
    />,
  );

  await explorer.getByRole('option', { name: 'First result First description' }).click();

  await expect.poll(() => selectedId).toBe('first');
});

test('Explorer supports arrow-key navigation and Enter selection', async ({ render, page }) => {
  let selectedId = '';

  const explorer = await render(
    <Explorer
      query="results"
      results={results}
      messages={messages}
      onQueryChange={() => {}}
      onSelect={(item) => (selectedId = item.id)}
    />,
  );

  const input = explorer.getByRole('combobox', { name: messages.searchLabel });

  await input.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');

  await expect.poll(() => selectedId).toBe('second');
});

test('Explorer dismisses results with Escape and restores them when the query changes', async ({
  render,
  page,
}) => {
  const explorer = await render(<ControlledExplorer />);

  const input = explorer.getByRole('combobox', { name: messages.searchLabel });

  await input.fill('first');
  await expect(explorer.getByRole('option')).toHaveCount(2);

  await page.keyboard.press('Escape');

  await expect(explorer.getByRole('option')).toHaveCount(0);

  await input.fill('second');

  await expect(explorer.getByRole('option')).toHaveCount(2);
});

test('Explorer clears the query using the localized action label', async ({ render }) => {
  const explorer = await render(<ControlledExplorer />);

  const input = explorer.getByRole('combobox', { name: messages.searchLabel });

  await input.fill('first');
  await explorer.getByRole('button', { name: messages.clearSearchLabel }).click();

  await expect(input).toHaveValue('');
});

test('Explorer exposes the localized loading state', async ({ render }) => {
  const explorer = await render(
    <Explorer query="first" loading messages={messages} onQueryChange={() => {}} />,
  );

  await expect(explorer.getByRole('status')).toHaveText(messages.loadingMessage);
});

test('Explorer exposes the localized empty state', async ({ render }) => {
  const explorer = await render(
    <Explorer query="unknown" results={[]} messages={messages} onQueryChange={() => {}} />,
  );

  await expect(explorer.getByText(messages.emptyMessage)).toBeVisible();
});

test('Explorer has no accessibility violations', async ({ render, page }) => {
  await render(
    <Explorer query="first" results={results} messages={messages} onQueryChange={() => {}} />,
  );

  await expect(page).noAccessibilityViolations();
});

test('Explorer loading state has no accessibility violations', async ({ render, page }) => {
  await render(<Explorer query="first" loading messages={messages} onQueryChange={() => {}} />);

  await expect(page).noAccessibilityViolations();
});

test('Explorer empty state has no accessibility violations', async ({ render, page }) => {
  await render(
    <Explorer query="unknown" results={[]} messages={messages} onQueryChange={() => {}} />,
  );

  await expect(page).noAccessibilityViolations();
});
