import { newPlayer } from '@snooker365/fakes';
import { emptyProgress, type Progress } from '@snooker365/shared';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { createFakeApi, createFakeAuth } from './fakes.ts';

// The real app, with the server and Google replaced.
// Jest allows a mock to use outside variables only when their names start with "mock".
const mockApp = { auth: createFakeAuth(), api: createFakeApi() };
jest.mock('../src/lib/auth-client.ts', () => ({
  get authClient() {
    return mockApp.auth;
  },
}));
jest.mock('../src/lib/api.ts', () => ({
  get api() {
    return mockApp.api;
  },
}));

// jest-expo's stand-in for the network listener returns nothing to remove.
jest.mock('expo-network', () => ({ addNetworkStateListener: () => ({ remove() {} }) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(async () => {}),
  deactivateKeepAwake: jest.fn(async () => {}),
}));

function openApp({
  signedIn = true,
  progress = emptyProgress(),
  at = '/',
}: { signedIn?: boolean; progress?: Progress; at?: string } = {}) {
  mockApp.auth = createFakeAuth({ signedIn });
  mockApp.api = createFakeApi(progress);
  return renderRouter('./src/app', { initialUrl: at });
}

/** A session marked done, with nothing else entered. */
const done = { completed: true, minutes: null, difficulty: null, notes: '' };

/** Lets the save queue send what it holds. */
const settle = () => act(async () => jest.runOnlyPendingTimers());

describe('the phone app', () => {
  it('asks a signed-out visitor to sign in with Google, then opens their week', async () => {
    await openApp({ signedIn: false });

    await fireEvent.press(await screen.findByRole('button', { name: 'Continue with Google' }));
    expect(mockApp.auth.signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Title of week 1')).toBeTruthy();
  });

  it('opens the first unfinished week', async () => {
    const progress = emptyProgress();
    for (const id of ['s1', 's2', 's3']) progress.sessions[`w1.${id}`] = { ...done, minutes: null };
    const app = await openApp({ progress });

    expect(await screen.findByText('Title of week 2')).toBeTruthy();
    expect(app.getPathname()).toBe('/weeks/2');
    expect(mockApp.api.getProgress).toHaveBeenCalledTimes(1);
  });

  it('moves to another week from the list of all weeks', async () => {
    const app = await openApp();

    await fireEvent.press(
      await screen.findByRole('button', { name: /Week 1 of 52\. Show all weeks/ }),
    );
    await fireEvent.press(await screen.findByRole('link', { name: 'Week 13, gate test' }));

    expect(await screen.findByText('Title of week 13')).toBeTruthy();
    expect(app.getPathname()).toBe('/weeks/13');
  });

  it('runs a session: scores each drill, then saves how it went', async () => {
    const app = await openApp();

    await fireEvent.press(await screen.findByRole('link', { name: /Next session, Learn/ }));
    expect(await screen.findByRole('header', { name: 'Warm-up' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Add one' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add one' }));
    await settle();
    await waitFor(() => expect(mockApp.api.saveScore).toHaveBeenLastCalledWith(1, 's1', 'warm', 2));

    await fireEvent.press(screen.getByRole('button', { name: 'Next drill' }));
    expect(await screen.findByRole('header', { name: 'Long pot' })).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Pots made, out of 10'), '7');
    await fireEvent.press(screen.getByRole('button', { name: 'Finish session' }));

    expect(await screen.findByText('How was it?')).toBeTruthy();
    expect(screen.getByText('2 of 10')).toBeTruthy();
    expect(screen.getByText('7 of 10')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Minutes taken'), '35');
    await fireEvent.press(screen.getByRole('button', { name: 'Just right' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save session' }));
    await settle();

    await waitFor(() =>
      expect(mockApp.api.saveSessionLog).toHaveBeenCalledWith(1, 's1', {
        completed: true,
        minutes: 35,
        difficulty: 'Just right',
        notes: '',
      }),
    );
    expect(app.getPathname()).toBe('/weeks/1');
    expect(await screen.findByRole('link', { name: /Next session, Drill/ })).toBeTruthy();
  });

  it('plays a tutorial video inside the app only once it is tapped', async () => {
    await openApp({ at: '/weeks/1/sessions/s1/drills/1' });

    const play = await screen.findByRole('button', { name: 'Play tutorial: A lesson' });
    expect(screen.queryByTestId('video-player')).toBeNull();
    await fireEvent.press(play);

    const player = await screen.findByTestId('video-player');
    expect(player.props.source.html).toContain('youtube-nocookie.com/embed/abcdefghijk');
    expect(screen.getByRole('link', { name: 'Open on YouTube: A lesson' })).toBeTruthy();
  });

  it('walks a new player through onboarding, then saves their highest break', async () => {
    await openApp({ progress: newPlayer() });

    expect(await screen.findByRole('header', { name: '52 weeks to a century' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('header', { name: 'How a session works' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));

    expect(screen.getByRole('header', { name: "What's your highest break?" })).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Highest break'), '35');
    expect(
      screen.getByText('Your break targets start at 35 and build towards a century.'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Start week 1' }));
    await settle();

    expect(await screen.findByText('Title of week 1')).toBeTruthy();
    await waitFor(() => expect(mockApp.api.saveHighestBreak).toHaveBeenCalledWith(35));
    expect(mockApp.api.getWeek).toHaveBeenLastCalledWith(1, 35);
  });

  it('changes the highest break from Profile', async () => {
    await openApp({ at: '/profile' });

    await fireEvent.press(await screen.findByRole('button', { name: 'Change' }));
    await fireEvent.press(screen.getByRole('button', { name: 'One more' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await settle();

    await waitFor(() => expect(mockApp.api.saveHighestBreak).toHaveBeenCalledWith(21));
  });

  it('copies the results and resets a week only on the second tap', async () => {
    const progress = emptyProgress();
    progress.scores['w1.s1.warm'] = 4;
    await openApp({ progress, at: '/weeks/1/results' });

    expect(await screen.findByText(/Warm-up/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Copy results' }));
    expect(await screen.findByText('Copied.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Reset week 1 only' }));
    expect(mockApp.api.resetWeek).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Tap again to erase week 1' }));
    await settle();
    await waitFor(() => expect(mockApp.api.resetWeek).toHaveBeenCalledWith(1));
  });

  it('switches to Play and back', async () => {
    await openApp();

    await fireEvent.press(await screen.findByRole('tab', { name: 'Play' }));
    expect(await screen.findByRole('button', { name: 'Invite a friend' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Practice' }));
    expect(await screen.findByText('Title of week 1')).toBeTruthy();
  });

  it('opens the profile with practice stats, and signs out', async () => {
    const progress = emptyProgress();
    progress.sessions['w1.s1'] = { ...done, minutes: 90 };
    await openApp({ progress });

    await fireEvent.press(await screen.findByRole('link', { name: 'Your profile and stats' }));
    expect(await screen.findByRole('header', { name: 'Alice Archer' })).toBeTruthy();
    expect(await screen.findByLabelText('Hours: 1.5')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(mockApp.auth.signOut).toHaveBeenCalledTimes(1);
  });
});
