/** The few line icons the app uses. They inherit the text colour. */
const paths = {
  back: 'M15 6l-6 6 6 6',
  down: 'M6 9l6 6 6-6',
  next: 'M9 6l6 6-6 6',
  tick: 'M5 12.5l4.5 4.5L19 7',
} as const;

export function Icon({
  name,
  className = 'size-5',
}: {
  name: keyof typeof paths;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
