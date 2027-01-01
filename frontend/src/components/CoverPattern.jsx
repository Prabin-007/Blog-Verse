const DISC_HEIGHTS = [24, 44, 64, 84, 104, 124, 144];
const RING_SIZES = [14, 30, 46, 62, 78, 94, 110];
const WAVE_OFFSETS = [0, 18, 36, 54, 72, 90, 108];
const GRID_STEPS = [0, 1, 2, 3, 4, 5];

// Every pattern is drawn on a 200 by 200 square that sits in the top right corner of the box

const stacks = DISC_HEIGHTS.map((height) => <ellipse key={height} cx="140" cy={height} rx="62" ry="18" />);

const branches = (
  <>
    <path d="M140 0 V200" />
    <path d="M140 170 C140 130 96 140 96 96 V0" />
    <path d="M140 120 C140 88 178 94 178 58 V0" />
    <path d="M96 70 C96 44 60 50 60 20 V0" />
    <circle cx="140" cy="170" r="6" />
    <circle cx="140" cy="120" r="6" />
    <circle cx="96" cy="70" r="6" />
    <circle cx="178" cy="44" r="6" />
  </>
);

const rings = RING_SIZES.map((radius) => <circle key={radius} cx="150" cy="50" r={radius} />);

const waves = WAVE_OFFSETS.map((offset) => (
  <path key={offset} d="M4 0 C38 98 138 64 200 156" transform={`translate(${offset} ${-offset})`} />
));

const grid = GRID_STEPS.map((step) => (
  <g key={step}>
    <path d={`M${80 + step * 24} 0 V132`} />
    <path d={`M68 ${12 + step * 24} H200`} />
  </g>
));

const dots = GRID_STEPS.flatMap((row) =>
  GRID_STEPS.map((column) => <circle key={`${row}-${column}`} cx={80 + column * 22} cy={14 + row * 22} r="3.5" />),
);

const SHAPES = { stacks, branches, rings, waves, grid, dots };

// Decoration behind an opening line. The parent needs "relative" and "overflow-hidden".
// A dark or light box can set --pattern-colour when the page accent would not show on it.
export default function CoverPattern({ name, isFaint = false }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="var(--pattern-colour, var(--color-accent))"
      strokeWidth="1.5"
      aria-hidden="true"
      // non-scaling-stroke keeps the lines equally thin on small and large boxes
      className={`pointer-events-none absolute top-0 right-0 aspect-square h-full **:[vector-effect:non-scaling-stroke] ${
        isFaint ? "opacity-10" : "opacity-24"
      }`}
    >
      {SHAPES[name]}
    </svg>
  );
}
