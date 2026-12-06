import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { sec } from "../010-marche-30-jours/cartoon";
import * as A from "./scenes13a";
import * as B from "./scenes13b";
import { ThemeCtx, ThemeName } from "./theme";

export const FPS = 30;
export const TOTAL_FRAMES = sec(80.5);

const Scenes: React.FC = () => (
  <>
    <A.C01 />
    <A.C02 />
    <A.C03 />
    <A.C04 />
    <A.C05 />
    <A.C06 />
    <A.C07 />
    <A.C08 />
    <A.C09 />
    <A.C10 />
    <A.C11 />
    <A.C12 />
    <A.C13 />
    <A.C14 />
    <A.C15 />
    <A.C16 />
    <A.C17 />
    <A.C18 />
    <A.C19 />
    <A.C20 />
    <A.C21 />
    <A.C22 />
    <A.C23 />
    <A.C24 />
    <A.C25 />
    <B.C26 />
    <B.C27 />
    <B.C28 />
    <B.C29 />
    <B.C30 />
    <B.C31 />
    <B.C32 />
    <B.C33 />
    <B.C34 />
    <B.C35 />
    <B.C36 />
    <B.C37 />
    <B.C38 />
    <B.C39 />
    <B.C40 />
    <B.C41 />
    <B.C42 />
    <B.C43 />
    <B.C44 />
    <B.C45 />
    <B.C46 />
    <B.C47 />
    <B.C48 />
  </>
);

const Base: React.FC<{ theme: ThemeName }> = ({ theme }) => (
  <ThemeCtx.Provider value={theme}>
    <AbsoluteFill style={{ backgroundColor: theme === "cartoon" ? "#2B2D6E" : "#0E1220" }}>
      <Scenes />
      <Audio src={staticFile("013-cycles-sommeil/rushes/voix-off-v1.mp3")} volume={1} />
      <Audio
        src={staticFile("013-cycles-sommeil/assets/musique.wav")}
        volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  </ThemeCtx.Provider>
);

export const Video013: React.FC = () => <Base theme="cartoon" />;
export const Video013Blanc: React.FC = () => <Base theme="blanc" />;
