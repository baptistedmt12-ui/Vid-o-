import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Vidéo 010 — Castor et Porki : braquage à l'apéro… et garde à vue.
// Tout part des deux couvertures envoyées : visages et personnages = pixels d'origine
// (détourés, jamais redessinés). Temps en secondes, calés sur la voix off (transcription mot à mot).

export const FPS = 30;
export const TOTAL_FRAMES = 30 * FPS;
const f = (t: number) => Math.round(t * FPS);
const DIR = "010-castor-porki-garde-a-vue/assets";
const A = (n: string) => staticFile(`${DIR}/${n}`);

const COVER3 = A("couverture-n3-braquage.jpg");
const COVER1 = A("couverture-n1-evasion.jpg");
const DUO3 = A("duo-braquage.png");
const DUO1 = A("duo-evasion.png");
const SRC_W = 1199;
const SRC_H = 1312;

const W = 1080;
const CX = 540; // centre horizontal de l'écran
const CY = 865; // centre de la zone utile TikTok (280 → 1450)
const COMIC = "Bangers, Anton, Impact, sans-serif";
const YELLOW = "#F7D341";
const INK = "#141414";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Voix off (début de chaque réplique) et mots repères (transcription ElevenLabs Scribe)
const V = { v1: 0.35, v2: 6.1, v3: 11.75, v4: 16.9, v5: 22.5, v6: 25.5 };
const W_ = {
  trois: V.v2 + 1.8,
  deux: V.v2 + 2.8,
  jambon: V.v2 + 3.98,
  gendarmes: V.v3 + 0.4,
  porki1: V.v3 + 1.88,
  court: V.v3 + 3.46,
  gav: V.v4 + 0.6,
  castor: V.v4 + 1.72,
  porki2: V.v4 + 3.34,
  scelles: V.v5 + 1.06,
  olives: V.v5 + 2.04,
  dernier: V.v6 + 1.64,
};

// Scènes
const S = {
  intro: [0, 6.0],
  vitrine: [6.0, 7.85],
  butin: [7.85, 11.7],
  fuite: [11.7, 16.65],
  cellule: [16.65, 21.6],
  photos: [21.6, 23.2],
  scelles: [23.2, 25.4],
  teaser: [25.4, 30.0],
} as const;

/** Interpolation par images clés [temps local (s), valeur]. */
const kf = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(
    t,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { ...clamp, easing: ease },
  );

/** Image source (1199×1312) placée pour que le point (x, y) soit au centre (CX, CY) avec l'échelle s. */
const Layer: React.FC<{
  src: string;
  x: number;
  y: number;
  s: number;
  blur?: number;
  dark?: number;
  clip?: string;
  dx?: number;
  dy?: number;
  rot?: number;
  style?: React.CSSProperties;
}> = ({ src, x, y, s, blur = 0, dark = 0, clip, dx = 0, dy = 0, rot = 0, style }) => (
  <Img
    src={src}
    style={{
      position: "absolute",
      left: CX - x * s + dx,
      top: CY - y * s + dy,
      width: SRC_W * s,
      height: SRC_H * s,
      filter: `${blur ? `blur(${blur}px) ` : ""}brightness(${1 - dark})`,
      clipPath: clip,
      transform: rot ? `rotate(${rot}deg)` : undefined,
      transformOrigin: `${x * s}px ${y * s}px`,
      ...style,
    }}
  />
);

// Séparation des deux personnages dans le détourage du n°3 (coordonnées source)
const poly = (pts: [number, number][]) =>
  `polygon(${pts.map(([x, y]) => `${((x / SRC_W) * 100).toFixed(2)}% ${((y / SRC_H) * 100).toFixed(2)}%`).join(", ")})`;
const SPLIT: [number, number][] = [[565, 0], [565, 830], [594, 930], [578, 1010], [548, 1060], [548, 1312]];
const CLIP_CASTOR = poly([[0, 0], ...SPLIT, [0, 1312]]);
const CLIP_PORKI = poly([[1199, 0], ...SPLIT, [1199, 1312]]);

/** Fond flou rempli à partir d'une image (évite les bords vides). */
const BlurFill: React.FC<{ src: string; dark?: number }> = ({ src, dark = 0.35 }) => (
  <Img
    src={src}
    style={{
      position: "absolute",
      left: -300,
      top: -40,
      width: 1680,
      height: 2000,
      objectFit: "cover",
      filter: `blur(40px) brightness(${1 - dark}) saturate(1.2)`,
    }}
  />
);

/** Texture BD : trame de points + vignettage + grain papier. */
const ComicTexture: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(0,0,0,0.5) 1.2px, transparent 1.6px)",
          backgroundSize: "7px 7px",
          opacity: 0.12 * strength,
          mixBlendMode: "multiply",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(40,20,0,0.55) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(rgba(255,240,200,0.06) 1px, transparent 1px)`,
          backgroundSize: "3px 3px",
          backgroundPosition: `${(frame * 7) % 3}px ${(frame * 5) % 3}px`,
          opacity: 0.8 * strength,
        }}
      />
    </AbsoluteFill>
  );
};

/** Petit cartouche jaune de BD (récitatif), en haut à gauche, hors interface TikTok. */
const Caption: React.FC<{ at: number; text: string; top?: number; left?: number; rot?: number; size?: number }> = ({
  at,
  text,
  top = 300,
  left = 60,
  rot = -2,
  size = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - f(at), fps, config: { damping: 11, stiffness: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        transform: `rotate(${rot}deg) scale(${p})`,
        transformOrigin: "left center",
        opacity: Math.min(1, p * 2),
        background: YELLOW,
        border: `4px solid ${INK}`,
        boxShadow: `6px 6px 0 ${INK}`,
        padding: "8px 18px 6px",
        fontFamily: COMIC,
        fontSize: size,
        letterSpacing: 1.5,
        color: INK,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** Secousse (impact) qui s'amortit. */
const shake = (frame: number, at: number, amp = 22, dur = 12) => {
  const k = frame - f(at);
  if (k < 0 || k > dur) return { x: 0, y: 0 };
  const a = amp * (1 - k / dur);
  return { x: (random(`sx${at}${k}`) - 0.5) * 2 * a, y: (random(`sy${at}${k}`) - 0.5) * 2 * a };
};

/** Flash blanc bref. */
const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({
  at,
  dur = 8,
  color = "#fff",
  max = 0.9,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(at), f(at) + 1, f(at) + dur], [0, max, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

/** Lignes de vitesse (style manga/BD) depuis le centre. */
const SpeedLines: React.FC<{ opacity: number; cx?: number; cy?: number }> = ({ opacity, cx = CX, cy = CY }) => {
  const frame = useCurrentFrame();
  const lines = Array.from({ length: 46 }, (_, i) => {
    const ang = (i / 46) * Math.PI * 2 + random(`a${i}`) * 0.08;
    const r0 = 430 + random(`r${i}${Math.floor(frame / 2)}`) * 260;
    const r1 = 1500;
    return (
      <line
        key={i}
        x1={cx + Math.cos(ang) * r0}
        y1={cy + Math.sin(ang) * r0}
        x2={cx + Math.cos(ang) * r1}
        y2={cy + Math.sin(ang) * r1}
        stroke="#fff"
        strokeWidth={3 + random(`w${i}`) * 7}
        strokeLinecap="round"
      />
    );
  });
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      {lines}
    </svg>
  );
};

/** Gyrophares bleu / rouge en bord d'écran. */
const Gyro: React.FC<{ intensity: number }> = ({ intensity }) => {
  const frame = useCurrentFrame();
  const phase = Math.floor(frame / 5) % 2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <AbsoluteFill
        style={{
          background:
            phase === 0
              ? "radial-gradient(ellipse at 0% 40%, rgba(30,80,255,0.75), transparent 60%)"
              : "radial-gradient(ellipse at 100% 40%, rgba(255,20,20,0.7), transparent 60%)",
          opacity: intensity,
        }}
      />
    </AbsoluteFill>
  );
};

/** Badge compteur du butin (petit, sur le côté gauche). */
const LootBadge: React.FC<{ at: number; label: string; n: string; top: number }> = ({ at, label, n, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - f(at), fps, config: { damping: 10, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top,
        display: "flex",
        alignItems: "center",
        gap: 12,
        transform: `translateX(${(1 - p) * -260}px) rotate(-2deg)`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <div
        style={{
          background: "#fff",
          border: `4px solid ${INK}`,
          boxShadow: `5px 5px 0 ${INK}`,
          padding: "4px 14px 2px",
          fontFamily: COMIC,
          fontSize: 36,
          color: INK,
          letterSpacing: 1,
        }}
      >
        {label}
      </div>
      <div
        style={{
          background: "#D62718",
          border: `4px solid ${INK}`,
          borderRadius: 40,
          padding: "2px 14px 0",
          fontFamily: COMIC,
          fontSize: 40,
          color: "#fff",
          boxShadow: `4px 4px 0 ${INK}`,
        }}
      >
        {n}
      </div>
    </div>
  );
};

// ───────────────────────────── Scènes ─────────────────────────────

/** 1. La couverture n°3, puis plongée vers la cave du village. */
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = kf(t, [[0, 0.9], [2.2, 0.98], [6, 1.75]]);
  const x = kf(t, [[0, 600], [2.2, 600], [6, 590]]);
  const y = kf(t, [[0, 656], [2.2, 640], [6, 470]]);
  const settle = spring({ frame, fps: FPS, config: { damping: 14, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ background: INK }}>
      <BlurFill src={COVER3} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.9 + 0.1 * settle})` }}>
        <Layer
          src={COVER3}
          x={x}
          y={y}
          s={s}
          style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6)", border: t < 2.6 ? `6px solid ${INK}` : undefined }}
        />
      </div>
      <Caption at={0.4} text="OISE — VENDREDI, 18 H" top={1310} />
    </AbsoluteFill>
  );
};

/** 2a. La vitrine vole en éclats, le caviste hurle. */
const Vitrine: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const sh = shake(frame, 0.05, 30, 14);
  const s = kf(t, [[0, 2.6], [1.85, 2.25]], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: INK }}>
      <BlurFill src={COVER3} />
      <Layer src={COVER3} x={590} y={560} s={s} dx={sh.x} dy={sh.y} />
      {/* éclats de verre qui volent vers la caméra */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = random(`g${i}`) * Math.PI * 2;
        const sp = 600 + random(`gs${i}`) * 900;
        const k = Math.max(0, t - 0.03);
        const x = CX + Math.cos(a) * sp * k * 1.4;
        const y = CY - 120 + Math.sin(a) * sp * k + 900 * k * k;
        const size = 30 + random(`gz${i}`) * 70;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size * 0.7,
              background: "linear-gradient(135deg, rgba(230,250,255,0.95), rgba(150,200,230,0.5))",
              border: "2px solid rgba(20,40,60,0.8)",
              clipPath: "polygon(0 0, 100% 35%, 40% 100%)",
              transform: `rotate(${frame * (10 + i) + i * 40}deg) scale(${1 + k * 1.5})`,
              opacity: interpolate(t, [0, 0.05, 1.2, 1.8], [0, 1, 1, 0], clamp),
            }}
          />
        );
      })}
      <Flash at={0.03} dur={7} />
    </AbsoluteFill>
  );
};

/** 2b. Le butin : panoramique de Castor (caisse) vers Porki (jambon). */
const Butin: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const o = S.butin[0];
  const x = kf(t, [[0, 330], [W_.deux - o + 0.3, 330], [W_.jambon - o - 0.05, 880], [3.85, 900]]);
  const y = kf(t, [[0, 720], [W_.deux - o + 0.3, 760], [W_.jambon - o - 0.05, 720], [3.85, 700]]);
  const s = kf(t, [[0, 1.35], [W_.deux - o + 0.3, 1.5], [W_.jambon - o - 0.05, 1.45], [3.85, 1.62]]);
  const bob = Math.sin(frame / 3.2) * 10;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Layer src={COVER3} x={x * 0.7 + 180} y={y * 0.6 + 150} s={s * 0.95} blur={10} dark={0.35} />
      <SpeedLines opacity={0.12} />
      <Layer src={DUO3} x={x} y={y} s={s} dy={bob} style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.55))" }} />
      <LootBadge at={W_.trois - o} label="BOUTEILLES" n="×3" top={300} />
      <LootBadge at={W_.deux - o + 0.15} label="SAUCISSONS" n="×2" top={385} />
      <LootBadge at={W_.jambon - o} label="JAMBON ENTIER" n="×1" top={470} />
    </AbsoluteFill>
  );
};

/** 3. La fuite : gendarmerie, gyrophares, et Porki qui traîne avec son jambon. */
const Fuite: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const o = S.fuite[0];
  const carPhase = t < 1.25;
  const bob = Math.abs(Math.sin(frame / 2.6)) * -18;
  const bob2 = Math.abs(Math.sin(frame / 3.4 + 1)) * -14;
  // Plan sur la voiture de gendarmerie
  const sCar = kf(t, [[0, 2.6], [1.25, 2.95]]);
  // Plan des fuyards : Castor file devant, Porki ralentit
  const camS = kf(t, [[1.25, 0.95], [W_.porki1 - o - 0.1, 1.05], [W_.porki1 - o + 0.35, 1.9], [W_.court - o - 0.2, 1.9], [W_.court - o + 0.4, 1.05], [4.95, 1.0]]);
  const camX = kf(t, [[1.25, 590], [W_.porki1 - o - 0.1, 600], [W_.porki1 - o + 0.35, 860], [W_.court - o - 0.2, 870], [W_.court - o + 0.4, 600]]);
  const camY = kf(t, [[1.25, 700], [W_.porki1 - o + 0.35, 620], [W_.court - o - 0.2, 620], [W_.court - o + 0.4, 720]]);
  const late = kf(t, [[W_.court - o, 0], [4.95, 1]], Easing.inOut(Easing.quad)); // Porki décroche
  const castorRun = kf(t, [[W_.court - o, 0], [4.95, 1]], Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: INK }}>
      {carPhase ? (
        <>
          <BlurFill src={COVER3} dark={0.25} />
          <Layer src={COVER3} x={1000} y={540} s={sCar} />
        </>
      ) : (
        <>
          <Layer src={COVER3} x={camX * 0.5 + 500} y={camY * 0.4 + 300} s={camS * 1.25} blur={9} dark={0.4} />
          <SpeedLines opacity={0.22} />
          {/* Porki (derrière, ralentit) */}
          <Layer
            src={DUO3}
            x={camX}
            y={camY}
            s={camS * (1 - late * 0.12)}
            dy={bob2 + late * 30}
            dx={late * 40}
            clip={CLIP_PORKI}
            style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.55))" }}
          />
          {/* Castor (devant, accélère hors champ) */}
          <Layer
            src={DUO3}
            x={camX}
            y={camY}
            s={camS * (1 + castorRun * 0.35)}
            dy={bob}
            dx={-castorRun * 380}
            clip={CLIP_CASTOR}
            style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.55))" }}
          />
          <Flash at={1.25} dur={5} max={0.6} />
        </>
      )}
      <Gyro intensity={carPhase ? 0.85 : 0.55} />
      <Caption at={0.15} text="GENDARMERIE !" top={300} rot={2} size={38} />
    </AbsoluteFill>
  );
};

/** Barreaux de cellule dessinés. */
const Bars: React.FC<{ drop: number }> = ({ drop }) => (
  <div style={{ position: "absolute", left: -200, top: (drop - 1) * 1700 - 100, width: 1480, height: 2100 }}>
    {Array.from({ length: 12 }, (_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: 40 + i * 128,
          top: 0,
          width: 34,
          height: 2100,
          background: "linear-gradient(90deg, #1a1a1a 0%, #6b6f75 35%, #b9bec4 50%, #5a5e63 70%, #151515 100%)",
          borderLeft: `3px solid ${INK}`,
          borderRight: `3px solid ${INK}`,
          boxShadow: "12px 0 18px rgba(0,0,0,0.45)",
        }}
      />
    ))}
    {[360, 1550].map((y) => (
      <div
        key={y}
        style={{
          position: "absolute",
          left: 0,
          top: y,
          width: 1480,
          height: 42,
          background: "linear-gradient(180deg, #1a1a1a 0%, #777b81 40%, #c3c7cc 55%, #4f5257 80%, #121212 100%)",
          border: `3px solid ${INK}`,
          boxShadow: "0 14px 18px rgba(0,0,0,0.45)",
        }}
      />
    ))}
  </div>
);

/** Mur de cellule (briques peintes). */
const CellWall: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(180deg, #8a9097 0%, #6a7077 55%, #3d4248 100%)",
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(20,20,20,0.35) 3px, transparent 3px), linear-gradient(90deg, rgba(20,20,20,0.28) 3px, transparent 3px)",
        backgroundSize: "180px 70px, 180px 140px",
        backgroundPosition: "0 0, 90px 70px",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 130,
        top: 330,
        padding: "10px 22px 6px",
        background: "#1E3A8A",
        border: `4px solid ${INK}`,
        color: "#fff",
        fontFamily: COMIC,
        fontSize: 34,
        letterSpacing: 2,
        transform: "rotate(-1.5deg)",
      }}
    >
      GENDARMERIE — CELLULE N°2
    </div>
    {/* banc */}
    <div style={{ position: "absolute", left: -20, top: 1380, width: 1120, height: 90, background: "#4b3a2a", border: `5px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, top: 1470, width: 1080, height: 450, background: "#2b2f34" }} />
  </AbsoluteFill>
);

/** 4. Garde à vue : la grille tombe, Castor rigole, Porki boude. */
const Cellule: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const o = S.cellule[0];
  const drop = spring({ frame: frame - 2, fps, config: { damping: 9, stiffness: 160, mass: 0.9 } });
  const sh = shake(frame, 0.32, 26, 14);
  const tc = W_.castor - o;
  const tp = W_.porki2 - o;
  const s = kf(t, [[0, 1.12], [tc - 0.15, 1.2], [tc + 0.3, 2.15], [tp - 0.2, 2.25], [tp + 0.25, 2.25], [4.95, 2.4]]);
  const x = kf(t, [[0, 620], [tc - 0.15, 610], [tc + 0.3, 270], [tp - 0.2, 280], [tp + 0.25, 925], [4.95, 930]]);
  const y = kf(t, [[0, 700], [tc - 0.15, 690], [tc + 0.3, 540], [tp - 0.2, 540], [tp + 0.25, 620], [4.95, 615]]);
  // Les barreaux suivent la caméra mais avec plus de profondeur (premier plan)
  const barScale = 1 + (s - 1) * 0.35;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + (s - 1) * 0.5})`, transformOrigin: `${CX}px ${CY}px` }}>
          <CellWall />
        </div>
        <Layer src={DUO1} x={x} y={y} s={s} dy={Math.sin(frame / 14) * 4} style={{ filter: "drop-shadow(0 25px 30px rgba(0,0,0,0.6))" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1250, height: 670, background: "linear-gradient(180deg, transparent 0%, rgba(25,28,32,0.85) 45%, #1d2024 75%)" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateX(${(620 - x) * 0.6}px) scale(${barScale})`,
            transformOrigin: `${CX}px ${CY}px`,
          }}
        >
          <Bars drop={drop} />
        </div>
      </div>
      <Caption at={W_.gav - o} text="GARDE À VUE — 18 H 47" top={1330} left={60} rot={-1.5} size={40} />
      <Flash at={0.32} dur={6} max={0.5} />
    </AbsoluteFill>
  );
};

/** Fiche signalétique : visage d'origine sur toise. */
const Mugshot: React.FC<{ at: number; x: number; y: number; name: string; num: string; left: number; top: number; rot: number }> = ({
  at,
  x,
  y,
  name,
  num,
  left,
  top,
  rot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - f(at), fps, config: { damping: 12, stiffness: 190 } });
  const CW = 430;
  const CH = 440;
  const s = 1.65;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: CW,
        transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * p})`,
        opacity: Math.min(1, p * 2),
        background: "#f3ecd9",
        border: `5px solid ${INK}`,
        boxShadow: `10px 10px 0 ${INK}`,
        padding: 14,
      }}
    >
      <div
        style={{
          position: "relative",
          width: CW - 28,
          height: CH,
          overflow: "hidden",
          background: "#d9dcdf",
          border: `3px solid ${INK}`,
        }}
      >
        {/* toise */}
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 46, borderTop: "2px solid rgba(0,0,0,0.35)" }}>
            <span style={{ position: "absolute", left: 6, top: 2, fontFamily: COMIC, fontSize: 20, color: "rgba(0,0,0,0.5)" }}>
              {190 - i * 10}
            </span>
          </div>
        ))}
        <Img
          src={DUO1}
          style={{
            position: "absolute",
            left: (CW - 28) / 2 - x * s,
            top: 190 - y * s,
            width: SRC_W * s,
            height: SRC_H * s,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 12,
          background: INK,
          color: "#fff",
          fontFamily: COMIC,
          fontSize: 44,
          letterSpacing: 3,
          textAlign: "center",
          padding: "6px 0 2px",
        }}
      >
        {name}
      </div>
      <div style={{ fontFamily: COMIC, fontSize: 26, color: INK, textAlign: "center", marginTop: 6, letterSpacing: 2 }}>{num}</div>
    </div>
  );
};

/** 5a. Photos d'identité judiciaire. */
const Photos: React.FC = () => (
  <AbsoluteFill style={{ background: "#2d3238" }}>
    <AbsoluteFill
      style={{
        backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.04) 0 22px, transparent 22px 44px)",
      }}
    />
    <Mugshot at={0.1} x={265} y={500} name="CASTOR" num="GAV 2026-0347" left={60} top={290} rot={-3} />
    <Mugshot at={0.6} x={930} y={590} name="PORKI" num="GAV 2026-0348" left={430} top={790} rot={2.5} />
    <Flash at={0.1} dur={6} max={0.95} />
    <Flash at={0.6} dur={6} max={0.95} />
  </AbsoluteFill>
);

/** 5b. Le butin sous scellés… même les olives. */
const Scelles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const o = S.scelles[0];
  const ts = W_.scelles - o;
  const to = W_.olives - o;
  const s = kf(t, [[0, 1.95], [to - 0.15, 2.15], [to + 0.35, 3.0], [2.2, 3.1]]);
  const x = kf(t, [[0, 300], [to - 0.15, 295], [to + 0.35, 268], [2.2, 268]]);
  const y = kf(t, [[0, 900], [to - 0.15, 900], [to + 0.35, 895], [2.2, 895]]);
  const stamp = spring({ frame: frame - f(ts), fps, config: { damping: 10, stiffness: 300 } });
  const sh = shake(frame, ts, 16, 8);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <BlurFill src={COVER3} dark={0.45} />
      <Layer src={COVER3} x={x} y={y} s={s} dx={sh.x} dy={sh.y} />
      {/* bande de scellé */}
      <div
        style={{
          position: "absolute",
          left: -100,
          top: 1180,
          width: 1300,
          height: 74,
          background: "repeating-linear-gradient(90deg, #F7D341 0 120px, #141414 120px 150px)",
          transform: `rotate(-8deg) scaleX(${stamp})`,
          transformOrigin: "left center",
          border: `4px solid ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: COMIC,
          fontSize: 44,
          color: INK,
          letterSpacing: 6,
          opacity: 0.95,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 360,
          transform: `rotate(-12deg) scale(${2.4 - 1.4 * stamp})`,
          opacity: stamp > 0.02 ? 0.92 : 0,
          border: "8px solid #C81E1E",
          borderRadius: 14,
          padding: "10px 26px 4px",
          color: "#C81E1E",
          fontFamily: COMIC,
          fontSize: 96,
          letterSpacing: 6,
          background: "rgba(255,245,230,0.25)",
        }}
      >
        SCELLÉ N°3
      </div>
    </AbsoluteFill>
  );
};

/** 6. Teaser : la couverture n°1 « La grande évasion ». */
const Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const flip = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const s = kf(t, [[0, 1.6], [2.2, 1.15], [4.6, 0.9]], Easing.inOut(Easing.cubic));
  const x = kf(t, [[0, 640], [2.2, 600], [4.6, 600]]);
  const y = kf(t, [[0, 640], [2.2, 650], [4.6, 656]]);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <BlurFill src={COVER1} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `perspective(1600px) rotateY(${(1 - flip) * -75}deg)`,
          transformOrigin: "0% 50%",
        }}
      >
        <Layer src={COVER1} x={x} y={y} s={s} style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
      </div>
      <Caption at={W_.dernier - S.teaser[0] + 0.5} text="PROCHAIN ÉPISODE…" top={1330} left={60} rot={-2} size={44} />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ s: readonly [number, number]; name: string; children: React.ReactNode }> = ({ s, name, children }) => (
  <Sequence from={f(s[0])} durationInFrames={f(s[1]) - f(s[0])} name={name}>
    {children}
  </Sequence>
);

const Sfx: React.FC<{ at: number; src: string; volume?: number; name: string }> = ({ at, src, volume = 1, name }) => (
  <Sequence from={Math.max(0, f(at))} name={name}>
    <Audio src={src} volume={volume} />
  </Sequence>
);

export const Video010: React.FC = () => {
  // musique de fond, baissée sous la voix
  const musicVol = (fr: number) => {
    const t = fr / FPS;
    const fadeOut = interpolate(t, [28.8, 30], [1, 0], clamp);
    const fadeIn = interpolate(t, [0, 0.6], [0, 1], clamp);
    return 0.24 * fadeIn * fadeOut;
  };
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Scene s={S.intro} name="1 Intro couverture n°3">
        <Intro />
      </Scene>
      <Scene s={S.vitrine} name="2a Vitrine">
        <Vitrine />
      </Scene>
      <Scene s={S.butin} name="2b Butin">
        <Butin />
      </Scene>
      <Scene s={S.fuite} name="3 Fuite">
        <Fuite />
      </Scene>
      <Scene s={S.cellule} name="4 Garde à vue">
        <Cellule />
      </Scene>
      <Scene s={S.photos} name="5a Photos">
        <Photos />
      </Scene>
      <Scene s={S.scelles} name="5b Scellés">
        <Scelles />
      </Scene>
      <Scene s={S.teaser} name="6 Teaser n°1">
        <Teaser />
      </Scene>
      <ComicTexture />

      {/* Son */}
      <Audio src={A("musique.wav")} volume={musicVol} />
      <Sfx at={V.v1} src={A("voix-v1.wav")} name="voix 1" />
      <Sfx at={V.v2} src={A("voix-v2.wav")} name="voix 2" />
      <Sfx at={V.v3} src={A("voix-v3.wav")} name="voix 3" />
      <Sfx at={V.v4} src={A("voix-v4.wav")} name="voix 4" />
      <Sfx at={V.v5} src={A("voix-v5.wav")} name="voix 5" />
      <Sfx at={V.v6} src={A("voix-v6.wav")} name="voix 6" />
      <Sfx at={S.vitrine[0]} src={A("verre.wav")} volume={0.75} name="verre" />
      <Sfx at={S.butin[0] - 0.1} src={A("whoosh.wav")} volume={0.5} name="whoosh" />
      <Sfx at={S.fuite[0] - 0.15} src={A("sirene.wav")} volume={0.35} name="sirène" />
      <Sfx at={S.fuite[0] + 1.2} src={A("pas.wav")} volume={0.45} name="pas" />
      <Sfx at={S.cellule[0] + 0.25} src={A("porte.wav")} volume={0.8} name="porte cellule" />
      <Sfx at={S.photos[0] + 0.07} src={A("flash.wav")} volume={0.7} name="flash 1" />
      <Sfx at={S.photos[0] + 0.57} src={A("flash.wav")} volume={0.7} name="flash 2" />
      <Sfx at={W_.scelles - 0.03} src={A("tampon.wav")} volume={0.8} name="tampon" />
      <Sfx at={S.teaser[0] - 0.05} src={A("page.wav")} volume={0.6} name="page" />
    </AbsoluteFill>
  );
};
