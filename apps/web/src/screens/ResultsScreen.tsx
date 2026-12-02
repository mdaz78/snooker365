import {
  buildReport,
  isWeekNumber,
  weeksWithResults,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { useCallback, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { LoadState } from '../components/LoadState.tsx';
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
    <div className="legacy flex flex-col gap-3.5">
      <header className="row">
        <Link className="button" to={weekPath(week)}>
          Home
        </Link>
      </header>
      <h1>Results and notes</h1>
      {data ? (
        <Report summaries={data[0]} weeks={data[1]} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
      <ResetWeek week={week} />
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
      <p className="muted">Copy this to share your results with your coach.</p>
      <textarea ref={textarea} rows={20} readOnly aria-label="Results report" value={report} />
      <button type="button" className="primary" onClick={copy}>
        Copy results
      </button>
      <p className="muted" role="status">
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
    <button type="button" onClick={reset}>
      {confirming ? `Tap again to erase week ${week}` : `Reset week ${week} only`}
    </button>
  );
}
