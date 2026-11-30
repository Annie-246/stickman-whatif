import React from "react";
import { hash } from "./anim";

// Shared paint servers. objectBoundingBox gradients adapt to any shape they fill.
// Shading overlays (shadeV, lightTop, cyl) are semi-transparent so they work on any base colour:
// draw the base fill, then the same shape again with fill="url(#shadeV)".
export const SharedDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <linearGradient id="shadeV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id="lightTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffc9a3" stopOpacity="0.38" />
        <stop offset="0.45" stopColor="#ffc9a3" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="lightLeft" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffcfa8" stopOpacity="0.3" />
        <stop offset="0.5" stopColor="#ffcfa8" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.25" />
      </linearGradient>
      <linearGradient id="cyl" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.28" />
        <stop offset="0.28" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.4" />
      </linearGradient>
      <linearGradient id="win" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe2b0" />
        <stop offset="0.55" stopColor="#f7b765" />
        <stop offset="1" stopColor="#d27a3c" />
      </linearGradient>
      <linearGradient id="winDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2d4a" />
        <stop offset="1" stopColor="#1f1828" />
      </linearGradient>
      <radialGradient id="halo">
        <stop offset="0" stopColor="#ffb870" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffb870" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffb878" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ffb878" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ao" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.55" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="awning" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="tableTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

// A lit or dark window with frame, interior silhouette, glass sheen, sill and light spill.
export const Window: React.FC<{ x: number; y: number; w: number; h: number; lit: boolean; seed: number; frame?: number; bars?: "cross" | "grid" | "none"; ink?: string }> = ({ x, y, w, h, lit, seed, frame = 0, bars = "cross", ink = "#1b1422" }) => {
  const kind = Math.floor(hash(seed * 3.7) * 4);
  const flicker = lit ? 0.92 + 0.08 * Math.sin(frame / 13 + seed) : 1;
  return (
    <g>
      {lit && <rect x={x - w * 0.6} y={y - h * 0.5} width={w * 2.2} height={h * 2} fill="url(#halo)" opacity={0.7 * flicker} />}
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={3} fill={ink} />
      <rect x={x} y={y} width={w} height={h} fill={lit ? "url(#win)" : "url(#winDark)"} opacity={flicker} />
      {lit && kind === 0 && <path d={`M${x} ${y} h${w * 0.22} q-${w * 0.05} ${h * 0.5} ${w * 0.02} ${h} h-${w * 0.24} Z M${x + w} ${y} h-${w * 0.22} q${w * 0.05} ${h * 0.5} -${w * 0.02} ${h} h${w * 0.24} Z`} fill="#b45f39" opacity={0.75} />}
      {lit && kind === 1 && (
        <g fill="#7a3f2e" opacity={0.85}>
          <rect x={x + w * 0.3} y={y + h * 0.78} width={w * 0.22} height={h * 0.22} />
          <circle cx={x + w * 0.41} cy={y + h * 0.68} r={w * 0.16} fill="#5c3a2a" />
        </g>
      )}
      {lit && kind === 2 && (
        <g fill="#6b3628" opacity={0.8}>
          <circle cx={x + w * 0.62} cy={y + h * 0.5} r={w * 0.11} />
          <path d={`M${x + w * 0.44} ${y + h} q0 -${h * 0.36} ${w * 0.18} -${h * 0.36} q${w * 0.18} 0 ${w * 0.18} ${h * 0.36} Z`} />
        </g>
      )}
      {lit && kind === 3 && <path d={`M${x + w * 0.5} ${y} v${h * 0.25}`} stroke="#5a2f22" strokeWidth={3} />}
      {lit && kind === 3 && <ellipse cx={x + w * 0.5} cy={y + h * 0.3} rx={w * 0.14} ry={h * 0.06} fill="#fff1cf" filter="url(#glow)" />}
      <rect x={x} y={y} width={w} height={h} fill="url(#glass)" />
      {bars !== "none" && <path d={`M${x + w / 2} ${y} v${h} ${bars === "grid" ? `M${x} ${y + h / 3} h${w} M${x} ${y + (2 * h) / 3} h${w}` : `M${x} ${y + h * 0.42} h${w}`}`} stroke={ink} strokeWidth={Math.max(4, w * 0.05)} />}
      <rect x={x - 10} y={y + h + 4} width={w + 20} height={8} rx={2} fill={lit ? "#e7b88a" : "#3c3046"} />
      <rect x={x - 10} y={y + h + 12} width={w + 20} height={6} fill="#000" opacity={0.35} />
    </g>
  );
};
