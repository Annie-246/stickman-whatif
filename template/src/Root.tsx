import React from "react";
import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Video } from "./Video";
import type { Plan } from "./types";
import planJson from "../public/plan.json";

// Fixed static fonts for the whole video: Montserrat Black (titles, numbers) / Bold (small text); Playfair italic only on the end card.
loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-Black.ttf"), weight: "900" });
loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-Bold.ttf"), weight: "700" });
loadFont({ family: "PlayfairItalic", url: staticFile("fonts/PlayfairDisplay-ExtraBoldItalic.ttf"), weight: "800" });

const plan = planJson as unknown as Plan;

export const Root: React.FC = () => (
  <Composition id="WhatIf" component={Video} durationInFrames={plan.durationInFrames} fps={plan.fps} width={plan.width} height={plan.height} defaultProps={{ plan }} />
);
