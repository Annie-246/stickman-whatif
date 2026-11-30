import { Easing } from "remotion";
import type { Ease } from "./types";

export const EASE: Record<Ease, (t: number) => number> = {
  linear: (t) => t,
  inOut: Easing.bezier(0.45, 0, 0.25, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  snap: Easing.bezier(0.9, 0, 0.1, 1),
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Find the keyframe pair around f and the eased progress between them.
// The ease of the *destination* key shapes the move into it.
export function bracket<K extends { f: number; ease?: Ease }>(keys: K[], f: number): [K, K, number] {
  if (keys.length === 1 || f <= keys[0].f) return [keys[0], keys[0], 0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f < b.f) {
      const t = clamp((f - a.f) / Math.max(1, b.f - a.f));
      return [a, b, EASE[b.ease ?? "inOut"](t)];
    }
  }
  const last = keys[keys.length - 1];
  return [last, last, 0];
}

// Numeric field interpolation with carry-forward: a key that omits a field
// inherits the most recent earlier value.
export function field<K extends { f: number; ease?: Ease }>(keys: K[], f: number, name: keyof K, dflt: number): number {
  const filled: { f: number; v: number; ease?: Ease }[] = [];
  let cur = dflt;
  for (const k of keys) {
    const v = k[name] as unknown as number | undefined;
    if (typeof v === "number") cur = v;
    filled.push({ f: k.f, v: cur, ease: k.ease });
  }
  const [a, b, t] = bracket(filled, f);
  return lerp(a.v, b.v, t);
}

// Last-defined value at or before f (for discrete fields like expression).
export function step<K extends { f: number }, V>(keys: K[], f: number, pick: (k: K) => V | undefined, dflt: V): V {
  let cur = dflt;
  for (const k of keys) {
    if (k.f > f) break;
    const v = pick(k);
    if (v !== undefined) cur = v;
  }
  return cur;
}

// Deterministic noise for shake / grain / crowd variation.
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const noise1 = (t: number, seed = 0) => {
  const i = Math.floor(t), fr = t - i;
  const a = hash(i + seed * 101), b = hash(i + 1 + seed * 101);
  const u = fr * fr * (3 - 2 * fr);
  return lerp(a, b, u) * 2 - 1;
};
