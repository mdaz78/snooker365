import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOB, CARA, createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

describe('play and friends', () => {
  it('switches from practice to play in the header', async () => {
    renderApp(createFakeApi());
    fireEvent.click(await screen.findByRole('link', { name: 'Play' }));
    expect(await screen.findByRole('heading', { name: 'Play' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Invite a friend' })).toBeTruthy();
  });

  it('shows your invite link as a QR code', async () => {
    renderApp(createFakeApi(), '/play/friends');
    expect(await screen.findByRole('img', { name: 'QR code for your invite link' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeTruthy();
  });

  it('lists friends and removes one after a second tap', async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    renderApp(api, '/play/friends');
    const list = await screen.findByRole('list', { name: 'Your friends' });
    expect(within(list).getByText('Bob Baker')).toBeTruthy();

    fireEvent.click(within(list).getByRole('button', { name: 'Remove Bob Baker' }));
    fireEvent.click(within(list).getByRole('button', { name: 'Remove' }));

    await screen.findByText('Cara Cole');
    expect(api.removeFriend).toHaveBeenCalledWith('bob');
    expect(screen.queryByText('Bob Baker')).toBeNull();
  });

  it('accepts an invite, and the new friend can be picked for a game', async () => {
    const api = createFakeApi();
    renderApp(api, '/invite/xyz');
    expect(await screen.findByRole('heading', { name: 'Bob Baker wants to play' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Add Bob Baker' }));

    fireEvent.click(await screen.findByRole('button', { name: 'New game' }));
    const sheet = screen.getByRole('dialog', { name: 'New game' });
    expect(within(sheet).getByRole('button', { name: 'Bob' })).toBeTruthy();
    expect(api.acceptInvite).toHaveBeenCalledWith('xyz');
  });

  it('explains a broken invite link', async () => {
    const api = createFakeApi();
    api.getInvite.mockRejectedValueOnce(new Error('404'));
    renderApp(api, '/invite/nope');
    expect(
      await screen.findByRole('heading', { name: 'This invite link does not work' }),
    ).toBeTruthy();
  });
});
