import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DESKTOP_CHOSEN_KEY } from '../src/components/DesktopNotice.tsx';
import { createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

/** Makes the window look like a computer, or like a phone. */
function useScreen(desktop: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

describe('the notice on a computer', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('suggests a phone, with a code for the page being opened', async () => {
    useScreen(true);
    const api = createFakeApi();
    renderApp(api, '/invite/abc123');

    expect(await screen.findByRole('heading', { name: 'Made for your phone' })).toBeTruthy();
    expect(
      screen.getByRole('img', { name: 'QR code that opens this page on your phone' }),
    ).toBeTruthy();
    expect(screen.getByText(`${window.location.origin}/invite/abc123`)).toBeTruthy();
    expect(api.getProgress).not.toHaveBeenCalled();
  });

  it('carries on to the app when asked, and remembers the choice', async () => {
    useScreen(true);
    renderApp(createFakeApi(), '/');

    fireEvent.click(await screen.findByRole('button', { name: 'Continue on this computer' }));
    expect(await screen.findByRole('link', { name: 'Your profile and stats' })).toBeTruthy();
    expect(localStorage.getItem(DESKTOP_CHOSEN_KEY)).toBe('yes');
  });

  it('does not ask again on a computer that chose to carry on', async () => {
    useScreen(true);
    localStorage.setItem(DESKTOP_CHOSEN_KEY, 'yes');
    renderApp(createFakeApi(), '/');

    expect(await screen.findByRole('link', { name: 'Your profile and stats' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Made for your phone' })).toBeNull();
  });

  it('never shows on a phone', async () => {
    useScreen(false);
    renderApp(createFakeApi(), '/');

    expect(await screen.findByRole('link', { name: 'Your profile and stats' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Made for your phone' })).toBeNull();
  });
});
