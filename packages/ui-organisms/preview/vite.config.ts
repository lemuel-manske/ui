import { fileURLToPath } from 'node:url';

import { reactConfig } from '@lemuel-manske/config-vite';

import { defineConfig, mergeConfig } from 'vite';

const previewRoot = fileURLToPath(new URL('.', import.meta.url));

const organismsSource = fileURLToPath(new URL('../src/index.ts', import.meta.url));

export default mergeConfig(
  reactConfig,
  defineConfig({
    root: previewRoot,

    server: {
      host: '127.0.0.1',
      port: 6100,
    },

    resolve: {
      alias: [
        {
          find: /^@lemuel-manske\/organisms$/,
          replacement: organismsSource,
        },
      ],
    },
  }),
);
