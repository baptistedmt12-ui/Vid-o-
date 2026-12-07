import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { BeatCtx, C } from "../010-voix-off-cartoon/cartoon";
import * as I from "./icons";
import { NIGHT_BG, THEMES, Style, ThemeCtx, ThemedBg, ThemedTitle, YELLOW, clamp, lerp, useB } from "./kit";
import { Road } from "./road";

/*
 * Vidéo 011 — Aquaplaning. Même découpage (calé au mot près sur la voix off, transcription Whisper)
 * pour deux habillages : Video011Cartoon et Video011Nuit (style de la capture de référence).
 * Tout est dessiné en code ; musiques et bruitages synthétisés (videos/011-aquaplaning/scripts/sons.py).
 */
export const FPS = 30;
export const DURATION_S = 77.4;
export const TOTAL_FRAMES = Math.round(DURATION_S * FPS);
const sec = (t: number) => Math.round(t * FPS);
const A = (f: string) => staticFile(`011-aquaplaning/assets/${f}`);

type Tier = "F" | "M" | "D";
type Beat = { t: number; title?: string; size?: number; accent?: string[]; el: React.ReactNode; sfx?: [number, string, Tier][] };

const B: Beat[] = [
  { t: 0, title: "TON VOLANT DEVIENT TOUT LÉGER", accent: ["LÉGER"], size: 84, el: <I.VolantLeger />, sfx: [[0.3, "swish", "D"]] },
  { t: 1.44, title: "ET TA VOITURE…", el: <Road v="nobey" labels={[{ text: "TOI", on: "car" }]} />, sfx: [[0.3, "crissement", "M"]] },
  { t: 2.46, title: "NE T'OBÉIT PLUS !", accent: ["PLUS"], el: <Road v="drift" mirror /> },
  { t: 3.46, title: "IL PLEUT FORT", accent: ["FORT"], el: <I.Nuage />, sfx: [[0.1, "tonnerre", "M"]] },
  { t: 4.22, title: "SUR L'AUTOROUTE", accent: ["L'AUTOROUTE"], el: <Road v="highway" /> },
  { t: 5.16, title: "PENDANT 2 SECONDES", accent: ["2"], el: <I.Chrono />, sfx: [[0.2, "tick", "D"], [0.6, "tick", "D"], [1.0, "tick", "D"]] },
  { t: 6.5, title: "TU NE CONTRÔLES PLUS RIEN", accent: ["RIEN"], el: <Road v="drift" />, sfx: [[0.2, "splash", "D"]] },
  { t: 7.98, title: "ÇA S'APPELLE L'AQUAPLANING", accent: ["L'AQUAPLANING"], size: 80, el: <I.Vague />, sfx: [[0.3, "splash", "F"]] },
  { t: 9.32, title: "LA PLUPART DES GENS…", el: <I.Foule />, sfx: [[0.4, "pop", "D"], [0.8, "pop", "D"]] },
  { t: 10.68, title: "FONT EXACTEMENT…", el: <I.Interdit /> , sfx: [[0.1, "whoosh", "D"]] },
  { t: 11.8, title: "CE QU'IL NE FAUT PAS FAIRE", accent: ["PAS"], el: <I.Attention />, sfx: [[0.13, "impact", "M"]] },
  { t: 12.98, title: "RESTE JUSQU'AU BOUT", el: <I.BarreProgression />, sfx: [[0.1, "slide", "D"]] },
  { t: 14.28, title: "LE BON RÉFLEXE", accent: ["RÉFLEXE"], el: <I.Ampoule />, sfx: [[0.25, "ding", "M"]] },
  { t: 15.26, title: "VA CONTRE TON INSTINCT", accent: ["INSTINCT"], el: <I.Instinct />, sfx: [[0.2, "whoosh", "D"], [0.5, "thump", "D"]] },
  { t: 16.86, title: "IMAGINE…", el: <I.Pensee />, sfx: [[0.2, "sparkle", "D"]] },
  { t: 17.54, title: "TU DOUBLES UN CAMION", accent: ["CAMION"], el: <Road v="truck" labels={[{ text: "CAMION", on: "truck", delay: 6 }, { text: "TOI", on: "car", delay: 12 }]} /> },
  { t: 18.7, title: "L'EAU S'EST ACCUMULÉE", accent: ["L'EAU"], el: <Road v="puddle" labels={[{ text: "EAU", on: "puddle", delay: 8 }]} />, sfx: [[0.5, "pop", "D"]] },
  { t: 20.26, title: "TES PNEUS N'ÉVACUENT PLUS L'EAU", size: 80, accent: ["PNEUS"], el: <I.Rainures /> },
  { t: 21.94, title: "TA VOITURE GLISSE…", accent: ["GLISSE…"], el: <Road v="slide" labels={[{ text: "TOI", on: "car" }]} />, sfx: [[0.2, "splash", "M"]] },
  { t: 23.14, title: "SUR UNE FINE COUCHE D'EAU", size: 84, el: <I.CoinEau /> },
  { t: 24.0, title: "COMME UN SKI", accent: ["SKI"], el: <I.Ski />, sfx: [[0.1, "swish", "D"]] },
  { t: 24.84, title: "TON MOTEUR S'EMBALLE", accent: ["S'EMBALLE"], el: <I.CompteTours />, sfx: [[0.1, "moteur", "M"]] },
  { t: 26.24, title: "LE VOLANT NE RÉSISTE PLUS", el: <I.VolantLibre />, sfx: [[0.1, "whoosh", "D"]] },
  { t: 27.5, title: "LÀ…", el: <I.BigText text="!" size={560} />, sfx: [[0.1, "thump", "D"]] },
  { t: 28.2, title: "TON CERVEAU TE CRIE…", accent: ["CRIE…"], el: <I.CerveauCrie />, sfx: [[0.15, "boing", "D"]] },
  { t: 29.12, title: "UNE SEULE CHOSE", accent: ["SEULE"], el: <I.BigText text="1" size={560} />, sfx: [[0.1, "pop", "D"]] },
  { t: 30.22, title: "FREINE !", accent: ["FREINE"], size: 120, el: <I.FreinTentation />, sfx: [[0.05, "montee", "D"]] },
  { t: 30.94, title: "SURTOUT PAS !", accent: ["PAS"], size: 110, el: <I.FreinInterdit />, sfx: [[0.1, "impact", "F"]] },
  { t: 32.46, title: "SI TU FREINES FORT…", el: <I.FreinFort />, sfx: [[0.3, "thump", "M"]] },
  { t: 33.42, title: "TES ROUES SE BLOQUENT", accent: ["BLOQUENT"], el: <I.RoueBloquee />, sfx: [[0.1, "crissement", "M"]] },
  { t: 34.46, title: "QUAND ELLES RETROUVENT LA ROUTE…", size: 80, el: <I.CoinEau land /> },
  { t: 35.72, title: "ELLE PART EN TRAVERS", accent: ["TRAVERS"], el: <Road v="spin" labels={[{ text: "TOI", on: "car" }]} />, sfx: [[0.15, "crissement", "F"]] },
  { t: 37.52, el: <I.ReflexeCard n={1} entry="slam" />, sfx: [[0.2, "impact", "F"]] },
  { t: 38.5, title: "LÈVE DOUCEMENT LE PIED", accent: ["DOUCEMENT"], el: <I.PiedLeve /> },
  { t: 39.58, title: "DE L'ACCÉLÉRATEUR", el: <I.VitesseBaisse from={120} to={95} /> , sfx: [[0.2, "whoosh", "D"]] },
  { t: 40.7, title: "PAS D'UN COUP", accent: ["PAS"], el: <I.Courbe smooth={false} />, sfx: [[0.85, "thump", "M"]] },
  { t: 41.7, title: "DOUCEMENT", accent: ["DOUCEMENT"], size: 110, el: <I.Courbe smooth />, sfx: [[0.8, "ding", "M"]] },
  { t: 42.5, el: <I.ReflexeCard n={2} entry="spin" />, sfx: [[0.2, "impact", "F"]] },
  { t: 43.44, title: "VOLANT BIEN DROIT", accent: ["DROIT"], el: <I.VolantDroit />, sfx: [[0.6, "ding", "D"]] },
  { t: 45.08, title: "À DEUX MAINS", accent: ["DEUX"], el: <I.VolantDroit hands />, sfx: [[0.2, "pop", "D"], [0.37, "pop", "D"]] },
  { t: 45.82, title: "PAS DE COUPS DE VOLANT", el: <I.PasDeCoups />, sfx: [[0.6, "thump", "M"]] },
  { t: 46.7, title: "MÊME SI ELLE DÉVIE UN PEU", size: 84, accent: ["PEU"], el: <Road v="deviate" labels={[{ text: "UN PEU", on: "car", delay: 14 }]} /> },
  { t: 48.4, el: <I.ReflexeCard n={3} entry="zoom" />, sfx: [[0.2, "impact", "F"]] },
  { t: 49.62, title: "TU ATTENDS…", el: <I.Sablier />, sfx: [[0.2, "whoosh", "D"]] },
  { t: 50.84, title: "QUELQUES SECONDES", el: <I.Compte123 />, sfx: [[0.05, "tick", "D"], [0.38, "tick", "D"], [0.72, "tick", "D"]] },
  { t: 51.8, title: "QUI PARAISSENT UNE ÉTERNITÉ", size: 84, accent: ["ÉTERNITÉ"], el: <I.Eternite />, sfx: [[0.2, "tick", "D"], [0.5, "tick", "D"]] },
  { t: 53.44, title: "ELLE RALENTIT TOUTE SEULE", accent: ["SEULE"], el: <Road v="slowdown" labels={[{ text: "TOI", on: "car" }]} /> },
  { t: 54.86, title: "TES PNEUS RETROUVENT LA ROUTE", size: 84, el: <I.Rainures drain />, sfx: [[0.6, "thump", "D"]] },
  { t: 56.44, title: "TU SENS À NOUVEAU LE VOLANT", size: 84, accent: ["VOLANT"], el: <I.VolantRetrouve />, sfx: [[0.45, "ding", "M"]] },
  { t: 57.86, title: "C'EST FINI.", accent: ["FINI."], el: <I.Fini />, sfx: [[0.1, "sparkle", "M"]] },
  { t: 58.64, title: "LE VRAI SECRET", accent: ["SECRET"], el: <I.Coffre />, sfx: [[0.35, "sparkle", "D"]] },
  { t: 59.74, title: "ÉVITER QUE ÇA ARRIVE", accent: ["ÉVITER"], el: <I.Bouclier />, sfx: [[0.2, "whoosh", "D"]] },
  { t: 61.28, title: "SOUS LA PLUIE, SUR L'AUTOROUTE", size: 80, el: <Road v="rainhighway" /> },
  { t: 62.84, title: "TU PASSES DE 130…", accent: ["130…"], el: <I.Panneau />, sfx: [[0.45, "whoosh", "D"]] },
  { t: 63.66, title: "…À 110", accent: ["110"], size: 120, el: <I.BigText text="110" size={360} />, sfx: [[0.1, "ding", "M"]] },
  { t: 64.84, title: "C'EST LA LOI", accent: ["LOI"], el: <I.Loi />, sfx: [[0.33, "impact", "M"]] },
  { t: 65.78, title: "ÉVITE LES FLAQUES", accent: ["FLAQUES"], el: <Road v="avoid" labels={[{ text: "FLAQUE", on: "puddle", delay: 4 }]} />, sfx: [[0.5, "swish", "D"]] },
  { t: 67.38, title: "VÉRIFIE TES PNEUS", accent: ["PNEUS"], el: <I.PneuLoupe /> },
  { t: 68.82, title: "DES PNEUS USÉS…", accent: ["USÉS…"], el: <I.PneuUse />, sfx: [[0.15, "pop", "D"], [0.35, "pop", "D"]] },
  { t: 70.1, title: "C'EST LE PIÈGE PARFAIT", accent: ["PIÈGE"], el: <I.Piege />, sfx: [[0.6, "impact", "F"]] },
  { t: 71.68, title: "ET TOI ?", accent: ["TOI"], size: 120, el: <I.Spot />, sfx: [[0.2, "boing", "D"]] },
  { t: 72.18, title: "ÇA T'EST DÉJÀ ARRIVÉ ?", el: <Road v="question" labels={[{ text: "TOI", on: "car" }]} />, sfx: [[0.3, "pop", "D"]] },
  { t: 73.3, title: "RACONTE EN COMMENTAIRE", accent: ["COMMENTAIRE"], size: 84, el: <I.Commentaire />, sfx: [[0.1, "pop", "D"], [0.3, "pop", "D"]] },
  { t: 74.44, title: "PARCE QU'UN JOUR…", el: <I.Calendrier /> },
  { t: 75.34, title: "SOUS LA PLUIE…", el: <I.Nuage heavy={false} /> },
  { t: 76.32, title: "SANS PRÉVENIR", accent: ["PRÉVENIR"], el: <I.Eclair />, sfx: [[0.1, "tonnerre", "F"]] },
];

const CARTOON_BG: [string, "rays" | "dots" | "stripes" | "grid"][] = [
  [C.yellow, "rays"],
  [C.blue, "dots"],
  [C.pink, "stripes"],
  [C.purple, "rays"],
  [C.green, "dots"],
  [C.orange, "stripes"],
  [C.sky, "grid"],
  [C.red, "rays"],
  [C.lime, "dots"],
];

const REFLEXES = [37.52, 42.5, 48.4, 57.86];

// --------------------------------------------------------------- mixage (bruitages toujours sous la voix)

const GAIN: Record<string, number> = { "beep": 0.403, "blink": 0.501, "boing": 0.617, "boing2": 0.661, "clic": 1.5, "crissement": 0.638, "ding": 1.072, "ding2": 1.023, "grave": 0.759, "honk": 0.327, "impact": 0.902, "montee": 1.5, "moteur": 0.376, "musique-cartoon": 1.396, "musique-nuit": 1.175, "pluie": 1.023, "pop": 0.776, "pop2": 0.776, "pop3": 0.733, "slide": 0.372, "souffle": 1.072, "sparkle": 0.804, "splash": 1.5, "swish": 0.282, "thump": 0.804, "tick": 1.5, "tick2": 1.5, "tonnerre": 1.413, "whoosh": 1.365, "whoosh2": 1.216 };
const TIER: Record<Tier, number> = { F: 0.5, M: 0.25, D: 0.12 };
const SPEECH: [number, number][] = [[0.00,17.12],[17.54,18.34],[18.70,25.92],[26.24,31.60],[31.92,32.14],[32.46,37.12],[37.52,41.22],[41.70,42.18],[42.50,58.26],[58.64,60.94],[61.28,64.40],[64.84,65.42],[65.78,71.32],[71.68,77.00]];
const speaking = (t: number) => SPEECH.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05);
const vol = (n: string, level: number, t: number, duck: boolean) => (GAIN[n] ?? 1) * level * (duck && speaking(t) ? 0.65 : 1);

/** Sons remplacés dans la version nuit (plus sobres). */
const NIGHT_SWAP: Record<string, string> = { pop: "clic", boing: "souffle", sparkle: "montee", ding: "ding2", slide: "souffle", tick: "tick2", swish: "souffle", impact: "grave", thump: "grave" };
const VARIANTS: Record<string, string[]> = { pop: ["pop", "pop2", "pop3"], tick: ["tick", "tick2"], boing: ["boing", "boing2"], whoosh: ["whoosh", "whoosh2"] };

const sfxList = (style: Style) => {
  const used: Record<string, number> = {};
  return B.flatMap((b) =>
    (b.sfx ?? []).map(([o, n, tier]) => {
      let name = n;
      if (style === "nuit") name = NIGHT_SWAP[n] ?? n;
      else if (VARIANTS[n]) {
        used[n] = (used[n] ?? 0) + 1;
        name = VARIANTS[n][used[n] % VARIANTS[n].length];
      }
      return { t: b.t + o, n: name, tier };
    }),
  );
};
const transitions = (style: Style) => {
  const list = style === "nuit" ? ["souffle", "whoosh2", "souffle", "whoosh"] : ["whoosh2", "pop3", "whoosh", "swish", "pop2"];
  return B.flatMap((b, i) => (i === 0 || (b.sfx ?? []).some(([o]) => o < 0.4) ? [] : [{ t: b.t, n: list[i % list.length] }]));
};

// --------------------------------------------------------------- transitions

const OV = 8;

const BeatView: React.FC<{ b: Beat; i: number; style: Style; last: boolean }> = ({ b, i, style, last }) => {
  const { f, dur } = useB();
  // le titre du plan sortant disparaît exactement quand celui du plan suivant apparaît (aucune image sans titre)
  const showTitle = last || f < dur - OV;
  const k = interpolate(f, [0, OV], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let st: React.CSSProperties = {};
  if (i > 0) {
    if (style === "cartoon") {
      const kind = ["iris", "wipeL", "wipeUp", "diag", "pop"][i % 5];
      const ox = [30, 70, 50, 20, 80][i % 5], oy = [40, 60, 30, 70, 50][i % 5];
      if (kind === "iris") st = { clipPath: `circle(${k * 150}% at ${ox}% ${oy}%)` };
      if (kind === "wipeL") st = { clipPath: `inset(0 0 0 ${(1 - k) * 100}%)` };
      if (kind === "wipeUp") st = { clipPath: `inset(${(1 - k) * 100}% 0 0 0)` };
      if (kind === "diag") st = { clipPath: `polygon(0 0, ${k * 220}% 0, 0 ${k * 220}%)` };
      if (kind === "pop") st = { transform: `scale(${lerp(1.3, 1, k)})`, opacity: Math.min(1, k * 2) };
    } else {
      // enchaînements nets : ni flou, ni fondu, ni flash (effet « glitch » jugé moche)
      const kind = ["up", "left", "cut", "right"][i % 4];
      if (kind === "up") st = { transform: `translateY(${(1 - k) * 1920}px)` };
      if (kind === "left") st = { transform: `translateX(${(1 - k) * 1080}px)` };
      if (kind === "right") st = { transform: `translateX(${(k - 1) * 1080}px)` };
    }
  }
  const [bg, kind] = CARTOON_BG[i % CARTOON_BG.length];
  const punch = style === "cartoon" ? 1 + Math.max(0, 1 - f / 10) * 0.04 : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={st}>
        <AbsoluteFill style={{ transform: `scale(${punch})` }}>
          <ThemedBg color={bg} kind={kind} />
          {b.el}
          {style === "nuit" && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,7,10,0.9) 0%, rgba(7,7,10,0) 30%)", pointerEvents: "none" }} />}
        </AbsoluteFill>
      </AbsoluteFill>
      {b.title && showTitle && <ThemedTitle text={b.title} size={b.size} accent={b.accent} />}
    </AbsoluteFill>
  );
};

/** Pastille « Réflexe n/3 » en bas à gauche pendant les 3 réflexes. */
const ReflexBadge: React.FC<{ style: Style }> = ({ style }) => {
  const { t } = useB();
  if (t < REFLEXES[0] || t >= REFLEXES[3]) return null;
  const n = REFLEXES.filter((s) => t >= s).length;
  const since = t - REFLEXES[n - 1];
  const pulse = since < 0.5 ? 1 + Math.sin((since / 0.5) * Math.PI) * 0.2 : 1;
  const intro = interpolate(t, [REFLEXES[0], REFLEXES[0] + 0.3], [0, 1], clamp);
  const cartoon = style === "cartoon";
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 1360,
        transform: `scale(${pulse * intro})`,
        transformOrigin: "0% 50%",
        background: cartoon ? "#fff" : YELLOW,
        border: cartoon ? "6px solid #1E1B2E" : "none",
        borderRadius: cartoon ? 999 : 14,
        padding: "8px 24px",
        boxShadow: cartoon ? "0 7px 0 #1E1B2E" : "0 10px 30px rgba(0,0,0,0.7)",
        fontFamily: cartoon ? "Fredoka, Inter" : "Montserrat, Inter",
        fontWeight: cartoon ? 700 : 900,
        fontSize: 40,
        color: "#111",
        textTransform: cartoon ? "none" : "uppercase",
      }}
    >
      Réflexe {n}/3
    </div>
  );
};

const Video011: React.FC<{ style: Style }> = ({ style }) => (
  <ThemeCtx.Provider value={THEMES[style]}>
    <AbsoluteFill style={{ background: style === "nuit" ? NIGHT_BG : C.yellow }}>
      {B.map((b, i) => {
        const end = i + 1 < B.length ? B[i + 1].t : DURATION_S;
        const from = sec(b.t);
        const dur = sec(end) - from + (i + 1 < B.length ? OV : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`${String(i + 1).padStart(2, "0")} ${b.title ?? "Réflexe"}`}>
            <BeatCtx.Provider value={{ start: b.t, dur }}>
              <BeatView b={b} i={i} style={style} last={i + 1 === B.length} />
            </BeatCtx.Provider>
          </Sequence>
        );
      })}
      <BeatCtx.Provider value={{ start: 0, dur: TOTAL_FRAMES }}>
        <ReflexBadge style={style} />
      </BeatCtx.Provider>

      <Audio src={staticFile("011-aquaplaning/rushes/voix-off-v1.mp3")} />
      <Audio src={A(`musique-${style}.wav`)} volume={style === "nuit" ? 0.15 : 0.12} />
      {transitions(style).map(({ t, n }, k) => (
        <Sequence key={"w" + k} from={Math.max(0, sec(t) - 3)} durationInFrames={20} name={n}>
          <Audio src={A(`${n}.wav`)} volume={(f) => vol(n, TIER.D * 0.8, t + f / FPS, true)} />
        </Sequence>
      ))}
      {sfxList(style).map(({ t, n, tier }, k) => (
        <Sequence key={"s" + k} from={Math.max(0, sec(t))} durationInFrames={sec(2)} name={`${n} (${tier})`}>
          <Audio src={A(`${n}.wav`)} volume={(f) => vol(n, TIER[tier], t + f / FPS, tier !== "F")} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </ThemeCtx.Provider>
);

export const Video011Cartoon: React.FC = () => <Video011 style="cartoon" />;
export const Video011Nuit: React.FC = () => <Video011 style="nuit" />;
