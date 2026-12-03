import { newPlayer } from '@snooker365/fakes';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

describe('onboarding', () => {
  it('walks a new player through the app, then asks for their highest break', async () => {
    const api = createFakeApi(newPlayer());
    renderApp(api);

    expect(await screen.findByRole('heading', { name: '52 weeks to a century' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'How a session works' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Play your friends' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('heading', { name: "What's your highest break?" })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Highest break'), { target: { value: '35' } });
    expect(
      screen.getByText('Your break targets start at 35 and build towards a century.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start week 1' }));

    expect(await screen.findByText('Title of week 1')).toBeTruthy();
    await waitFor(() => expect(api.saveHighestBreak).toHaveBeenCalledWith(35));
    expect(api.getWeek).toHaveBeenLastCalledWith(1, 35);
  });

  it('skips straight to the break question, and accepts "not sure"', async () => {
    const api = createFakeApi(newPlayer());
    renderApp(api);

    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    fireEvent.click(screen.getByRole('button', { name: "I'm not sure yet" }));

    expect(await screen.findByText('Title of week 1')).toBeTruthy();
    await waitFor(() => expect(api.saveHighestBreak).toHaveBeenCalledWith(0));
  });

  it('keeps the address, so an invite link opens after onboarding', async () => {
    renderApp(createFakeApi(newPlayer()), '/invite/abc234defg');

    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start week 1' }));

    expect((await screen.findAllByText(/Bob Baker/)).length).toBeGreaterThan(0);
  });

  it('never shows onboarding to a player who has been through it', async () => {
    renderApp(createFakeApi());
    expect(await screen.findByText('Title of week 1')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: '52 weeks to a century' })).toBeNull();
  });

  it('changes the highest break from Profile, and reloads the weeks with it', async () => {
    const api = createFakeApi();
    renderApp(api, '/profile');

    expect(await screen.findByText(/Targets set from a break of/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Change' }));
    fireEvent.click(screen.getByRole('button', { name: 'One more' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(api.saveHighestBreak).toHaveBeenCalledWith(21));
    await waitFor(() => expect(api.listWeeks).toHaveBeenLastCalledWith(21));
  });
});
