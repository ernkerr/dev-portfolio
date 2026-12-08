// The painted little town at the top of my Christmas list: colorful,
// slightly wonky buildings with lit windows and warm lights hanging down
// them, trees and two cars bringing a tree and a present home through the
// snow. Drawn here, all xmas-* colors.

type Building = {
  x: number;
  w: number;
  top: number;
  color: string;
  roof: "flat" | "gable" | "step";
  lean: number; // how far the top leans over, so nothing stands quite straight
  arched?: true; // round-topped windows
};

const GROUND = 200;

// Spaced out along the street, none quite the same height or upright
const BUILDINGS: Building[] = [
  { x: 10, w: 40, top: 92, color: "fill-xmas-pink", roof: "flat", lean: -1.5 },
  {
    x: 60,
    w: 30,
    top: 122,
    color: "fill-xmas-orange",
    roof: "gable",
    lean: 1,
    arched: true,
  },
  { x: 100, w: 44, top: 70, color: "fill-xmas-red", roof: "step", lean: 2 },
  {
    x: 156,
    w: 32,
    top: 112,
    color: "fill-xmas-gold",
    roof: "gable",
    lean: -2,
    arched: true,
  },
  { x: 198, w: 46, top: 60, color: "fill-xmas-pink", roof: "flat", lean: 1.5 },
  {
    x: 256,
    w: 34,
    top: 100,
    color: "fill-xmas-orange",
    roof: "step",
    lean: -1,
    arched: true,
  },
  { x: 300, w: 40, top: 82, color: "fill-xmas-red", roof: "flat", lean: 2 },
  {
    x: 350,
    w: 38,
    top: 116,
    color: "fill-xmas-pink",
    roof: "gable",
    lean: -1.5,
    arched: true,
  },
];

// The same wobbles on the server and in the browser, every time
function wobbler(seed: number) {
  let t = seed;
  return (amount: number) => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((((r ^ (r >>> 14)) >>> 0) / 4294967296) * 2 - 1) * amount;
  };
}

const n = (v: number) => Math.round(v * 10) / 10;

// A lump of snow along a roof edge from x1 to x2, drooping in three bumps
function snowCap(x1: number, x2: number, y1: number, y2: number) {
  const step = (x2 - x1) / 3;
  const yAt = (x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  let d = `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`;
  for (let k = 3; k > 0; k--) {
    const xa = x1 + step * k;
    const xb = xa - step;
    d += `Q${n((xa + xb) / 2)} ${n(yAt((xa + xb) / 2) + (k === 2 ? 5 : 3.5))} ${n(xb)} ${n(yAt(xb) + (k === 1 ? 0 : 1))}`;
  }
  return d + "Z";
}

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

function Sparkle({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      className="fill-xmas-gold"
      d={`M${x} ${y - s}Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y}Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s}Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y}Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s}Z`}
    />
  );
}

function House({ b, i }: { b: Building; i: number }) {
  const { x, w, top, color, roof, lean, arched } = b;
  const j = wobbler(i * 97 + 13);
  // Where the leaning walls are at a height y
  const left = (y: number) => x + (lean * (GROUND - y)) / (GROUND - top);
  const tl = [left(top) + j(1), top + j(1.5)];
  const tr = [left(top) + w + j(1), top + j(1.5)];
  const mid = (top + GROUND) / 2;
  const body = `M${x} ${GROUND}Q${n(left(mid) + j(1.5))} ${mid} ${n(tl[0])} ${n(tl[1])}L${n(tr[0])} ${n(tr[1])}Q${n(left(mid) + w + j(1.5))} ${mid} ${x + w} ${GROUND}Z`;
  const cx = (tl[0] + tr[0]) / 2;
  const apex = [cx + j(2), top - 18 + j(3)];

  const windows: { x: number; y: number; w: number; h: number }[] = [];
  const cols = Math.max(2, Math.floor((w - 8) / 10));
  const gap = (w - cols * 5) / (cols + 1);
  for (let y = top + 10; y < GROUND - 26; y += 13)
    for (let c = 0; c < cols; c++)
      windows.push({
        x: n(left(y) - x + x + gap + c * (5 + gap) + j(0.8)),
        y: n(y + j(0.9)),
        w: n(5 + j(0.7)),
        h: n(7.5 + j(1)),
      });

  return (
    <g>
      {roof === "gable" && (
        <path
          className={color}
          d={`M${n(tl[0] - 3)} ${n(tl[1] + 1)}Q${n((tl[0] + apex[0]) / 2 - 1)} ${n((tl[1] + apex[1]) / 2 - 1)} ${n(apex[0])} ${n(apex[1])}Q${n((tr[0] + apex[0]) / 2 + 1)} ${n((tr[1] + apex[1]) / 2 - 1)} ${n(tr[0] + 3)} ${n(tr[1] + 1)}Z`}
        />
      )}
      {roof === "step" && (
        <path
          className={color}
          d={`M${n(tl[0] + w * 0.22)} ${n(tl[1] + 1)}L${n(tl[0] + w * 0.24 + j(1))} ${n(top - 12 + j(1.5))}L${n(tr[0] - w * 0.24 + j(1))} ${n(top - 12 + j(1.5))}L${n(tr[0] - w * 0.22)} ${n(tr[1] + 1)}Z`}
        />
      )}
      <path className={color} d={body} />
      {/* snow on the roof */}
      {roof === "gable" ? (
        <path
          className="fill-xmas-cream"
          d={`M${n(apex[0] - 7)} ${n(apex[1] + 7)}L${n(apex[0])} ${n(apex[1])}L${n(apex[0] + 7)} ${n(apex[1] + 7)}Q${n(apex[0])} ${n(apex[1] + 5)} ${n(apex[0] - 7)} ${n(apex[1] + 7)}Z`}
        />
      ) : (
        <path
          className="fill-xmas-cream"
          d={
            roof === "step"
              ? snowCap(tl[0] + w * 0.2, tr[0] - w * 0.2, top - 12, top - 12)
              : snowCap(tl[0] - 2, tr[0] + 2, tl[1], tr[1])
          }
        />
      )}
      {windows.map((win) => (
        <path
          key={`${win.x}-${win.y}`}
          className="fill-xmas-window"
          d={
            arched
              ? `M${win.x} ${win.y + win.h}V${n(win.y + win.w / 2)}A${n(win.w / 2)} ${n(win.w / 2)} 0 0 1 ${n(win.x + win.w)} ${n(win.y + win.w / 2)}V${win.y + win.h}Z`
              : `M${win.x} ${win.y}H${n(win.x + win.w)}V${n(win.y + win.h)}H${win.x}Z`
          }
        />
      ))}
      <path
        className="fill-xmas-night/60"
        d={`M${n(x + w / 2 - 4)} ${GROUND}V${GROUND - 9}A4 4 0 0 1 ${n(x + w / 2 + 4)} ${GROUND - 9}V${GROUND}Z`}
      />
    </g>
  );
}

// Warm strands of lights hanging down each building's corners and swagged
// across under its roof, each bulb with a soft glow
function Strands() {
  const bulbs: { x: number; y: number; gold: boolean }[] = [];
  const wires: string[] = [];
  BUILDINGS.forEach((b, i) => {
    const j = wobbler(i * 31 + 7);
    const at = (y: number) => b.x + (b.lean * (GROUND - y)) / (GROUND - b.top);
    const y0 = b.top + 3;
    // down both corners
    for (const side of [2.2, b.w - 2.2]) {
      let d = `M${n(at(y0) + side)} ${y0}`;
      for (let y = y0; y <= GROUND - 6; y += 7) {
        const bx = n(at(y) + side + j(0.6));
        d += `L${bx} ${y}`;
        bulbs.push({ x: bx, y: y + 1.5, gold: (y / 7) % 3 < 1 });
      }
      wires.push(d);
    }
    // a swag across, under the roof
    const x1 = at(y0) + 2.2;
    const x2 = at(y0) + b.w - 2.2;
    const sag = 7;
    wires.push(
      `M${n(x1)} ${y0}Q${n((x1 + x2) / 2)} ${y0 + sag * 2} ${n(x2)} ${y0}`,
    );
    for (const t of [0.2, 0.4, 0.6, 0.8])
      bulbs.push({
        x: n(x1 + (x2 - x1) * t),
        y: n(y0 + 4 * t * (1 - t) * sag + 1.5),
        gold: t === 0.4 || t === 0.8,
      });
  });
  return (
    <g>
      {wires.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          strokeWidth={0.5}
          className="stroke-xmas-night/50"
        />
      ))}
      <g filter="url(#xmas-glow)">
        {bulbs.map((p) => (
          <circle
            key={`g${p.x}-${p.y}`}
            cx={p.x}
            cy={p.y}
            r={2.6}
            className="fill-xmas-window"
            opacity={0.55}
          />
        ))}
      </g>
      {bulbs.map((p) => (
        <circle
          key={`b${p.x}-${p.y}`}
          cx={p.x}
          cy={p.y}
          r={1.1}
          className={p.gold ? "fill-xmas-gold" : "fill-xmas-cream"}
        />
      ))}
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
    top: "inset-x-3 top-0 h-3",
    bottom: "inset-x-3 bottom-0 h-3 -scale-y-100",
    left: "inset-y-3 left-0 w-3",
    right: "inset-y-3 right-0 w-3 -scale-x-100",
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

// A round scallop to turn each corner, mirrored to face out
function Corner({ at }: { at: "tl" | "tr" | "bl" | "br" }) {
  const place = {
    tl: "left-0 top-0",
    tr: "right-0 top-0 -scale-x-100",
    bl: "bottom-0 left-0 -scale-y-100",
    br: "bottom-0 right-0 -scale-x-100 -scale-y-100",
  }[at];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`pointer-events-none absolute h-3 w-3 ${place}`}
    >
      <path className="fill-xmas-cream" d="M12 12H3.5A8.5 8.5 0 0 1 12 3.5Z" />
      <circle className="fill-xmas-night" cx="8.2" cy="8.2" r="1.6" />
    </svg>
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
      <Corner at="tl" />
      <Corner at="tr" />
      <Corner at="bl" />
      <Corner at="br" />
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
        aria-label="A little town at night: colorful buildings hung with warm lights, trees and two cars in the snow"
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
        <defs>
          <filter id="xmas-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>
        {BUILDINGS.map((b, i) => (
          <House key={b.x} b={b} i={i} />
        ))}
        <Strands />
        <path
          className="fill-xmas-cream"
          d={`M0 ${GROUND}Q50 ${GROUND - 5} 100 ${GROUND}T200 ${GROUND}T300 ${GROUND}T400 ${GROUND}V240H0Z`}
        />
        <Tree x={55} s={0.8} />
        <Tree x={150} s={0.95} />
        <Tree x={250} s={0.75} />
        <Tree x={345} s={0.85} />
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
