import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { C, sec } from "../010-marche-30-jours/cartoon";
import * as A from "./scenes12a";
import * as B from "./scenes12b";

export const FPS = 30;
export const TOTAL_FRAMES = sec(68.5);

export const Video012: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.blue }}>
    <A.B01 />
    <A.B02 />
    <A.B03 />
    <A.B04 />
    <A.B05 />
    <A.B06 />
    <A.B07 />
    <A.B08 />
    <A.B09 />
    <A.B10 />
    <A.B11 />
    <A.B12 />
    <A.B13 />
    <A.B14 />
    <A.B15 />
    <A.B16 />
    <A.B17 />
    <A.B17b />
    <A.B18 />
    <A.B19 />
    <A.B20 />
    <A.B21 />
    <A.B22 />
    <A.B23 />
    <A.B24 />
    <B.B25 />
    <B.B26 />
    <B.B27 />
    <B.B28 />
    <B.B29 />
    <B.B30 />
    <B.B31 />
    <B.B32 />
    <B.B33 />
    <B.B34 />
    <B.B35 />
    <B.B36 />
    <B.B37 />
    <B.B38 />
    <B.B39 />
    <B.B40 />
    <B.B41 />
    <B.B42 />
    <B.B43 />
    <B.B44 />
    <B.B45 />
    <B.B46 />
    <B.B47 />
    <B.B48 />

    <Audio src={staticFile("012-test-assis-debout/rushes/voix-off-v1.mp3")} volume={1} />
    <Audio
      src={staticFile("012-test-assis-debout/assets/musique.wav")}
      volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  </AbsoluteFill>
);
