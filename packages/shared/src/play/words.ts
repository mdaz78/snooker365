/** How Play describes lengths, formats and rounds, the same in the web and phone apps. */
import { FORMAT_NAMES, planCompetition, type Format } from './competitions.ts';
import { framesToWin, type BestOf } from './scoring.ts';

/** A frame takes about this long between club players. */
export const MINUTES_PER_FRAME = 25;

const hours = (minutes: number) => Math.round((minutes / 60) * 2) / 2;

export const duration = (minutes: number) => {
  if (minutes < 60) return `${Math.round(minutes / 5) * 5} min`;
  const h = hours(minutes);
  return `${h} hour${h === 1 ? '' : 's'}`;
};

/** Such as "1.5 to 2 hours", or one length when both ends round the same. */
export const durationRange = (least: number, most: number) => {
  if (least < 60 || duration(least) === duration(most)) return duration(most);
  return `${hours(least)} to ${duration(most)}`;
};

/** What a new game can be: a plain game between two, or a competition. */
export type GameChoice = 'frame' | 'match' | Format;

export const choiceName = (choice: GameChoice) =>
  choice === 'frame' ? 'Single frame' : choice === 'match' ? 'Match' : FORMAT_NAMES[choice];

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What the chosen format means, worked out for the player. */
export function describeChoice(
  choice: GameChoice,
  players: number,
  bestOf: BestOf,
  breaker: string,
) {
  if (choice === 'frame') return `${breaker} to break. About ${duration(MINUTES_PER_FRAME)}.`;
  if (choice === 'match') {
    const least = framesToWin(bestOf);
    return `${breaker} to break. First to ${least} frames, about ${durationRange(least * MINUTES_PER_FRAME, bestOf * MINUTES_PER_FRAME)}.`;
  }
  if (choice === 'tally') {
    return 'Play as many frames as you like, against anyone here. The table keeps count.';
  }
  const plan = planCompetition(choice, players, bestOf);
  const time = durationRange(
    plan.frames[0] * MINUTES_PER_FRAME,
    plan.frames[1] * MINUTES_PER_FRAME,
  );
  const parts = [
    choice === 'groups'
      ? `Groups of ${plan.groups.join(' and ')}, top two go through.`
      : 'The draw is random.',
    `${plural(plan.matches, 'match', 'matches')} over ${plural(plan.rounds, 'round')}${plan.byes ? `, ${plural(plan.byes, 'bye')}` : ''}.`,
    `About ${time} on one table.`,
  ];
  return parts.join(' ');
}

/** Knockout rounds are named from the final backwards. */
export function roundName(round: number, rounds: number) {
  const fromEnd = rounds - round;
  return fromEnd === 0
    ? 'Final'
    : fromEnd === 1
      ? 'Semi-finals'
      : fromEnd === 2
        ? 'Quarter-finals'
        : `Round ${round}`;
}
