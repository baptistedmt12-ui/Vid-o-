import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Footage } from "../_shared/Footage";
import { sec } from "../_shared/kit";
import { cutsFrom } from "../_shared/StoryVideo";

// Vidéo 023 — Nettoyage Kawasaki ZX-10R. Remontage seul, très dynamique (comme la 022) :
// plans courts (< 2,5 s), ordre retravaillé en suivant l'évolution du nettoyage, miroir alterné à chaque bloc
// avec transition. Demande de l'utilisateur : son d'origine non retouché, aucun texte, aucun graphique.
export const DURATION_S = 61.0;
export const TOTAL_FRAMES = sec(DURATION_S);
const DIR = "023-nettoyage-moto";
const FLIPS = [4.65, 9.42, 14.92, 20.4, 26.25, 31.92, 38.09, 44.3, 50.01, 55.91];

export const Video023: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0D" }}>
    <Footage video={`${DIR}/rushes/original/travail.mp4`} cuts={cutsFrom(FLIPS)} punches={[]} clean />
    <Audio src={staticFile(`${DIR}/rushes/original/ambiance.wav`)} volume={1} />
  </AbsoluteFill>
);
