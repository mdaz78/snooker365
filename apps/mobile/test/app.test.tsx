import { fireEvent, screen } from '@testing-library/react-native';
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

function openApp({ signedIn }: { signedIn: boolean }) {
  mockApp.auth = createFakeAuth({ signedIn });
  mockApp.api = createFakeApi();
  return renderRouter('./src/app', { initialUrl: '/' });
}

describe('the phone app', () => {
  it('asks a signed-out visitor to sign in with Google, and loads no progress', async () => {
    await openApp({ signedIn: false });

    await fireEvent.press(await screen.findByRole('button', { name: 'Continue with Google' }));
    expect(mockApp.auth.signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Week 1')).toBeTruthy();
  });

  it('shows where a signed-in player is up to', async () => {
    await openApp({ signedIn: true });

    expect(await screen.findByText('Week 1')).toBeTruthy();
    expect(mockApp.api.getProgress).toHaveBeenCalledTimes(1);
  });

  it('switches to Play and back', async () => {
    await openApp({ signedIn: true });

    await fireEvent.press(await screen.findByRole('tab', { name: 'Play' }));
    expect(await screen.findByText(/Games with friends are coming/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Practice' }));
    expect(await screen.findByText('Week 1')).toBeTruthy();
  });

  it('opens the profile and signs out', async () => {
    await openApp({ signedIn: true });

    await fireEvent.press(await screen.findByRole('link', { name: 'Your profile and stats' }));
    expect(await screen.findByRole('header', { name: 'Alice Archer' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(mockApp.auth.signOut).toHaveBeenCalledTimes(1);
  });
});
