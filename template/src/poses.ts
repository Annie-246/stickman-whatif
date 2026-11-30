// Joint angles in degrees, figure facing right (+x).
// Limb angle 0 = hanging straight down, +90 = pointing forward, 180 = straight up, -90 = pointing back.
// Elbow/knee are added to the parent segment (knee negative = shin swings back, a normal bend).
// a* = arms, l* = legs; B = back (far) limb, F = front (near) limb.
// hip: optional fixed hip height (px above ground) for sitting; otherwise feet are planted automatically.

export type Pose = {
  lean: number;
  head: number;
  aB: [number, number];
  aF: [number, number];
  lB: [number, number];
  lF: [number, number];
  hip?: number;
  handOpen?: boolean;
};

const P = (lean: number, head: number, aB: [number, number], aF: [number, number], lB: [number, number], lF: [number, number], extra: Partial<Pose> = {}): Pose => ({ lean, head, aB, aF, lB, lF, ...extra });

export const POSES: Record<string, Pose> = {
  stand: P(0, 0, [-8, 8], [8, -6], [-5, 0], [6, 0]),
  stand_relaxed: P(-2, -4, [-12, 14], [14, 12], [-6, 0], [8, 0]),
  hands_front: P(2, 4, [20, 70], [28, 72], [-5, 0], [6, 0]),
  hands_hips: P(0, -4, [-35, 110], [35, -110], [-8, 0], [8, 0]),
  wave: P(-2, -6, [-10, 10], [150, 30], [-5, 0], [6, 0]),
  reach_up: P(-6, -14, [-15, 10], [168, 4], [-4, 0], [4, 0], { handOpen: true }),
  catch_front: P(10, 4, [-20, 20], [82, 6], [-10, 0], [14, -6], { handOpen: true }),
  catch_low: P(28, 18, [-30, 30], [60, 0], [-20, -10], [40, -60], { handOpen: true }),
  point: P(0, -2, [-10, 12], [92, 0], [-5, 0], [6, 0]),
  point_up: P(-4, -10, [-10, 12], [150, 25], [-5, 0], [6, 0]),
  arms_up: P(-4, -16, [-160, -12], [160, 12], [-12, 0], [12, 0]),
  cheer: P(-6, -20, [-150, -30], [150, 30], [-14, 0], [16, 0]),
  think: P(4, 10, [10, 95], [35, 140], [-5, 0], [6, 0]),
  shrug: P(0, 8, [-55, -95], [55, 95], [-6, 0], [6, 0]),
  facepalm: P(10, 18, [-6, 10], [25, 160], [-5, 0], [6, 0]),
  hands_on_head: P(-4, -6, [-150, -150], [150, 150], [-8, 0], [8, 0]),
  shocked: P(-12, -10, [-40, -60], [45, 70], [-10, 0], [10, 0], { handOpen: true }),
  slump: P(22, 28, [5, 5], [12, 5], [-4, 0], [5, 0]),
  sit: P(-4, 0, [20, 60], [30, 55], [82, -88], [88, -92], { hip: 120 }),
  sit_lean: P(16, 6, [40, 60], [55, 50], [82, -88], [90, -95], { hip: 120 }),
  sit_desk: P(14, 8, [55, 45], [62, 40], [85, -90], [90, -95], { hip: 120 }),
  sit_reach_low: P(26, 14, [10, 20], [38, -8], [82, -88], [88, -92], { hip: 120, handOpen: true }),
  sit_slump: P(-10, 20, [-10, 20], [0, 15], [70, -60], [85, -80], { hip: 120 }),
  crouch: P(30, 10, [20, 30], [40, 30], [50, -100], [70, -110]),
  keeper_ready: P(18, -6, [-55, -40], [55, 40], [-28, -45], [34, -55], { handOpen: true }),
  dive: P(0, -10, [170, 0], [178, 0], [-20, -10], [-5, -20], { handOpen: true }),
  sprint_set: P(72, -30, [-80, 0], [75, 0], [40, -120], [-20, -60]),
  bat_ready: P(8, 4, [100, 90], [118, 80], [-14, 0], [18, 0]),
  swing: P(-14, -4, [80, 10], [95, 0], [-30, 0], [28, -10]),
  guard: P(8, 6, [45, 125], [55, 130], [-18, 0], [20, -6]),
  punch: P(16, 4, [45, 125], [92, 0], [-24, 0], [26, -10]),
  dodge: P(-34, -14, [40, 130], [50, 125], [-20, 0], [16, -8]),
  clap: P(0, -4, [55, 75], [70, 60], [-6, 0], [6, 0]),
  hug: P(14, 10, [70, 60], [80, 55], [-8, 0], [12, 0]),
  kneel: P(4, 8, [10, 20], [40, 60], [88, -90], [-12, -78], { hip: 112 }),
  hold_out: P(4, 6, [-6, 10], [62, 30], [-5, 0], [6, 0], { handOpen: true }),
  hold_both: P(6, 10, [45, 50], [55, 45], [-5, 0], [6, 0], { handOpen: true }),
  phone: P(6, 18, [-8, 10], [35, 115], [-5, 0], [6, 0]),
  lean_back: P(-18, -12, [-30, 20], [-20, 10], [8, 0], [14, 0]),
  fall_back: P(-40, -30, [-120, 20], [-90, 30], [30, 0], [60, 0], { handOpen: true }),
  lie: P(0, 0, [-12, 10], [10, 6], [-3, 0], [3, 0]),
  stretch_save: P(-20, -20, [160, 0], [175, 0], [-30, -20], [20, -10], { handOpen: true }),
  game_controller: P(10, 14, [52, 70], [60, 66], [82, -88], [88, -92], { hip: 120 }),
  pistol_up: P(-2, 4, [-10, 10], [150, 0], [-5, 0], [6, 0]),
};

// Procedural cycles. phase in [0,1).
export function cyclePose(kind: "walk" | "run", phase: number): Pose {
  const s = Math.sin(phase * Math.PI * 2);
  const c = Math.cos(phase * Math.PI * 2);
  if (kind === "walk") {
    return P(4, 0, [-s * 28, 18], [s * 28, 18], [s * 26, -Math.max(0, -c) * 40], [-s * 26, -Math.max(0, c) * 40]);
  }
  return P(18, -4, [-s * 60, 90], [s * 60, 90], [s * 50 + 10, -40 - Math.max(0, -c) * 70], [-s * 50 + 10, -40 - Math.max(0, c) * 70]);
}

export const RIG = { thigh: 92, shin: 92, upper: 72, fore: 70, torso: 118, neck: 14, head: 62, limb: 15 };

const rad = (d: number) => (d * Math.PI) / 180;
// Hip height that plants the lower foot on the ground (y = 0).
export const autoHip = (p: Pose) => {
  const drop = ([h, k]: [number, number]) => Math.cos(rad(h)) * RIG.thigh + Math.cos(rad(h + k)) * RIG.shin;
  return Math.max(drop(p.lB), drop(p.lF));
};
export const resolveHip = (p: Pose): Pose => ({ ...p, hip: p.hip ?? autoHip(p) });

export function mixPose(a0: Pose, b0: Pose, t: number): Pose {
  const a = resolveHip(a0), b = resolveHip(b0);
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    lean: m(a.lean, b.lean),
    head: m(a.head, b.head),
    aB: m2(a.aB, b.aB),
    aF: m2(a.aF, b.aF),
    lB: m2(a.lB, b.lB),
    lF: m2(a.lF, b.lF),
    hip: m(a.hip!, b.hip!),
    handOpen: t < 0.5 ? a.handOpen : b.handOpen,
  };
}
