import { emptyProgress } from '@snooker365/shared';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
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

function openApp(at: string, auth = createFakeAuth()) {
  mockApp.auth = auth;
  mockApp.api = createFakeApi(emptyProgress());
  return renderRouter('./src/app', { initialUrl: at });
}

const press = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

describe('guests on the phone', () => {
  it('can try the app without an account', async () => {
    const auth = createFakeAuth({ signedIn: false });
    await openApp('/', auth);

    await press('Try it first, without an account');

    expect(auth.signInAsGuest).toHaveBeenCalled();
    expect(await screen.findByRole('link', { name: 'Your profile and stats' })).toBeTruthy();
  });

  it('are asked to sign in from Profile, and leaving takes a second tap', async () => {
    const auth = createFakeAuth({ guest: true });
    await openApp('/profile', auth);

    expect(await screen.findByText("You're trying it as a guest")).toBeTruthy();
    await press('Leave guest mode');
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Leave and lose progress' })).toBeTruthy();

    // Signing in ends guest mode, so the offer goes.
    await press('Continue with Google');
    expect(auth.signInWithGoogle).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("You're trying it as a guest")).toBeNull());
  });

  it('add someone without the app by name and start a game with them', async () => {
    await openApp('/play');

    await press('New game');
    fireEvent.changeText(await screen.findByLabelText('Playing someone without the app?'), 'Dave');
    await press('Add');
    await waitFor(() => expect(mockApp.api.addGuest).toHaveBeenCalledWith('Dave'));
    await press('Single frame');
    await press('Start game');

    await waitFor(() =>
      expect(mockApp.api.createGame).toHaveBeenCalledWith({
        playerIds: ['alice', 'guest-1'],
        bestOf: 1,
      }),
    );
  });

  it('take over the games someone scored for them', async () => {
    await openApp('/claim/claim1');

    await press('These games are mine');
    await waitFor(() => expect(mockApp.api.acceptClaim).toHaveBeenCalledWith('claim1'));
  });
});
