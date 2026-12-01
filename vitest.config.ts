import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Each workspace can bring its own settings, such as a browser-like environment.
    projects: ['packages/shared', 'apps/api', 'apps/web'],
  },
});
