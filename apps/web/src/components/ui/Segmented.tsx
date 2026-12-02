import { useId } from 'react';

/** Two or three views of the same screen, one at a time. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col bg-panel p-1 text-sm"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          id={`${id}-${option.value}`}
          aria-selected={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-10 font-semibold text-mist transition-colors aria-selected:bg-ice aria-selected:text-ink focus-visible:outline-2 focus-visible:outline-gold"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
