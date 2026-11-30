import React from "react";
import { AbsoluteFill } from "remotion";
import type { Actor, Plan, Prop, Shot } from "./types";
import { bracket, clamp, field, hash, noise1, step } from "./anim";
import { POSES, cyclePose, mixPose, resolveHip, type Pose } from "./poses";
import { Stickman, skeleton } from "./Stickman";
import { PropShape } from "./props";
import { getScene } from "./scenes";
import { OverlayView } from "./overlays";

const CX = 960, CY = 540;

type Cam = { x: number; y: number; zoom: number; focus: number };

function camAt(shot: Shot, f: number): Cam {
  const k = shot.camera;
  const shake = field(k, f, "shake", 0);
  return {
    x: field(k, f, "x", CX) + noise1(f / 3, 1) * shake,
    y: field(k, f, "y", CY) + noise1(f / 3, 2) * shake,
    zoom: field(k, f, "zoom", 1),
    focus: field(k, f, "focus", 1),
  };
}

// Screen transform for a depth layer.
const layerStyle = (cam: Cam, p: number, blurK: number, noBlur?: boolean): React.CSSProperties => {
  const s = 1 + (cam.zoom - 1) * p;
  const ox = (cam.x - CX) * p, oy = (cam.y - CY) * p;
  const blur = noBlur ? 0 : Math.min(16, Math.abs(p - cam.focus) * blurK * (0.6 + 0.4 * cam.zoom));
  return {
    position: "absolute",
    left: 0,
    top: 0,
    width: 1920,
    height: 1080,
    transformOrigin: "0 0",
    transform: `translate(${CX}px,${CY}px) scale(${s}) translate(${-CX - ox}px,${-CY - oy}px)`,
    filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
  };
};

function poseAt(a: Actor, f: number): Pose {
  const named = (k: { pose?: string }, ff: number): Pose | null => {
    if (!k.pose) return null;
    const one = (name: string): Pose => {
      if (name === "walk" || name === "run") return cyclePose(name, (ff / (name === "run" ? 14 : 22)) % 1);
      const p = POSES[name];
      if (!p) throw new Error(`Unknown pose "${name}". Add it to src/poses.ts.`);
      return p;
    };
    // "lower+upper": legs/hip from the first pose, torso/arms/head from the second (e.g. "sit+hold_out").
    const [lo, up] = k.pose.split("+");
    if (!up) return one(lo);
    const L = resolveHip(one(lo)), U = one(up);
    return { ...U, lB: L.lB, lF: L.lF, hip: L.hip };
  };
  const withPose = a.keys.filter((k) => k.pose);
  if (!withPose.length) return POSES.stand;
  const [ka, kb, t] = bracket(withPose, f);
  return mixPose(named(ka, f)!, named(kb, f)!, t);
}

const ActorView: React.FC<{ a: Actor; f: number; plan: Plan; rim: { dx: number; dy: number }; idx: number }> = ({ a, f, plan, rim, idx }) => {
  const char = plan.characters[a.char];
  if (!char) throw new Error(`Unknown character "${a.char}" in plan.characters`);
  const copies = a.trail ? Array.from({ length: a.trail + 1 }, (_, i) => a.trail! - i) : [0];
  return (
    <>
      {copies.map((back) => {
        const ff = Math.max(0, f - back * 3);
        const base = poseAt(a, ff);
        const breath = Math.sin(ff / 18 + idx) * 1.2;
        const pose = { ...base, lean: base.lean + breath * 0.6, head: base.head + breath };
        const x = field(a.keys, ff, "x", 960), y = field(a.keys, ff, "y", 880);
        const rot = field(a.keys, ff, "rot", 0), sc = field(a.keys, ff, "scale", 1);
        const op = field(a.keys, ff, "opacity", 1) * (back ? 0.35 / back : 1);
        const facing = step(a.keys, ff, (k) => k.facing, 1 as -1 | 0 | 1);
        const expr = step(a.keys, ff, (k) => k.expr, {});
        const blink = (ff + Math.floor(hash(idx) * 70)) % 84 < 3;
        return (
          <svg key={back} width={1} height={1} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: op, filter: a.ghost ? "grayscale(1) brightness(1.6)" : undefined }}>
            <g transform={`rotate(${rot}) scale(${sc})`} opacity={a.ghost ? 0.45 : 1}>
              <Stickman pose={pose} char={char} charId={a.char} facing={facing} expr={expr} blink={blink} rimDx={rim.dx} rimDy={rim.dy} holding={a.holding} frame={ff} shadow={!a.noShadow} />
            </g>
          </svg>
        );
      })}
    </>
  );
};

// World position of an actor's hand (matches ActorView/Stickman transforms, ignoring breathing).
function handWorld(a: Actor, f: number, plan: Plan, hand: "B" | "F"): [number, number] {
  const s = skeleton(poseAt(a, f));
  const h = hand === "B" ? s.handB : s.handF;
  const size = plan.characters[a.char]?.size ?? 1;
  const facing = step(a.keys, f, (k) => k.facing, 1 as -1 | 0 | 1);
  const flip = facing === -1 ? -1 : 1;
  const sc = field(a.keys, f, "scale", 1), rot = (field(a.keys, f, "rot", 0) * Math.PI) / 180;
  const lx = h[0] * flip * size * sc, ly = h[1] * size * sc;
  return [field(a.keys, f, "x", 960) + lx * Math.cos(rot) - ly * Math.sin(rot), field(a.keys, f, "y", 880) + lx * Math.sin(rot) + ly * Math.cos(rot)];
}

const PropView: React.FC<{ pr: Prop; f: number; idx: number; shot: Shot; plan: Plan }> = ({ pr, f, idx, shot, plan }) => {
  const copies = pr.trail ? Array.from({ length: pr.trail + 1 }, (_, i) => pr.trail! - i) : [0];
  return (
    <>
      {copies.map((back) => {
        const ff = Math.max(0, f - back * 2);
        let x = field(pr.keys, ff, "x", 960), y = field(pr.keys, ff, "y", 880);
        const at = pr.attach;
        if (at && ff >= at.from - (at.blend ?? 4) && (at.to === undefined || ff < at.to)) {
          const host = shot.elements[at.el];
          if (!host || host.kind !== "actor") throw new Error(`attach.el ${at.el} is not an actor in ${shot.id}`);
          const [hx, hy] = handWorld(host, ff, plan, at.hand);
          const t = clamp((ff - (at.from - (at.blend ?? 4))) / Math.max(1, at.blend ?? 4));
          x = x + (hx + (at.dx ?? 0) - x) * t;
          y = y + (hy + (at.dy ?? 0) - y) * t;
        }
        const rot = field(pr.keys, ff, "rot", 0), sc = field(pr.keys, ff, "scale", 1);
        const op = field(pr.keys, ff, "opacity", 1) * (back ? 0.3 / back : 1);
        const state = step(pr.keys, ff, (k) => k.state, {} as Record<string, unknown>);
        return (
          <svg key={back} width={1} height={1} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: op }}>
            <g transform={`rotate(${rot}) scale(${sc})`}>
              <PropShape type={pr.type} props={{ ...(pr.props ?? {}), ...state }} frame={ff} id={`p${idx}`} />
            </g>
          </svg>
        );
      })}
    </>
  );
};

const GRADE: Record<string, { filter: string; wash?: string }> = {
  normal: { filter: "none" },
  slowmo: { filter: "saturate(0.55) brightness(0.88) contrast(1.05)", wash: "rgba(40,70,140,0.28)" },
  ghost: { filter: "grayscale(1) brightness(1.15) contrast(0.85)", wash: "rgba(255,255,255,0.12)" },
  sepia: { filter: "sepia(0.75) contrast(1.05) brightness(1.05)", wash: "rgba(255,230,190,0.12)" },
  night: { filter: "saturate(0.7) brightness(0.78)", wash: "rgba(20,30,80,0.25)" },
  warm: { filter: "saturate(1.1)", wash: "rgba(255,140,60,0.08)" },
};

const GodRays: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + f / 240;
      const w = 0.05 + hash(i) * 0.05;
      return <path key={i} d={`M${x} ${y} L${x + Math.cos(a - w) * 2200} ${y + Math.sin(a - w) * 2200} L${x + Math.cos(a + w) * 2200} ${y + Math.sin(a + w) * 2200} Z`} fill="#ffe2b8" opacity={0.05 + 0.03 * Math.sin(f / 20 + i)} />;
    })}
  </svg>
);

const Dust: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {Array.from({ length: 40 }, (_, i) => (
      <circle key={i} cx={(hash(i) * 1920 + f * (0.3 + hash(i + 1))) % 1920} cy={(hash(i + 2) * 1080 - f * 0.4 * hash(i + 3) + 1080) % 1080} r={1 + hash(i + 4) * 3} fill="#ffe7c8" opacity={0.15 + 0.25 * hash(i + 5)} />
    ))}
  </svg>
);

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
    <filter id={`gr${f % 8}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} />
    </filter>
    <rect width={1920} height={1080} filter={`url(#gr${f % 8})`} />
  </svg>
);

export const ShotView: React.FC<{ shot: Shot; f: number; plan: Plan }> = ({ shot, f, plan }) => {
  const cam = camAt(shot, f);
  const sc = getScene(shot.scene, { frame: f, props: shot.sceneProps ?? {} });
  const blurK = shot.sceneProps?.blur ?? 6;

  type Item = { p: number; order: number; node: React.ReactNode; noBlur?: boolean };
  const items: Item[] = sc.layers.map((l, i) => ({ p: l.p, order: i, node: l.node, noBlur: l.noBlur }));
  shot.elements.forEach((e, i) => {
    const node = e.kind === "actor" ? <ActorView a={e} f={f} plan={plan} rim={sc.rim} idx={i} /> : <PropView pr={e} f={f} idx={i} shot={shot} plan={plan} />;
    items.push({ p: e.p, order: 100 + i, node });
  });
  // Foreground scene layers (p > 1) stay in front of subject-plane elements.
  items.sort((a, b) => a.p - b.p || a.order - b.order);

  const g = GRADE[shot.grade ?? "normal"];
  const gradeAmt = shot.grade && shot.grade !== "normal" ? clamp((f - ((shot.sceneProps?.gradeFrom as number) ?? 0)) / 8) : 0;
  const lbAspect = Array.isArray(shot.letterbox) ? shot.letterbox[0] + (shot.letterbox[1] - shot.letterbox[0]) * clamp(f / 18) : shot.letterbox ?? 2.0;
  const bar = Math.max(0, (1080 - 1920 / lbAspect) / 2);

  let enter: React.CSSProperties = {};
  const tr = shot.transitionIn ?? "cut";
  if (tr === "whip" && f < 6) enter = { transform: `translateX(${(1 - f / 6) * 300}px)`, filter: `blur(${(1 - f / 6) * 24}px)` };

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ ...enter }}>
        <AbsoluteFill style={{ filter: gradeAmt > 0 ? `${g.filter} contrast(1.06)` : "contrast(1.06) saturate(1.08)" }}>
          {items.map((it, i) => (
            <div key={i} style={layerStyle(cam, it.p, blurK, it.noBlur)}>
              {it.node}
            </div>
          ))}
          {sc.tint && <AbsoluteFill style={{ background: sc.tint, mixBlendMode: "screen" }} />}
          {shot.fx?.includes("godrays") && <GodRays f={f} x={shot.sceneProps?.raysX ?? 960} y={shot.sceneProps?.raysY ?? 560} />}
          {shot.fx?.includes("dust") && <Dust f={f} />}
          {shot.fx?.includes("glow") && <AbsoluteFill style={{ background: `radial-gradient(circle at ${shot.sceneProps?.glowX ?? 960}px ${shot.sceneProps?.glowY ?? 500}px, ${shot.sceneProps?.glowColor ?? "rgba(255,170,100,0.35)"} 0%, rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} />}
          {g.wash && gradeAmt > 0 && <AbsoluteFill style={{ background: g.wash, opacity: gradeAmt, mixBlendMode: "multiply" }} />}
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
        <Grain f={f} />
        {(shot.overlays ?? []).map((o, i) => <OverlayView key={i} o={o} f={f} shotDur={shot.dur} />)}
      </AbsoluteFill>
      {tr === "flash" && f < 3 && <AbsoluteFill style={{ background: "#fff6ea", opacity: 0.85 * (1 - f / 3) }} />}
      {tr === "fade" && f < 10 && <AbsoluteFill style={{ background: "#000", opacity: 1 - f / 10 }} />}
      {tr === "dip" && f < 12 && <AbsoluteFill style={{ background: "#fff8ee", opacity: 1 - f / 12 }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
    </AbsoluteFill>
  );
};
