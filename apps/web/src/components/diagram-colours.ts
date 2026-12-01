/** How this client paints the diagrams the API describes. */
import type { BallColour, Tone } from '@snooker365/shared';

export const TONE_COLOURS: Record<Tone, string> = {
  cueBall: '#ffffff',
  objectBall: '#f2c14e',
  result: '#7cc4ff',
  cueStick: '#d9b98a',
};

export const BALL_COLOURS: Record<BallColour, string> = {
  white: '#ffffff',
  red: '#c8252c',
  yellow: '#f5d328',
  green: '#1e9e4a',
  brown: '#7a4a22',
  blue: '#1f5fd1',
  pink: '#f28cb1',
  black: '#111111',
};
