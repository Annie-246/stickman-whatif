import React from "react";
import type { Character, Expr } from "./types";
import { RIG, resolveHip, type Pose } from "./poses";
import { PropShape } from "./props";

const INK = "#0d0b12";
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number) => [Math.sin(rad(a)), Math.cos(rad(a))] as const;
type V = [number, number];
const add = (p: V, a: number, len: number): V => {
  const [dx, dy] = dir(a);
  return [p[0] + dx * len, p[1] + dy * len];
};
const pl = (...pts: V[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

export type Skeleton = {
  hip: V; neck: V; shoulder: V; head: V; headAngle: number;
  elbowB: V; handB: V; elbowF: V; handF: V;
  kneeB: V; footB: V; kneeF: V; footF: V; footAngB: number; footAngF: number;
};

export function skeleton(p0: Pose): Skeleton {
  const p = resolveHip(p0);
  const hip: V = [0, -p.hip!];
  const torsoA = 180 - p.lean; // lean forward tilts the spine toward +x
  const neck = add(hip, torsoA, RIG.torso);
  const shoulder = add(hip, torsoA, RIG.torso * 0.86);
  const headAngle = p.lean + p.head;
  const head = add(neck, 180 - headAngle, RIG.neck + RIG.head);
  const arm = (a: [number, number]) => {
    const e = add(shoulder, a[0] + p.lean, RIG.upper);
    return [e, add(e, a[0] + a[1] + p.lean, RIG.fore)] as const;
  };
  const leg = (l: [number, number]) => {
    const k = add(hip, l[0], RIG.thigh);
    return [k, add(k, l[0] + l[1], RIG.shin), l[0] + l[1]] as const;
  };
  const [elbowB, handB] = arm(p.aB);
  const [elbowF, handF] = arm(p.aF);
  const [kneeB, footB, footAngB] = leg(p.lB);
  const [kneeF, footF, footAngF] = leg(p.lF);
  return { hip, neck, shoulder, head, headAngle, elbowB, handB, elbowF, handF, kneeB, footB, kneeF, footF, footAngB, footAngF };
}

// Face drawn in head-local coordinates (head centered at 0,0, radius RIG.head).
const Face: React.FC<{ e: Expr; facing: number; blink: boolean }> = ({ e, facing, blink }) => {
  const W = "#fbf6ee";
  const fx = facing === 0 ? 0 : 22 * facing;
  const sp = facing === 0 ? 22 : 15;
  const eyes: V[] = [[fx - sp, -8], [fx + sp, -8]];
  const kind = blink && (e.eyes ?? "dot") !== "closed" ? "closed" : e.eyes ?? "dot";
  const look = facing === 0 ? 0 : 3 * facing;
  const brow = (x: number, y: number, tilt: number, i: number) => (
    <path key={`b${i}`} d={`M${x - 11} ${y - 18 + (i ? tilt : -tilt)} L${x + 11} ${y - 18 + (i ? -tilt : tilt)}`} stroke={W} strokeWidth={6} strokeLinecap="round" />
  );
  const eye = ([x, y]: V, i: number) => {
    switch (kind) {
      case "happy":
        return <path key={i} d={`M${x - 9} ${y + 4} Q${x} ${y - 9} ${x + 9} ${y + 4}`} stroke={W} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      case "wide":
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={12} fill={W} />
            <circle cx={x + look} cy={y + 1} r={5.5} fill={INK} />
          </g>
        );
      case "shock":
        return <ellipse key={i} cx={x} cy={y - 2} rx={9} ry={11} stroke={W} strokeWidth={4.5} fill="none" />;
      case "sleepy":
        return <path key={i} d={`M${x - 10} ${y} L${x + 10} ${y} M${x - 8} ${y} Q${x} ${y + 9} ${x + 8} ${y}`} stroke={W} strokeWidth={4.5} fill={W} strokeLinecap="round" />;
      case "closed":
        return <path key={i} d={`M${x - 9} ${y + 1} Q${x} ${y + 5} ${x + 9} ${y + 1}`} stroke={W} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "angry":
        return (
          <g key={i}>
            <ellipse cx={x + look} cy={y + 2} rx={5.5} ry={7} fill={W} />
            {brow(x, y + 6, i ? -5 : 5, i)}
          </g>
        );
      case "focus":
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={11} fill={W} />
            <circle cx={x + look} cy={y} r={5} fill={INK} />
            {brow(x, y + 2, i ? -6 : 6, i)}
          </g>
        );
      case "sad":
        return (
          <g key={i}>
            <ellipse cx={x} cy={y + 2} rx={5} ry={6.5} fill={W} />
            {brow(x, y + 6, i ? 5 : -5, i)}
          </g>
        );
      case "side":
        return <ellipse key={i} cx={x + 6 * (facing || 1)} cy={y} rx={4.5} ry={7} fill={W} />;
      default:
        return <ellipse key={i} cx={x + look} cy={y} rx={5.5} ry={7.5} fill={W} />;
    }
  };
  const mx = facing === 0 ? 0 : fx;
  const my = 24;
  const mouth = (() => {
    switch (e.mouth ?? "smile") {
      case "none":
        return null;
      case "grin":
        return <path d={`M${mx - 16} ${my - 4} Q${mx} ${my + 18} ${mx + 16} ${my - 4} Z`} fill={W} />;
      case "flat":
        return <path d={`M${mx - 11} ${my} L${mx + 11} ${my}`} stroke={W} strokeWidth={5} strokeLinecap="round" />;
      case "o":
        return <ellipse cx={mx} cy={my + 2} rx={7} ry={9} stroke={W} strokeWidth={4.5} fill="none" />;
      case "open":
        return <ellipse cx={mx} cy={my + 2} rx={9} ry={11} fill={W} />;
      case "frown":
        return <path d={`M${mx - 12} ${my + 5} Q${mx} ${my - 5} ${mx + 12} ${my + 5}`} stroke={W} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "smirk":
        return <path d={`M${mx - 12} ${my + 2} Q${mx + 2} ${my + 6} ${mx + 13} ${my - 5}`} stroke={W} strokeWidth={5} fill="none" strokeLinecap="round" />;
      default:
        return <path d={`M${mx - 13} ${my - 2} Q${mx} ${my + 11} ${mx + 13} ${my - 2}`} stroke={W} strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  })();
  return (
    <g>
      {e.brain && (
        <g filter="url(#glow)" opacity={0.95}>
          <path
            d={`M${fx - 2} -54 C${fx - 18} -66 ${fx - 40} -60 ${fx - 38} -44 C${fx - 46} -34 ${fx - 36} -22 ${fx - 22} -26 C${fx - 16} -20 ${fx - 6} -22 ${fx - 2} -28 Z M${fx + 2} -54 C${fx + 18} -66 ${fx + 40} -60 ${fx + 38} -44 C${fx + 46} -34 ${fx + 36} -22 ${fx + 22} -26 C${fx + 16} -20 ${fx + 6} -22 ${fx + 2} -28 Z M${fx - 26} -46 q8 4 14 -2 M${fx + 26} -46 q-8 4 -14 -2`}
            stroke="#ffd56a" strokeWidth={3.2} fill="rgba(255,200,90,0.12)"
          />
          <path d={`M${fx} -28 L${eyes[0][0]} ${eyes[0][1] - 12} M${fx} -28 L${eyes[1][0]} ${eyes[1][1] - 12}`} stroke="#ffd56a" strokeWidth={2.4} />
        </g>
      )}
      {eyes.map(eye)}
      {mouth}
      {e.sweat && <path d={`M${-fx - 40} -30 q-7 12 0 16 q7 -4 0 -16`} fill="#9fd8ff" />}
    </g>
  );
};

export const Stickman: React.FC<{
  pose: Pose;
  char: Character;
  charId: string;
  facing: -1 | 0 | 1;
  expr: Expr;
  blink: boolean;
  rimDx: number;
  rimDy: number;
  holding?: { prop: string; hand: "L" | "R"; props?: Record<string, unknown> };
  frame: number;
  shadow?: boolean;
}> = ({ pose, char, charId, facing, expr, blink, rimDx, rimDy, holding, frame, shadow = true }) => {
  // Facing the camera: mirror the front limbs onto the back side so the figure is symmetric.
  const s = skeleton(facing === 0 ? { ...pose, aB: [-pose.aF[0], -pose.aF[1]], lB: [-pose.lF[0], -pose.lF[1]] } : pose);
  const flip = facing === -1 ? -1 : 1;
  const rimColor = char.rim ?? "#f6d2a8";
  const hr = RIG.head * (char.size && char.size < 1 ? 1.12 : 1);
  const L = RIG.limb;

  const draw = (rim: boolean) => {
    const c = (col: string) => (rim ? rimColor : col);
    const limb = (pts: V[], col = INK, w = L) => <path d={pl(...pts)} stroke={c(col)} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const foot = (p: V, ang: number) => {
      const fwd = Math.cos(rad(ang)) > 0.2 ? 1 : 0.6;
      return <path d={`M${p[0] - 4} ${p[1]} L${p[0] + 20 * fwd} ${p[1]}`} stroke={c(INK)} strokeWidth={L + 1} strokeLinecap="round" />;
    };
    const hand = (p: V) => {
      const gl = char.gloves;
      const r = gl ? 18 : pose.handOpen ? 15 : 12.5;
      return <circle cx={p[0]} cy={p[1]} r={r} fill={c(gl ?? INK)} />;
    };
    const sleeve = (sh: V, el: V, ha: V, col: string, w: number) => {
      const cuff: V = [el[0] + (ha[0] - el[0]) * 0.78, el[1] + (ha[1] - el[1]) * 0.78];
      return (
        <g>
          {limb([sh, el, cuff], col, w)}
          {!rim && limb([sh, el, cuff].map((q) => [q[0] + 5, q[1] + 5] as V), "rgba(0,0,0,0.28)", w * 0.45)}
          {!rim && <path d={pl(cuff, [cuff[0] + (ha[0] - el[0]) * 0.04, cuff[1] + (ha[1] - el[1]) * 0.04])} stroke={shade(col, 0.6)} strokeWidth={w + 2} strokeLinecap="round" />}
        </g>
      );
    };
    const torsoTop: V = [s.shoulder[0] + (s.neck[0] - s.shoulder[0]) * 0.4, s.shoulder[1] + (s.neck[1] - s.shoulder[1]) * 0.4];
    const coatLow: V = [s.hip[0] + (s.hip[0] - s.shoulder[0]) * 0.45, s.hip[1] + (s.hip[1] - s.shoulder[1]) * 0.45];
    const top = char.labcoat ? "#eef0f3" : char.hoodie ?? char.shirt;
    const sleeveW = char.labcoat ? 27 : 30;
    return (
      <g>
        {/* back limbs */}
        {limb([s.hip, s.kneeB, s.footB])}
        {foot(s.footB, s.footAngB)}
        {top && char.fedora && limb([s.shoulder, coatLow], "#2b2a33", 62)}
        {top ? sleeve(s.shoulder, s.elbowB, s.handB, shade(top), sleeveW) : null}
        {limb([s.shoulder, s.elbowB, s.handB])}
        {hand(s.handB)}
        {/* hood behind head */}
        {char.hoodie && <circle cx={s.neck[0] - 26} cy={s.neck[1] - 8} r={34} fill={c(shade(char.hoodie))} />}
        {char.hoodie && !rim && <circle cx={s.neck[0] - 20} cy={s.neck[1] - 4} r={22} fill="rgba(0,0,0,0.25)" />}
        {/* torso */}
        {limb([s.neck, s.hip])}
        {top && limb([torsoTop, char.labcoat ? coatLow : s.hip], top, char.labcoat ? 66 : 60)}
        {top && !rim && limb([torsoTop, char.labcoat ? coatLow : s.hip].map((q) => [q[0] + 13, q[1]] as V), "rgba(0,0,0,0.30)", char.labcoat ? 30 : 26)}
        {top && !rim && limb([torsoTop, char.labcoat ? coatLow : s.hip].map((q) => [q[0] - 20, q[1] + 6] as V), "rgba(255,210,180,0.28)", 8)}
        {char.stripes && !rim && <path d={stripes(torsoTop, s.hip)} stroke={INK} strokeWidth={7} />}
        {char.labcoat && !rim && limb([torsoTop, coatLow], "#c9ced6", 3)}
        {char.hoodie && !rim && (
          <path d={`M${s.neck[0] + 9} ${s.neck[1] + 14} l2 34 M${s.neck[0] + 20} ${s.neck[1] + 12} l3 30`} stroke="#fbf6ee" strokeWidth={3.2} strokeLinecap="round" />
        )}
        {/* front leg */}
        {limb([s.hip, s.kneeF, s.footF])}
        {foot(s.footF, s.footAngF)}
        {/* head */}
        <g transform={`translate(${s.head[0]} ${s.head[1]}) rotate(${s.headAngle * 0.5})`}>
          <circle r={hr} fill={c(INK)} />
          {!rim && <Face e={expr} facing={facing === 0 ? 0 : 1} blink={blink} />}
          {char.glasses && !rim && (
            <g stroke="#fbf6ee" strokeWidth={4} fill="none">
              <circle cx={facing === 0 ? -22 : 7} cy={-8} r={15} />
              <circle cx={facing === 0 ? 22 : 37} cy={-8} r={15} />
              <path d={facing === 0 ? "M-7 -8 L7 -8" : "M22 -8 L22 -8"} />
            </g>
          )}
          {char.sunglasses && <path d={facing === 0 ? "M-40 -16 h30 v14 q-15 8 -30 0 Z M10 -16 h30 v14 q-15 8 -30 0 Z M-10 -12 h20" : "M-2 -16 h26 v14 q-13 8 -26 0 Z M30 -16 h24 v14 q-12 8 -24 0 Z"} fill={c("#1b1c24")} stroke={c("#5d6170")} strokeWidth={2.5} />}
          {char.headband && <path d={`M${-hr * 0.97} -30 Q0 -44 ${hr * 0.97} -30`} stroke={c(char.headband)} strokeWidth={13} fill="none" />}
          {char.cap && (
            <g>
              <path d={`M${-hr - 2} -14 A${hr + 2} ${hr + 2} 0 0 1 ${hr + 2} -14 Z`} fill={c(char.cap)} />
              {!rim && <path d={`M${-hr - 2} -14 A${hr + 2} ${hr + 2} 0 0 1 ${hr + 2} -14 Z`} fill="url(#cyl)" opacity={0.8} />}
              {!rim && <path d={`M${-hr * 0.1} ${-hr - 1} v${hr * 0.85}`} stroke={shade(char.cap, 0.7)} strokeWidth={3} />}
              <path d={facing === 0 ? `M${-hr - 8} -14 Q0 -2 ${hr + 8} -14 Q0 -24 ${-hr - 8} -14 Z` : `M${hr - 18} -18 Q${hr + 34} -16 ${hr + 46} -6 Q${hr + 10} -2 ${hr - 18} -8 Z`} fill={c(shade(char.cap))} />
              {!rim && <path d={`M${-hr * 0.55} ${-hr * 0.62} Q0 ${-hr * 0.95} ${hr * 0.55} ${-hr * 0.62}`} stroke="rgba(255,255,255,0.35)" strokeWidth={4} fill="none" />}
            </g>
          )}
          {char.fedora && (
            <g>
              <path d={`M${-hr - 28} -34 Q0 -50 ${hr + 28} -34 Q0 -24 ${-hr - 28} -34 Z`} fill={c("#26252d")} />
              <path d={`M${-hr * 0.8} -36 L${-hr * 0.7} -86 Q0 -100 ${hr * 0.7} -86 L${hr * 0.8} -36 Z`} fill={c("#2e2d36")} />
              {!rim && <path d={`M${-hr * 0.78} -46 L${hr * 0.78} -46`} stroke="#8d6a3f" strokeWidth={7} />}
            </g>
          )}
        </g>
        {/* front arm on top */}
        {top ? sleeve(s.shoulder, s.elbowF, s.handF, top, sleeveW) : null}
        {limb([s.shoulder, s.elbowF, s.handF])}
        {hand(s.handF)}
      </g>
    );
  };

  const held = holding ? (holding.hand === "L" ? s.handB : s.handF) : null;
  return (
    <g transform={`scale(${flip * (char.size ?? 1)} ${char.size ?? 1})`}>
      {shadow && <ellipse cx={8} cy={2} rx={70} ry={11} fill="rgba(0,0,0,0.38)" />}
      <g transform={`translate(${rimDx * flip} ${rimDy})`}>{draw(true)}</g>
      {draw(false)}
      {held && holding && (
        <g transform={`translate(${held[0]} ${held[1]}) scale(${flip} 1)`}>
          <PropShape type={holding.prop} props={holding.props ?? {}} frame={frame} id={`${charId}-held`} />
        </g>
      )}
    </g>
  );
};

function shade(hex: string, k = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
}

function stripes(a: V, b: V) {
  let d = "";
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    d += `M${x - 28} ${y} L${x + 28} ${y} `;
  }
  return d;
}
