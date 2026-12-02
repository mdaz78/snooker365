import {
  buildReport,
  isWeekNumber,
  weeksWithResults,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { useCallback, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { LoadState } from '../components/LoadState.tsx';
import { BackHeader } from '../components/ui/BackHeader.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Icon } from '../components/ui/icons.tsx';
import { weekPath } from '../paths.ts';
import { useApi } from '../state/api.tsx';
import { useProgress } from '../state/progress.tsx';
import { forgetCountdowns } from '../state/use-countdown.ts';
import { useLoad } from '../state/use-load.ts';

/** All results as text to share, and the option to start the current week again. */
export function ResultsScreen() {
  const api = useApi();
  const week = Number(useParams().week);
  const { progress } = useProgress();
  // A string, so the loader only changes when the list of weeks does.
  const numbers = weeksWithResults(progress).join();
  const load = useCallback(() => {
    const withResults = numbers.split(',').filter(Boolean).map(Number);
    return Promise.all([api.listWeeks(), Promise.all(withResults.map((n) => api.getWeek(n)))]);
  }, [api, numbers]);
  const { data, failed, retry } = useLoad(load);

  if (!isWeekNumber(week)) return <Navigate to="/" replace />;

  return (
    <div className="flex flex-col pb-12">
      <BackHeader to={weekPath(week)} backLabel="Back" returnToPrevious />
      <h1 className="entrance headline mt-6 text-[2.5rem]">Results and notes</h1>
      {data ? (
        <Report summaries={data[0]} weeks={data[1]} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
      <div className="mt-10 border-t border-line pt-6">
        <ResetWeek week={week} />
      </div>
    </div>
  );
}

function Report({ summaries, weeks }: { summaries: WeekSummary[]; weeks: Week[] }) {
  const { progress } = useProgress();
  const report = buildReport(summaries, weeks, progress);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setMessage('Copied.');
    } catch {
      // The clipboard is only available on HTTPS and localhost.
      textarea.current?.select();
      setMessage('Text selected. Copy it from your phone menu.');
    }
  }

  return (
    <>
      <p className="mt-2 text-mist">Share them with your coach.</p>
      <textarea
        ref={textarea}
        rows={18}
        readOnly
        aria-label="Results report"
        value={report}
        className="mt-5 block w-full bg-panel px-4 py-3 font-mono text-sm leading-relaxed text-ice ring-1 ring-line outline-none focus-visible:ring-2 focus-visible:ring-gold"
      />
      <Button variant="primary" className="mt-4 text-lg" onClick={copy}>
        <Icon name="copy" className="size-5" />
        Copy results
      </Button>
      <p className="mt-2 min-h-5 text-sm text-mist" role="status">
        {message}
      </p>
    </>
  );
}

/** Takes two taps, because it cannot be undone. */
function ResetWeek({ week }: { week: number }) {
  const navigate = useNavigate();
  const { resetWeek } = useProgress();
  const [confirming, setConfirming] = useState(false);

  function reset() {
    if (!confirming) return setConfirming(true);
    forgetCountdowns(`w${week}.`);
    resetWeek(week);
    void navigate(weekPath(week));
  }

  return (
    <Button variant={confirming ? 'primary' : 'secondary'} className="w-full" onClick={reset}>
      <Icon name={confirming ? 'erase' : 'reset'} className="size-5" />
      {confirming ? `Tap again to erase week ${week}` : `Reset week ${week} only`}
    </Button>
  );
}
