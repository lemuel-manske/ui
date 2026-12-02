import { createGenerativePath, type GenerativePathPoint } from '../src/generativePath';

import './style.css';

const pathsElement = document.querySelector<SVGGElement>('#paths');
const pointsElement = document.querySelector<SVGGElement>('#points');
const generativeElement = document.querySelector<HTMLInputElement>('#generative');
const bendElement = document.querySelector<HTMLInputElement>('#bend');
const seedElement = document.querySelector<HTMLInputElement>('#seed');

const initialSeed = Math.floor(Math.random() * 100000);

if (seedElement != null) {
  seedElement.value = String(initialSeed);
}

function createRandom(seed: number) {
  let value = seed || 1;

  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;

    return value / 4294967296;
  };
}

function createPaths(seed: number): GenerativePathPoint[][] {
  const random = createRandom(seed);
  const xPositions = [60, 260, 460, 660, 900];

  return [230, 410].map((baseY) =>
    xPositions.map((x, index) => ({
      x: x + (index === 0 || index === xPositions.length - 1 ? 0 : (random() - 0.5) * 70),
      y: baseY + (random() - 0.5) * 120,
    })),
  );
}

function render() {
  if (pathsElement == null || pointsElement == null) {
    return;
  }

  const generative = generativeElement?.checked ?? false;
  const bend = Number(bendElement?.value ?? 0);
  const seed = Number(seedElement?.value ?? 0);
  const paths = createPaths(seed);

  pathsElement.innerHTML = '';
  pointsElement.innerHTML = '';

  paths.forEach((points, index) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const d = createGenerativePath(points, {
      bend: generative ? bend : 0,
      seed,
      variation: 0.65,
    });

    path.setAttribute('d', d);
    path.setAttribute('class', `path path-${index}`);
    pathsElement.append(path);

    points.forEach((point) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

      circle.setAttribute('cx', String(point.x));
      circle.setAttribute('cy', String(point.y));
      circle.setAttribute('r', '4');
      circle.setAttribute('class', 'point');
      pointsElement.append(circle);
    });
  });
}

generativeElement?.addEventListener('input', render);
bendElement?.addEventListener('input', render);
seedElement?.addEventListener('input', render);

render();
