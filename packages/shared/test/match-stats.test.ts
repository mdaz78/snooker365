import { describe, expect, it } from 'vitest';
import { matchStats, type Game, type Shot } from '../src/index.ts';

const player = (id: string) => ({ id, name: id, image: null });
const pots = (n: number): Shot[] =>
  Array.from({ length: n }, (_, i) =>
    i % 2 === 0 ? { type: 'pot', ball: 'red' } : { type: 'pot', ball: 'black' },
  );

let clock = 0;
function game(a: string, b: string, shots: Shot[], bestOf: Game['bestOf'] = 1): Game {
  clock += 1;
  return {
    id: `g${clock}`,
    players: [player(a), player(b)],
    bestOf,
    scorerId: a,
    shots,
    version: shots.length,
    createdAt: clock,
    updatedAt: clock,
    competitionId: null,
  };
}

describe('match stats', () => {
  it('counts results, frames, breaks, form and head to head', () => {
    const games = [
      // Alice makes 32 (4 reds, 4 blacks), then Bob concedes: Alice wins.
      game('alice', 'bob', [...pots(8), { type: 'miss' }, { type: 'concede' }]),
      // Alice breaks and concedes: Cara wins.
      game('alice', 'cara', [{ type: 'concede' }]),
      // Bob breaks, makes 56 (7 reds, 7 blacks), and Alice concedes: Bob wins.
      game('bob', 'alice', [...pots(14), { type: 'miss' }, { type: 'concede' }]),
      // Unfinished: Alice makes 8, still counts for breaks.
      game('alice', 'bob', pots(2)),
      // Not Alice's game.
      game('bob', 'cara', [{ type: 'concede' }]),
    ];
    const stats = matchStats('alice', games);
    expect(stats).toMatchObject({ played: 3, won: 1, framesWon: 1, framesLost: 2, highBreak: 32 });
    expect(stats.form).toEqual(['lost', 'lost', 'won']);
    expect(stats.breakMilestones.find((m) => m.min === 30)?.count).toBe(1);
    expect(stats.headToHead.map((h) => [h.opponent.id, h.won, h.lost])).toEqual([
      ['bob', 1, 1],
      ['cara', 0, 1],
    ]);
    expect(stats.history.map((g) => g.id)).toEqual(['g3', 'g2', 'g1']);
  });

  it('is empty for someone who has not played', () => {
    expect(matchStats('dan', [])).toMatchObject({ played: 0, highBreak: 0, form: [], history: [] });
  });
});
