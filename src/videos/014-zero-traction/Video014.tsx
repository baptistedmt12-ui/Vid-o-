import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { C, sec } from "../010-marche-30-jours/cartoon";
import * as A from "./scenes14a";
import * as B from "./scenes14b";

export const FPS = 30;
export const TOTAL_FRAMES = sec(86.6);

export const Video014: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.blue }}>
    <A.D01 />
    <A.D02 />
    <A.D03 />
    <A.D04 />
    <A.D05 />
    <A.D06 />
    <A.D07 />
    <A.D08 />
    <A.D09 />
    <A.D10 />
    <A.D11 />
    <A.D12 />
    <A.D13 />
    <A.D14 />
    <A.D15 />
    <A.D16 />
    <A.D17 />
    <A.D18 />
    <A.D19 />
    <A.D20 />
    <A.D21 />
    <A.D22 />
    <A.D23 />
    <B.D24 />
    <B.D25 />
    <B.D26 />
    <B.D27 />
    <B.D28 />
    <B.D29 />
    <B.D30 />
    <B.D31 />
    <B.D32 />
    <B.D33 />
    <B.D34 />
    <B.D35 />
    <B.D36 />
    <B.D37 />
    <B.D38 />
    <B.D39 />
    <B.D40 />
    <B.D41 />
    <B.D42 />
    <B.D43 />
    <B.D44 />
    <B.D45 />
    <B.D46 />
    <B.D47 />
    <B.D48 />
    <B.D49 />
    <B.D50 />
    <B.D51 />

    <Audio src={staticFile("014-zero-traction/rushes/voix-off-v1.mp3")} volume={1} />
    <Audio
      src={staticFile("014-zero-traction/assets/musique.wav")}
      volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  </AbsoluteFill>
);
