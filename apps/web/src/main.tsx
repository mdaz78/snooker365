import { createApiClient } from '@snooker365/shared';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App.tsx';
import { getPlayerId } from './player-id.ts';
import { cacheContent } from './state/cache-content.ts';
import './styles.css';

const api = cacheContent(
  createApiClient({
    baseUrl: '',
    playerId: getPlayerId(),
    fetch: (url, init) => fetch(url, init),
  }),
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App api={api} />
    </BrowserRouter>
  </StrictMode>,
);
