import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Segmented } from '../src/components/ui/Segmented.tsx';
import { Sheet } from '../src/components/ui/Sheet.tsx';

afterEach(cleanup);

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        All weeks
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="All weeks">
        <a href="#week-4">Week 4</a>
      </Sheet>
    </>
  );
}

describe('Sheet', () => {
  it('shows its content only while open, and takes focus', () => {
    render(<SheetDemo />);
    expect(screen.queryByRole('link', { name: 'Week 4' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'All weeks' }));
    const dialog = screen.getByRole('dialog', { name: 'All weeks' });
    expect(document.activeElement).toBe(dialog);
    expect(screen.getByRole('link', { name: 'Week 4' })).toBeTruthy();
  });

  it('closes on Escape and gives focus back', () => {
    render(<SheetDemo />);
    const opener = screen.getByRole('button', { name: 'All weeks' });
    opener.focus();
    fireEvent.click(opener);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('link', { name: 'Week 4' })).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('closes from its Close button', () => {
    render(<SheetDemo />);
    fireEvent.click(screen.getByRole('button', { name: 'All weeks' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('link', { name: 'Week 4' })).toBeNull();
  });
});

describe('Segmented', () => {
  it('marks the chosen view and reports a change', () => {
    function Demo() {
      const [view, setView] = useState<'table' | 'games'>('table');
      return (
        <>
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: 'table', label: 'Table' },
              { value: 'games', label: 'Games' },
            ]}
          />
          <p>Showing {view}</p>
        </>
      );
    }
    render(<Demo />);
    expect(screen.getByRole('tab', { name: 'Table' }).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(screen.getByRole('tab', { name: 'Games' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Showing games')).toBeTruthy();
  });
});
