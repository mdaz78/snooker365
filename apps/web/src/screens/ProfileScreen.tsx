import {
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  currentWeek,
  phaseOfWeek,
  practiceStats,
  weeksWithResults,
  type Week,
  type WeekSummary,
  resultsPath,
  weekPath,
} from '@snooker365/shared';
import { useCallback, useState, type CSSProperties } from 'react';
import { HighestBreakInput } from '../components/HighestBreakInput.tsx';
import { KeepProgress } from '../components/KeepProgress.tsx';
import { BreakChart } from '../components/BreakChart.tsx';
import { LoadState } from '../components/LoadState.tsx';
import { MatchStatsPanel } from '../components/play/MatchStatsPanel.tsx';
import { BackHeader } from '../components/ui/BackHeader.tsx';
import { Button } from '../components/ui/Button.tsx';
import { IconButton } from '../components/ui/IconButton.tsx';
import { cx } from '../components/ui/cx.ts';
import { LinkRow, List } from '../components/ui/List.tsx';
import { Segmented } from '../components/ui/Segmented.tsx';
import { Sheet } from '../components/ui/Sheet.tsx';
import { Stat, StatRow } from '../components/ui/Stat.tsx';
import { Tag } from '../components/ui/Tag.tsx';
import { useApi, useAuth, useIsGuest, useProgress, useLoad } from '@snooker365/client';

/** Who you are, how your practice is going, and the way out. */
export function ProfileScreen() {
  const api = useApi();
  const { progress } = useProgress();
  // A string, so the loader only changes when the list of weeks does.
  const numbers = weeksWithResults(progress).join();
  const load = useCallback(() => {
    const withResults = numbers.split(',').filter(Boolean).map(Number);
    return Promise.all([api.listWeeks(), Promise.all(withResults.map((n) => api.getWeek(n)))]);
  }, [api, numbers]);
  const { data, failed, retry } = useLoad(load);
  const week = currentWeek(progress);
  const [tab, setTab] = useState<'practice' | 'matches'>('practice');
  const me = useAuth().useSession().data?.user.id ?? '';

  return (
    <div className="flex flex-col pb-12">
      <BackHeader to={weekPath(week)} backLabel="Back" returnToPrevious />
      <Identity />
      <div className="mt-6">
        <Segmented
          label="Stats"
          options={[
            { value: 'practice', label: 'Practice' },
            { value: 'matches', label: 'Matches' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div role="tabpanel" aria-label={tab === 'practice' ? 'Practice' : 'Matches'}>
        {tab === 'matches' ? (
          <MatchStatsPanel me={me} />
        ) : data ? (
          <Stats summaries={data[0]} weeks={data[1]} week={week} />
        ) : (
          <LoadState failed={failed} onRetry={retry} />
        )}
      </div>
    </div>
  );
}

function Identity() {
  const auth = useAuth();
  const name = auth.useSession().data?.user.name ?? '';
  const guest = useIsGuest();
  // A guest who leaves cannot come back to what they did, so leaving takes two taps.
  const [leaving, setLeaving] = useState(false);

  return (
    <>
      <header className="mt-3 flex items-center gap-3">
        <span
          className="grid size-12 shrink-0 place-items-center bg-gold text-xl font-extrabold text-ink"
          aria-hidden="true"
        >
          {name.trim().charAt(0).toUpperCase() || '?'}
        </span>
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold tracking-tight">{name}</h1>
        {guest && leaving ? (
          <Button
            variant="primary"
            className="min-h-10 px-3 text-sm"
            onClick={() => void auth.signOut()}
            onBlur={() => setLeaving(false)}
            autoFocus
          >
            Leave and lose progress
          </Button>
        ) : (
          <IconButton
            icon="signOut"
            label={guest ? 'Leave guest mode' : 'Sign out'}
            variant="quiet"
            onClick={() => (guest ? setLeaving(true) : void auth.signOut())}
          />
        )}
      </header>
      {guest && (
        <div className="mt-5">
          <KeepProgress>
            Your progress is kept on this device only. Sign in to keep it for good, on any device.
            Nothing you've done is lost.
          </KeepProgress>
        </div>
      )}
    </>
  );
}

/** The break the player's targets are set from, and a way to change it. */
function TargetsFrom() {
  const { progress, saveHighestBreak } = useProgress();
  const saved = progress.highestBreak ?? 0;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(saved);

  return (
    <div className="mt-2 flex items-center justify-between gap-4 bg-panel px-4 py-3">
      <span>
        Targets set from a break of <span className="font-extrabold">{saved || 'not sure'}</span>
      </span>
      <Button
        variant="quiet"
        onClick={() => {
          setValue(saved);
          setOpen(true);
        }}
      >
        Change
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Your highest break">
        <p className="text-mist">
          Your break targets follow this number, including weeks you've already played.
        </p>
        <div className="mt-6">
          <HighestBreakInput value={value} onChange={setValue} />
        </div>
        <Button
          variant="primary"
          className="mt-8 w-full"
          onClick={() => {
            saveHighestBreak(value);
            setOpen(false);
          }}
        >
          Save
        </Button>
      </Sheet>
    </div>
  );
}

function Stats({
  summaries,
  weeks,
  week,
}: {
  summaries: WeekSummary[];
  weeks: Week[];
  week: number;
}) {
  const { progress } = useProgress();
  const stats = practiceStats(summaries, weeks, progress);
  const bestWeek = stats.breaksByWeek.find((w) => w.best === stats.bestBreak)?.week;
  const gateWeek = (phaseOfWeek(week) + 1) * WEEKS_PER_PHASE;
  const goal = summaries.find((w) => w.number === gateWeek)?.breakTarget;
  const hours = Math.round((stats.minutesPractised / 60) * 10) / 10;

  return (
    <>
      <section className="mt-7" aria-label="Highest break">
        <div className="entrance">
          <Tag>Highest break</Tag>
        </div>
        <dl
          className="entrance grid grid-cols-2 bg-ice text-ink"
          style={{ '--i': 1 } as CSSProperties}
        >
          <div className="px-4 py-3">
            <dt className="text-sm font-semibold text-ink/60">In practice</dt>
            <dd className="headline mt-1 text-6xl">{stats.bestBreak ?? '–'}</dd>
            <dd className="mt-1 text-xs text-ink/60">
              {bestWeek ? `Week ${bestWeek}` : 'Log a break in session 3'}
            </dd>
          </div>
          <div className="border-l border-ink/10 px-4 py-3">
            <dt className="text-sm font-semibold text-ink/60">Goal by week {gateWeek}</dt>
            <dd className="headline mt-1 text-6xl text-ink/70">{goal ?? '–'}</dd>
          </div>
        </dl>
        <TargetsFrom />
      </section>

      {stats.breaksByWeek.length > 1 && (
        <div className="entrance mt-7" style={{ '--i': 2 } as CSSProperties}>
          <BreakChart points={stats.breaksByWeek} />
        </div>
      )}

      <section className="mt-8" aria-labelledby="programme">
        <div className="flex items-baseline justify-between">
          <h2 id="programme" className="text-sm text-mist">
            Programme
          </h2>
          <span className="text-sm">
            Week {week} of {TOTAL_WEEKS}
          </span>
        </div>
        <div className="mt-2 h-1.5 bg-line">
          <div
            className="h-full origin-left animate-fill bg-gold"
            style={{ width: `${(stats.weeksDone / TOTAL_WEEKS) * 100}%` }}
          />
        </div>
        <StatRow className="mt-5">
          <Stat icon="sessions" label="Sessions" value={stats.sessionsDone} />
          <Stat icon="hours" label="Hours" value={hours} />
          <Stat
            icon="test"
            label="Tests"
            value={`${stats.testsPassed}/${stats.testsTaken}`}
            accent
          />
        </StatRow>
      </section>

      <section className="mt-8" aria-labelledby="milestones">
        <h2 id="milestones" className="text-sm text-mist">
          Breaks in practice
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

      {stats.bestDrills.length > 0 && (
        <section className="mt-8" aria-labelledby="best-drills">
          <h2 id="best-drills" className="mb-2 text-sm text-mist">
            Best drill scores
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {stats.bestDrills.map((drill) => (
              <li key={drill.name} className="flex justify-between gap-4 py-3">
                <span>{drill.name}</span>
                <span className="shrink-0 font-extrabold">
                  {drill.value} of {drill.max}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10">
        <List>
          <LinkRow to={resultsPath(week)} icon="results">
            Results
          </LinkRow>
        </List>
      </div>
    </>
  );
}
