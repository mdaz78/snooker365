import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const done = { completed: true, minutes: null, difficulty: null, notes: '' };

describe('home screen', () => {
  it('opens the first unfinished week', async () => {
    const api = createFakeApi({
      scores: {},
      sessions: { 'w1.s1': done, 'w1.s2': done, 'w1.s3': done },
    });
    renderApp(api);

    expect(await screen.findByText('Title of week 2')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Next session.*Learn.*Start/ })).toBeTruthy();
  });

  it('opens any week from the all-weeks sheet', async () => {
    renderApp(createFakeApi());
    fireEvent.click(await screen.findByRole('button', { name: /Week 1 of 52/ }));

    fireEvent.click(screen.getByRole('link', { name: 'Week 13, gate test' }));
    expect(await screen.findByText('Title of week 13')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Week 13, gate test' })).toBeNull();
  });

  it('shows the weekly test result and what to do about it', async () => {
    renderApp(createFakeApi({ scores: { 'w4.s3.tA': 2 }, sessions: {} }), '/weeks/4');

    expect(await screen.findByText('Not yet')).toBeTruthy();
    expect(screen.getByText('Long pot: 6 of 10')).toBeTruthy();
    expect(screen.getByText('Repeat this week before moving on.')).toBeTruthy();
  });

  it('offers to try again when the server cannot be reached', async () => {
    const api = createFakeApi();
    api.getProgress.mockRejectedValueOnce(new TypeError('offline'));
    renderApp(api);

    (await screen.findByRole('button', { name: 'Try again' })).click();
    expect(await screen.findByText('Title of week 1')).toBeTruthy();
  });
});
