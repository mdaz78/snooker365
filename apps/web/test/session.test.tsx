import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetCountdowns } from '../src/state/use-countdown.ts';
import { createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const FIRST_DRILL = '/weeks/2/sessions/s1/drills/1';

afterEach(() => {
  vi.useRealTimers();
  forgetCountdowns('');
});

describe('a session', () => {
  it('is worked through drill by drill and then saved', async () => {
    const api = createFakeApi();
    renderApp(api, FIRST_DRILL);
    await screen.findByRole('heading', { name: 'Warm-up' });

    press('Add one');
    press('Add one');
    press('Next drill');
    fireEvent.change(await screen.findByLabelText('Pots made, out of 10'), {
      target: { value: '99' },
    });
    press('Finish session');

    expect(await screen.findByText('2 of 10')).toBeTruthy();
    expect(screen.getByText('10 of 10')).toBeTruthy();
    press('Just right');
    fireEvent.change(screen.getByLabelText('Minutes it really took'), { target: { value: '48' } });
    press('Save session');

    expect(await screen.findByRole('img', { name: '1 of 3 sessions done' })).toBeTruthy();
    await vi.waitFor(() =>
      expect(api.saveSessionLog).toHaveBeenCalledWith(2, 's1', {
        completed: true,
        minutes: 48,
        difficulty: 'Just right',
        notes: '',
      }),
    );
    expect(api.saveScore.mock.calls).toEqual([
      [2, 's1', 'warm', 1],
      [2, 's1', 'warm', 2],
      [2, 's1', 'a', 10],
    ]);
  });

  it('keeps an unsent score and sends it again on request', async () => {
    const api = createFakeApi();
    api.saveScore.mockRejectedValueOnce(new TypeError('offline'));
    renderApp(api, FIRST_DRILL);
    await screen.findByRole('heading', { name: 'Warm-up' });

    press('Add one');
    fireEvent.click(await screen.findByRole('button', { name: 'Save again' }));

    await vi.waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(api.saveScore).toHaveBeenCalledTimes(2);
  });

  it('times a drill and remembers the time left', async () => {
    renderApp(createFakeApi(), FIRST_DRILL);
    await screen.findByRole('heading', { name: 'Warm-up' });
    vi.useFakeTimers();

    press('Start');
    act(() => void vi.advanceTimersByTime(61_000));
    expect(screen.getByRole('timer').textContent).toBe('8:59');

    press('Pause');
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByRole('timer').textContent).toBe('8:59');
    vi.useRealTimers();

    press('Next drill');
    await screen.findByRole('heading', { name: 'Long pot' });
    press('Back');
    await screen.findByRole('heading', { name: 'Warm-up' });
    expect(screen.getByRole('timer').textContent).toBe('8:59');
  });

  it('goes back to the week from the first drill', async () => {
    renderApp(createFakeApi(), FIRST_DRILL);
    await screen.findByRole('heading', { name: 'Warm-up' });

    press('Back');
    expect(await screen.findByText('Title of week 2')).toBeTruthy();
  });

  it('returns to the week for a drill that does not exist', async () => {
    renderApp(createFakeApi(), '/weeks/2/sessions/s1/drills/9');
    expect(await screen.findByText('Title of week 2')).toBeTruthy();
  });
});
