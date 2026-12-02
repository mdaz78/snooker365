import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeApi, fakeWeek } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const done = (minutes: number) => ({ completed: true, minutes, difficulty: null, notes: '' });

describe('profile', () => {
  it('shows practice stats', async () => {
    const api = createFakeApi({
      scores: { 'w1.s3.tA': 7, 'w1.s3.break': 14, 'w2.s3.break': 22, 'w2.s1.a': 9 },
      sessions: { 'w1.s1': done(50), 'w1.s2': done(40), 'w1.s3': done(60) },
    });
    api.listWeeks.mockImplementation(async () =>
      Array.from({ length: 52 }, (_, i) => ({
        ...fakeWeek(i + 1),
        breakScoreKeys: [`w${i + 1}.s3.break`],
      })),
    );
    renderApp(api, '/profile');

    const highest = await screen.findByRole('region', { name: 'Highest break' });
    expect(within(highest).getByText('22')).toBeTruthy();
    expect(within(highest).getByText('Week 2')).toBeTruthy();
    expect(within(highest).getByText('13')).toBeTruthy();
    expect(
      screen.getByRole('img', { name: 'Best break each week, from 14 in week 1 to 22 in week 2.' }),
    ).toBeTruthy();
    expect(screen.getByText('2.5')).toBeTruthy();
    expect(screen.getByText('1/1')).toBeTruthy();
    expect(screen.getByText('9 of 10')).toBeTruthy();
  });

  it('invites a first break before anything is logged', async () => {
    renderApp(createFakeApi(), '/profile');
    expect(await screen.findByText('Log a break in session 3')).toBeTruthy();
    expect(screen.queryByRole('img', { name: /Best break each week/ })).toBeNull();
  });

  it('goes back to the week it was opened from', async () => {
    renderApp(createFakeApi(), '/weeks/7');
    fireEvent.click(await screen.findByRole('link', { name: 'Your profile and stats' }));
    await screen.findByRole('region', { name: 'Highest break' });

    fireEvent.click(screen.getByRole('link', { name: 'Back' }));
    expect(await screen.findByText('Title of week 7')).toBeTruthy();
  });
});
