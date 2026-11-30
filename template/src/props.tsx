import React from "react";

// Every prop is drawn around its own origin: grounded props sit on y = 0, small objects are centered.
// state/props used: see each entry. Add new props here when a script needs an object that is missing.
type PP = { props: Record<string, any>; frame: number; id: string };

const INK = "#0d0b12";
const RIM = "#f6d2a8";
const CREAM = "#f3ece2";

const Steam: React.FC<{ frame: number; w?: number }> = ({ frame, w = 1 }) => (
  <g opacity={0.55} stroke="#ffffff" strokeWidth={6 * w} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const t = (frame / 24 + i * 0.33) % 1;
      return (
        <path key={i} opacity={Math.sin(t * Math.PI)} d={`M${(i - 1) * 16 * w} ${-10 - t * 60 * w} q${10 * w} ${-14 * w} 0 ${-28 * w} q${-10 * w} ${-14 * w} 0 ${-28 * w}`} />
      );
    })}
  </g>
);

const SoccerBall: React.FC<{ r: number; spin: number }> = ({ r, spin }) => (
  <g>
    <circle r={r} fill="#f4f1ea" stroke={INK} strokeWidth={r * 0.06} />
    <g transform={`rotate(${spin})`}>
      <path d={pent(0, 0, r * 0.32)} fill={INK} />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a})`} d={pent(0, -r * 0.78, r * 0.22)} fill={INK} />
      ))}
    </g>
    <path d={`M${-r * 0.55} ${-r * 0.55} a${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.5} ${-r * 0.25}`} stroke="rgba(255,255,255,0.8)" strokeWidth={r * 0.08} fill="none" />
  </g>
);

function pent(cx: number, cy: number, r: number) {
  let d = "";
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * (Math.PI / 180);
    d += `${i ? "L" : "M"}${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
  }
  return d + "Z";
}

export const PROPS: Record<string, React.FC<PP>> = {
  // Coffee mug. props: steam (bool), color
  cup: ({ props, frame }) => (
    <g>
      {props.steam !== false && <g transform="translate(0 -70)"><Steam frame={frame} /></g>}
      <path d="M-38 -70 L38 -70 L32 0 L-32 0 Z" fill={props.color ?? "#ece7df"} stroke={RIM} strokeWidth={3} />
      <path d="M36 -56 q30 2 26 24 q-4 18 -30 16" stroke={props.color ?? "#ece7df"} strokeWidth={9} fill="none" />
      <path d="M-38 -70 L38 -70 L32 0 L-32 0 Z" fill="url(#cyl)" />
      <ellipse cx={0} cy={-70} rx={38} ry={8} fill="#5a3826" />
      <ellipse cx={-6} cy={-71} rx={22} ry={4} fill="#8a5a3c" opacity={0.7} />
      <path d="M-30 -60 L-26 -8" stroke="rgba(255,255,255,0.7)" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  saucer: () => <ellipse rx={70} ry={12} fill="#d9d3cb" stroke={RIM} strokeWidth={2} />,
  // Housefly. props: wings flap speed
  fly: ({ frame, props }) => {
    const flap = Math.sin(frame * (props.flap ?? 2.6)) * 0.5 + 0.5;
    return (
      <g>
        <ellipse cx={-22} cy={-26} rx={26} ry={12 + flap * 6} fill="rgba(220,235,255,0.55)" stroke="#fff" strokeWidth={1.5} transform={`rotate(${-30 - flap * 25} -4 -10)`} />
        <ellipse cx={20} cy={-26} rx={26} ry={12 + flap * 6} fill="rgba(220,235,255,0.55)" stroke="#fff" strokeWidth={1.5} transform={`rotate(${30 + flap * 25} 4 -10)`} />
        <ellipse rx={28} ry={18} fill={INK} />
        <circle cx={-26} cy={-6} r={12} fill="#8c1d1d" />
        <path d="M-12 14 l-10 16 M0 16 l0 18 M12 14 l10 16" stroke={INK} strokeWidth={3.5} />
      </g>
    );
  },
  table_round: ({ props }) => (
    <g>
      <rect x={-8} y={-150} width={16} height={150} fill={INK} />
      <path d="M-60 0 L60 0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={0} cy={-150} rx={props.w ?? 130} ry={26} fill={props.color ?? "#5c4a63"} stroke={RIM} strokeWidth={3} />
      <ellipse cx={0} cy={-150} rx={props.w ?? 130} ry={26} fill="url(#tableTop)" />
      <path d={`M${-(props.w ?? 130)} -150 v26 a${props.w ?? 130} 26 0 0 0 ${2 * (props.w ?? 130)} 0 v-26`} fill={props.cloth ?? "#4d3c55"} />
      <path d={`M${-(props.w ?? 130)} -150 v26 a${props.w ?? 130} 26 0 0 0 ${2 * (props.w ?? 130)} 0 v-26`} fill="url(#cyl)" />
      <ellipse cx={0} cy={4} rx={120} ry={14} fill="url(#ao)" />
    </g>
  ),
  chair: () => (
    <g stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round">
      <path d="M-34 0 L-30 -110 L34 -110 L30 0 M-30 -110 L-36 -230" />
      <path d="M-36 -230 q20 -10 0 -30" />
    </g>
  ),
  // Ruler. props: len, label
  ruler: ({ props }) => {
    const len = props.len ?? 420;
    const ticks = [];
    for (let y = 8; y < len; y += 14) ticks.push(<path key={y} d={`M-22 ${-len + y} h${y % 70 === 8 ? 22 : 12}`} stroke="#6b6253" strokeWidth={2} />);
    return (
      <g>
        <rect x={-24} y={-len} width={48} height={len} rx={4} fill="#e9dcc0" stroke={RIM} strokeWidth={3} />
        {ticks}
      </g>
    );
  },
  phone: ({ props }) => (
    <g transform={`rotate(${props.tilt ?? 0})`}>
      <rect x={-26} y={-48} width={52} height={96} rx={10} fill="#1d1f29" stroke={RIM} strokeWidth={3} />
      <rect x={-21} y={-40} width={42} height={78} rx={5} fill={props.on ? "#5b8cff" : "#2e3446"} />
    </g>
  ),
  flowerpot: () => (
    <g>
      <path d="M-46 -90 L46 -90 L34 0 L-34 0 Z" fill="#b5532e" stroke={RIM} strokeWidth={3} />
      <rect x={-52} y={-102} width={104} height={18} rx={4} fill="#c9643a" />
      <path d="M0 -100 q-10 -50 -40 -70 M0 -100 q8 -60 34 -80 M0 -100 v-80" stroke="#2f6b3a" strokeWidth={6} fill="none" />
      {[[-42, -172], [36, -184], [0, -186], [-14, -150], [20, -140]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} r={9} fill="#e0344a" />)}
          <circle r={6} fill="#ffd166" />
        </g>
      ))}
    </g>
  ),
  soccer_ball: ({ props, frame }) => <SoccerBall r={props.r ?? 34} spin={(props.spin ?? 0) * frame} />,
  pingpong_ball: ({ props }) => <circle r={props.r ?? 9} fill="#fff8ec" stroke="#ffd9a0" strokeWidth={2} />,
  paddle: ({ props }) => (
    <g transform={`rotate(${props.tilt ?? 0})`}>
      <rect x={-6} y={0} width={12} height={46} rx={4} fill="#8a5a33" />
      <ellipse cy={-30} rx={34} ry={38} fill={props.color ?? "#c62828"} stroke={RIM} strokeWidth={2.5} />
    </g>
  ),
  baseball: ({ props }) => (
    <g>
      <circle r={props.r ?? 14} fill="#f7f4ec" />
      <path d={`M${-(props.r ?? 14) * 0.6} ${-(props.r ?? 14) * 0.7} q${(props.r ?? 14) * 0.5} ${(props.r ?? 14) * 0.7} 0 ${(props.r ?? 14) * 1.4} M${(props.r ?? 14) * 0.6} ${-(props.r ?? 14) * 0.7} q${-(props.r ?? 14) * 0.5} ${(props.r ?? 14) * 0.7} 0 ${(props.r ?? 14) * 1.4}`} stroke="#d33" strokeWidth={2} fill="none" />
    </g>
  ),
  bat: ({ props }) => (
    <g transform={`rotate(${props.tilt ?? -60})`}>
      <path d="M-6 0 L6 0 L14 -230 Q0 -246 -14 -230 Z" fill="#b07a45" stroke={RIM} strokeWidth={2.5} />
      <rect x={-8} y={-4} width={16} height={14} rx={3} fill="#2a2a2a" />
    </g>
  ),
  boxing_glove: ({ props }) => (
    <g transform={`scale(${props.flip ? -1 : 1} 1)`}>
      <path d="M-30 -24 q0 -30 34 -30 q40 0 40 34 q0 34 -40 34 h-20 q-14 0 -14 -16 Z" fill={props.color ?? "#b8392f"} stroke={RIM} strokeWidth={3} />
      <rect x={-46} y={-20} width={20} height={36} rx={4} fill="#efe8dc" />
    </g>
  ),
  keeper_glove: ({ props }) => <ellipse rx={26} ry={30} fill={props.color ?? "#f5c518"} stroke="#b88a00" strokeWidth={4} />,
  clipboard: () => (
    <g>
      <rect x={-56} y={-74} width={112} height={148} rx={8} fill="#c89a5e" stroke={RIM} strokeWidth={3} />
      <rect x={-46} y={-60} width={92} height={124} fill="#fbf7ee" />
      <path d="M-34 -36 l12 12 m0 -12 l-12 12 M10 0 a10 10 0 1 0 0.1 0 M-30 28 q30 -30 60 -10" stroke="#c0392b" strokeWidth={4} fill="none" />
      <rect x={-20} y={-80} width={40} height={14} rx={4} fill="#777" />
    </g>
  ),
  car: ({ props }) => (
    <g transform={`scale(${props.flip ? -1 : 1} 1)`}>
      <path d="M-260 -40 L-250 -110 Q-240 -130 -200 -134 L-120 -196 Q-100 -210 -60 -210 L110 -210 Q140 -210 160 -190 L220 -134 Q262 -130 266 -96 L268 -40 Z" fill={props.color ?? "#2a2730"} stroke={RIM} strokeWidth={3} />
      <path d="M-104 -186 L-56 -192 L-50 -138 L-160 -138 Z M-30 -192 L100 -192 L150 -138 L-26 -138 Z" fill="#4c5a75" opacity={0.9} />
      {[-170, 170].map((x) => (
        <g key={x} transform={`translate(${x} -40)`}>
          <circle r={46} fill={INK} />
          <circle r={22} fill="#7c7f8a" />
        </g>
      ))}
      <ellipse cx={258} cy={-110} rx={16} ry={9} fill={props.lights ? "#fff2b0" : "#555"} />
      <rect x={-262} y={-118} width={16} height={18} fill="#c0302a" />
    </g>
  ),
  goal: ({ props }) => {
    const w = props.w ?? 640, h = props.h ?? 230;
    const net = [];
    for (let x = -w / 2; x <= w / 2; x += 26) net.push(<path key={`x${x}`} d={`M${x} ${-h} L${x * 0.92} 0`} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />);
    for (let y = -h; y <= 0; y += 26) net.push(<path key={`y${y}`} d={`M${-w / 2} ${y} L${w / 2} ${y}`} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />);
    return (
      <g>
        {net}
        <path d={`M${-w / 2} 0 L${-w / 2} ${-h} L${w / 2} ${-h} L${w / 2} 0`} stroke="#f7f7f2" strokeWidth={12} fill="none" />
      </g>
    );
  },
  pingpong_table: () => (
    <g>
      <path d="M-300 -150 L300 -150 L340 -110 L-340 -110 Z" fill="#1f3550" stroke={RIM} strokeWidth={3} />
      <path d="M0 -150 L0 -110 M-320 -130 L320 -130" stroke="#f2f2f2" strokeWidth={3} />
      <rect x={-6} y={-178} width={12} height={30} fill="#ddd" opacity={0.7} />
      <path d="M-300 -110 v110 M300 -110 v110 M-200 -110 v100 M200 -110 v100" stroke={INK} strokeWidth={10} />
    </g>
  ),
  starter_pistol: () => (
    <g>
      <path d="M0 0 h56 v14 h-30 l-6 26 h-16 l4 -26 h-8 z" fill="#2c2c34" stroke={RIM} strokeWidth={2} />
    </g>
  ),
  tv_camera: ({ props }) => (
    <g transform={`rotate(${props.tilt ?? 0})`}>
      <path d="M0 -400 L0 -60" stroke="#222" strokeWidth={4} />
      <rect x={-70} y={-60} width={140} height={90} rx={12} fill="#2b2f3a" stroke={RIM} strokeWidth={3} />
      <circle cx={0} cy={50} r={34} fill="#1a1d25" stroke="#566" strokeWidth={5} />
      <circle cx={0} cy={50} r={14} fill="#6fa8ff" opacity={0.8} />
      <circle cx={52} cy={-40} r={6} fill="#ff3b30" />
    </g>
  ),
  monitor_desk: ({ props }) => (
    <g>
      <rect x={-240} y={-160} width={480} height={18} fill="#2a2433" />
      <path d="M-220 -142 v142 M220 -142 v142" stroke={INK} strokeWidth={12} />
      <rect x={-130} y={-380} width={260} height={160} rx={8} fill="#141320" stroke={RIM} strokeWidth={3} />
      <rect x={-118} y={-368} width={236} height={136} fill={props.screen ?? "#3a2f7a"} />
      <rect x={-12} y={-220} width={24} height={60} fill="#222" />
      <rect x={-110} y={-176} width={180} height={14} rx={3} fill="#3d3550" />
    </g>
  ),
  bed: () => (
    <g>
      <rect x={-260} y={-110} width={520} height={70} rx={14} fill="#463a6e" />
      <rect x={-270} y={-60} width={540} height={60} fill="#2b2240" />
      <rect x={-250} y={-150} width={130} height={46} rx={18} fill="#cfc6ea" />
      <rect x={-280} y={-200} width={22} height={200} fill="#2b2240" />
    </g>
  ),
  lamp_post: ({ props }) => (
    <g>
      <path d="M0 0 V-520 q0 -30 40 -30 h40" stroke={INK} strokeWidth={12} fill="none" />
      <path d="M60 -556 h50 l-10 20 h-30 z" fill={INK} />
      {props.on && <circle cx={85} cy={-532} r={22} fill="#ffe6a8" filter="url(#glow)" />}
    </g>
  ),
  traffic_light: ({ props }) => (
    <g>
      <rect x={-6} y={-460} width={12} height={460} fill={INK} />
      <rect x={-34} y={-600} width={68} height={170} rx={12} fill="#1b1a22" stroke={RIM} strokeWidth={2} />
      {["red", "amber", "green"].map((c, i) => (
        <circle key={c} cy={-570 + i * 52} r={20} fill={props.light === c ? { red: "#ff3b30", amber: "#ffb020", green: "#38e07b" }[c] : "#333"} filter={props.light === c ? "url(#glow)" : undefined} />
      ))}
    </g>
  ),
  brain_icon: () => (
    <path d="M0 -40 C-40 -80 -70 -40 -48 -24 C-70 -6 -40 20 -10 6 C-6 30 6 30 10 6 C40 20 70 -6 48 -24 C70 -40 40 -80 0 -40 Z" fill="none" stroke="#ffd56a" strokeWidth={5} filter="url(#glow)" />
  ),
  tree: ({ props }) => (
    <g>
      <rect x={-10} y={-200} width={20} height={200} fill={props.color ?? INK} />
      {[[-50, -260, 80], [40, -280, 90], [0, -340, 90], [-30, -320, 70]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={props.color ?? INK} />)}
    </g>
  ),
  // Balcony with lit French door; flowerpot sits at (0,-40) on the slab.
  balcony: () => (
    <g>
      <rect x={-170} y={-330} width={340} height={300} fill="#3a2a45" />
      <rect x={-90} y={-310} width={180} height={280} fill="url(#win)" />
      <path d="M0 -310 v280 M-90 -200 h180" stroke="#24192b" strokeWidth={8} />
      <rect x={-90} y={-310} width={180} height={280} fill="url(#glass)" />
      <rect x={-220} y={-34} width={440} height={30} fill="#2b1f33" stroke={RIM} strokeWidth={2} />
      <rect x={-220} y={-34} width={440} height={30} fill="url(#shadeV)" />
      {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-210 + i * 30} y={-120} width={6} height={86} fill={INK} />)}
      <rect x={-216} y={-126} width={432} height={10} fill={INK} />
      <path d="M-220 -4 l30 60 h380 l30 -60" fill="#000" opacity={0.25} />
    </g>
  ),
  // Zebra crossing seen at an angle; origin = near edge centre.
  zebra: ({ props }) => (
    <g opacity={props.opacity ?? 0.85}>
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-420 + i * 110} 0 l40 0 l-30 -90 l-30 0 Z`} fill="#e9e2d6" />)}
    </g>
  ),
  // Monitor / TV. props.show: "replay" | "slides" | "game" | "news" | "static"
  tv_screen: ({ props, frame }) => {
    const w = props.w ?? 420, h = props.h ?? 250;
    const show = props.show ?? "replay";
    const step = Math.floor(frame / 12) % 4;
    return (
      <g>
        <rect x={-w / 2 - 14} y={-h - 14} width={w + 28} height={h + 28} rx={10} fill="#141320" stroke={RIM} strokeWidth={3} />
        <clipPath id={`tv${w}${h}`}><rect x={-w / 2} y={-h} width={w} height={h} /></clipPath>
        <g clipPath={`url(#tv${w}${h})`}>
          {show === "replay" && (
            <g>
              <rect x={-w / 2} y={-h} width={w} height={h} fill="#2e6b45" />
              <path d={`M${-w / 2} ${-h * 0.35} H${w / 2}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
              <rect x={w * 0.05} y={-h * 0.85} width={w * 0.38} height={h * 0.45} fill="none" stroke="#fff" strokeWidth={4} />
              <circle cx={-w * 0.12} cy={-h * 0.3} r={9} fill="#d8312b" />
              <circle cx={-w * 0.06} cy={-h * 0.3} r={6} fill="#3cd070" />
              <circle cx={-w * 0.09} cy={-h * 0.3} r={34 + 4 * Math.sin(frame / 4)} fill="none" stroke="#ff3b30" strokeWidth={6} />
            </g>
          )}
          {show === "slides" && (
            <g>
              <rect x={-w / 2} y={-h} width={w} height={h} fill={["#3a2f6a", "#5a2f4a", "#2f4a6a", "#4a3a2a"][step]} />
              <circle cx={-w * 0.2 + step * 40} cy={-h * 0.45} r={34} fill={INK} />
              <rect x={-w * 0.2 + step * 40 - 6} y={-h * 0.45 + 30} width={12} height={70} fill={INK} />
              <rect x={w / 2 - 70} y={-h + 12} width={56} height={22} rx={4} fill="#000" opacity={0.5} />
              <text x={w / 2 - 42} y={-h + 29} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={16} fill="#fff">{`${step + 1}/4`}</text>
            </g>
          )}
          {show === "game" && (
            <g>
              <rect x={-w / 2} y={-h} width={w} height={h} fill="#1a2a6a" />
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-w / 2 + i * (w / 8)} y={-h * (0.3 + 0.08 * (i % 3))} width={w / 8 - 6} height={h} fill="#22357f" />)}
              <rect x={-w * 0.3} y={-h * 0.28} width={18} height={26} fill="#ff4a4a" />
              <rect x={w * 0.2} y={-h * 0.28} width={18} height={26} fill="#5ad1ff" />
            </g>
          )}
          {show === "news" && <rect x={-w / 2} y={-h} width={w} height={h} fill="#1d3a7a" />}
          {show === "static" && <rect x={-w / 2} y={-h} width={w} height={h} fill="#222" />}
          <rect x={-w / 2} y={-h} width={w} height={h} fill="url(#glass)" />
        </g>
      </g>
    );
  },
  // Curved glossy news desk with glowing edge.
  news_desk: () => (
    <g>
      <path d="M-420 -200 Q0 -260 420 -200 L380 0 Q0 -40 -380 0 Z" fill="#1d2a4a" stroke="#5ab0ff" strokeWidth={4} />
      <path d="M-420 -200 Q0 -260 420 -200 L380 0 Q0 -40 -380 0 Z" fill="url(#shadeV)" />
      <path d="M-410 -196 Q0 -254 410 -196" stroke="#bfe4ff" strokeWidth={3} fill="none" filter="url(#glow)" />
    </g>
  ),
  // Stadium giant screen on a frame, showing the replay.
  giant_screen: ({ frame }) => (
    <g>
      <rect x={-12} y={-80} width={24} height={80} fill={INK} />
      <rect x={-520} y={-430} width={1040} height={360} rx={12} fill="#0d0c14" stroke="#8fa0c8" strokeWidth={4} />
      <g transform="translate(0 -88) scale(2.3)">{PROPS.tv_screen({ props: { show: "replay", w: 430, h: 140 }, frame, id: "gs" })}</g>
    </g>
  ),
  starting_block: () => (
    <g>
      <path d="M-60 0 L60 0 L40 -30 L-30 -30 Z" fill="#a0a6b0" stroke={RIM} strokeWidth={2} />
      <rect x={-50} y={-50} width={30} height={22} rx={4} fill="#c63a2c" transform="rotate(-30 -35 -40)" />
      <rect x={10} y={-50} width={30} height={22} rx={4} fill="#c63a2c" transform="rotate(-30 25 -40)" />
    </g>
  ),
  gaming_chair: ({ props }) => (
    <g transform={`scale(${props.flip ? -1 : 1} 1)`}>
      <path d="M-40 -330 q-14 -60 30 -70 h30 q36 10 26 70 l-6 150 h-74 Z" fill="#2b2140" stroke="#d8312b" strokeWidth={6} />
      <rect x={-50} y={-180} width={110} height={30} rx={8} fill="#2b2140" />
      <path d="M5 -150 v100 M-50 -10 h110" stroke="#111" strokeWidth={10} />
      <circle cx={-50} cy={-4} r={8} fill="#111" />
      <circle cx={60} cy={-4} r={8} fill="#111" />
    </g>
  ),
  trophy: () => (
    <g>
      <rect x={-34} y={-24} width={68} height={24} fill="#6b4a1a" />
      <path d="M-14 -24 v-40 h28 v40 Z" fill="#d9a53a" />
      <path d="M-56 -150 h112 q-6 80 -56 90 q-50 -10 -56 -90 Z" fill="#f2c14e" stroke="#fff3c4" strokeWidth={3} />
      <path d="M-56 -140 q-40 10 -20 50 M56 -140 q40 10 20 50" stroke="#f2c14e" strokeWidth={10} fill="none" />
      <path d="M-56 -150 h112 q-6 80 -56 90 q-50 -10 -56 -90 Z" fill="url(#cyl)" />
    </g>
  ),
  // Lab result sheet. props.text
  paper: ({ props }) => (
    <g>
      <rect x={-60} y={-80} width={120} height={160} rx={4} fill="#f7f3ea" stroke={RIM} strokeWidth={2} />
      {[-50, -30, -10, 10].map((y) => <rect key={y} x={-44} y={y} width={88} height={6} fill="#c9c2b4" />)}
      <rect x={-50} y={30} width={100} height={34} rx={4} fill="none" stroke="#2e9e5b" strokeWidth={4} />
      <text x={0} y={55} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={18} fill="#2e9e5b">{props.text ?? "ÂM TÍNH"}</text>
    </g>
  ),
  pointer: () => <path d="M0 0 L150 -110" stroke="#c9a46a" strokeWidth={6} strokeLinecap="round" />,
  // Row of fan silhouettes. props: n, cheer (bool), color
  crowd_row: ({ props, frame }) => (
    <g>
      {Array.from({ length: props.n ?? 30 }, (_, i) => {
        const up = props.cheer ? Math.abs(Math.sin(frame / 5 + i * 1.7)) * 26 : 0;
        const x = (i - (props.n ?? 30) / 2) * 64 + (i % 2) * 10;
        return (
          <g key={i} transform={`translate(${x} ${-up})`}>
            <circle cy={-150} r={30} fill={props.color ?? "#3b3b5c"} />
            <rect x={-24} y={-120} width={48} height={140} rx={18} fill={props.color ?? "#3b3b5c"} />
            {props.cheer && <path d={`M-20 -110 l-26 -70 M20 -110 l26 -70`} stroke={props.color ?? "#3b3b5c"} strokeWidth={12} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  ),
  infield: () => (
    <g>
      <path d="M0 -40 L900 120 L0 280 L-900 120 Z" fill="#a8693c" />
      <path d="M0 -40 L900 120 L0 280 L-900 120 Z" fill="url(#shadeV)" opacity={0.5} />
      <ellipse cx={0} cy={120} rx={90} ry={22} fill="#b97a48" />
      <path d="M0 260 L-860 110 M0 260 L860 110" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} />
    </g>
  ),
  bench: () => (
    <g>
      <rect x={-160} y={-80} width={320} height={18} rx={4} fill="#5a4030" stroke={RIM} strokeWidth={2} />
      <path d="M-140 -62 v62 M140 -62 v62" stroke={INK} strokeWidth={10} />
    </g>
  ),
  stoop: () => (
    <g>
      {[0, 1, 2].map((i) => <rect key={i} x={-200 + i * 20} y={-40 - i * 40} width={400 - i * 40} height={42} fill={["#4a3a52", "#55445e", "#60506a"][i]} stroke={RIM} strokeOpacity={0.3} />)}
      <rect x={-200} y={-120} width={400} height={120} fill="url(#shadeV)" opacity={0.5} />
    </g>
  ),
  dotted_path: ({ props }) => (
    <path d={props.d} stroke={props.color ?? CREAM} strokeWidth={props.w ?? 5} strokeDasharray="2 14" strokeLinecap="round" fill="none" opacity={props.opacity ?? 0.9} />
  ),
};

export const PropShape: React.FC<{ type: string; props: Record<string, any>; frame: number; id: string }> = ({ type, props, frame, id }) => {
  const C = PROPS[type];
  if (!C) throw new Error(`Unknown prop "${type}". Add it to src/props.tsx.`);
  return <C props={props} frame={frame} id={id} />;
};
