import { randomInt, randomUUID } from 'node:crypto';
import {
  formatsFor,
  makeGroups,
  newCompetitionSchema,
  summarise,
  tallyGameSchema,
  viewCompetition,
  type Competition,
  type CompetitionSummary,
} from '@snooker365/shared';
import { Router } from 'express';
import { HttpError } from '../errors.ts';
import type { PlayStore } from '../play/store.ts';

/** A fair draw: Fisher–Yates with a cryptographic random source. */
function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Tournaments and evening tallies, under the Play router. The player chooses the format and
 * length; the draw is random, and fixtures, standings and the bracket are worked out from it.
 */
export function competitionsRouter(store: PlayStore) {
  const router = Router();

  async function friendIds(me: string) {
    return new Set((await store.friends(me)).map((f) => f.id));
  }

  /** Players, the organiser and the players' friends can follow a competition. */
  async function followable(id: string, me: string): Promise<Competition> {
    const competition = await store.getCompetition(id);
    if (!competition) throw new HttpError(404, 'No such competition');
    const ids = competition.players.map((p) => p.id);
    if (competition.ownerId === me || ids.includes(me)) return competition;
    const friends = await friendIds(me);
    if (ids.some((p) => friends.has(p))) return competition;
    throw new HttpError(404, 'No such competition');
  }

  /** Players and the organiser can start its games. */
  async function runnable(id: string, me: string) {
    const competition = await followable(id, me);
    if (competition.ownerId !== me && !competition.players.some((p) => p.id === me)) {
      throw new HttpError(403, 'Only its players can start games');
    }
    return competition;
  }

  async function detail(competition: Competition) {
    const games = (await store.gamesInCompetition(competition.id)).map(summarise);
    return { competition, games };
  }

  async function startGame(
    competition: Competition,
    key: string,
    playerIds: [string, string],
    me: string,
  ) {
    const game = await store.createGame({
      id: randomUUID(),
      playerIds,
      bestOf: competition.bestOf,
      scorerId: me,
      competitionId: competition.id,
    });
    if (!(await store.setFixtureGame(competition, key, game.id))) {
      throw new HttpError(409, 'Someone else just started a game here. Showing the latest.');
    }
    return game;
  }

  router.get('/', async (_req, res) => {
    const me: string = res.locals.playerId;
    const competitions = await store.competitionsOf([me], me);
    const summaries: CompetitionSummary[] = await Promise.all(
      competitions.map(async (competition) => {
        const { games } = await detail(competition);
        const view = viewCompetition(competition, games);
        return {
          id: competition.id,
          format: competition.format,
          players: competition.players,
          finished: competition.format === 'tally' ? false : view.champion !== null,
          updatedAt: Math.max(competition.updatedAt, ...games.map((g) => g.updatedAt)),
        };
      }),
    );
    res.json(summaries.sort((a, b) => b.updatedAt - a.updatedAt));
  });

  router.post('/', async (req, res) => {
    const me: string = res.locals.playerId;
    const { format, playerIds, bestOf } = newCompetitionSchema.parse(req.body);
    if (new Set(playerIds).size !== playerIds.length) {
      throw new HttpError(400, 'Each player can only be in once');
    }
    if (!formatsFor(playerIds.length).includes(format)) {
      throw new HttpError(400, `That format is not for ${playerIds.length} players`);
    }
    const playable = await store.playableWith(me);
    if (!playerIds.every((id) => playable.has(id))) {
      throw new HttpError(400, 'You can only add your friends and guest players');
    }
    const drawn = format === 'tally' ? playerIds : shuffle(playerIds);
    const competition = await store.createCompetition({
      id: randomUUID(),
      ownerId: me,
      format,
      bestOf: format === 'tally' ? 1 : bestOf,
      playerIds: drawn,
      groups: format === 'groups' ? makeGroups(drawn) : [],
    });
    res.status(201).json(await detail(competition));
  });

  router.get('/:id', async (req, res) => {
    res.json(await detail(await followable(req.params.id, res.locals.playerId)));
  });

  router.post('/:id/fixtures/:key', async (req, res) => {
    const me: string = res.locals.playerId;
    const competition = await runnable(req.params.id, me);
    const { games } = await detail(competition);
    const fixture = viewCompetition(competition, games).ready.find((f) => f.key === req.params.key);
    if (!fixture) throw new HttpError(400, 'That match cannot start yet');
    const [a, b] = fixture.players as [string, string];
    res.status(201).json(await startGame(competition, fixture.key, [a, b], me));
  });

  router.post('/:id/frames', async (req, res) => {
    const me: string = res.locals.playerId;
    const competition = await runnable(req.params.id, me);
    if (competition.format !== 'tally') throw new HttpError(400, 'Only a tally has loose frames');
    const { playerIds } = tallyGameSchema.parse(req.body);
    const ids = competition.players.map((p) => p.id);
    if (playerIds[0] === playerIds[1] || !playerIds.every((id) => ids.includes(id))) {
      throw new HttpError(400, 'Pick two different players from tonight');
    }
    const key = `t${Object.keys(competition.fixtureGames).length + 1}`;
    res.status(201).json(await startGame(competition, key, playerIds, me));
  });

  return router;
}
