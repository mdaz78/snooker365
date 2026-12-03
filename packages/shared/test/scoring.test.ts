import { describe, expect, it } from 'vitest';
import {
  applyShot,
  ballsOn,
  currentFrame,
  highBreaks,
  minimumFoul,
  pointsRemaining,
  replay,
  frameLead,
  snookersRequired,
  ShotError,
  type Ball,
  type Shot,
} from '../src/index.ts';

const pot = (ball: Ball): Shot => ({ type: 'pot', ball });
const miss: Shot = { type: 'miss' };
/** Every red with a black, then the colours: a maximum 147. */
const maximum: Shot[] = [
  ...Array.from({ length: 15 }, () => [pot('red'), pot('black')]).flat(),
  ...(['yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const).map(pot),
];

describe('scoring a frame', () => {
  it('starts with 147 on the table and a red on', () => {
    const frame = currentFrame(replay(1, []));
    expect(pointsRemaining(frame)).toBe(147);
    expect(ballsOn(frame)).toEqual(['red']);
    expect(frame.striker).toBe(0);
  });

  it('alternates reds and colours, and the colour stays on the table', () => {
    const game = replay(1, [pot('red'), pot('blue'), pot('red')]);
    const frame = currentFrame(game);
    expect(frame.scores).toEqual([7, 0]);
    expect(frame.reds).toBe(13);
    expect(frame.currentBreak).toBe(7);
    expect(ballsOn(frame)).toEqual(['yellow', 'green', 'brown', 'blue', 'pink', 'black']);
    expect(pointsRemaining(frame)).toBe(13 * 8 + 27 + 7);
  });

  it('refuses a ball that is not on', () => {
    expect(() => replay(1, [pot('black')])).toThrow(ShotError);
    expect(() => replay(1, [pot('red'), pot('red')])).toThrow('The red is not on');
  });

  it('passes the table on a miss and keeps the break', () => {
    const game = replay(1, [pot('red'), pot('pink'), miss]);
    const frame = currentFrame(game);
    expect(frame.striker).toBe(1);
    expect(frame.currentBreak).toBe(0);
    expect(game.breaks).toEqual([{ side: 0, points: 7, frame: 0 }]);
  });

  it('scores a maximum and ends the frame on the black', () => {
    const game = replay(1, maximum);
    expect(game.winner).toBe(0);
    expect(currentFrame(game).scores).toEqual([147, 0]);
    expect(highBreaks(game)).toEqual([147, 0]);
  });

  it('clears the colours in order after the last red', () => {
    const lastRed = [...Array.from({ length: 15 }, () => [pot('red'), pot('yellow')]).flat()];
    const frame = currentFrame(replay(1, lastRed));
    expect(frame.phase).toBe('colours');
    expect(ballsOn(frame)).toEqual(['yellow']);
    expect(pointsRemaining(frame)).toBe(27);
  });

  it('goes to the colours when the visit after the last red ends', () => {
    const shots = [...Array.from({ length: 14 }, () => [pot('red'), pot('yellow')]).flat()];
    const frame = currentFrame(replay(1, [...shots, pot('red'), miss]));
    expect(frame.phase).toBe('colours');
    expect(frame.striker).toBe(1);
  });

  it('gives foul points to the opponent and passes the table', () => {
    const game = replay(1, [pot('red'), { type: 'foul', points: 4, redsLost: 2 }]);
    const frame = currentFrame(game);
    expect(frame.scores).toEqual([1, 4]);
    expect(frame.reds).toBe(12);
    expect(frame.striker).toBe(1);
  });

  it('values a foul at least as the ball on', () => {
    const toPink = [
      ...Array.from({ length: 15 }, () => [pot('red'), pot('black')]).flat(),
      ...(['yellow', 'green', 'brown', 'blue'] as const).map(pot),
    ];
    const frame = currentFrame(replay(1, toPink));
    expect(minimumFoul(frame)).toBe(6);
    expect(() => applyShot(replay(1, toPink), { type: 'foul', points: 4 })).toThrow(ShotError);
  });

  it('re-spots the black on a tie, and the next score wins', () => {
    const tie: Shot[] = [
      { type: 'fix', scores: [80, 53], reds: 0 },
      miss,
      ...(['yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const).map(pot),
    ];
    const tied = replay(1, tie);
    expect(currentFrame(tied).phase).toBe('respot');
    expect(currentFrame(tied).scores).toEqual([80, 80]);
    expect(ballsOn(currentFrame(tied))).toEqual(['black']);
    expect(replay(1, [...tie, pot('black')]).winner).toBe(1);
    expect(replay(1, [...tie, { type: 'foul', points: 7 }]).winner).toBe(0);
  });

  it('counts the snookers a player needs', () => {
    const shots = [
      ...Array.from({ length: 15 }, () => [pot('red'), pot('black')]).flat(),
      pot('yellow'),
      miss,
    ];
    const frame = currentFrame(replay(1, shots));
    // 122 against 0 with 25 left: 97 more than is on the table, so 25 snookers of 4.
    expect(snookersRequired(frame, 1)).toBe(25);
    expect(snookersRequired(frame, 0)).toBe(0);
  });

  it('says who is ahead and by how much', () => {
    expect(frameLead(currentFrame(replay(1, [])))).toBeNull();
    expect(frameLead(currentFrame(replay(1, [pot('red'), pot('black')])))).toEqual({
      side: 0,
      by: 8,
    });
    expect(frameLead(currentFrame(replay(1, [miss, pot('red')])))).toEqual({ side: 1, by: 1 });
  });

  it('lets the player at the table concede', () => {
    const game = replay(1, [pot('red'), miss, { type: 'concede' }]);
    expect(game.winner).toBe(0);
  });

  it('fixes the score by hand', () => {
    const game = replay(1, [pot('red'), { type: 'fix', scores: [30, 12], reds: 9 }]);
    const frame = currentFrame(game);
    expect(frame.scores).toEqual([30, 12]);
    expect(frame.reds).toBe(9);
    expect(ballsOn(frame)).toEqual(['red']);
    expect(() => applyShot(game, { type: 'fix', scores: [-1, 0], reds: 3 })).toThrow(ShotError);
  });
});

describe('a match', () => {
  // Player 0 scores, then player 1, at the table, concedes.
  const winFrame: Shot[] = [pot('red'), miss, { type: 'concede' }];

  it('alternates the break and ends when a player has enough frames', () => {
    let game = replay(3, winFrame);
    expect(game.framesWon).toEqual([1, 0]);
    expect(currentFrame(game).striker).toBe(1);
    // Player 1 breaks frame two; player 0 concedes it.
    game = replay(3, [...winFrame, miss, { type: 'concede' }]);
    expect(game.framesWon).toEqual([1, 1]);
    expect(game.winner).toBeNull();
    game = replay(3, [...winFrame, miss, { type: 'concede' }, { type: 'concede' }]);
    expect(game.framesWon).toEqual([1, 2]);
    expect(game.winner).toBe(1);
  });

  it('refuses shots once the game is over', () => {
    expect(() => replay(1, [...winFrame, pot('red')])).toThrow('The game is over');
  });

  it('turns a finished frame into a match, and back', () => {
    const longer = replay(1, [...winFrame, { type: 'bestOf', bestOf: 3 }]);
    expect(longer.winner).toBeNull();
    expect(longer.frames).toHaveLength(2);

    const shorter = replay(3, [...winFrame, { type: 'bestOf', bestOf: 1 }]);
    expect(shorter.winner).toBe(0);
    expect(shorter.frames).toHaveLength(1);
  });
});
