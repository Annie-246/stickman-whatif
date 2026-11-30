import React from "react";
import { hash } from "./anim";
import { Window } from "./defs";
import { PROPS as PROPS_REF } from "./props";

// A scene is a stack of depth layers in world pixels (base frame 1920x1080, ground usually y=880).
// p: parallax/depth. 0 = sky (infinitely far), 1 = subject plane, >1 = foreground in front of actors.
// Layers with p > 1 are drawn after actors. Camera blur grows with |p - focus|.
export type Layer = { p: number; node: React.ReactNode; noBlur?: boolean };
export type SceneDef = { layers: Layer[]; rim: { dx: number; dy: number }; tint?: string };
type SP = { frame: number; props: Record<string, any> };

const INK = "#0d0b12";
const W = 1920, H = 1080;

export const PALETTE = {
  dusk: { top: "#3b2a55", mid: "#8a5a86", low: "#f0a27a", sun: "#ffe0b0", far: "#5a3f63", mid2: "#3e2b4a", near: "#2a1d33", window: "#f6b367", ground: "#2b2131" },
  night: { top: "#0e1226", mid: "#1d2443", low: "#3a3a63", sun: "#e9eefc", far: "#232845", mid2: "#1b1f36", near: "#12152a", window: "#f0b76a", ground: "#151726" },
  day: { top: "#7fa7d9", mid: "#b6cde6", low: "#f2dcc0", sun: "#fff6dc", far: "#8a97b5", mid2: "#6b6f8c", near: "#4a4a63", window: "#ffe2a6", ground: "#4b4a5a" },
};
type Pal = typeof PALETTE.dusk;
const pal = (p: Record<string, any>): Pal => PALETTE[(p.time as keyof typeof PALETTE) ?? "dusk"] ?? PALETTE.dusk;

const Sky: React.FC<{ c: Pal; sunX?: number; sunY?: number; id: string; frame: number; clouds?: boolean; stars?: boolean }> = ({ c, sunX = 960, sunY = 560, id, frame, clouds = true, stars }) => (
  <svg width={W * 2} height={H} viewBox={`-960 0 ${W * 2} ${H}`} style={{ position: "absolute", left: -960, top: 0 }}>
    <defs>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.top} />
        <stop offset="0.35" stopColor={c.mid} stopOpacity="0.92" />
        <stop offset="0.6" stopColor={c.mid} />
        <stop offset="0.78" stopColor={c.low} />
        <stop offset="0.9" stopColor={c.sun} />
      </linearGradient>
      <radialGradient id={`${id}sun`}>
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.12" stopColor={c.sun} stopOpacity="0.95" />
        <stop offset="0.4" stopColor={c.low} stopOpacity="0.35" />
        <stop offset="1" stopColor={c.low} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-960} y={0} width={W * 2} height={H} fill={`url(#${id}sky)`} />
    {stars && Array.from({ length: 90 }, (_, i) => <circle key={i} cx={-960 + hash(i) * W * 2} cy={hash(i + 50) * 600} r={hash(i + 9) * 2 + 0.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />)}
    <circle cx={sunX} cy={sunY} r={520} fill={`url(#${id}sun)`} />
    <ellipse cx={sunX} cy={sunY + 40} rx={1400} ry={120} fill={c.sun} opacity={0.18} />
    <circle cx={sunX} cy={sunY} r={46} fill="#fff8ea" />
    {clouds &&
      [[-500, 300, 1], [300, 220, 1.3], [1300, 330, 0.9], [2100, 260, 1.1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + ((frame * 0.15 * s) % 300)} ${y}) scale(${s})`} opacity={0.55}>
          <ellipse rx={260} ry={16} fill={c.mid} opacity={0.8} />
          <ellipse cx={-10} cy={-4} rx={250} ry={8} fill={c.sun} />
          <ellipse cx={60} cy={-12} rx={140} ry={10} fill={c.low} />
        </g>
      ))}
  </svg>
);

const Svg: React.FC<{ children: React.ReactNode; x0?: number; w?: number }> = ({ children, x0 = -1200, w = 4320 }) => (
  <svg width={w} height={H} viewBox={`${x0} 0 ${w} ${H}`} style={{ position: "absolute", left: x0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const Skyline: React.FC<{ color: string; seed: number; base: number; hMax: number }> = ({ color, seed, base, hMax }) => {
  const parts = [];
  let x = -1400;
  let i = 0;
  while (x < 3300) {
    const w = 60 + hash(seed + i) * 140;
    const h = 80 + hash(seed + i + 77) * hMax;
    parts.push(<rect key={i} x={x} y={base - h} width={w} height={h + 400} fill={color} />);
    if (hash(seed + i + 5) > 0.75) parts.push(<rect key={`s${i}`} x={x + w / 2 - 4} y={base - h - 50} width={8} height={50} fill={color} />);
    x += w - 6;
    i++;
  }
  return <>{parts}</>;
};

const House: React.FC<{ x: number; base: number; w: number; h: number; c: Pal; seed: number; door?: boolean; frame?: number }> = ({ x, base, w, h, c, seed, door, frame = 0 }) => {
  const cols = Math.max(1, Math.floor((w - 40) / 110));
  const rows = Math.max(1, Math.floor((h - 150) / 150));
  const ww = 64, wh = 96;
  const gx = (w - cols * ww) / (cols + 1);
  const wins = [];
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++)
      wins.push(<Window key={`${r}-${k}`} x={x + gx + k * (ww + gx)} y={base - h + 50 + r * 150} w={ww} h={wh} lit={hash(seed + r * 13 + k) < 0.6} seed={seed * 31 + r * 7 + k} frame={frame} />);
  const roof = hash(seed + 9) > 0.5;
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={c.mid2} />
      {Array.from({ length: Math.floor(h / 22) }, (_, i) => <path key={i} d={`M${x} ${base - h + i * 22} h${w}`} stroke="#000" strokeOpacity={0.07} strokeWidth={2} />)}
      <rect x={x} y={base - h} width={w} height={h} fill="url(#lightLeft)" />
      <rect x={x} y={base - h} width={w} height={h} fill="url(#shadeV)" />
      {roof ? <path d={`M${x - 14} ${base - h} L${x + w / 2} ${base - h - 70} L${x + w + 14} ${base - h} Z`} fill={c.near} /> : <rect x={x - 10} y={base - h - 18} width={w + 20} height={20} fill={c.near} />}
      <path d={`M${x - 10} ${base - h} h${w + 20}`} stroke="#ffcfa8" strokeOpacity={0.35} strokeWidth={3} />
      {wins}
      {door && (
        <g>
          <rect x={x + w / 2 - 46} y={base - 190} width={92} height={190} fill={c.near} />
          <rect x={x + w / 2 - 36} y={base - 180} width={72} height={180} fill="url(#win)" opacity={0.85} />
          <path d={`M${x + w / 2} ${base - 180} v180`} stroke={c.near} strokeWidth={6} />
          <rect x={x + w / 2 - 80} y={base - 200} width={160} height={12} fill={c.near} />
          <ellipse cx={x + w / 2} cy={base + 30} rx={160} ry={34} fill="url(#pool)" />
        </g>
      )}
      <rect x={x} y={base - 26} width={w} height={26} fill="#000" opacity={0.3} />
      <rect x={x + w - 14} y={base - h + 10} width={8} height={h - 10} fill="#000" opacity={0.25} />
    </g>
  );
};

const Sidewalk: React.FC<{ c: Pal; pools?: number[] }> = ({ c, pools = [] }) => (
  <>
    <rect x={-1200} y={872} width={4320} height={1200} fill={c.ground} />
    <rect x={-1200} y={872} width={4320} height={1200} fill="url(#shadeV)" opacity={0.6} />
    <rect x={-1200} y={868} width={4320} height={10} fill="#6a5470" />
    <rect x={-1200} y={878} width={4320} height={6} fill="#000" opacity={0.35} />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-1200 + i * 120} 884 l-60 400`} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />)}
    {pools.map((x, i) => <ellipse key={i} cx={x} cy={930} rx={260} ry={46} fill="url(#pool)" />)}
    <rect x={-1200} y={1010} width={4320} height={1000} fill="#1a1320" />
    {Array.from({ length: 18 }, (_, i) => <rect key={`l${i}`} x={-1150 + i * 260} y={1060} width={130} height={10} fill="#e9d9c9" opacity={0.35} />)}
  </>
);

export const SCENES: Record<string, (a: SP) => SceneDef> = {
  // Residential street at dusk/night. props: time, sunX
  street: ({ frame, props }) => {
    const c = pal(props);
    return {
      rim: { dx: -5, dy: -3 },
      layers: [
        { p: 0, node: <Sky c={c} id="st" frame={frame} sunX={props.sunX ?? 900} sunY={620} stars={props.time === "night"} /> },
        { p: 0.2, node: <Svg><Skyline color={c.far} seed={3} base={760} hMax={260} /></Svg> },
        {
          p: 0.5,
          node: (
            <Svg>
              {[-900, -380, 160, 700, 1240, 1780, 2320].map((x, i) => <House key={i} x={x} base={872} w={460 + hash(i) * 80} h={420 + hash(i + 3) * 160} c={c} seed={i * 7} door={i % 2 === 0} frame={frame} />)}
            </Svg>
          ),
        },
        { p: 0.62, noBlur: true, node: <Svg><defs><linearGradient id="hz-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.low} stopOpacity="0" /><stop offset="1" stopColor={c.low} stopOpacity="0.22" /></linearGradient></defs><rect x={-1200} y={500} width={4320} height={420} fill="url(#hz-st)" /></Svg> },
        {
          p: 1,
          node: (
            <Svg>
              <Sidewalk c={c} pools={[-640, 320, 1280, 2240]} />
            </Svg>
          ),
        },
        { p: 1.8, node: <Svg>{[-300, 2200].map((x) => <g key={x}><circle cx={x} cy={980} r={260} fill={INK} /><circle cx={x + 60} cy={900} r={180} fill="#2a1d33" opacity={0.5} /></g>)}</Svg> },
      ],
    };
  },

  // Cafe facade: scalloped striped awning, warm windows with patrons, wall lamps, light pools. props: time
  cafe: ({ frame, props }) => {
    const c = pal(props);
    const stripes = [];
    for (let x = -1100; x < 3100; x += 80) {
      stripes.push(<path key={x} d={`M${x} 196 h40 v84 q-20 22 -40 0 Z`} fill="#8a2f3c" />);
      stripes.push(<path key={`w${x}`} d={`M${x + 40} 196 h40 v84 q-20 22 -40 0 Z`} fill="#efe1d1" />);
    }
    const bays = [-1000, -560, -120, 320, 760, 1200, 1640, 2080, 2520];
    return {
      rim: { dx: -5, dy: -4 },
      layers: [
        { p: 0, node: <Sky c={c} id="cf" frame={frame} sunY={300} /> },
        {
          p: 0.55,
          node: (
            <Svg>
              <rect x={-1200} y={0} width={4320} height={900} fill={c.mid2} />
              {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M-1200 ${i * 24} h4320`} stroke="#000" strokeOpacity={0.06} strokeWidth={2} />)}
              <rect x={-1200} y={0} width={4320} height={900} fill="url(#lightTop)" />
              <rect x={-1200} y={150} width={4320} height={48} fill="#3a2a3e" />
              <rect x={-1200} y={150} width={4320} height={6} fill="#ffcfa8" opacity={0.4} />
              {stripes}
              <rect x={-1200} y={196} width={4320} height={100} fill="url(#awning)" />
              <rect x={-1200} y={300} width={4320} height={30} fill="#000" opacity={0.25} filter="url(#soft)" />
              {bays.map((x, i) => (
                <g key={x}>
                  <rect x={x - 30} y={322} width={420} height={460} fill="url(#halo)" opacity={0.6} />
                  <rect x={x - 10} y={320} width={380} height={450} fill="#24192b" />
                  <rect x={x} y={330} width={360} height={430} fill="url(#win)" />
                  <g fill="#7c4430" opacity={0.75}>
                    <circle cx={x + 90 + (i % 3) * 30} cy={590} r={26} />
                    <path d={`M${x + 50 + (i % 3) * 30} 700 q0 -80 40 -80 q40 0 40 80 Z`} />
                    <ellipse cx={x + 240} cy={660} rx={70} ry={12} />
                    <rect x={x + 236} y={660} width={8} height={100} />
                  </g>
                  <rect x={x} y={330} width={360} height={430} fill="url(#glass)" />
                  <path d={`M${x + 120} 330 v430 M${x + 240} 330 v430 M${x} 520 h360`} stroke="#24192b" strokeWidth={10} />
                  <path d={`M${x + 180} 330 v40`} stroke={INK} strokeWidth={3} />
                  <path d={`M${x + 160} 370 h40 l-8 18 h-24 z`} fill={INK} />
                  <circle cx={x + 180} cy={392} r={10} fill="#fff1c9" filter="url(#glow)" opacity={0.9 + 0.1 * Math.sin(frame / 9 + i)} />
                  <rect x={x - 14} y={766} width={388} height={10} fill="#e0b48c" />
                </g>
              ))}
              <rect x={-1200} y={776} width={4320} height={1040} fill={c.near} />
              <rect x={-1200} y={776} width={4320} height={130} fill="url(#shadeV)" />
            </Svg>
          ),
        },
        { p: 1, node: <Svg><Sidewalk c={c} pools={bays.map((x) => x + 180)} /></Svg> },
      ],
    };
  },

  // Laboratory with big window on a sunset skyline. props: time
  lab: ({ frame, props }) => {
    const c = pal(props);
    return {
      rim: { dx: 4, dy: -4 },
      layers: [
        { p: 0, node: <Sky c={c} id="lb" frame={frame} sunX={1000} sunY={520} clouds={false} /> },
        { p: 0.25, node: <Svg><Skyline color={c.far} seed={11} base={720} hMax={300} /></Svg> },
        {
          p: 0.55,
          node: (
            <Svg>
              <path fillRule="evenodd" d="M-1200 0 H3120 V1080 H-1200 Z M220 160 H1720 V700 H220 Z" fill="#2c2233" />
              <path d="M220 160 H1720 V700 H220 Z M720 160 V700 M1220 160 V700 M220 430 H1720" stroke="#1d1622" strokeWidth={18} fill="none" />
              {[-700, 1900].map((x) => (
                <g key={x}>
                  <rect x={x} y={260} width={300} height={190} rx={10} fill="#1f2a3a" stroke="#5f7aa0" strokeWidth={3} />
                  <path d={`M${x + 30} 400 l60 -70 l50 40 l80 -110 l50 60`} stroke="#7cd1ff" strokeWidth={5} fill="none" />
                </g>
              ))}
            </Svg>
          ),
        },
        {
          p: 0.85,
          node: (
            <Svg>
              <rect x={-1200} y={700} width={4320} height={940} fill="#3a2d40" />
              <rect x={-1200} y={740} width={4320} height={1040} fill="#251c2b" />
              {[-500, 1500, 2100].map((x, i) => (
                <g key={x}>
                  <path d={`M${x} 700 l40 -120 h30 l40 120 z`} fill="rgba(160,220,255,0.35)" stroke="#cfe" strokeWidth={3} />
                  <ellipse cx={x + 55} cy={690} rx={50} ry={10} fill={["#9b59ff", "#4fd1a5", "#ffb347"][i]} opacity={0.8} />
                </g>
              ))}
              <path d="M300 700 v-90 l40 -60 l20 14 l-30 50 v86 z" fill={INK} />
            </Svg>
          ),
        },
        { p: 1, node: <Svg><rect x={-1200} y={880} width={4320} height={1120} fill="#1d1622" /></Svg> },
      ],
    };
  },

  // Gamer bedroom at night, purple neon. props: screen
  bedroom: ({ frame, props }) => ({
    rim: { dx: 5, dy: -3 },
    tint: "rgba(90,40,160,0.12)",
    layers: [
      { p: 0, node: <Svg><rect x={-1200} y={0} width={4320} height={H} fill="#1a1530" /></Svg> },
      {
        p: 0.55,
        node: (
          <Svg>
            <rect x={-200} y={160} width={420} height={360} fill="#0d1230" stroke="#3b2f6b" strokeWidth={18} />
            <circle cx={60} cy={260} r={40} fill="#f4f1ff" filter="url(#glow)" />
            <path d="M10 160 v360 M-200 340 h420" stroke="#3b2f6b" strokeWidth={10} />
            <rect x={-260} y={140} width={80} height={440} fill="#3d2b6e" />
            <rect x={240} y={140} width={80} height={440} fill="#3d2b6e" />
            <rect x={600} y={200} width={160} height={220} fill="#2a1f4f" stroke="#ff4f7b" strokeWidth={4} />
            <circle cx={680} cy={300} r={50} stroke="#ff4f7b" strokeWidth={5} fill="none" />
            <rect x={900} y={180} width={180} height={240} fill="#1f2a55" stroke="#62d0ff" strokeWidth={4} />
            <path d="M940 330 l40 -60 l40 40" stroke="#62d0ff" strokeWidth={5} fill="none" />
            <circle cx={1300} cy={260} r={36} fill="none" stroke="#d6cff5" strokeWidth={5} />
            <path d="M1300 260 l0 -22 M1300 260 l16 8" stroke="#d6cff5" strokeWidth={4} />
          </Svg>
        ),
      },
      { p: 1, node: <Svg><rect x={-1200} y={880} width={4320} height={1120} fill="#241b3d" /><path d="M-1200 882 h4320" stroke="#3d2f62" strokeWidth={6} /></Svg> },
      { p: 1, noBlur: true, node: <Svg><ellipse cx={props.glowX ?? 1150} cy={560} rx={360} ry={260} fill={props.screen ?? "#6b4cff"} opacity={0.14 + 0.03 * Math.sin(frame / 5)} /></Svg> },
    ],
  }),

  // Sports hall with arched windows and light shafts (table tennis).
  hall: ({ frame }) => ({
    rim: { dx: -5, dy: -4 },
    layers: [
      { p: 0, node: <Svg><rect x={-1200} y={0} width={4320} height={H} fill="#3a2a25" /></Svg> },
      {
        p: 0.55,
        node: (
          <Svg>
            {[-600, 200, 1000, 1800].map((x) => (
              <g key={x}>
                <path d={`M${x} 620 V300 a150 150 0 0 1 300 0 V620 Z`} fill="#f2b877" />
                <path d={`M${x + 150} 150 V620 M${x} 380 H${x + 300} M${x} 500 H${x + 300}`} stroke="#3a2a25" strokeWidth={14} />
                <path d={`M${x} 620 L${x - 200} 1080 H${x + 500} L${x + 300} 620 Z`} fill="#ffcf8f" opacity={0.08 + 0.02 * Math.sin(frame / 30)} />
              </g>
            ))}
          </Svg>
        ),
      },
      { p: 1, node: <Svg><rect x={-1200} y={760} width={4320} height={1240} fill="#5a3c2c" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-1200 ${780 + i * 26} H3120`} stroke="#4a3022" strokeWidth={2} />)}</Svg> },
    ],
  }),

  // Football pitch at dusk with tree line and fence. props: time
  pitch: ({ frame, props }) => {
    const c = pal(props);
    return {
      rim: { dx: -5, dy: -4 },
      layers: [
        { p: 0, node: <Sky c={c} id="pt" frame={frame} sunX={props.sunX ?? 420} sunY={560} /> },
        { p: 0.3, node: <Svg>{Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-1200 + i * 115} cy={600} rx={40 + hash(i) * 20} ry={70 + hash(i + 4) * 30} fill={c.far} />)}<rect x={-1200} y={600} width={4320} height={940} fill={c.far} /></Svg> },
        { p: 0.6, node: <Svg><path d="M-1200 630 H3120" stroke={INK} strokeWidth={4} />{Array.from({ length: 90 }, (_, i) => <path key={i} d={`M${-1200 + i * 50} 600 V640`} stroke={INK} strokeWidth={3} />)}</Svg> },
        {
          p: 1,
          node: (
            <Svg>
              <rect x={-1200} y={640} width={4320} height={1360} fill="#2f6b3d" />
              {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-1200 + i * 280} y={640} width={140} height={460} fill="#2a613a" />)}
              <path d="M-1200 760 H3120" stroke="rgba(255,255,255,0.55)" strokeWidth={5} />
            </Svg>
          ),
        },
      ],
    };
  },

  // Night stadium: stands with crowd, floodlights, pitch.
  stadium: ({ frame, props }) => ({
    rim: { dx: 0, dy: -6 },
    layers: [
      { p: 0, node: <Sky c={PALETTE.night} id="sd" frame={frame} clouds={false} stars sunY={-400} /> },
      {
        p: 0.35,
        node: (
          <Svg>
            <rect x={-1200} y={260} width={4320} height={420} fill="#2a2a45" />
            {Array.from({ length: 900 }, (_, i) => {
              const x = -1200 + (i % 150) * 29 + hash(i) * 10;
              const y = 290 + Math.floor(i / 150) * 62 + hash(i + 3) * 8;
              const jump = props.cheer ? Math.abs(Math.sin(frame / 4 + i)) * 10 : 0;
              return <g key={i} transform={`translate(${x} ${y - jump})`}><circle r={8} fill="#4b4b72" /><rect x={-4} y={8} width={8} height={24} fill="#4b4b72" /></g>;
            })}
            {[-600, 900, 2400].map((x) => (
              <g key={x}>
                <path d={`M${x} 260 L${x - 40} 40 H${x + 40} Z`} fill="#1a1a2c" />
                <rect x={x - 90} y={0} width={180} height={70} rx={6} fill="#e8ecff" filter="url(#glow)" />
              </g>
            ))}
          </Svg>
        ),
      },
      { p: 1, node: <Svg><rect x={-1200} y={680} width={4320} height={1320} fill="#2c6a48" />{Array.from({ length: 16 }, (_, i) => <rect key={i} x={-1200 + i * 280} y={680} width={140} height={420} fill="#296342" />)}<path d="M-1200 700 H3120" stroke="#fff" strokeOpacity={0.6} strokeWidth={5} /></Svg> },
    ],
  }),

  // Boxing ring under a single spotlight.
  ring: ({ frame }) => ({
    rim: { dx: 0, dy: -6 },
    layers: [
      { p: 0, node: <Svg><rect x={-1200} y={0} width={4320} height={H} fill="#140f15" /><rect x={-1200} y={160} width={4320} height={60} fill="#3b2433" opacity={0.6} /></Svg> },
      { p: 0.7, node: <Svg><path d="M860 0 L460 880 H1460 L1060 0 Z" fill="#ffe2a8" opacity={0.1 + 0.02 * Math.sin(frame / 7)} /><path d="M900 40 h120 l-20 30 h-80 z" fill="#333" /><circle cx={960} cy={74} r={14} fill="#fff4cf" filter="url(#glow)" /></Svg> },
      {
        p: 1,
        node: (
          <Svg>
            <path d="M-200 880 L300 640 H1620 L2120 880 Z" fill="#3a2c34" />
            {[0, 1, 2].map((i) => <path key={i} d={`M-200 ${800 - i * 60} L300 ${580 - i * 50} H1620 L2120 ${800 - i * 60}`} stroke="#c9b9a6" strokeWidth={5} fill="none" />)}
            <rect x={290} y={430} width={20} height={240} fill="#ccc" />
            <rect x={1610} y={430} width={20} height={240} fill="#ccc" />
            <rect x={-1200} y={880} width={4320} height={1120} fill="#0e0a0f" />
          </Svg>
        ),
      },
    ],
  }),

  // Running track at dusk.
  track: ({ frame, props }) => {
    const c = pal(props);
    return {
      rim: { dx: -5, dy: -4 },
      layers: [
        { p: 0, node: <Sky c={c} id="tk" frame={frame} sunX={1500} sunY={520} /> },
        { p: 0.35, node: <Svg>{Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${-1200 + i * 90} 620 l30 -${100 + hash(i) * 80} l30 ${100 + hash(i) * 80} z`} fill={c.far} />)}<rect x={-1200} y={610} width={4320} height={960} fill={c.mid2} /></Svg> },
        { p: 1, node: <Svg><rect x={-1200} y={660} width={4320} height={1340} fill="#8b3b2e" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-1200 ${700 + i * 50} H3120`} stroke="#f2e6dc" strokeWidth={3} opacity={0.8} />)}</Svg> },
      ],
    };
  },

  // TV news studio: LED wall with replay, light strips, glossy floor.
  studio: ({ frame }) => ({
    rim: { dx: 0, dy: -5 },
    layers: [
      {
        p: 0.5,
        node: (
          <Svg>
            <defs>
              <linearGradient id="stw" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0c1430" />
                <stop offset="1" stopColor="#1d2c5a" />
              </linearGradient>
            </defs>
            <rect x={-1200} y={0} width={4320} height={1080} fill="url(#stw)" />
            {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-1200 + i * 180} y={0} width={6} height={900} fill="#5ab0ff" opacity={0.25 + 0.15 * Math.sin(frame / 20 + i)} />)}
            <rect x={300} y={140} width={900} height={500} rx={10} fill="#05070f" stroke="#5ab0ff" strokeWidth={4} />
          </Svg>
        ),
      },
      { p: 0.55, node: <Svg><g transform="translate(750 630) scale(2.05)">{PROPS_REF.tv_screen({ props: { show: "replay", w: 430, h: 236 }, frame, id: "st" })}</g></Svg> },
      { p: 1, node: <Svg><rect x={-1200} y={880} width={4320} height={1200} fill="#0e1428" /><rect x={-1200} y={880} width={4320} height={300} fill="url(#lightTop)" opacity={0.5} /></Svg> },
    ],
  }),

  // Online game seen full screen: pixel city at night.
  gamescreen: ({ frame }) => ({
    rim: { dx: 0, dy: 0 },
    layers: [
      {
        p: 0.6,
        node: (
          <Svg>
            <rect x={-1200} y={0} width={4320} height={1080} fill="#0d1440" />
            {Array.from({ length: 60 }, (_, i) => <rect key={i} x={-1200 + (i * 97) % 4320} y={(i * 53) % 500} width={6} height={6} fill="#fff" opacity={0.3 + 0.5 * ((i + Math.floor(frame / 6)) % 2)} />)}
            {Array.from({ length: 30 }, (_, i) => {
              const h = 200 + ((i * 137) % 380);
              return <g key={i}><rect x={-1200 + i * 150} y={880 - h} width={140} height={h} fill="#1c2a6e" />{Array.from({ length: Math.floor(h / 60) }, (_, k) => <rect key={k} x={-1180 + i * 150} y={900 - h + k * 60} width={20} height={20} fill={(i + k) % 3 ? "#30458f" : "#f7d36b"} />)}</g>;
            })}
            <rect x={-1200} y={880} width={4320} height={1200} fill="#26357a" />
            {Array.from({ length: 80 }, (_, i) => <rect key={i} x={-1200 + i * 54} y={880} width={50} height={50} fill={i % 2 ? "#2d3e8a" : "#34479a"} />)}
          </Svg>
        ),
      },
    ],
  }),

  // Flat explainer diagram: dark blue blueprint grid.
  blueprint: () => ({
    rim: { dx: 0, dy: 0 },
    layers: [
      {
        p: 0.9,
        node: (
          <Svg>
            <rect x={-1200} y={-200} width={4320} height={1500} fill="#14243a" />
            {Array.from({ length: 120 }, (_, i) => <path key={`v${i}`} d={`M${-1200 + i * 40} -200 V1300`} stroke="#22405e" strokeWidth={i % 5 ? 1 : 2.5} />)}
            {Array.from({ length: 40 }, (_, i) => <path key={`h${i}`} d={`M-1200 ${-200 + i * 40} H3120`} stroke="#22405e" strokeWidth={i % 5 ? 1 : 2.5} />)}
          </Svg>
        ),
      },
    ],
  }),

  // Soft bokeh backdrop for extreme close-ups. props: c1, c2
  bokeh: ({ frame, props }) => ({
    rim: { dx: -5, dy: -4 },
    layers: [
      {
        p: 0.2,
        node: (
          <Svg>
            <defs>
              <linearGradient id="bk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={props.c1 ?? "#3b2a55"} />
                <stop offset="1" stopColor={props.c2 ?? "#c9826f"} />
              </linearGradient>
            </defs>
            <rect x={-1200} y={0} width={4320} height={H} fill="url(#bk)" />
            {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-200 + hash(i) * 2400} cy={hash(i + 7) * 1080 + Math.sin(frame / 40 + i) * 10} r={30 + hash(i + 2) * 90} fill={props.dot ?? "#ffd9b0"} opacity={0.08 + hash(i + 5) * 0.14} />)}
          </Svg>
        ),
      },
    ],
  }),

  // Dark gradient stage for title cards and the CTA end card.
  void: ({ props }) => ({
    rim: { dx: 0, dy: -5 },
    layers: [
      {
        p: 0,
        node: (
          <Svg>
            <defs>
              <radialGradient id="vd" cx="0.5" cy="0.95" r="0.8">
                <stop offset="0" stopColor={props.glow ?? "#8a3b2c"} />
                <stop offset="1" stopColor={props.bg ?? "#160f22"} />
              </radialGradient>
            </defs>
            <rect x={-1200} y={0} width={4320} height={H} fill="url(#vd)" />
            <path d="M-1200 900 H3120" stroke="#ffb27a" strokeOpacity={0.35} strokeWidth={3} />
          </Svg>
        ),
      },
    ],
  }),
};

export const getScene = (name: string, a: SP): SceneDef => {
  const s = SCENES[name];
  if (!s) throw new Error(`Unknown scene "${name}". Add it to src/scenes.tsx.`);
  return s(a);
};
