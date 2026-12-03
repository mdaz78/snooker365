/**
 * Snooker scoring, shot by shot. A game is its list of shots: replaying them gives the score, so
 * undo is dropping the last shot, and the server and every phone agree by replaying the same list.
 */

export const BALLS = ['red', 'yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const;
export type Ball = (typeof BALLS)[number];

export const BALL_VALUES: Record<Ball, number> = {
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
};

/** The colours in the order they are cleared once the reds are gone. */
export const COLOURS = ['yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const;
export type Colour = (typeof COLOURS)[number];

export const REDS = 15;
export const BEST_OF = [1, 3, 5, 7, 9] as const;
export type BestOf = (typeof BEST_OF)[number];

/** Which of the two players: 0 or 1, in the order the game lists them. */
export type Side = 0 | 1;
export type Pair<T> = [T, T];

export type Shot =
  /** A ball potted by the player at the table. */
  | { type: 'pot'; ball: Ball }
  /** The visit ends without a foul. */
  | { type: 'miss' }
  /** The visit ends with a foul. `redsLost` counts reds that went down in the foul. */
  | { type: 'foul'; points: number; redsLost?: number }
  /** The player at the table concedes the frame. */
  | { type: 'concede' }
  /** Corrects the frame by hand, when a shot was missed or entered wrongly. */
  | { type: 'fix'; scores: Pair<number>; reds: number }
  /** Changes the length of the game, such as turning a single frame into a match. */
  | { type: 'bestOf'; bestOf: BestOf };

export interface FrameState {
  scores: Pair<number>;
  reds: number;
  /** Reds and colours alternate, then the colours go in order, then a tie re-spots the black. */
  phase: 'reds' | 'colours' | 'respot';
  /** After a red, a colour is on. */
  colourOn: boolean;
  /** In the colours phase, the index in `COLOURS` of the ball on. */
  nextColour: number;
  breaker: Side;
  /** The player at the table. */
  striker: Side;
  /** Points in the current visit. */
  currentBreak: number;
  highBreak: Pair<number>;
  winner: Side | null;
}

export interface Break {
  side: Side;
  points: number;
  /** Index of the frame, from 0. */
  frame: number;
}

export interface GameState {
  bestOf: BestOf;
  /** Every frame so far; the last is being played unless the game is over. */
  frames: FrameState[];
  framesWon: Pair<number>;
  winner: Side | null;
  /** Every finished visit that scored, for stats. */
  breaks: Break[];
}

export class ShotError extends Error {}

export const framesToWin = (bestOf: number) => Math.floor(bestOf / 2) + 1;
export const other = (side: Side): Side => (side === 0 ? 1 : 0);
export const isBestOf = (value: unknown): value is BestOf => BEST_OF.includes(value as BestOf);

const newFrame = (breaker: Side): FrameState => ({
  scores: [0, 0],
  reds: REDS,
  phase: 'reds',
  colourOn: false,
  nextColour: 0,
  breaker,
  striker: breaker,
  currentBreak: 0,
  highBreak: [0, 0],
  winner: null,
});

export const startGame = (bestOf: BestOf): GameState => ({
  bestOf,
  frames: [newFrame(0)],
  framesWon: [0, 0],
  winner: null,
  breaks: [],
});

/** The frame being played, or the last one once the game is over. */
export const currentFrame = (game: GameState): FrameState => {
  const frame = game.frames.at(-1);
  if (!frame) throw new Error('A game always has a frame');
  return frame;
};

/** Points still on the table for the player at it. */
export function pointsRemaining(frame: FrameState): number {
  if (frame.winner !== null) return 0;
  if (frame.phase === 'respot') return 7;
  if (frame.phase === 'colours') {
    return COLOURS.slice(frame.nextColour).reduce((sum, ball) => sum + BALL_VALUES[ball], 0);
  }
  return frame.reds * 8 + 27 + (frame.colourOn ? 7 : 0);
}

/** Who is ahead in the frame and by how much, as the TV graphics show it; `null` when level. */
export function frameLead(frame: FrameState): { side: Side; by: number } | null {
  const [a, b] = frame.scores;
  if (a === b) return null;
  return a > b ? { side: 0, by: a - b } : { side: 1, by: b - a };
}

/** How many snookers a player needs before they can win the frame; 0 when they can still win. */
export function snookersRequired(frame: FrameState, side: Side): number {
  const deficit = frame.scores[other(side)] - frame.scores[side] - pointsRemaining(frame);
  return deficit > 0 ? Math.ceil(deficit / 4) : 0;
}

/** The balls the player at the table may pot next. */
export function ballsOn(frame: FrameState): Ball[] {
  if (frame.winner !== null) return [];
  if (frame.phase === 'respot') return ['black'];
  if (frame.phase === 'colours') return [COLOURS[frame.nextColour] ?? 'black'];
  return frame.colourOn ? [...COLOURS] : ['red'];
}

/** The fewest points a foul can give away: four, or the value of the ball on. */
export const minimumFoul = (frame: FrameState) => {
  const [ball] = ballsOn(frame);
  return frame.phase === 'reds' || !ball ? 4 : Math.max(4, BALL_VALUES[ball]);
};

/** Applies one shot to a copy of the game. Throws `ShotError` for a shot that cannot happen. */
export function applyShot(previous: GameState, shot: Shot): GameState {
  const game = copy(previous);

  if (shot.type === 'bestOf') {
    changeLength(game, shot.bestOf);
    return game;
  }
  if (game.winner !== null) throw new ShotError('The game is over');
  const frame = currentFrame(game);
  const index = game.frames.length - 1;

  const endVisit = () => {
    if (frame.currentBreak > 0) {
      game.breaks.push({ side: frame.striker, points: frame.currentBreak, frame: index });
      frame.highBreak[frame.striker] = Math.max(frame.highBreak[frame.striker], frame.currentBreak);
    }
    frame.currentBreak = 0;
  };
  const nextVisit = () => {
    endVisit();
    frame.striker = other(frame.striker);
    if (frame.colourOn && frame.reds === 0) toColours(frame);
    frame.colourOn = false;
  };
  const finishFrame = (winner: Side) => {
    endVisit();
    frame.winner = winner;
    game.framesWon[winner] += 1;
    if (game.framesWon[winner] >= framesToWin(game.bestOf)) game.winner = winner;
    else game.frames.push(newFrame(other(frame.breaker)));
  };
  const score = (side: Side, points: number) => {
    frame.scores[side] += points;
  };

  switch (shot.type) {
    case 'pot': {
      if (!ballsOn(frame).includes(shot.ball)) {
        throw new ShotError(`The ${shot.ball} is not on`);
      }
      const points = BALL_VALUES[shot.ball];
      score(frame.striker, points);
      frame.currentBreak += points;
      if (frame.phase === 'reds') {
        if (shot.ball === 'red') {
          frame.reds -= 1;
          frame.colourOn = true;
        } else {
          frame.colourOn = false;
          if (frame.reds === 0) toColours(frame);
        }
      } else if (frame.phase === 'colours') {
        frame.nextColour += 1;
        if (frame.nextColour === COLOURS.length) {
          const [a, b] = frame.scores;
          if (a === b) frame.phase = 'respot';
          else finishFrame(a > b ? 0 : 1);
        }
      } else {
        finishFrame(frame.striker);
      }
      break;
    }

    case 'miss':
      nextVisit();
      break;

    case 'foul': {
      const { points, redsLost = 0 } = shot;
      if (!Number.isInteger(points) || points < minimumFoul(frame) || points > 7) {
        throw new ShotError(`A foul here is worth ${minimumFoul(frame)} to 7 points`);
      }
      if (!Number.isInteger(redsLost) || redsLost < 0 || redsLost > frame.reds) {
        throw new ShotError('More reds went down than are on the table');
      }
      const opponent = other(frame.striker);
      score(opponent, points);
      frame.reds -= redsLost;
      if (frame.phase === 'respot') {
        endVisit();
        finishFrame(opponent);
        break;
      }
      nextVisit();
      if (frame.phase === 'reds' && frame.reds === 0 && !frame.colourOn) toColours(frame);
      break;
    }

    case 'concede':
      finishFrame(other(frame.striker));
      break;

    case 'fix': {
      const [a, b] = shot.scores;
      const valid = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;
      if (!valid(a, 999) || !valid(b, 999) || !valid(shot.reds, REDS)) {
        throw new ShotError('Scores are 0 to 999 and reds 0 to 15');
      }
      endVisit();
      frame.scores = [a, b];
      frame.reds = shot.reds;
      frame.colourOn = false;
      if (shot.reds > 0) frame.phase = 'reds';
      else if (frame.phase === 'reds') toColours(frame);
      break;
    }
  }
  return game;
}

const copy = (game: GameState): GameState => ({
  ...game,
  frames: game.frames.map((frame) => ({
    ...frame,
    scores: [...frame.scores],
    highBreak: [...frame.highBreak],
  })),
  framesWon: [...game.framesWon],
  breaks: [...game.breaks],
});

function toColours(frame: FrameState) {
  frame.phase = 'colours';
  frame.colourOn = false;
  frame.nextColour = 0;
}

/** A longer game carries on from where it stopped; a shorter one may end at once. */
function changeLength(game: GameState, bestOf: BestOf) {
  if (!isBestOf(bestOf)) throw new ShotError('Best of 1, 3, 5, 7 or 9');
  const need = framesToWin(bestOf);
  if (Math.max(...game.framesWon) > need) {
    throw new ShotError('Someone has already won more frames than that');
  }
  game.bestOf = bestOf;
  const frame = currentFrame(game);
  if (game.winner !== null && game.framesWon[game.winner] < need) {
    game.winner = null;
    game.frames.push(newFrame(other(frame.breaker)));
  } else if (game.winner === null) {
    const leader: Side = game.framesWon[0] >= game.framesWon[1] ? 0 : 1;
    if (game.framesWon[leader] >= need) {
      // The frame just set up has not been played, so it goes.
      game.frames.pop();
      game.winner = leader;
    }
  }
}

/** The game after every shot, from the start. */
export function replay(bestOf: BestOf, shots: readonly Shot[]): GameState {
  return shots.reduce(applyShot, startGame(bestOf));
}

/** Each player's highest break in the game. */
export const highBreaks = (game: GameState): Pair<number> => [
  Math.max(0, ...game.breaks.filter((b) => b.side === 0).map((b) => b.points)),
  Math.max(0, ...game.breaks.filter((b) => b.side === 1).map((b) => b.points)),
];
