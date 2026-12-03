// Fills the demo instance (see README.md) with a believable player: seven weeks of practice, guest opponents,
// a live match mid-break and a knockout under way. Demo data only, on a scratch database.
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
import { currentFrame, replay, viewCompetition } from '../../packages/shared/src/index.ts';

const B = 'http://localhost:3100';
const DB = new URL('./demo.db', import.meta.url).pathname;
let cookie = '';

async function call(method, path, body) {
  const res = await fetch(B + path, {
    method,
    headers: { 'content-type': 'application/json', origin: B, ...(cookie && { cookie }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const set = res.headers.getSetCookie?.() ?? [];
  if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ');
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

// 1. A session, then make it a named account (scratch database only).
const { user } = await call('POST', '/api/auth/sign-in/anonymous', {});
const db = new DatabaseSync(DB);
db.prepare('UPDATE user SET isAnonymous = 0, name = ? WHERE id = ?').run('Sam Reid', user.id);
db.close();
const me = (await call('GET', '/api/play/me')).id;
console.log('me', me);

// 2. Practice: weeks 1–7 done, breaks climbing.
await call('PUT', '/api/progress/highest-break', { highestBreak: 22 });
const breaks = [16, 21, 19, 26, 31, 28, 38];
for (let n = 1; n <= 7; n++) {
  const week = await call('GET', `/api/weeks/${n}`);
  for (const session of week.sessions) {
    for (const drill of session.drills) {
      const value =
        drill.score.type === 'break'
          ? breaks[n - 1]
          : Math.round(drill.score.max * (0.55 + 0.05 * n + Math.random() * 0.1));
      await call('PUT', `/api/progress/weeks/${n}/sessions/${session.id}/drills/${drill.id}`, {
        value: Math.min(value, drill.score.max),
      });
    }
    await call('PUT', `/api/progress/weeks/${n}/sessions/${session.id}`, {
      completed: true,
      minutes: 44 + ((n * 7 + session.id.length) % 14),
      difficulty: 'Just right',
      notes: '',
    });
  }
}

// 3. Opponents without the app.
const guest = async (name) => (await call('POST', '/api/play/guests', { name })).id;
const alex = await guest('Alex Morgan');
const jordan = await guest('Jordan Lee');
const priya = await guest('Priya Shah');
const tom = await guest('Tom Walsh');

// Shot helpers that replay the game to know who is at the table.
async function shoot(game, shot) {
  return call('POST', `/api/play/games/${game.id}/shots`, { shot, version: game.version });
}
async function winFrame(game, side, scores) {
  game = await shoot(game, { type: 'fix', scores, reds: 0 });
  const striker = currentFrame(replay(game.bestOf, game.shots)).striker;
  if (striker === side) game = await shoot(game, { type: 'miss' });
  return shoot(game, { type: 'concede' });
}

// 4. A knockout: semi-finals played, final waiting.
const { competition } = await call('POST', '/api/play/competitions', {
  format: 'knockout',
  playerIds: [me, jordan, priya, tom],
  bestOf: 3,
});
const detail = await call('GET', `/api/play/competitions/${competition.id}`);
for (const fixture of viewCompetition(detail.competition, detail.games).ready) {
  let game = await call('POST', `/api/play/competitions/${competition.id}/fixtures/${fixture.key}`);
  // Sam wins his semi 2–1; the other semi goes to the first player 2–0.
  const samIn = game.players.findIndex((p) => p.id === me);
  const winner = samIn >= 0 ? samIn : 0;
  const loser = 1 - winner;
  const score = (w, l) => (winner === 0 ? [w, l] : [l, w]);
  game = await winFrame(game, winner, score(71, 34));
  if (samIn >= 0) game = await winFrame(game, loser, winner === 0 ? [29, 64] : [64, 29]);
  await winFrame(game, winner, score(58, 47));
}
console.log('knockout', competition.id);

// 5. The live match: Sam v Alex, best of 5, 1–1, Sam on a break.
let live = await call('POST', '/api/play/games', { playerIds: [me, alex], bestOf: 5 });
live = await winFrame(live, 0, [82, 15]);
live = await winFrame(live, 1, [40, 67]);
// Make sure Sam is at the table for the new frame.
if (currentFrame(replay(live.bestOf, live.shots)).striker !== 0) {
  live = await shoot(live, { type: 'miss' });
}
live = await shoot(live, { type: 'pot', ball: 'red' });
live = await shoot(live, { type: 'miss' });
for (const ball of ['red', 'pink', 'red']) live = await shoot(live, { type: 'pot', ball });
live = await shoot(live, { type: 'miss' });
for (const ball of [
  'red',
  'black',
  'red',
  'black',
  'red',
  'black',
  'red',
  'blue',
  'red',
  'black',
]) {
  live = await shoot(live, { type: 'pot', ball });
}
console.log('live', live.id);

// The session cookie is for the local demo instance only; seed.json is ignored by git.
writeFileSync(
  new URL('./seed.json', import.meta.url),
  JSON.stringify({ cookie, me, live: live.id, knockout: competition.id }, null, 2),
);
