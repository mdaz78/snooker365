import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, vi } from 'vitest';
import { App } from '../src/App.tsx';
import type { createFakeApi } from './fake-api.ts';
import { createFakeAuth } from './fake-auth.ts';

afterEach(cleanup);

export function renderApp(
  api: ReturnType<typeof createFakeApi>,
  path = '/',
  auth = createFakeAuth(),
) {
  // jsdom has no layout, so scrolling is not implemented.
  vi.stubGlobal('scrollTo', () => {});
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App api={api} auth={auth} />
    </MemoryRouter>,
  );
}
