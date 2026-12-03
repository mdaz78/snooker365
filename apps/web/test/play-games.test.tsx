import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOB, CARA, ME, createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const score = (name: string) => screen.getByLabelText(new RegExp(`^${name}: `)).textContent;

describe('starting a game', () => {
  it('asks who plays and what, choosing nothing for them', async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    renderApp(api, '/play');
    fireEvent.click(await screen.findByRole('button', { name: 'New game' }));
    const sheet = screen.getByRole('dialog', { name: 'New game' });
    const start = within(sheet).getByRole('button', { name: 'Start game' }) as HTMLButtonElement;

    fireEvent.click(within(sheet).getByRole('button', { name: 'Bob' }));
    expect(start.disabled).toBe(true);
    expect(within(sheet).getByRole('button', { name: 'Match' }).getAttribute('aria-pressed')).toBe(
      'false',
    );

    fireEvent.click(within(sheet).getByRole('button', { name: 'Match' }));
    expect(start.disabled).toBe(true);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Best of 5' }));
    expect(within(sheet).getByRole('status').textContent).toBe(
      'You to break. First to 3 frames, about 1.5 to 2 hours.',
    );
    fireEvent.click(start);

    expect(await screen.findByText('Best of 5')).toBeTruthy();
    expect(api.createGame).toHaveBeenCalledWith({ playerIds: ['alice', 'bob'], bestOf: 5 });
  });
});

describe('scoring a game', () => {
  it('scores pots, a miss and a foul, and undoes', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1' });
    renderApp(api, '/play/games/g1');

    press(await screen.findByRole('button', { name: 'Red, 15 left' }).then(() => 'Red, 15 left'));
    expect(
      (screen.getByRole('button', { name: 'Red, 14 left' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    press('Black, 7');
    expect(score('Alice Archer')).toBe('8');
    const frame = screen.getByRole('region', { name: 'Frame' });
    expect(within(frame).getByText('Alice ahead').nextSibling?.textContent).toBe('8');
    expect(within(frame).getByText('Remaining').nextSibling?.textContent).toBe('139');

    press('Miss. Bob to play');
    press('Foul');
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Foul. Points to Alice' })).getByRole('button', {
        name: '4',
      }),
    );
    expect(score('Alice Archer')).toBe('12');

    press('Undo');
    expect(score('Alice Archer')).toBe('8');
    await waitFor(() => expect(api.undoShot).toHaveBeenCalled());
    expect(api.addShot.mock.calls.map(([, shot]) => shot)).toEqual([
      { type: 'pot', ball: 'red' },
      { type: 'pot', ball: 'black' },
      { type: 'miss' },
      { type: 'foul', points: 4 },
    ]);
  });

  it('fixes the score by hand', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1' });
    renderApp(api, '/play/games/g1');

    press(await screen.findByRole('button', { name: 'More' }).then(() => 'More'));
    press('Fix the score');
    const sheet = screen.getByRole('dialog', { name: 'Fix the score' });
    fireEvent.change(within(sheet).getByLabelText("Bob Baker's score"), {
      target: { value: '23' },
    });
    fireEvent.change(within(sheet).getByLabelText('Reds left'), { target: { value: '9' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Save score' }));

    expect(score('Bob Baker')).toBe('23');
    expect(screen.getByRole('button', { name: 'Red, 9 left' })).toBeTruthy();
  });

  it('shows the winner when a frame is conceded, and offers to keep playing', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1', shots: [{ type: 'pot', ball: 'red' }, { type: 'miss' }] });
    renderApp(api, '/play/games/g1');

    press(await screen.findByRole('button', { name: 'More' }).then(() => 'More'));
    press('Bob concedes the frame');
    press('Tap again: Bob concedes');

    expect(await screen.findByRole('heading', { name: 'Alice Archer wins' })).toBeTruthy();
    press('Keep playing: best of 3');
    expect(await screen.findByText('Best of 3')).toBeTruthy();
    expect(screen.getByText('Alice won frame 1, 1–0. Bob to break.')).toBeTruthy();
  });

  it('shows a watcher the score without the controls', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1', scorerId: BOB.id, players: [BOB, ME] });
    renderApp(api, '/play/games/g1');

    expect(await screen.findByText('Bob Baker is scoring.')).toBeTruthy();
    expect(screen.getByText('Live')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Red/ })).toBeNull();
  });

  it('lists a live game on Play', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1' });
    renderApp(api, '/play');
    const live = await screen.findByRole('heading', { name: 'Live now' });
    expect(live).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Alice Archer 0, Bob Baker 0, frames 0 to 0' }),
    ).toBeTruthy();
  });
});

describe('the live game bar', () => {
  it('leads back to a live game from other screens', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1', shots: [{ type: 'pot', ball: 'red' }] });
    renderApp(api, '/play/friends');
    fireEvent.click(await screen.findByRole('link', { name: /Back to the game/ }));
    expect(await screen.findByText('Single frame')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Back to the game/ })).toBeNull();
  });
});

describe('deleting a game', () => {
  it('stops a game started by mistake, on the second tap', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1' });
    renderApp(api, '/play/games/g1');

    fireEvent.click(await screen.findByRole('button', { name: 'More' }));
    press('Stop and delete the match');
    expect(api.deleteGame).not.toHaveBeenCalled();
    press('Tap again to delete it for both players');

    expect(await screen.findByRole('button', { name: 'New game' })).toBeTruthy();
    expect(api.deleteGame).toHaveBeenCalledWith('g1');
    expect((await api.listGames()).live).toEqual([]);
  });

  it('deletes a finished game', async () => {
    const api = createFakeApi(undefined, [BOB]);
    api.seedGame({ id: 'g1', shots: [{ type: 'concede' }] });
    renderApp(api, '/play/games/g1');

    fireEvent.click(await screen.findByRole('button', { name: 'Delete the match' }));
    press('Tap again to delete it for both players');
    await waitFor(() => expect(api.deleteGame).toHaveBeenCalledWith('g1'));
  });

  it("doesn't offer it to a friend watching, or for a tournament game", async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    const finished = [{ type: 'concede' as const }];
    api.seedGame({ id: 'g1', scorerId: BOB.id, players: [BOB, CARA], shots: finished });
    api.seedGame({ id: 'g2', competitionId: 'c1', shots: finished });
    const { unmount } = renderApp(api, '/play/games/g1');
    expect(await screen.findByRole('heading', { name: /wins/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Delete the match' })).toBeNull();
    unmount();

    renderApp(api, '/play/games/g2');
    expect(await screen.findByRole('heading', { name: /wins/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Delete the match' })).toBeNull();
  });
});
