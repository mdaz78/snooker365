import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFakeApi } from './fake-api.ts';
import { renderApp } from './render-app.tsx';

const progress = { scores: { 'w2.s3.tA': 7, 'w3.s3.tA': 5 }, sessions: {} };
const report = async () =>
  (await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Results report' })).value;

describe('results screen', () => {
  it('reports every week that has results', async () => {
    renderApp(createFakeApi(progress), '/weeks/2/results');

    const text = await report();
    expect(text).toContain('WEEK 2: Title of week 2 (test: Passed)');
    expect(text).toContain('WEEK 3: Title of week 3 (test: Not yet)');
  });

  it('erases one week only after a second tap', async () => {
    const api = createFakeApi(progress);
    renderApp(api, '/weeks/2/results');
    await report();

    fireEvent.click(screen.getByRole('button', { name: 'Reset week 2 only' }));
    expect(api.resetWeek).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Tap again to erase week 2' }));
    await vi.waitFor(() => expect(api.resetWeek).toHaveBeenCalledWith(2));
    expect(await screen.findByText('Not taken')).toBeTruthy();
  });
});
