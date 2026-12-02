/** A player's record in finished games: results, frames, breaks, form and head to head. */
import { summarise, type Game, type GameSummary } from './games.ts';
import type { Player } from './players.ts';
import { replay } from './scoring.ts';

export const MATCH_BREAK_MILESTONES = [20, 30, 50, 70, 100] as const;

export interface HeadToHead {
  opponent: Player;
  won: number;
  lost: number;
}

export interface MatchStats {
  played: number;
  won: number;
  framesWon: number;
  framesLost: number;
  /** The highest break made in any game, finished or not. */
  highBreak: number;
  /** How many breaks reached each of `MATCH_BREAK_MILESTONES`. */
  breakMilestones: { min: number; count: number }[];
  /** The last five results, newest first. */
  form: ('won' | 'lost')[];
  /** Opponents, most played first. */
  headToHead: HeadToHead[];
  /** Finished games, newest first. */
  history: GameSummary[];
}

export const FORM_LENGTH = 5;

/** Works out `playerId`'s record from games they played in; others are ignored. */
export function matchStats(playerId: string, games: readonly Game[]): MatchStats {
  const stats: MatchStats = {
    played: 0,
    won: 0,
    framesWon: 0,
    framesLost: 0,
    highBreak: 0,
    breakMilestones: MATCH_BREAK_MILESTONES.map((min) => ({ min, count: 0 })),
    form: [],
    headToHead: [],
    history: [],
  };
  const rivals = new Map<string, HeadToHead>();

  const newestFirst = [...games].sort((a, b) => b.updatedAt - a.updatedAt);
  for (const game of newestFirst) {
    const side = game.players.findIndex((p) => p.id === playerId);
    if (side < 0) continue;
    const state = replay(game.bestOf, game.shots);
    for (const { side: by, points } of state.breaks) {
      if (by !== side) continue;
      stats.highBreak = Math.max(stats.highBreak, points);
      for (const milestone of stats.breakMilestones) {
        if (points >= milestone.min) milestone.count += 1;
      }
    }
    if (state.winner === null) continue;

    const won = state.winner === side;
    const opponent = game.players[side === 0 ? 1 : 0];
    stats.played += 1;
    if (won) stats.won += 1;
    stats.framesWon += state.framesWon[side as 0 | 1];
    stats.framesLost += state.framesWon[side === 0 ? 1 : 0];
    if (stats.form.length < FORM_LENGTH) stats.form.push(won ? 'won' : 'lost');
    const rival = rivals.get(opponent.id) ?? { opponent, won: 0, lost: 0 };
    if (won) rival.won += 1;
    else rival.lost += 1;
    rivals.set(opponent.id, rival);
    stats.history.push(summarise(game));
  }

  stats.headToHead = [...rivals.values()].sort(
    (a, b) => b.won + b.lost - (a.won + a.lost) || b.won - a.won,
  );
  return stats;
}
