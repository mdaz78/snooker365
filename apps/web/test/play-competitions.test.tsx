import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOB, CARA, DAN, createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

function openNewGame() {
  fireEvent.click(screen.getByRole('button', { name: 'New game' }));
  return screen.getByRole('dialog', { name: 'New game' });
}

describe('starting a tournament', () => {
  it('offers formats for the group, chooses none, and explains the one picked', async () => {
    const api = createFakeApi(undefined, [BOB, CARA, DAN]);
    renderApp(api, '/play');
    await screen.findByRole('button', { name: 'New game' });
    const sheet = openNewGame();
    for (const name of ['Bob', 'Cara'])
      fireEvent.click(within(sheet).getByRole('button', { name }));

    const formats = ['Round robin', 'Knockout', 'Evening tally'];
    for (const name of formats) {
      expect(within(sheet).getByRole('button', { name }).getAttribute('aria-pressed')).toBe(
        'false',
      );
    }
    expect(within(sheet).queryByRole('button', { name: 'Match' })).toBeNull();
    expect(within(sheet).queryByRole('button', { name: 'Groups, then knockout' })).toBeNull();

    fireEvent.click(within(sheet).getByRole('button', { name: 'Round robin' }));
    const draw = within(sheet).getByRole('button', { name: 'Make the draw' }) as HTMLButtonElement;
    expect(draw.disabled).toBe(true);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Single frames' }));
    expect(within(sheet).getByRole('status').textContent).toBe(
      'The draw is random. 3 matches over 3 rounds. About 1.5 hours on one table.',
    );
    fireEvent.click(draw);

    expect(await screen.findByRole('table', { name: 'Table' })).toBeTruthy();
    expect(api.createCompetition).toHaveBeenCalledWith({
      format: 'roundRobin',
      playerIds: ['alice', 'bob', 'cara'],
      bestOf: 1,
    });
    expect(screen.getByText('Alice sits out')).toBeTruthy();
  });
});

describe('a tournament', () => {
  it('starts a match from the fixtures and records the result in the table', async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    const { competition } = await api.createCompetition({
      format: 'roundRobin',
      playerIds: ['alice', 'bob', 'cara'],
      bestOf: 1,
    });
    renderApp(api, `/play/competitions/${competition.id}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Play Bob against Cara' }));
    expect(await screen.findByText('Single frame')).toBeTruthy();
    expect(api.startFixture).toHaveBeenCalledWith(competition.id, 'r1-1');

    // Bob breaks and concedes.
    await api.addShot('game-1', { type: 'concede' }, 0);
    // The scoreboard picks up the result on its next check.
    fireEvent.click(
      await screen.findByRole('link', { name: 'Back to the table' }, { timeout: 4000 }),
    );
    const table = await screen.findByRole('table', { name: 'Table' });
    expect(within(table).getAllByRole('row')[1]!.textContent).toContain('Cara Cole');
    expect(screen.getByRole('link', { name: 'Bob 0, Cara 1' })).toBeTruthy();
  });

  it('shows a knockout bracket with byes and crowns the champion', async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    const { competition } = await api.createCompetition({
      format: 'knockout',
      playerIds: ['alice', 'bob', 'cara'],
      bestOf: 1,
    });
    // Alice is top seed with a bye; Bob plays Cara. Bob breaks and concedes, then Alice
    // breaks the final and concedes.
    await api.startFixture(competition.id, 'k1-2');
    await api.addShot('game-1', { type: 'concede' }, 0);
    await api.startFixture(competition.id, 'k2-1');
    await api.addShot('game-2', { type: 'concede' }, 0);

    renderApp(api, `/play/competitions/${competition.id}`);
    expect(await screen.findByRole('heading', { name: 'Semi-finals' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Final' })).toBeTruthy();
    expect(screen.getByText('bye')).toBeTruthy();
    expect(within(screen.getByRole('status')).getByText('Cara Cole')).toBeTruthy();
  });
});

describe('an evening tally', () => {
  it('lets two friends keep a tally of frames', async () => {
    const api = createFakeApi(undefined, [BOB]);
    renderApp(api, '/play');
    await screen.findByRole('button', { name: 'New game' });
    const sheet = openNewGame();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Bob' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Evening tally' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Start the tally' }));

    fireEvent.click(await screen.findByRole('button', { name: 'New frame' }));
    const pick = screen.getByRole('dialog', { name: 'New frame' });
    fireEvent.click(within(pick).getByRole('button', { name: 'Bob' }));
    fireEvent.click(within(pick).getByRole('button', { name: 'Alice' }));
    expect(within(pick).getByRole('status').textContent).toBe('Bob to break.');
    fireEvent.click(within(pick).getByRole('button', { name: 'Start frame' }));

    expect(await screen.findByText('Single frame')).toBeTruthy();
    expect(api.startTallyFrame).toHaveBeenCalledWith('comp-1', ['bob', 'alice']);
  });
});
