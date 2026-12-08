// The painted little town at the top of my Christmas list: colorful
// buildings with lit windows, string lights, trees and two cars bringing
// a tree and a present home through the snow. Drawn here, all xmas-* colors.

type Building = {
  x: number;
  w: number;
  top: number;
  color: string;
  roof: "flat" | "gable" | "step";
};

const GROUND = 200;

const BUILDINGS: Building[] = [
  { x: 6, w: 44, top: 96, color: "fill-xmas-pink", roof: "flat" },
  { x: 48, w: 36, top: 124, color: "fill-xmas-orange", roof: "gable" },
  { x: 82, w: 40, top: 78, color: "fill-xmas-red", roof: "step" },
  { x: 120, w: 34, top: 116, color: "fill-xmas-gold", roof: "gable" },
  { x: 152, w: 46, top: 66, color: "fill-xmas-pink", roof: "flat" },
  { x: 196, w: 38, top: 104, color: "fill-xmas-orange", roof: "flat" },
  { x: 232, w: 44, top: 84, color: "fill-xmas-red", roof: "step" },
  { x: 274, w: 36, top: 118, color: "fill-xmas-pink", roof: "gable" },
  { x: 308, w: 44, top: 80, color: "fill-xmas-orange", roof: "step" },
  { x: 350, w: 44, top: 108, color: "fill-xmas-red", roof: "gable" },
];

// Sky dots: [x, y, r]
const STARS: [number, number, number][] = [
  [14, 14, 1.2],
  [40, 40, 0.8],
  [62, 18, 1.4],
  [96, 34, 0.9],
  [118, 12, 1.1],
  [140, 44, 0.8],
  [176, 22, 1.3],
  [210, 10, 0.9],
  [226, 46, 1.2],
  [256, 24, 0.8],
  [284, 52, 1.1],
  [300, 14, 1.4],
  [330, 36, 0.9],
  [356, 16, 1.2],
  [384, 44, 1],
  [20, 68, 0.9],
  [130, 72, 1],
  [270, 68, 0.8],
  [390, 80, 0.9],
  [196, 60, 0.8],
];

const SPARKLES: [number, number, number][] = [
  [80, 22, 5],
  [244, 30, 6],
  [372, 60, 4.5],
  [30, 50, 4],
];

const BULBS = [
  "fill-xmas-red",
  "fill-xmas-gold",
  "fill-xmas-green",
  "fill-xmas-pink",
];

function Sparkle({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      className="fill-xmas-gold"
      d={`M${x} ${y - s}Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y}Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s}Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y}Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s}Z`}
    />
  );
}

function House({ b }: { b: Building }) {
  const { x, w, top, color, roof } = b;
  const windows: [number, number][] = [];
  const cols = Math.max(2, Math.floor((w - 8) / 10));
  const gap = (w - cols * 5) / (cols + 1);
  for (let y = top + 12; y < GROUND - 26; y += 14)
    for (let c = 0; c < cols; c++) windows.push([x + gap + c * (5 + gap), y]);
  return (
    <g>
      {roof === "gable" && (
        <path
          className={color}
          d={`M${x - 2} ${top + 1}L${x + w / 2} ${top - 20}L${x + w + 2} ${top + 1}Z`}
        />
      )}
      {roof === "step" && (
        <rect
          className={color}
          x={x + w * 0.2}
          y={top - 12}
          width={w * 0.6}
          height={14}
        />
      )}
      <rect className={color} x={x} y={top} width={w} height={GROUND - top} />
      {/* snow on the roof */}
      {roof === "gable" ? (
        <path
          className="fill-xmas-cream"
          d={`M${x + w / 2 - 7} ${top - 13}L${x + w / 2} ${top - 20}L${x + w / 2 + 7} ${top - 13}Q${x + w / 2} ${top - 15} ${x + w / 2 - 7} ${top - 13}Z`}
        />
      ) : (
        <path
          className="fill-xmas-cream"
          d={
            roof === "step"
              ? `M${x + w * 0.2 - 1} ${top - 12}h${w * 0.6 + 2}q-2 4-6 2t-8 1-8-1-6 1Z`
              : `M${x - 2} ${top}h${w + 4}q-3 4-8 2t-9 2-10-1-9 1Z`
          }
        />
      )}
      {windows.map(([wx, wy]) => (
        <rect
          key={`${wx}-${wy}`}
          className="fill-xmas-window"
          x={wx}
          y={wy}
          width={5}
          height={7}
          rx={1}
        />
      ))}
      <rect
        className="fill-xmas-night/60"
        x={x + w / 2 - 4}
        y={GROUND - 13}
        width={8}
        height={13}
        rx={3}
      />
    </g>
  );
}

function Tree({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${GROUND + 2}) scale(${s})`}>
      <path className="fill-xmas-green" d="M0-34L9-18H4L12-6H-12L-4-18H-9Z" />
      <rect className="fill-xmas-orange" x={-1.5} y={-6} width={3} height={5} />
      <circle className="fill-xmas-red" cx={-4} cy={-14} r={1.4} />
      <circle className="fill-xmas-gold" cx={4} cy={-22} r={1.4} />
      <circle className="fill-xmas-pink" cx={5} cy={-10} r={1.4} />
      <path
        className="fill-xmas-gold"
        d="M0-38l1.2 2.6 2.8.3-2.1 1.9.6 2.8L0-31.8l-2.5 1.4.6-2.8-2.1-1.9 2.8-.3Z"
      />
    </g>
  );
}

function Car({
  x,
  body,
  load,
  flip = false,
}: {
  x: number;
  body: string;
  load: "tree" | "present";
  flip?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${GROUND + 26})${flip ? " scale(-1 1)" : ""}`}
    >
      {load === "tree" ? (
        <path
          className="fill-xmas-green"
          d="M-14-23C-8-29 8-29 14-23C8-20-8-20-14-23Z"
        />
      ) : (
        <g>
          <rect
            className="fill-xmas-gold"
            x={-6}
            y={-30}
            width={12}
            height={9}
          />
          <rect className="fill-xmas-red" x={-1} y={-30} width={2} height={9} />
          <path
            className="fill-xmas-red"
            d="M0-30c-4-4-7-1-3 0zm0 0c4-4 7-1 3 0z"
          />
        </g>
      )}
      <path
        className={body}
        d="M-22-6V-12Q-22-14-19-14H-12L-7-21H8L13-14H19Q22-14 22-11V-6Z"
      />
      <path className="fill-xmas-window" d="M-5-19H0V-14H-9ZM2-19H7L11-14H2Z" />
      <circle className="fill-xmas-night" cx={-12} cy={-5} r={4} />
      <circle className="fill-xmas-night" cx={12} cy={-5} r={4} />
      <circle className="fill-xmas-window" cx={20} cy={-10} r={1.5} />
    </g>
  );
}

function Lights() {
  const tops = BUILDINGS.map((b) => [
    b.x + b.w / 2,
    b.top + (b.roof === "gable" ? 6 : 4),
  ]);
  const segs = tops.slice(1).map(([x2, y2], i) => {
    const [x1, y1] = tops[i];
    return { x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: Math.max(y1, y2) + 14 };
  });
  const at = (s: (typeof segs)[number], t: number) => [
    (1 - t) ** 2 * s.x1 + 2 * (1 - t) * t * s.cx + t ** 2 * s.x2,
    (1 - t) ** 2 * s.y1 + 2 * (1 - t) * t * s.cy + t ** 2 * s.y2,
  ];
  return (
    <g>
      {segs.map((s) => (
        <path
          key={s.x1}
          d={`M${s.x1} ${s.y1}Q${s.cx} ${s.cy} ${s.x2} ${s.y2}`}
          fill="none"
          strokeWidth={0.8}
          className="stroke-xmas-night/70"
        />
      ))}
      {segs.flatMap((s, i) =>
        [0.2, 0.4, 0.6, 0.8].map((t, j) => {
          const [bx, by] = at(s, t);
          return (
            <circle
              key={`${i}-${j}`}
              cx={bx}
              cy={by + 1.5}
              r={1.8}
              className={BULBS[(i + j) % BULBS.length]}
            />
          );
        }),
      )}
    </g>
  );
}

// Scalloped lace with little holes, like a doily's edge. LaceDefs holds the
// two patterns once per page; LaceFrame puts a strip on every side of what
// it wraps, scallops pointing out.
export function LaceDefs() {
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <defs>
        <pattern
          id="xmas-lace-h"
          width="14"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path className="fill-xmas-cream" d="M0 12H14V7A7 7 0 0 0 0 7Z" />
          <circle className="fill-xmas-night" cx="7" cy="7" r="1.6" />
          <circle className="fill-xmas-night" cx="2.5" cy="10" r="0.9" />
          <circle className="fill-xmas-night" cx="11.5" cy="10" r="0.9" />
        </pattern>
        <pattern
          id="xmas-lace-v"
          width="12"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path className="fill-xmas-cream" d="M12 0V14H7A7 7 0 0 1 7 0Z" />
          <circle className="fill-xmas-night" cx="7" cy="7" r="1.6" />
          <circle className="fill-xmas-night" cx="10" cy="2.5" r="0.9" />
          <circle className="fill-xmas-night" cx="10" cy="11.5" r="0.9" />
        </pattern>
      </defs>
    </svg>
  );
}

function Strip({ side }: { side: "top" | "bottom" | "left" | "right" }) {
  const place = {
    top: "inset-x-0 top-0 h-3",
    bottom: "inset-x-0 bottom-0 h-3 rotate-180",
    left: "inset-y-3 left-0 w-3",
    right: "inset-y-3 right-0 w-3 rotate-180",
  }[side];
  const v = side === "left" || side === "right";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${place}`}>
      <svg className="block h-full w-full">
        <rect
          width="100%"
          height="100%"
          fill={`url(#xmas-lace-${v ? "v" : "h"})`}
        />
      </svg>
    </div>
  );
}

export function LaceFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative p-3 ${className}`}>
      <Strip side="top" />
      <Strip side="bottom" />
      <Strip side="left" />
      <Strip side="right" />
      {children}
    </div>
  );
}

export default function Town() {
  return (
    <LaceFrame>
      <svg
        viewBox="0 0 400 240"
        role="img"
        aria-label="A little town at night: colorful buildings with lit windows, string lights, trees and two cars in the snow"
        className="block w-full bg-xmas-night"
      >
        {STARS.map(([x, y, r]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={r}
            className="fill-xmas-cream"
          />
        ))}
        {SPARKLES.map(([x, y, s]) => (
          <Sparkle key={`${x}-${y}`} x={x} y={y} s={s} />
        ))}
        {BUILDINGS.map((b) => (
          <House key={b.x} b={b} />
        ))}
        <Lights />
        <path
          className="fill-xmas-cream"
          d={`M0 ${GROUND}Q50 ${GROUND - 5} 100 ${GROUND}T200 ${GROUND}T300 ${GROUND}T400 ${GROUND}V240H0Z`}
        />
        <Tree x={44} s={0.9} />
        <Tree x={150} />
        <Tree x={272} s={0.85} />
        <Tree x={392} s={0.95} />
        <path
          d="M0 230Q100 226 200 230T400 230"
          fill="none"
          strokeWidth={0.8}
          strokeDasharray="6 6"
          className="stroke-xmas-night/20"
        />
        <Car x={110} body="fill-xmas-red" load="tree" />
        <Car x={300} body="fill-xmas-pink" load="present" flip />
      </svg>
    </LaceFrame>
  );
}
