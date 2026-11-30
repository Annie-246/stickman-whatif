import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import type { Plan } from "./types";
import { ShotView } from "./ShotView";
import { SharedDefs } from "./defs";

const ShotFrame: React.FC<{ plan: Plan; i: number }> = ({ plan, i }) => {
  const f = useCurrentFrame();
  return <ShotView shot={plan.shots[i]} f={f} plan={plan} />;
};

// Music ducks under narration: windows from voiceClips (frame + dur).
function duck(plan: Plan, absF: number) {
  const clips = plan.voiceClips ?? [];
  let d = 0;
  for (const c of clips) {
    const a = c.frame - 6, b = c.frame + ((c as any).dur ?? 0) + 8;
    if (absF >= a - 6 && absF <= b + 6) d = Math.max(d, interpolate(absF, [a - 6, a, b, b + 6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }
  return d;
}

export const Video: React.FC<{ plan: Plan }> = ({ plan }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <SharedDefs />
    {plan.shots.map((s, i) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={`${s.id} ${s.line ?? ""}`.slice(0, 60)}>
        <ShotFrame plan={plan} i={i} />
      </Sequence>
    ))}
    {(plan.voiceClips ?? []).map((c, i) => (
      <Sequence key={`v${i}`} from={c.frame} name={`voice ${i}`}>
        <Audio src={staticFile(c.src)} volume={c.vol ?? 1} />
      </Sequence>
    ))}
    {(plan.music ?? []).map((m, i) => (
      <Sequence key={`m${i}`} from={m.from} durationInFrames={m.to - m.from} name={`music ${i}`}>
        <Audio
          src={staticFile(m.src)}
          startFrom={m.offset ?? 0}
          volume={(f) => {
            const fade = interpolate(f, [0, m.fadeIn ?? 24, m.to - m.from - (m.fadeOut ?? 36), m.to - m.from], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (m.vol ?? 0.25) * fade * (1 - 0.55 * duck(plan, m.from + f));
          }}
        />
      </Sequence>
    ))}
    {(plan.sfx ?? []).map((s, i) => (
      <Sequence key={`s${i}`} from={Math.max(0, s.frame)} durationInFrames={s.dur} name={`sfx ${s.rule} ${s.note ?? ""}`}>
        <Audio src={staticFile(s.src)} volume={(f) => (s.vol ?? 0.5) * (s.dur ? interpolate(f, [s.dur - 6, s.dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
