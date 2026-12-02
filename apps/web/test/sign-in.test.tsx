import { ApiError } from '@snooker365/shared';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeApi } from './fake-api.ts';
import { createFakeAuth } from './fake-auth.ts';
import { renderApp } from './render-app.tsx';

describe('signing in', () => {
  it('asks a signed-out visitor to sign in, and loads no progress', async () => {
    const api = createFakeApi();
    const auth = createFakeAuth({ signedIn: false });
    renderApp(api, '/', auth);

    fireEvent.click(await screen.findByRole('button', { name: 'Continue with Google' }));
    expect(auth.signInWithGoogle).toHaveBeenCalledOnce();
    expect(api.getProgress).not.toHaveBeenCalled();
  });

  it('shows who is signed in on the profile, and signs out', async () => {
    const auth = createFakeAuth();
    renderApp(createFakeApi(), '/', auth);

    fireEvent.click(await screen.findByRole('link', { name: 'Your profile and stats' }));
    expect(await screen.findByRole('heading', { name: 'Alice Archer' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(auth.signOut).toHaveBeenCalledOnce();
  });

  it('asks the player to sign in again when the session ends while saving', async () => {
    const api = createFakeApi();
    api.saveScore.mockRejectedValueOnce(new ApiError(401, 'signed out'));
    const auth = createFakeAuth();
    renderApp(api, '/weeks/2/sessions/s1/drills/1', auth);
    await screen.findByRole('heading', { name: 'Warm-up' });

    fireEvent.click(screen.getByRole('button', { name: 'Add one' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Sign in again' }));
    expect(auth.signInWithGoogle).toHaveBeenCalledOnce();
  });
});
