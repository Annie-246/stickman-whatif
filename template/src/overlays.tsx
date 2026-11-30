import React from "react";
import { interpolate } from "remotion";
import { EASE, clamp, hash } from "./anim";
import type { Overlay } from "./types";

export const FONT_UI = "Montserrat";
export const FONT_SERIF = "PlayfairItalic";
const CREAM = "#f6ead8";
const ORANGE = "#ffb050";
const shadow = "0 4px 0 rgba(60,25,10,0.55), 0 0 24px rgba(0,0,0,0.45)";

type OP = { f: number; o: Overlay; dur: number };

// Display text in the fixed static font: solid fill, plain outline, drop shadow.
export const OutlinedText: React.FC<{ text: string; size: number; fill: string; outline: string; depth?: string; spacing?: number }> = ({ text, size, fill, outline, depth = "#4a1f0c", spacing = 2 }) => (
  <span style={{ fontFamily: FONT_UI, fontWeight: 900, fontSize: size, letterSpacing: spacing, lineHeight: 1.15, color: fill, WebkitTextStroke: `${(size * 0.07).toFixed(1)}px ${outline}`, paintOrder: "stroke fill", textShadow: `0 ${(size * 0.06).toFixed(1)}px 0 ${depth}, 0 ${(size * 0.1).toFixed(1)}px ${(size * 0.18).toFixed(1)}px rgba(0,0,0,0.5)` }}>
    {text}
  </span>
);

// 0..1 pop-in and fade-out envelope for an overlay.
const env = (f: number, dur: number, inF = 7, outF = 6) => ({
  inT: EASE.back(clamp(f / inF)),
  alpha: clamp(f / 3) * clamp((dur - f) / outF),
});

const Label: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const { inT, alpha } = env(f, dur);
  const rows: { k?: string; v: string; c?: string }[] = p.rows ?? [{ k: p.key, v: p.value ?? p.text, c: p.color }];
  return (
    <div style={{ position: "absolute", left: p.x ?? 1400, top: p.y ?? 140, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * inT})`, opacity: alpha, fontFamily: FONT_UI, textAlign: p.align ?? "right" }}>
      {rows.map((r, i) => {
        const rowT = clamp((f - i * (p.stagger ?? 10)) / 6);
        return (
          <div key={i} style={{ opacity: rowT, transform: `translateY(${(1 - rowT) * 14}px)`, whiteSpace: "nowrap", lineHeight: 1.05 }}>
            {r.k && <span style={{ fontSize: (p.size ?? 64) * 0.42, fontWeight: 900, letterSpacing: 4, color: r.c ?? CREAM, textShadow: shadow, marginRight: 14 }}>{r.k}</span>}
            <OutlinedText text={r.v} size={p.size ?? 64} fill={r.c ?? ORANGE} outline="#2e140a" depth="rgba(0,0,0,0.45)" spacing={1} />
          </div>
        );
      })}
    </div>
  );
};

// Chapter / episode title: big two-line rounded caps, cream with brown outline.
const Title: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const a = clamp(f / 10) * clamp((dur - f) / 10);
  const lines: string[] = p.lines ?? [p.text];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: p.y ?? 120, textAlign: "center", opacity: a, fontFamily: FONT_UI }}>
      {lines.map((l, i) => {
        const t = EASE.out(clamp((f - i * 8) / 14));
        const big = i === lines.length - 1 && lines.length > 1;
        return (
          <div key={i} style={{ transform: `translateY(${(1 - t) * 30}px)`, opacity: t, marginTop: big ? 4 : 0 }}>
            {big ? (
              <OutlinedText text={l} size={p.bigSize ?? 104} fill="#ffd49a" outline="#6b2c10" spacing={3} />
            ) : (
              <OutlinedText text={l} size={p.size ?? 50} fill="#fbf1e4" outline="#2a1420" depth="rgba(0,0,0,0.4)" spacing={6} />
            )}
          </div>
        );
      })}
      {p.sub && <div style={{ marginTop: 16, fontSize: 24, letterSpacing: 6, color: CREAM, opacity: clamp((f - 20) / 10) * 0.85, fontWeight: 700, textShadow: "0 2px 6px rgba(0,0,0,0.7)" }}>{p.sub}</div>}
    </div>
  );
};

// Stopwatch icon + value that morphs between two numbers. props: from, to, x, y, unit, decimals, at (frame the count starts)
const Clock: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const { inT, alpha } = env(f, dur);
  const t = EASE.inOut(clamp((f - (p.at ?? 0)) / (p.morph ?? 10)));
  const v = p.to !== undefined ? p.from + (p.to - p.from) * t : p.from;
  const sweep = (f * (p.speed ?? 12)) % 360;
  return (
    <div style={{ position: "absolute", left: p.x ?? 1720, top: p.y ?? 170, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * inT})`, opacity: alpha, textAlign: "center", fontFamily: FONT_UI }}>
      <svg width={140} height={140} viewBox="-55 -55 110 110">
        <circle r={44} fill="rgba(20,14,26,0.55)" stroke={CREAM} strokeWidth={5} />
        <rect x={-8} y={-58} width={16} height={10} rx={3} fill={CREAM} />
        <path d={`M0 0 L${Math.sin((sweep * Math.PI) / 180) * 34} ${-Math.cos((sweep * Math.PI) / 180) * 34}`} stroke={p.to !== undefined && t > 0.5 ? ORANGE : CREAM} strokeWidth={5} strokeLinecap="round" />
        <circle r={5} fill={CREAM} />
      </svg>
      <div style={{ fontSize: 46, fontWeight: 900, color: t > 0.5 ? ORANGE : CREAM, textShadow: shadow, marginTop: -4 }}>
        {v.toFixed(p.decimals ?? 3).replace(".", p.comma ? "," : ".")} {p.unit ?? "s"}
      </div>
    </div>
  );
};

// Circular magnifier zooming into a detail. props: x, y, r, children via "content" kind: ruler
const Magnifier: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const { inT, alpha } = env(f, dur, 10);
  const r = p.r ?? 120;
  return (
    <div style={{ position: "absolute", left: p.x ?? 1500, top: p.y ?? 260, transform: `translate(-50%,-50%) scale(${inT})`, opacity: alpha }}>
      <svg width={r * 2 + 20} height={r * 2 + 20} viewBox={`${-r - 10} ${-r - 10} ${r * 2 + 20} ${r * 2 + 20}`}>
        <defs>
          <clipPath id="mag"><circle r={r} /></clipPath>
        </defs>
        <g clipPath="url(#mag)">
          <rect x={-r} y={-r} width={r * 2} height={r * 2} fill="#e9dcc0" />
          {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-r} ${-r + i * 12} h${i % 5 ? 40 : 80}`} stroke="#5e5446" strokeWidth={i % 5 ? 2 : 4} />)}
          <path d={`M${-r} ${p.markY ?? 30} H${r}`} stroke={ORANGE} strokeWidth={5} />
          <circle cx={r * 0.5} cy={(p.markY ?? 30) + 40} r={60} fill="#0d0b12" />
        </g>
        <circle r={r} fill="none" stroke={CREAM} strokeWidth={8} />
        <circle r={r - 10} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
      </svg>
    </div>
  );
};

// Horizontal bar chart on a dark glass panel. props: title, bars [{label, v, hi}], max, threshold, x,y,w
const Bars: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const a = clamp(f / 8) * clamp((dur - f) / 8);
  const bars: { label: string; v: number; hi?: boolean; text?: string }[] = p.bars ?? [];
  const max = p.max ?? Math.max(...bars.map((b) => b.v));
  const w = p.w ?? 1000;
  return (
    <div style={{ position: "absolute", left: p.x ?? 960, top: p.y ?? 540, transform: "translate(-50%,-50%)", width: w, padding: "34px 48px", background: "rgba(18,14,20,0.86)", border: "2px solid rgba(255,190,140,0.35)", borderRadius: 18, opacity: a, fontFamily: FONT_UI, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
      {p.title && <div style={{ color: "#ff5a4a", fontSize: 40, fontWeight: 900, letterSpacing: 4, textAlign: "center", marginBottom: 18 }}>{p.title}</div>}
      <div style={{ position: "relative" }}>
        {p.threshold !== undefined && <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: `${(p.threshold / max) * (w - 220)}px`, background: "rgba(160,20,20,0.35)", borderRight: "3px solid #ff5a4a" }} />}
        {bars.map((b, i) => {
          const t = EASE.out(clamp((f - 6 - i * 3) / 14));
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 46, position: "relative" }}>
              <div style={{ width: 60, color: "#bbb", fontSize: 24, fontWeight: 700 }}>{b.label}</div>
              <div style={{ height: 22, width: `${(b.v / max) * (w - 220) * t}px`, background: b.hi ? "#ff4a3a" : "#c9c4cc", borderRadius: 3 }} />
              <div style={{ marginLeft: 12, color: b.hi ? "#ff8a7a" : "#ddd", fontSize: 22, opacity: t }}>{b.text ?? b.v}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Mechanical flip scoreboard. props: a, b (strings), x, y, flipAt (frame the right card flips), from (old value)
const FlipScore: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const { inT, alpha } = env(f, dur);
  const card = (txt: string, key: string, flipAt?: number, old?: string) => {
    const t = flipAt === undefined ? 1 : clamp((f - flipAt) / 6);
    const show = t < 0.5 && old !== undefined ? old : txt;
    return (
      <div key={key} style={{ width: 170, height: 220, background: "linear-gradient(#f7f0e2 0 49%, #3a3030 49% 51%, #ebe2d2 51%)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 160, fontWeight: 900, color: "#1b1418", transform: `perspective(600px) rotateX(${Math.sin(t * Math.PI) * 70}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
        {show}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: p.x ?? 960, top: p.y ?? 540, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * inT})`, opacity: alpha, display: "flex", gap: 22, alignItems: "center", fontFamily: FONT_UI, padding: 26, background: "#5b3b26", borderRadius: 22 }}>
      {card(String(p.a), "a", p.flipA, p.fromA)}
      <div style={{ fontSize: 90, color: CREAM, fontWeight: 900 }}>:</div>
      {card(String(p.b), "b", p.flipB, p.fromB)}
    </div>
  );
};

// Broadcast camera viewfinder corners + timecode.
const Viewfinder: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  const tc = (p.tc ?? 0) + f / 24;
  const fmt = (n: number) => String(Math.floor(n)).padStart(2, "0");
  const c = "rgba(255,255,255,0.85)";
  const corner = (x: number, y: number, sx: number, sy: number) => <path d={`M${x} ${y + sy * 60} V${y} H${x + sx * 60}`} stroke={c} strokeWidth={4} fill="none" />;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {corner(120, 120, 1, 1)}{corner(1800, 120, -1, 1)}{corner(120, 960, 1, -1)}{corner(1800, 960, -1, -1)}
      <circle cx={160} cy={170} r={10} fill="#ff3b30" opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} />
      <text x={1780} y={175} textAnchor="end" fill={c} fontFamily="monospace" fontSize={26}>{`${fmt(tc / 3600)}:${fmt((tc / 60) % 60)}:${fmt(tc % 60)}:${fmt((tc * 24) % 24)}`}</text>
    </svg>
  );
};

// Radial speed lines (impact frame). props: cx, cy, color
const SpeedLines: React.FC<OP> = ({ f, o, dur }) => {
  const p = o.props ?? {};
  const a = clamp(f / 2) * clamp((dur - f) / 5);
  const lines = Array.from({ length: 70 }, (_, i) => {
    const ang = (i / 70) * Math.PI * 2 + hash(i + Math.floor(f / 2)) * 0.05;
    const r0 = 260 + hash(i * 3 + Math.floor(f / 2)) * 200;
    return <path key={i} d={`M${(p.cx ?? 960) + Math.cos(ang) * r0} ${(p.cy ?? 540) + Math.sin(ang) * r0} L${(p.cx ?? 960) + Math.cos(ang) * 1400} ${(p.cy ?? 540) + Math.sin(ang) * 1400}`} stroke={p.color ?? "#ffffff"} strokeWidth={2 + hash(i) * 6} opacity={0.5} />;
  });
  return <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: a, mixBlendMode: "screen" }}>{lines}</svg>;
};

// Concentric focus rings around a face (moment of decision).
const Rings: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {[0, 1, 2, 3].map((i) => {
        const t = ((f / 30 + i / 4) % 1);
        return <circle key={i} cx={p.cx ?? 960} cy={p.cy ?? 540} r={200 + t * 700} fill="none" stroke="#ffffff" strokeWidth={2} opacity={(1 - t) * 0.35} />;
      })}
    </svg>
  );
};

const Flash: React.FC<OP> = ({ f, o, dur }) => <div style={{ position: "absolute", inset: 0, background: o.props?.color ?? "#fff", opacity: interpolate(f, [0, dur], [o.props?.peak ?? 0.9, 0], { extrapolateRight: "clamp" }) }} />;

// End card: italic serif question with highlighted word, sport icons, subscribe button.
const Cta: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  const words: string[] = (p.text ?? "").split(" ");
  const sub = EASE.back(clamp((f - 40) / 10));
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT_SERIF }}>
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontSize: 64, fontWeight: 900, color: CREAM }}>
        {words.map((w, i) => (
          <span key={i} style={{ opacity: clamp((f - i * 3) / 6), color: w === p.hi ? "#ffcc33" : CREAM, marginRight: 18 }}>{w}</span>
        ))}
      </div>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 90, fontSize: 64 }}>
        {(p.icons ?? []).map((ic: string, i: number) => <span key={i} style={{ transform: `scale(${EASE.back(clamp((f - 20 - i * 4) / 8))})` }}>{ic}</span>)}
      </div>
      <div style={{ position: "absolute", top: 420, left: 960, transform: `translate(-50%,0) scale(${sub})`, background: "#e8262b", color: "#fff", fontFamily: FONT_UI, fontWeight: 900, fontSize: 44, padding: "14px 54px", borderRadius: 40, boxShadow: "0 10px 40px rgba(232,38,43,0.5)" }}>
        🔔 {p.button ?? "Đăng ký"}
      </div>
    </div>
  );
};

// Pixel-game banner (e.g. "CHIẾN THẮNG x30") with blinking pixel confetti.
const GameHud: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  const t = EASE.back(clamp(f / 8));
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT_UI }}>
      {Array.from({ length: 70 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: `${hash(i) * 100}%`, top: `${(hash(i + 3) * 100 + f * (0.4 + hash(i + 7))) % 100}%`, width: 12, height: 12, background: ["#ffd23f", "#ff4a6b", "#5ad1ff", "#7dff7a"][i % 4], opacity: (Math.floor(f / 4) + i) % 3 ? 0.9 : 0.2 }} />
      ))}
      <div style={{ position: "absolute", top: p.y ?? 330, left: 0, right: 0, textAlign: "center", transform: `scale(${t})` }}>
        <OutlinedText text={p.text ?? "CHIẾN THẮNG"} size={p.size ?? 120} fill="#ffd23f" outline="#5a1a00" depth="#2a0a00" spacing={6} />
        {p.sub && <div style={{ marginTop: 10 }}><OutlinedText text={p.sub} size={(p.size ?? 120) * 0.7} fill="#ffffff" outline="#1a1a5a" depth="#000" spacing={4} /></div>}
      </div>
    </div>
  );
};

// Red rubber stamp that slams in (e.g. "PHẠM QUY").
const Stamp: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  const t = clamp(f / 5);
  return (
    <div style={{ position: "absolute", left: p.x ?? 960, top: p.y ?? 500, transform: `translate(-50%,-50%) rotate(${p.rot ?? -8}deg) scale(${2.2 - 1.2 * EASE.out(t)})`, opacity: t, border: "10px solid #e8262b", borderRadius: 14, padding: "10px 40px" }}>
      <span style={{ fontFamily: FONT_UI, fontWeight: 900, fontSize: p.size ?? 110, color: "#e8262b", letterSpacing: 6 }}>{p.text ?? "PHẠM QUY"}</span>
    </div>
  );
};

// Grid of zero-score cards popping one by one (clean sheets). props: n, cols, title
const ZeroGrid: React.FC<OP> = ({ f, o }) => {
  const p = o.props ?? {};
  const n = p.n ?? 11, cols = p.cols ?? 6;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: p.y ?? 300, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT_UI }}>
      {p.title && <div style={{ marginBottom: 26 }}><OutlinedText text={p.title} size={84} fill="#ffd49a" outline="#6b2c10" spacing={4} /></div>}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 110px)`, gap: 16, justifyContent: "center" }}>
        {Array.from({ length: n }, (_, i) => {
          const t = EASE.back(clamp((f - i * (p.stagger ?? 3)) / 6));
          return <div key={i} style={{ width: 110, height: 140, borderRadius: 12, background: "linear-gradient(#f7f0e2 0 49%, #3a3030 49% 51%, #ebe2d2 51%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, fontWeight: 900, color: "#1b1418", transform: `scale(${t})`, boxShadow: "0 10px 24px rgba(0,0,0,0.5)" }}>0</div>;
        })}
      </div>
    </div>
  );
};

const REGISTRY: Record<string, React.FC<OP>> = { gamehud: GameHud, stamp: Stamp, zerogrid: ZeroGrid, label: Label, title: Title, clock: Clock, magnifier: Magnifier, bars: Bars, flipscore: FlipScore, viewfinder: Viewfinder, speedlines: SpeedLines, rings: Rings, flash: Flash, cta: Cta };

export const OverlayView: React.FC<{ o: Overlay; f: number; shotDur: number }> = ({ o, f, shotDur }) => {
  const C = REGISTRY[o.type];
  if (!C) throw new Error(`Unknown overlay "${o.type}". Add it to src/overlays.tsx.`);
  const to = o.to ?? shotDur;
  if (f < o.from || f >= to) return null;
  return <C f={f - o.from} o={o} dur={to - o.from} />;
};
