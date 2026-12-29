const paths = {
  search: 'M17.3 10.5a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 0 1 13.6 0M15.7 15.7l4.8 4.8',
  filter: 'M4 7h16M7 12h10M10 17h4',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5.5v13M5.5 12h13',
  minus: 'M5.5 12h13',
  fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  save: 'M6 3.5h12v17l-6-4.7-6 4.7z',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
} as const;

interface Props {
  name: keyof typeof paths;
  size?: number;
  filled?: boolean;
}

export function Icon({ name, size = 22, filled = false }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'var(--sun)' : 'none'}
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
