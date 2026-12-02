import type { GraphSite, Point } from '../domain';

const SITE_SPACING = 184;
const END_PADDING = 128;
const HEIGHT = 320;
const SITE_OFFSETS = [30, -42, 55, -12, 40, -32];
const HINT_OFFSETS = [
  { x: 105, y: -78 },
  { x: 142, y: 92 },
  { x: 153, y: -130 },
  { x: 95, y: 57 },
];

function curveTo(start: Point, end: Point) {
  const middleX = (start.x + end.x) / 2;

  return `C ${middleX} ${start.y}, ${middleX} ${end.y}, ${end.x} ${end.y}`;
}

function siteTimelineLayout(sites: readonly GraphSite[]) {
  const width = END_PADDING * 2 + Math.max(0, sites.length - 1) * SITE_SPACING;
  const orderedSites = [...sites].sort(
    (a, b) => a.firstCaptureDate.localeCompare(b.firstCaptureDate) || a.id.localeCompare(b.id),
  );

  const markers = orderedSites.map((site, index) => {
    const position = {
      x: END_PADDING + index * SITE_SPACING,
      y: HEIGHT / 2 + (sites.length === 1 ? 0 : SITE_OFFSETS[index % SITE_OFFSETS.length]),
    };

    const direction = index === sites.length - 1 ? -1 : 1;
    const hints = HINT_OFFSETS.slice(0, Math.max(0, site.pathCount)).map((offset) => {
      const end = {
        x: position.x + direction * offset.x * (sites.length === 1 ? 0.7 : 1),
        y: position.y + (index % 2 === 0 ? offset.y : -offset.y),
      };

      return { end, path: `M ${position.x} ${position.y} ${curveTo(position, end)}` };
    });

    return { site, position, hints };
  });

  const [first, ...rest] = markers;
  const spine =
    first != null && rest.length > 0
      ? [
          `M ${first.position.x} ${first.position.y}`,
          ...rest.map((marker, index) => curveTo(markers[index].position, marker.position)),
        ].join(' ')
      : undefined;

  return { width, height: HEIGHT, markers, spine };
}

export { siteTimelineLayout };
