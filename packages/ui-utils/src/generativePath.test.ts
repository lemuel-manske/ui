import { expect, test } from '@lemuel-manske/config-jest/globals';

import { createGenerativePath } from './generativePath';

test('creates an empty path without points', () => {
  expect(createGenerativePath([])).toBe('');
});

test('creates a move path for one point', () => {
  expect(createGenerativePath([{ x: 10, y: 20 }])).toBe('M 10 20');
});

test('creates a smooth path through multiple points', () => {
  expect(
    createGenerativePath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      { bend: 0 },
    ),
  ).toBe('M 0 0 C 32 0, 68 0, 100 0');
});

test('creates a deterministic bent path', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 200, y: 50 },
  ];

  expect(createGenerativePath(points, { bend: 0.1, seed: 4 })).toBe(
    'M 0 0 C 32 10, 68.95543999534938 2.238859998837345, 100 0 C 129.708873250985 18.67721831274625, 163 44, 200 50',
  );
});
