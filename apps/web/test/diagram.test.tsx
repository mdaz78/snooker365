// The drawings only need to render; the content they draw is tested in the API.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DrillDiagram } from '../src/components/DrillDiagram.tsx';

afterEach(cleanup);

describe('DrillDiagram', () => {
  it('draws a table with the drill shapes on it', () => {
    render(
      <DrillDiagram
        diagram={{
          kind: 'table',
          description: 'One pot',
          view: 'full',
          shapes: [
            { type: 'ball', at: [889, 1784], colour: 'blue', radius: 50 },
            { type: 'zone', at: [500, 500], radius: 200 },
            {
              type: 'text',
              at: [10, 10],
              text: 'Finish',
              tone: 'result',
              align: 'start',
              size: 100,
            },
          ],
        }}
      />,
    );
    const picture = screen.getByRole('img', { name: 'One pot' });
    expect(picture.querySelector('[data-shape="zone"]')).toBeTruthy();
    expect(screen.getByText('Finish')).toBeTruthy();
  });

  it.each(['stance', 'camera'] as const)('draws the %s picture', (kind) => {
    render(<DrillDiagram diagram={{ kind, description: `The ${kind}` }} />);
    expect(screen.getByRole('img', { name: `The ${kind}` })).toBeTruthy();
  });
});
