import { useId } from 'react';

import type { UseGraphExplorerResult } from '../controller';

import styles from './SiteTimeline.module.css';

interface SiteTimelineProps {
  layout: NonNullable<UseGraphExplorerResult['timeline']>;

  label: string;
}

function SiteTimeline({ layout, label }: SiteTimelineProps) {
  const gradientId = useId();
  const { width, height, markers, spine } = layout;

  return (
    <div className={styles.viewport} role="region" aria-label={label} tabIndex={0}>
      <div className={styles.track} style={{ minWidth: width, height }}>
        <svg
          className={styles.lines}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradientId}>
              <stop className={styles.spineStart} />
              <stop offset="55%" className={styles.spineMiddle} />
              <stop offset="100%" className={styles.spineEnd} />
            </linearGradient>
          </defs>

          {spine != null && (
            <path className={styles.spine} d={spine} stroke={`url(#${gradientId})`} />
          )}

          {markers.map(({ site, hints }) => (
            <g key={site.id}>
              {hints.map(({ path, end }) => (
                <g key={path} className={styles.hint}>
                  <path d={path} />
                  <circle cx={end.x} cy={end.y} r={2.5} />
                </g>
              ))}
            </g>
          ))}
        </svg>

        <ol className={styles.sites} role="list">
          {markers.map(({ site, position }) => (
            <li
              key={site.id}
              className={styles.site}
              style={{ left: `${(position.x / width) * 100}%`, top: position.y }}
            >
              <span className={styles.domain}>{site.domain}</span>
              <span className={styles.marker} aria-hidden="true" />
              <time className={styles.date} dateTime={site.firstCaptureDate}>
                {site.firstCaptureDate}
              </time>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export { SiteTimeline };
