import { BOB, CARA, DAN } from '@snooker365/fakes';
import { emptyProgress, type Player } from '@snooker365/shared';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as Clipboard from 'expo-clipboard';
import { createFakeApi, createFakeAuth } from './fakes.ts';

// The real app, with the server and Google replaced. See app.test.tsx.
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
jest.mock('expo-network', () => ({ addNetworkStateListener: () => ({ remove() {} }) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));

type Api = ReturnType<typeof createFakeApi>;

function openApp({
  at,
  friends = [],
  prepare,
}: {
  at: string;
  friends?: Player[];
  /** Puts games in place before the app opens. */
  prepare?: (api: Api) => void | Promise<void>;
}) {
  mockApp.auth = createFakeAuth();
  mockApp.api = createFakeApi(emptyProgress(), friends);
  return (async () => {
    await prepare?.(mockApp.api);
    return renderRouter('./src/app', { initialUrl: at });
  })();
}

const press = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

describe('Play on the phone', () => {
  it('asks a player with no friends to invite one, with a code to scan and a link to copy', async () => {
    await openApp({ at: '/play' });

    await fireEvent.press(await screen.findByRole('button', { name: 'Invite a friend' }));
    expect(await screen.findByLabelText('QR code for your invite link')).toBeTruthy();
    await press('Copy link');
    expect(await screen.findByText('Link copied.')).toBeTruthy();
    expect(jest.mocked(Clipboard.setStringAsync)).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/snooker365\.vercel\.app\/invite\/\w+$/),
    );
  });

  it('removes a friend only on the second tap', async () => {
    await openApp({ at: '/play/friends', friends: [BOB] });

    await press('Remove Bob Baker');
    expect(mockApp.api.removeFriend).not.toHaveBeenCalled();
    await press('Remove');
    await waitFor(() => expect(mockApp.api.removeFriend).toHaveBeenCalledWith(BOB.id));
  });

  it('starts a frame, chosen by the player, then scores pots, a miss and a concession', async () => {
    const app = await openApp({ at: '/play', friends: [BOB] });

    await press('New game');
    expect(screen.getByRole('button', { name: 'Start game' })).toBeDisabled();
    await press('Bob');
    // Nothing is chosen for them.
    expect(screen.getByRole('button', { name: 'Match' })).not.toBeSelected();
    await press('Single frame');
    expect(screen.getByText('You to break. About 25 min.')).toBeTruthy();
    await press('Start game');

    await press('Red, 15 left');
    await press('Black, 7');
    expect(await screen.findByLabelText('Alice Archer: 8, at the table')).toBeTruthy();
    expect(screen.getByLabelText('Break: 8')).toBeTruthy();
    await press('Miss. Bob to play');
    expect(await screen.findByLabelText('Bob Baker: 0, at the table')).toBeTruthy();

    await press('More');
    await press('Bob concedes the frame');
    await press('Tap again: Bob concedes');
    expect(await screen.findByRole('header', { name: 'Alice Archer wins' })).toBeTruthy();
    await waitFor(() => expect(mockApp.api.addShot).toHaveBeenCalledTimes(4));

    await press('Back to Play');
    expect(app.getPathname()).toBe('/play');
    expect(await screen.findByRole('link', { name: /Won against Bob/ })).toBeTruthy();
  });

  it('records a foul and fixes the score by hand', async () => {
    await openApp({ at: '/play/games/g1', prepare: (api) => api.seedGame({ id: 'g1' }) });

    await press('Foul');
    await press('4 points');
    expect(await screen.findByLabelText(/^Bob Baker: 4/)).toBeTruthy();
    expect(screen.getByLabelText('Bob Baker ahead by 4')).toBeTruthy();
    expect(screen.getByLabelText('Remaining: 147')).toBeTruthy();

    await press('More');
    await press('Fix the score');
    await fireEvent.changeText(screen.getByLabelText('Reds left'), '9');
    await press('Save score');
    expect(await screen.findByRole('button', { name: 'Red, 9 left' })).toBeTruthy();
  });

  it('stops and deletes a game started by mistake, on the second tap', async () => {
    await openApp({ at: '/play/games/g1', prepare: (api) => api.seedGame({ id: 'g1' }) });

    await press('More');
    await press('Stop and delete the match');
    expect(mockApp.api.deleteGame).not.toHaveBeenCalled();
    await press('Tap again to delete it for both players');

    await waitFor(() => expect(mockApp.api.deleteGame).toHaveBeenCalledWith('g1'));
    expect((await mockApp.api.listGames()).live).toEqual([]);
  });

  it('shows a watcher the score without the controls', async () => {
    await openApp({
      at: '/play/games/g1',
      prepare: (api) => api.seedGame({ id: 'g1', scorerId: BOB.id, players: [BOB, mockMe()] }),
    });

    expect(await screen.findByText('Bob Baker is scoring.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Red/ })).toBeNull();
  });

  it('leads back to a live game from other screens', async () => {
    const app = await openApp({
      at: '/weeks/1',
      prepare: (api) => api.seedGame({ id: 'g1', shots: [{ type: 'pot', ball: 'red' }] }),
    });

    await fireEvent.press(await screen.findByRole('link', { name: /Back to the game/ }));
    expect(await screen.findByLabelText('Alice Archer: 1, at the table')).toBeTruthy();
    expect(app.getPathname()).toBe('/play/games/g1');
  });

  it('makes a round robin draw and starts its first match', async () => {
    const app = await openApp({ at: '/play', friends: [BOB, CARA, DAN] });

    await press('New game');
    await press('Bob');
    await press('Cara');
    await press('Dan');
    await press('Round robin');
    await press('Single frames');
    expect(screen.getByText(/The draw is random\. 6 matches over 3 rounds\./)).toBeTruthy();
    await press('Make the draw');

    expect(await screen.findByLabelText('Table')).toBeTruthy();
    expect(app.getPathname()).toBe('/play/competitions/comp-1');
    await press('Play Alice against Dan');
    await waitFor(() => expect(mockApp.api.startFixture).toHaveBeenCalledWith('comp-1', 'r1-1'));
    expect(await screen.findByRole('button', { name: 'Red, 15 left' })).toBeTruthy();
  });

  it('shows the Matches tab on the profile', async () => {
    await openApp({ at: '/profile' });

    await fireEvent.press(await screen.findByRole('tab', { name: 'Matches' }));
    expect(
      await screen.findByText('Your record starts with your first game against a friend.'),
    ).toBeTruthy();
  });

  it('accepts an invite', async () => {
    const app = await openApp({ at: '/invite/abc234defg' });

    await press('Add Bob Baker');
    await waitFor(() => expect(mockApp.api.acceptInvite).toHaveBeenCalledWith('abc234defg'));
    await act(async () => {});
    expect(app.getPathname()).toBe('/play');
  });
});

/** The signed-in player, as the fake server knows her. */
function mockMe(): Player {
  return { id: 'alice', name: 'Alice Archer', image: null };
}
