import { createApiClient } from '@snooker365/shared';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App.tsx';
import { authClient } from './auth-client.ts';
import { cacheContent } from './state/cache-content.ts';
import './styles.css';

const api = cacheContent(
  createApiClient({
    baseUrl: '',
    fetch: (url, init) => fetch(url, init),
  }),
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App api={api} auth={authClient} />
    </BrowserRouter>
  </StrictMode>,
);
