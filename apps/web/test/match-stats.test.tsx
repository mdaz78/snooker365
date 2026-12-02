import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOB, CARA, ME, createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const openMatches = async () =>
  fireEvent.click(await screen.findByRole('tab', { name: 'Matches' }));

describe('match stats on Profile', () => {
  it('shows your record, form, head to head and history', async () => {
    const api = createFakeApi(undefined, [BOB, CARA]);
    // Alice makes 24 (3 reds, 3 blacks), then Bob concedes: Alice wins.
    api.seedGame({
      id: 'g1',
      shots: [
        ...Array.from({ length: 3 }, () => [
          { type: 'pot', ball: 'red' } as const,
          { type: 'pot', ball: 'black' } as const,
        ]).flat(),
        { type: 'miss' },
        { type: 'concede' },
      ],
    });
    // Alice breaks against Cara and concedes: Cara wins.
    api.seedGame({ id: 'g2', players: [ME, CARA], shots: [{ type: 'concede' }] });
    renderApp(api, '/profile');
    await openMatches();

    const panel = await screen.findByRole('tabpanel', { name: 'Matches' });
    expect(await within(panel).findByText('24')).toBeTruthy();
    expect(within(panel).getAllByRole('listitem', { name: /^(Won|Lost)$/ }).length).toBe(2);
    expect(within(panel).getByLabelText('You won 1, Bob won 0')).toBeTruthy();
    expect(within(panel).getByLabelText('You won 0, Cara won 1')).toBeTruthy();
    const history = within(panel).getByRole('region', { name: 'History' });
    expect(within(history).getByText('Won against Bob')).toBeTruthy();
    expect(within(history).getByText('Lost to Cara')).toBeTruthy();
  });

  it('invites you to play when you have no games', async () => {
    renderApp(createFakeApi(), '/profile');
    await openMatches();
    expect(
      await screen.findByText('Your record starts with your first game against a friend.'),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Play' })).toBeTruthy();
  });
});
