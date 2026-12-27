import React from "react";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { AbsoluteFill, Audio, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import SUBS from "../../../videos/024-pneu-eclate/assets/sous-titres.json";

// Vidéo 024 — « Ton pneu éclate à 130 » : conseil de conduite en 3D (mannequin de crash-test, plans Blender
// dans scripts/3d-conduite), voix Maxime, sous-titres mot à mot, étiquettes et compteurs.
export const TOTAL_FRAMES = 1872; // 62,4 s
const DIR = "024-pneu-eclate";
const FONT = "Montserrat, sans-serif";
const GREEN = "#12A150";
const RED = "#E3171E";
const YELLOW = "#FFD02E";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Tone = "red" | "white" | "yellow" | "green";
type Label = { a: number; b: number; tone: Tone; icon?: string; text: string };
const LABELS: Label[] = [
  { a: 2.52, b: 3.9, tone: "red", icon: "!", text: "PNEU ÉCLATÉ" },
  { a: 5.3, b: 6.58, tone: "white", text: "FREINER À FOND ?" },
  { a: 6.66, b: 9.5, tone: "red", icon: "x", text: "FAUX" },
  { a: 10.4, b: 12.28, tone: "white", text: "COUP DE VOLANT ?" },
  { a: 12.36, b: 14.47, tone: "red", icon: "x", text: "FAUX" },
  { a: 15.3, b: 17.03, tone: "white", text: "CHANGER LA ROUE ?" },
  { a: 17.1, b: 19.57, tone: "red", icon: "x", text: "ENCORE PIRE" },
  { a: 20.6, b: 22.47, tone: "yellow", text: "5 GESTES" },
  { a: 23.1, b: 27.37, tone: "green", icon: "1", text: "VOLANT À 2 MAINS" },
  { a: 28.2, b: 32.32, tone: "green", icon: "2", text: "LÈVE LE PIED" },
  { a: 32.6, b: 35.22, tone: "green", icon: "2", text: "COUPE LE RÉGULATEUR" },
  { a: 35.85, b: 38.52, tone: "green", icon: "3", text: "WARNINGS" },
  { a: 40.1, b: 43.37, tone: "green", icon: "4", text: "BANDE D'URGENCE" },
  { a: 44.1, b: 47.62, tone: "green", icon: "5", text: "GILET + GLISSIÈRE" },
  { a: 47.62, b: 49.27, tone: "green", icon: "5", text: "DERRIÈRE LA GLISSIÈRE" },
  { a: 50.1, b: 52.37, tone: "yellow", text: "BORNE ORANGE" },
  { a: 53.2, b: 55.27, tone: "yellow", text: "1 FOIS PAR MOIS" },
  { a: 55.6, b: 58.2, tone: "red", icon: "!", text: "PNEU MAL GONFLÉ" },
  { a: 58.4, b: 62.4, tone: "yellow", icon: ">", text: "ENVOIE ÇA" },
];

const Chip: React.FC<Label> = ({ a, b, tone, icon, text }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < a || t >= b) return null;
  // une étiquette qui prolonge la précédente (même numéro) ne « repope » pas
  const p = spring({ frame: f - Math.round(a * 30), fps: 30, config: { damping: 13, stiffness: 210, mass: 0.6 } });
  const out = interpolate(t, [b - 0.1, b], [1, 0], cl);
  const bg = { red: RED, white: "#fff", yellow: YELLOW, green: GREEN }[tone];
  const fg = tone === "red" || tone === "green" ? "#fff" : "#111";
  const size = text.length > 17 ? 47 : text.length > 13 ? 54 : 68;
  const num = icon && /[1-9!]/.test(icon);
  return (
    <div style={{ position: "absolute", top: 290, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${0.4 + 0.6 * p}) rotate(${tone === "red" ? -3 : 0}deg)`,
          opacity: Math.min(1, p * 2) * out,
          background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 0.5, lineHeight: 1,
          padding: `${size * 0.36}px ${size * 0.55}px`, borderRadius: 22, display: "flex", alignItems: "center", gap: size * 0.32,
          boxShadow: "0 10px 26px rgba(0,0,0,.32)",
        }}
      >
        {num && (
          <span style={{ width: size * 1.08, height: size * 1.08, borderRadius: "50%", background: "#fff", color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.8 }}>{icon}</span>
        )}
        {icon === "x" && (
          <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 20 20"><path d="M3 3 L17 17 M17 3 L3 17" stroke="#fff" strokeWidth={4.6} strokeLinecap="round" /></svg>
        )}
        {icon === ">" && (
          <svg width={size * 0.85} height={size * 0.8} viewBox="0 0 22 20"><path d="M2 18 C3 10 8 7 13 7 L13 2 L21 9.5 L13 17 L13 12 C8 12 5 13 2 18 Z" fill="#111" /></svg>
        )}
        {text}
      </div>
    </div>
  );
};

const Hud: React.FC<{ a: number; b: number; title: string; unit?: string; val: (t: number) => string | number; bar: (t: number) => number; color: (t: number) => string }> = ({ a, b, title, unit, val, bar, color }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < a || t >= b) return null;
  const p = interpolate(t, [a, a + 0.18], [0, 1], cl);
  return (
    <div style={{ position: "absolute", top: 440, left: 540 - 285, width: 570, opacity: p, transform: `translateY(${(1 - p) * -24}px)`, background: "rgba(16,18,26,.86)", borderRadius: 20, padding: "20px 34px 24px", boxSizing: "border-box", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <div style={{ fontWeight: 800, fontSize: 31, color: "#A9B0BF", letterSpacing: 1 }}>{title}</div>
      <div style={{ fontWeight: 900, fontSize: 92, lineHeight: 1.08, fontVariantNumeric: "tabular-nums", color: unit ? "#fff" : color(t) }}>
        {val(t)}
        {unit && <span style={{ fontSize: 40, marginLeft: 10 }}>{unit}</span>}
      </div>
      <div style={{ height: 14, borderRadius: 7, background: "rgba(255,255,255,.14)", marginTop: 8 }}>
        <div style={{ height: 14, borderRadius: 7, width: `${Math.round(bar(t) * 100)}%`, background: color(t) }} />
      </div>
    </div>
  );
};

type Word = { w: string; a: number; b: number };
const Subs: React.FC = () => {
  const t = useCurrentFrame() / 30 + 0.03;
  const G = SUBS as Word[][];
  const i = G.findIndex((g, k) => t >= g[0].a && t < Math.min(G[k + 1]?.[0].a ?? 62.2, g[g.length - 1].b + 0.45));
  if (i < 0) return null;
  const g = G[i];
  const p = interpolate(t, [g[0].a, g[0].a + 0.09], [0.86, 1], cl);
  let act = 0;
  g.forEach((w, k) => { if (t >= w.a) act = k; });
  const len = g.reduce((n, w) => n + w.w.length + 1, 0);
  return (
    <div style={{ position: "absolute", top: 1335, left: 90, width: 800 + 100, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: len > 18 ? 74 : 84, lineHeight: 1.1, transform: `scale(${p})`, whiteSpace: "nowrap", color: "#fff", WebkitTextStroke: "15px #0B0B0D", paintOrder: "stroke fill", textShadow: "0 6px 14px rgba(0,0,0,.35)" }}>
      {g.map((w, k) => (
        <span key={k} style={{ color: k === act ? YELLOW : "#fff" }}>{w.w}{k < g.length - 1 ? " " : ""}</span>
      ))}
    </div>
  );
};

const lin = (t: number, a: number, b: number, u: number, v: number) => interpolate(t, [a, b], [u, v], cl);

export const Video024: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0D" }}>
    <OffthreadVideo src={staticFile(`${DIR}/rushes/original/plans3d.mp4`)} muted style={{ width: "100%", height: "100%" }} />
    <Hud a={30.6} b={32.32} title="VITESSE" unit="km/h" val={(t) => Math.round(lin(t, 30.7, 32.32, 124, 98))} bar={(t) => lin(t, 30.7, 32.32, 124, 98) / 130} color={() => YELLOW} />
    <Hud a={32.8} b={35.22} title="RÉGULATEUR" val={(t) => (t < 34.18 ? "ACTIVÉ" : "COUPÉ")} bar={(t) => lin(t, 34.18, 34.45, 1, 0)} color={(t) => (t < 34.18 ? "#FF4A4A" : "#35D07F")} />
    <Hud a={38.7} b={41.42} title="VITESSE" unit="km/h" val={(t) => Math.round(lin(t, 38.7, 41.42, 62, 34))} bar={(t) => lin(t, 38.7, 41.42, 62, 34) / 130} color={() => "#35D07F"} />
    <Hud a={41.42} b={43.37} title="VITESSE" unit="km/h" val={(t) => Math.round(lin(t, 41.42, 42.95, 34, 0))} bar={(t) => lin(t, 41.42, 42.95, 34, 0) / 130} color={() => "#35D07F"} />
    <Hud a={52.9} b={55.27} title="PRESSION" unit="%" val={(t) => Math.round(lin(t, 53.0, 54.4, 55, 100))} bar={(t) => lin(t, 53.0, 54.4, 0.55, 1)} color={(t) => (t < 54.0 ? "#FF4A4A" : "#35D07F")} />
    {LABELS.map((l) => <Chip key={l.a} {...l} />)}
    <Subs />
    <Audio src={staticFile(`${DIR}/assets/voix.mp3`)} volume={1} />
    <Audio src={staticFile(`${DIR}/assets/bruitages.wav`)} volume={1} />
  </AbsoluteFill>
);
