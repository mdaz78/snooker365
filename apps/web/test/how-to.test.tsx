import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HowToGuide } from '../src/components/HowToGuide.tsx';

afterEach(cleanup);

const howTo = {
  steps: ['Strike low.'],
  strike: { height: -0.45, side: 0 },
  pace: 3,
  straightShotRoll: -170,
  videos: [{ youtubeId: 'abcdefghijk', title: 'Screw back' }],
};

describe('HowToGuide', () => {
  it('shows where to strike and where the cue ball goes', () => {
    render(<HowToGuide howTo={howTo} defaultOpen />);
    expect(screen.getByRole('img', { name: 'Strike: Low' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Straight shot: cue ball comes back' })).toBeTruthy();
    expect(screen.getByText('PACE 3 OF 5')).toBeTruthy();
  });

  it('names one side to strike unless either will do', () => {
    const left = { ...howTo, strike: { height: 0, side: -0.35 } };
    const { rerender } = render(<HowToGuide howTo={left} defaultOpen />);
    expect(screen.getByRole('img', { name: 'Strike: Left of centre' })).toBeTruthy();

    const either = { ...howTo, strike: { height: 0, side: 0.35, eitherSide: true } };
    rerender(<HowToGuide howTo={either} defaultOpen />);
    expect(screen.getByRole('img', { name: 'Strike: Left or right of centre' })).toBeTruthy();
  });

  it('loads nothing from YouTube until play is pressed', () => {
    const { container } = render(<HowToGuide howTo={howTo} defaultOpen={false} />);
    expect(container.querySelector('iframe')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Screw back/ }));

    const frame = container.querySelector('iframe')!;
    expect(frame.src).toContain('https://www.youtube-nocookie.com/embed/abcdefghijk');
    expect(frame.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
  });
});
