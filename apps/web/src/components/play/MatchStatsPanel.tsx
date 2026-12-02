import { firstName, type MatchStats } from '@snooker365/shared';
import { useCallback, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { playPath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { useLoad } from '../../state/use-load.ts';
import { LoadState } from '../LoadState.tsx';
import { Avatar } from '../ui/Avatar.tsx';
import { buttonClass } from '../ui/Button.tsx';
import { cx } from '../ui/cx.ts';
import { Icon } from '../ui/icons.tsx';
import { Stat, StatRow } from '../ui/Stat.tsx';
import { Tag } from '../ui/Tag.tsx';
import { GameList } from './GameList.tsx';

/** Your record in games against friends: breaks, results, form, rivals and history. */
export function MatchStatsPanel({ me }: { me: string }) {
  const api = useApi();
  const load = useCallback(() => api.getMatchStats(), [api]);
  const { data, failed, retry } = useLoad(load);
  if (!data) return <LoadState failed={failed} onRetry={retry} />;
  if (data.played === 0 && data.highBreak === 0) return <NoGames />;
  return <Stats stats={data} me={me} />;
}

function NoGames() {
  return (
    <section className="entrance mt-7">
      <p className="text-mist">Your record starts with your first game against a friend.</p>
      <Link to={playPath} className={buttonClass('primary', 'mt-5 w-full text-lg')}>
        <Icon name="play" className="size-5 fill-current" />
        Play
      </Link>
    </section>
  );
}

function Stats({ stats, me }: { stats: MatchStats; me: string }) {
  const winRate = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
  return (
    <>
      <section className="mt-7" aria-label="Record in matches">
        <div className="entrance">
          <Tag>Record</Tag>
        </div>
        <dl
          className="entrance grid grid-cols-2 bg-ice text-ink"
          style={{ '--i': 1 } as CSSProperties}
        >
          <div className="px-4 py-3">
            <dt className="text-sm font-semibold text-ink/60">Highest break</dt>
            <dd className="headline mt-1 text-6xl">{stats.highBreak || '–'}</dd>
          </div>
          <div className="border-l border-ink/10 px-4 py-3">
            <dt className="text-sm font-semibold text-ink/60">Won</dt>
            <dd className="headline mt-1 text-6xl">
              {stats.won}
              <span className="text-2xl text-ink/50">/{stats.played}</span>
            </dd>
          </div>
        </dl>
      </section>

      {stats.form.length > 0 && (
        <section className="mt-8" aria-labelledby="form">
          <h2 id="form" className="text-sm text-mist">
            Form, latest first
          </h2>
          <ol className="mt-2 flex gap-1.5">
            {stats.form.map((result, i) => (
              <li
                key={i}
                aria-label={result === 'won' ? 'Won' : 'Lost'}
                className={cx(
                  'grid size-10 place-items-center font-extrabold',
                  result === 'won' ? 'bg-gold text-ink' : 'bg-panel text-mist',
                )}
              >
                <span aria-hidden="true">{result === 'won' ? 'W' : 'L'}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <StatRow className="mt-8">
        <Stat icon="play" label="Played" value={stats.played} />
        <Stat icon="trophy" label="Win rate" value={`${winRate}%`} accent />
        <Stat icon="goal" label="Frames" value={`${stats.framesWon}–${stats.framesLost}`} />
      </StatRow>

      <section className="mt-8" aria-labelledby="match-breaks">
        <h2 id="match-breaks" className="text-sm text-mist">
          Breaks in matches
        </h2>
        <dl className="mt-2 grid grid-cols-5 gap-1 text-center">
          {stats.breakMilestones.map(({ min, count }) => (
            <div key={min} className="bg-panel py-2">
              <dt className="text-xs text-mist">{min}+</dt>
              <dd className={cx('text-xl font-extrabold', count === 0 && 'text-mist')}>{count}</dd>
            </div>
          ))}
        </dl>
      </section>

      {stats.headToHead.length > 0 && (
        <section className="mt-8" aria-labelledby="rivals">
          <h2 id="rivals" className="text-sm text-mist">
            Head to head
          </h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {stats.headToHead.map(({ opponent, won, lost }) => (
              <li key={opponent.id} className="flex min-h-14 items-center gap-3 py-2">
                <Avatar player={opponent} className="size-9 text-sm" />
                <span className="min-w-0 flex-1 truncate font-semibold">{opponent.name}</span>
                <span
                  className="headline text-xl"
                  aria-label={`You won ${won}, ${firstName(opponent.name)} won ${lost}`}
                >
                  <span className={cx(won > lost && 'text-gold')}>{won}</span>–{lost}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <GameList title="History" games={stats.history} me={me} />
    </>
  );
}
