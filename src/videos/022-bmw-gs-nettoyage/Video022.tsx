import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Footage } from "../_shared/Footage";
import { sec } from "../_shared/kit";
import { cutsFrom } from "../_shared/StoryVideo";

// Vidéo 022 — Nettoyage BMW R 1250 GS Adventure. Remontage seul (inspiré de l'exemple « bike details ») :
// plans courts (< 5 s), ordre retravaillé en suivant l'évolution du nettoyage, miroir alterné à chaque bloc
// avec transition. Demande de l'utilisateur : son d'origine non retouché, aucun texte, aucun graphique.
export const DURATION_S = 64.0;
export const TOTAL_FRAMES = sec(DURATION_S);
const DIR = "022-bmw-gs-nettoyage";
const FLIPS = [5.1, 9.6, 15.4, 21.6, 27.13, 32.13, 37.43, 43.45, 48.49, 53.19, 56.99, 60.55];

export const Video022: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0D" }}>
    <Footage video={`${DIR}/rushes/original/travail.mp4`} cuts={cutsFrom(FLIPS)} punches={[]} clean />
    <Audio src={staticFile(`${DIR}/rushes/original/ambiance.wav`)} volume={1} />
  </AbsoluteFill>
);
