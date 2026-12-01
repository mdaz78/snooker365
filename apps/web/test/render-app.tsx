import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, vi } from 'vitest';
import { App } from '../src/App.tsx';
import type { createFakeApi } from './fake-api.ts';

afterEach(cleanup);

export function renderApp(api: ReturnType<typeof createFakeApi>, path = '/') {
  // jsdom has no layout, so scrolling is not implemented.
  vi.stubGlobal('scrollTo', () => {});
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App api={api} />
    </MemoryRouter>,
  );
}
