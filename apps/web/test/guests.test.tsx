import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOB, ME, createFakeApi } from './fake-api.ts';
import { createFakeAuth } from './fake-auth.ts';
import { renderApp } from './render-app.tsx';

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('trying the app without an account', () => {
  it('starts from the sign-in screen', async () => {
    const auth = createFakeAuth({ signedIn: false });
    renderApp(createFakeApi(), '/', auth);

    press('Try it first, without an account');

    expect(auth.signInAsGuest).toHaveBeenCalled();
    expect(await screen.findByRole('link', { name: 'Your profile and stats' })).toBeTruthy();
  });

  it('offers to keep progress from Profile, and leaving takes two taps', async () => {
    const auth = createFakeAuth({ guest: true });
    renderApp(createFakeApi(), '/profile', auth);

    expect(
      await screen.findByRole('heading', { name: "You're trying it as a guest" }),
    ).toBeTruthy();
    press('Continue with Google');
    expect(auth.signInWithGoogle).toHaveBeenCalled();

    press('Leave guest mode');
    expect(auth.signOut).not.toHaveBeenCalled();
    press('Leave and lose progress');
    expect(auth.signOut).toHaveBeenCalled();
  });

  it('asks a guest to sign in before inviting friends', async () => {
    renderApp(createFakeApi(), '/play/friends', createFakeAuth({ guest: true }));

    expect(
      await screen.findByRole('heading', { name: "You're trying it as a guest" }),
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Invite a friend' })).toBeNull();
  });

  it('asks a guest to sign in to accept an invite', async () => {
    const api = createFakeApi();
    const auth = createFakeAuth({ guest: true });
    renderApp(api, '/invite/abc', auth);

    press(await screen.findByRole('button', { name: 'Continue with Google' }).then(() => /Google/));
    expect(auth.signInWithGoogle).toHaveBeenCalled();
    expect(api.acceptInvite).not.toHaveBeenCalled();
  });
});

describe('playing someone without the app', () => {
  it('adds them by name, picks them, and starts a game', async () => {
    const api = createFakeApi();
    renderApp(api, '/play');

    fireEvent.click(await screen.findByRole('button', { name: 'New game' }));
    const sheet = screen.getByRole('dialog', { name: 'New game' });
    fireEvent.change(within(sheet).getByLabelText('Playing someone without the app?'), {
      target: { value: ' Dave ' },
    });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Add' }));

    const dave = await within(sheet).findByRole('button', { name: 'Dave' });
    expect(dave.getAttribute('aria-pressed')).toBe('true');
    expect(api.addGuest).toHaveBeenCalledWith('Dave');

    fireEvent.click(within(sheet).getByRole('button', { name: 'Single frame' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Start game' }));

    await waitFor(() =>
      expect(api.createGame).toHaveBeenCalledWith({ playerIds: ['alice', 'guest-1'], bestOf: 1 }),
    );
  });

  it('never offers scoring to them', async () => {
    const api = createFakeApi();
    const dave = await api.addGuest('Dave');
    api.seedGame({ id: 'g1', players: [ME, dave] });
    renderApp(api, '/play/games/g1');

    press(await screen.findByRole('button', { name: 'More' }).then(() => 'More'));
    expect(screen.queryByRole('button', { name: /Let Dave score/ })).toBeNull();
  });

  it('lists them under Friends with their link', async () => {
    const api = createFakeApi();
    await api.addGuest('Dave');
    renderApp(api, '/play/friends');

    expect(await screen.findByRole('heading', { name: 'Without the app' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send Dave their link' })).toBeTruthy();
    press('Remove Dave');
    press('Remove');
    await waitFor(() => expect(api.removeGuest).toHaveBeenCalledWith('guest-1'));
  });
});

describe('claiming the games someone scored for you', () => {
  it('takes them over and goes to Play', async () => {
    const api = createFakeApi();
    renderApp(api, '/claim/claim1');

    expect(
      await screen.findByRole('heading', { name: `${BOB.name} has been scoring your games` }),
    ).toBeTruthy();
    press('These games are mine');

    await waitFor(() => expect(api.acceptClaim).toHaveBeenCalledWith('claim1'));
    expect(await screen.findByRole('heading', { name: 'Play' })).toBeTruthy();
  });

  it('asks a guest to sign in first', async () => {
    const api = createFakeApi();
    const auth = createFakeAuth({ guest: true });
    renderApp(api, '/claim/claim1', auth);

    press(await screen.findByRole('button', { name: 'Continue with Google' }).then(() => /Google/));
    expect(auth.signInWithGoogle).toHaveBeenCalled();
    expect(api.acceptClaim).not.toHaveBeenCalled();
  });
});
