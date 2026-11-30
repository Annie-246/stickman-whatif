// plan.json shape. All frame numbers inside a shot are relative to shot start.

export type Ease = "linear" | "inOut" | "out" | "in" | "back" | "snap";

export type CamKey = { f: number; x: number; y: number; zoom: number; focus?: number; ease?: Ease; shake?: number };

export type Expr = {
  eyes?: "dot" | "happy" | "wide" | "shock" | "sleepy" | "angry" | "closed" | "focus" | "sad" | "side";
  mouth?: "smile" | "grin" | "flat" | "o" | "frown" | "smirk" | "open" | "none";
  brain?: boolean; // glowing brain on forehead
  sweat?: boolean;
};

export type ActorKey = {
  f: number;
  pose?: string; // name from poses.ts, or "walk" / "run" (procedural cycles)
  x?: number;
  y?: number;
  rot?: number;
  scale?: number;
  facing?: -1 | 0 | 1;
  expr?: Expr;
  ease?: Ease;
  opacity?: number;
};

export type Actor = {
  kind: "actor";
  char: string; // key in plan.characters
  p: number; // depth: 1 = subject plane, <1 farther, >1 nearer (foreground)
  keys: ActorKey[];
  ghost?: boolean; // grey translucent "normal person" replay
  trail?: number; // afterimage copies (dodges, speed)
  noShadow?: boolean; // airborne / lying / cropped feet
  holding?: { prop: string; hand: "L" | "R"; props?: Record<string, unknown> };
};

export type PropKey = { f: number; x?: number; y?: number; rot?: number; scale?: number; opacity?: number; ease?: Ease; state?: Record<string, unknown> };

// attach: from frame `from` (blending over `blend` frames) the prop follows hand B/F of shots.elements[el]; after `to` it returns to its keys.
export type Attach = { el: number; hand: "B" | "F"; from: number; to?: number; blend?: number; dx?: number; dy?: number };
export type Prop = { kind: "prop"; type: string; p: number; keys: PropKey[]; props?: Record<string, unknown>; trail?: number; attach?: Attach };

export type Overlay = {
  type: string; // label | title | clock | magnifier | bars | flipscore | viewfinder | speedlines | flash | cta | chapter | ring
  from: number;
  to?: number;
  props?: Record<string, any>;
};

export type Grade = "normal" | "slowmo" | "ghost" | "sepia" | "night" | "warm";

export type Shot = {
  id: string;
  line?: string; // script sentence this shot illustrates (for QC)
  from: number; // absolute frame
  dur: number;
  scene: string; // key in scenes registry
  sceneProps?: Record<string, any>;
  camera: CamKey[];
  elements: (Actor | Prop)[];
  overlays?: Overlay[];
  grade?: Grade;
  fx?: string[]; // godrays | dust | glow (warm screen-blend light at sceneProps.glowX/glowY)
  letterbox?: number | [number, number]; // aspect, default 2.0; 2.35 for climax; [from, to] animates over 18 frames
  transitionIn?: "cut" | "flash" | "fade" | "whip" | "dip";
};

export type Character = {
  hoodie?: string;
  cap?: string;
  labcoat?: boolean;
  glasses?: boolean;
  headband?: string;
  fedora?: boolean;
  sunglasses?: boolean;
  gloves?: string;
  shirt?: string;
  stripes?: boolean; // referee/starter
  size?: number; // 1 adult, 0.7 child
  rim?: string;
};

export type Sfx = { src: string; frame: number; vol?: number; rule: string; note?: string; dur?: number };
export type Music = { src: string; from: number; to: number; vol?: number; fadeIn?: number; fadeOut?: number; offset?: number };

export type Plan = {
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  characters: Record<string, Character>;
  voiceClips?: { src: string; frame: number; dur: number; vol?: number; text?: string }[];
  music?: Music[];
  sfx?: Sfx[];
  shots: Shot[];
};
