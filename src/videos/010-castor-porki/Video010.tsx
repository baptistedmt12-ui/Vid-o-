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

// Vidéo 010 v2 — Castor et Porki : braquage à l'apéro… et garde à vue.
// Animation « pantins » : les personnages sont découpés dans les deux couvertures d'origine
// (tête, bras, jambon séparés) et articulés. Les visages et les corps sont les pixels d'origine,
// jamais redessinés. Décors = couvertures dont on a effacé les personnages.

export const FPS = 30;
export const TOTAL_FRAMES = 30 * FPS;
const f = (t: number) => Math.round(t * FPS);
const DIR = "010-castor-porki-garde-a-vue/assets";
const A = (n: string) => staticFile(`${DIR}/${n}`);

const COVER1 = A("couverture-n1-evasion.jpg");
const BOUTIQUE = A("decor-boutique.jpg");
const BOUTIQUE_AVANT = A("decor-boutique-avant.jpg");
const SRC_W = 1199;
const SRC_H = 1312;

const W = 1080;
const H = 1920;
const CX = 540;
const CY = 865; // centre de la zone utile TikTok (280 → 1450)
const COMIC = "Bangers, Anton, Impact, sans-serif";
const YELLOW = "#F7D341";
const INK = "#141414";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scènes (secondes)
const S = {
  arrivee: [0, 4.8],
  vitrine: [4.8, 7.4],
  sortie: [7.4, 12.6],
  fuite: [12.6, 18.4],
  cellule: [18.4, 25.0],
  photos: [25.0, 27.3],
  teaser: [27.3, 30.0],
} as const;

const kf = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(
    t,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { ...clamp, easing: ease },
  );

// ───────────────────────────── Pantins ─────────────────────────────

type Box = { x: number; y: number; w: number; h: number };
type PartBox = Box & { px: number; py: number };
const RIG: Record<string, { corps: Box; parts: Record<string, PartBox> }> = {
  castor3: {
    corps: { x: 0, y: 490, w: 596, h: 822 },
    parts: { tete: { x: 162, y: 361, w: 225, h: 304, px: 280, py: 655 } },
  },
  porki3: {
    corps: { x: 547, y: 457, w: 646, h: 855 },
    parts: {
      tete: { x: 769, y: 472, w: 206, h: 243, px: 875, py: 705 },
      jambon: { x: 926, y: 610, w: 188, h: 371, px: 1010, py: 930 },
    },
  },
  castor1: {
    corps: { x: 0, y: 502, w: 642, h: 810 },
    parts: {
      tete: { x: 157, y: 361, w: 228, h: 314, px: 272, py: 665 },
      bras: { x: 226, y: 638, w: 409, h: 287, px: 565, py: 690 },
    },
  },
  porki1: {
    corps: { x: 574, y: 446, w: 562, h: 866 },
    parts: {
      bras: { x: 616, y: 654, w: 271, h: 311, px: 692, py: 700 },
      tete: { x: 837, y: 471, w: 200, h: 259, px: 940, py: 725 },
    },
  },
};
// ordre d'empilement des pièces
const ORDER: Record<string, string[]> = {
  castor3: ["tete"],
  porki3: ["tete", "jambon"],
  castor1: ["tete", "bras"],
  porki1: ["bras", "tete"],
};

type PartPose = { r?: number; dx?: number; dy?: number };
type Pose = {
  tete?: PartPose;
  bras?: PartPose;
  jambon?: PartPose;
  lean?: number; // inclinaison du corps entier (°), autour des hanches
  bob?: number; // décalage vertical (px source)
  dx?: number;
  squash?: number; // respiration / impact (1 = neutre)
};

/** Un pantin, dans un repère 1199×1312 (coordonnées de la couverture d'origine). */
const Pantin: React.FC<{ name: string; pose: Pose; hip?: [number, number] }> = ({ name, pose, hip }) => {
  const rig = RIG[name];
  const [hx, hy] = hip ?? [rig.corps.x + rig.corps.w / 2, 1150];
  const sq = pose.squash ?? 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SRC_W,
        height: SRC_H,
        transform: `translate(${pose.dx ?? 0}px, ${pose.bob ?? 0}px) rotate(${pose.lean ?? 0}deg) scale(${2 - sq}, ${sq})`,
        transformOrigin: `${hx}px ${hy}px`,
      }}
    >
      <Img
        src={A(`pantins/${name}-corps.png`)}
        style={{ position: "absolute", left: rig.corps.x, top: rig.corps.y, width: rig.corps.w, height: rig.corps.h }}
      />
      {ORDER[name].map((pn) => {
        const p = rig.parts[pn];
        const pp: PartPose = (pose as Record<string, PartPose | undefined>)[pn] ?? {};
        return (
          <Img
            key={pn}
            src={A(`pantins/${name}-${pn}.png`)}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              transform: `translate(${pp.dx ?? 0}px, ${pp.dy ?? 0}px) rotate(${pp.r ?? 0}deg)`,
              transformOrigin: `${p.px - p.x}px ${p.py - p.y}px`,
            }}
          />
        );
      })}
    </div>
  );
};

/** Scène dans le repère de la couverture : le point source (x, y) est placé au centre utile, échelle s. */
const Cam: React.FC<{ x: number; y: number; s: number; dx?: number; dy?: number; blur?: number; children: React.ReactNode }> = ({
  x,
  y,
  s,
  dx = 0,
  dy = 0,
  blur = 0,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: SRC_W,
      height: SRC_H,
      transform: `translate(${CX - x * s + dx}px, ${CY - y * s + dy}px) scale(${s})`,
      transformOrigin: "0 0",
      filter: blur ? `blur(${blur}px)` : undefined,
    }}
  >
    {children}
  </div>
);

const Decor: React.FC<{ src: string; dark?: number }> = ({ src, dark = 0 }) => (
  <Img src={src} style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, filter: `brightness(${1 - dark})` }} />
);

// Mouvements « vivants »
const walk = (t: number, speed = 1, amp = 1): Pose => {
  const ph = t * Math.PI * 2 * 1.9 * speed;
  return {
    bob: -Math.abs(Math.sin(ph)) * 16 * amp,
    lean: Math.sin(ph) * 1.6 * amp,
    squash: 1 + Math.sin(ph * 2) * 0.008 * amp,
  };
};
const breathe = (t: number, seed = 0) => 1 + Math.sin(t * 2.4 + seed) * 0.006;
const laugh = (t: number, on = 1): PartPose => ({
  r: (Math.sin(t * 17) * 2.2 + Math.sin(t * 5) * 2.5) * on,
  dy: -Math.abs(Math.sin(t * 17)) * 6 * on,
});
const grumble = (t: number, on = 1): PartPose => ({ r: Math.sin(t * 9) * 4.5 * on, dy: Math.sin(t * 18) * 1.5 * on });

// ───────────────────────────── Habillage ─────────────────────────────

const ComicTexture: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(0,0,0,0.5) 1.2px, transparent 1.6px)",
          backgroundSize: "7px 7px",
          opacity: 0.1,
          mixBlendMode: "multiply",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(40,20,0,0.5) 100%)" }} />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,240,200,0.06) 1px, transparent 1px)",
          backgroundSize: "3px 3px",
          backgroundPosition: `${(frame * 7) % 3}px ${(frame * 5) % 3}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Haut d'écran (zone interface TikTok) : fondu sombre qui cache le titre des couvertures. */
const Sky: React.FC<{ to?: number }> = ({ to = 420 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: W,
      height: to,
      background: "linear-gradient(0deg, rgba(14,12,10,0) 0%, rgba(14,12,10,0.8) 40%, #0e0c0a 70%)",
    }}
  />
);

/** Bas d'écran (zone interface TikTok) : fondu sombre qui cache la coupe des jambes. */
const Ground: React.FC<{ from?: number }> = ({ from = 1250 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: from,
      width: W,
      height: H - from,
      background: "linear-gradient(180deg, rgba(14,12,10,0) 0%, rgba(14,12,10,0.85) 30%, #0e0c0a 55%)",
    }}
  />
);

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

const shake = (frame: number, at: number, amp = 22, dur = 12) => {
  const k = frame - f(at);
  if (k < 0 || k > dur) return { x: 0, y: 0 };
  const a = amp * (1 - k / dur);
  return { x: (random(`sx${at}${k}`) - 0.5) * 2 * a, y: (random(`sy${at}${k}`) - 0.5) * 2 * a };
};

const Flash: React.FC<{ at: number; dur?: number; max?: number }> = ({ at, dur = 8, max = 0.9 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(at), f(at) + 1, f(at) + dur], [0, max, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} />;
};

const SpeedLines: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity }}>
      {Array.from({ length: 46 }, (_, i) => {
        const ang = (i / 46) * Math.PI * 2 + random(`a${i}`) * 0.08;
        const r0 = 470 + random(`r${i}${Math.floor(frame / 2)}`) * 260;
        return (
          <line
            key={i}
            x1={CX + Math.cos(ang) * r0}
            y1={CY + Math.sin(ang) * r0}
            x2={CX + Math.cos(ang) * 1600}
            y2={CY + Math.sin(ang) * 1600}
            stroke="#fff"
            strokeWidth={3 + random(`w${i}`) * 7}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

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
        transform: `translateX(${(1 - p) * -300}px) rotate(-2deg)`,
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
          fontSize: 34,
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
          fontSize: 38,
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

/** 1. Ils arrivent dans la rue de la cave (travelling arrière, ils marchent vers nous). */
const Arrivee: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const stop = kf(t, [[2.6, 1], [3.1, 0]]); // ils s'arrêtent
  const bgS = kf(t, [[0, 1.95], [3.1, 1.7], [4.8, 1.68]], Easing.out(Easing.quad));
  const wC = walk(t, 1, stop);
  const wP = walk(t + 0.23, 0.97, stop);
  const castorHead = laugh(t, kf(t, [[2.9, 0], [3.2, 1]]));
  // Porki : tourne la tête vers la boutique puis hoche
  const porkiHead: PartPose = {
    r: kf(t, [[2.8, 0], [3.2, -7], [3.5, -2], [3.75, -8], [4.0, -2]]),
    dy: kf(t, [[3.3, 0], [3.5, 6], [3.75, 0]]),
  };
  const armSwing = Math.sin(t * Math.PI * 2 * 1.9) * 7 * stop;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Cam x={600} y={690} s={bgS} blur={2.5}>
        <Decor src={BOUTIQUE_AVANT} dark={0.12} />
      </Cam>
      <Cam x={600} y={700} s={0.98}>
        <Pantin name="porki1" pose={{ ...wP, tete: porkiHead, bras: { r: -armSwing }, squash: (wP.squash ?? 1) * breathe(t, 1) }} />
        <Pantin name="castor1" pose={{ ...wC, tete: castorHead, bras: { r: armSwing } }} />
      </Cam>
      <Ground />
      <Sky />
      <Caption at={0.3} text="OISE — VENDREDI, 18 H" top={300} />
      <Caption at={3.1} text="LA CAVE DU VILLAGE…" top={378} rot={1.5} size={34} />
    </AbsoluteFill>
  );
};

/** 2. La vitrine vole en éclats, le caviste hurle. */
const Vitrine: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const sh = shake(frame, 0.05, 30, 14);
  const s = kf(t, [[0, 2.7], [2.6, 2.3]], Easing.out(Easing.cubic));
  const cav = { x: Math.sin(t * 40) * 2.5, r: Math.sin(t * 23) * 2, sy: 1 + Math.abs(Math.sin(t * 9)) * 0.03 };
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Cam x={590} y={575} s={s} dx={sh.x} dy={sh.y}>
        <Decor src={BOUTIQUE_AVANT} />
        <Img
          src={A("pantins/caviste.png")}
          style={{
            position: "absolute",
            left: 480,
            top: 420,
            width: 220,
            height: 340,
            transform: `translateX(${cav.x}px) rotate(${cav.r}deg) scaleY(${cav.sy})`,
            transformOrigin: "110px 330px",
            opacity: kf(t, [[0.05, 0], [0.12, 1]]),
          }}
        />
      </Cam>
      {Array.from({ length: 20 }, (_, i) => {
        const a = random(`g${i}`) * Math.PI * 2;
        const sp = 600 + random(`gs${i}`) * 900;
        const k = Math.max(0, t - 0.03);
        const size = 30 + random(`gz${i}`) * 70;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: CX + Math.cos(a) * sp * k * 1.4,
              top: CY - 120 + Math.sin(a) * sp * k + 900 * k * k,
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

/** 3. Ils ressortent les bras chargés : Castor rigole, Porki serre son jambon. */
const Sortie: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bgS = kf(t, [[0, 2.1], [5.2, 1.6]], Easing.out(Easing.quad));
  const bgY = kf(t, [[0, 680], [5.2, 700]]);
  const camS = kf(t, [[0, 1.05], [5.2, 1.0]]);
  const camX = kf(t, [[0, 520], [2.3, 470], [3.4, 700], [5.2, 640]]);
  const wC = walk(t, 1.15, 1.2);
  const wP = walk(t + 0.2, 1.1, 1.2);
  const cav = { x: Math.sin(t * 40) * 2.5, r: Math.sin(t * 23) * 2 };
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Cam x={590} y={bgY} s={bgS} blur={3}>
        <Decor src={BOUTIQUE} dark={0.1} />
        <Img
          src={A("pantins/caviste.png")}
          style={{
            position: "absolute",
            left: 480,
            top: 420,
            width: 220,
            height: 340,
            transform: `translateX(${cav.x}px) rotate(${cav.r}deg)`,
            transformOrigin: "110px 330px",
          }}
        />
      </Cam>
      <Cam x={camX} y={720} s={camS}>
        <Pantin name="porki3" pose={{ ...wP, tete: grumble(t, 0.6), jambon: { r: Math.sin(t * 7.2) * 7 } }} />
        <Pantin name="castor3" pose={{ ...wC, tete: laugh(t) }} />
      </Cam>
      <Ground />
      <Sky />
      <LootBadge at={0.6} label="BOUTEILLES" n="×6" top={300} />
      <LootBadge at={1.3} label="SAUCISSONS" n="×2" top={385} />
      <LootBadge at={3.3} label="JAMBON ENTIER" n="×1" top={470} />
    </AbsoluteFill>
  );
};

/** 4. Gendarmerie ! La course, Porki traîne avec son jambon. */
const Fuite: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const carPhase = t < 1.5;
  const sCar = kf(t, [[0, 2.4], [1.5, 2.9]]);
  const carSh = { x: Math.sin(t * 31) * 3, y: Math.sin(t * 27) * 2 };
  const tt = t - 1.5;
  const bgS = kf(tt, [[0, 2.2], [4.3, 1.55]], Easing.linear);
  const late = kf(tt, [[1.8, 0], [4.3, 1]], Easing.inOut(Easing.quad));
  const castorAhead = kf(tt, [[2.2, 0], [4.3, 1]], Easing.in(Easing.quad));
  const camS = kf(tt, [[0, 1.0], [0.9, 1.0], [1.4, 1.55], [2.6, 1.6], [3.1, 1.0]]);
  const camX = kf(tt, [[0, 600], [0.9, 600], [1.4, 860], [2.6, 870], [3.1, 600]]);
  const camY = kf(tt, [[0, 720], [1.4, 640], [2.6, 640], [3.1, 720]]);
  const wC = walk(tt, 1.7, 1.6);
  const wP = walk(tt + 0.15, 1.45 - late * 0.35, 1.5);
  return (
    <AbsoluteFill style={{ background: INK }}>
      {carPhase ? (
        <Cam x={1000} y={610} s={sCar} dx={carSh.x} dy={carSh.y}>
          <Decor src={BOUTIQUE} />
        </Cam>
      ) : (
        <>
          <Cam x={640} y={690} s={bgS} blur={7}>
            <Decor src={BOUTIQUE} dark={0.25} />
          </Cam>
          <SpeedLines opacity={0.2} />
          <Cam x={camX} y={camY} s={camS}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate(${late * 60}px, ${late * 40}px) scale(${1 - late * 0.14})`,
                transformOrigin: "870px 700px",
              }}
            >
              <Pantin name="porki3" pose={{ ...wP, lean: (wP.lean ?? 0) + 4, tete: grumble(tt, 1), jambon: { r: Math.sin(tt * 11) * 10 } }} />
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate(${-castorAhead * 420}px, ${castorAhead * 60}px) scale(${1 + castorAhead * 0.35})`,
                transformOrigin: "280px 700px",
              }}
            >
              <Pantin name="castor3" pose={{ ...wC, lean: (wC.lean ?? 0) - 3, tete: laugh(tt) }} />
            </div>
          </Cam>
          <Flash at={1.5} dur={5} max={0.5} />
        </>
      )}
      <Ground from={1300} />
      {carPhase ? null : <Sky />}
      <Gyro intensity={carPhase ? 0.85 : 0.5} />
      <Caption at={0.2} text="GENDARMERIE !" top={300} rot={2} size={38} />
    </AbsoluteFill>
  );
};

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

const CellWall: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #8a9097 0%, #6a7077 55%, #3d4248 100%)" }}>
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
  </AbsoluteFill>
);

const HITS = [4.35, 4.85, 5.35, 5.85];

/** 5. Garde à vue : la grille tombe. Castor rigole, Porki enrage et tape les barreaux. */
const Cellule: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const drop = spring({ frame: frame - 2, fps, config: { damping: 9, stiffness: 160, mass: 0.9 } });
  const sh = shake(frame, 0.32, 26, 14);
  const punch = HITS.reduce((acc, h) => {
    const k = t - h;
    return acc + (k > -0.18 && k < 0.18 ? (k < 0 ? (0.18 + k) / 0.18 : 1 - k / 0.18) : 0);
  }, 0);
  const hitShake = HITS.reduce(
    (a, h) => {
      const s2 = shake(frame, h, 9, 6);
      return { x: a.x + s2.x, y: a.y + s2.y };
    },
    { x: 0, y: 0 },
  );
  const s = kf(t, [[0, 1.12], [1.6, 1.2], [2.0, 2.1], [3.6, 2.2], [4.0, 1.75], [6.6, 1.85]]);
  const x = kf(t, [[0, 620], [1.6, 610], [2.0, 275], [3.6, 285], [4.0, 860], [6.6, 870]]);
  const y = kf(t, [[0, 700], [1.6, 690], [2.0, 540], [3.6, 540], [4.0, 680], [6.6, 670]]);
  const barScale = 1 + (s - 1) * 0.35;
  const g = grumble(t, 1);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x + hitShake.x}px, ${sh.y + hitShake.y}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + (s - 1) * 0.5})`, transformOrigin: `${CX}px ${CY}px` }}>
          <CellWall />
        </div>
        <Cam x={x} y={y} s={s}>
          <Pantin
            name="porki1"
            pose={{
              squash: breathe(t, 2),
              lean: -punch * 1.5,
              tete: { r: (g.r ?? 0) + kf(t, [[4.0, 0], [4.3, -3]]), dy: g.dy },
              bras: { r: -14 + punch * 16 },
            }}
          />
          <Pantin name="castor1" pose={{ squash: breathe(t), tete: laugh(t, 1), bras: { r: -10 + Math.sin(t * 17) * 2 } }} />
        </Cam>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1250,
            height: 670,
            background: "linear-gradient(180deg, transparent 0%, rgba(25,28,32,0.85) 45%, #1d2024 75%)",
          }}
        />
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
      <Caption at={0.9} text="GARDE À VUE — 18 H 47" top={1330} left={60} rot={-1.5} size={40} />
      <Flash at={0.32} dur={6} max={0.5} />
    </AbsoluteFill>
  );
};

/** Fiche signalétique avec le pantin vivant (tête qui bouge). */
const Mugshot: React.FC<{
  at: number;
  who: "castor1" | "porki1";
  x: number;
  y: number;
  name: string;
  num: string;
  left: number;
  top: number;
  rot: number;
}> = ({ at, who, x, y, name, num, left, top, rot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const p = spring({ frame: frame - f(at), fps, config: { damping: 12, stiffness: 190 } });
  const CW = 430;
  const CH = 440;
  const s = 1.65;
  const pose: Pose =
    who === "castor1"
      ? { squash: breathe(t), tete: laugh(t, 0.7), bras: { r: -12 } }
      : { squash: breathe(t, 1), tete: grumble(t, 0.5), bras: { r: -14 } };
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
      <div style={{ position: "relative", width: CW - 28, height: CH, overflow: "hidden", background: "#d9dcdf", border: `3px solid ${INK}` }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 46, borderTop: "2px solid rgba(0,0,0,0.35)" }}>
            <span style={{ position: "absolute", left: 6, top: 2, fontFamily: COMIC, fontSize: 20, color: "rgba(0,0,0,0.5)" }}>{190 - i * 10}</span>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: SRC_W,
            height: SRC_H,
            transform: `translate(${(CW - 28) / 2 - x * s}px, ${190 - y * s}px) scale(${s})`,
            transformOrigin: "0 0",
          }}
        >
          <Pantin name={who} pose={pose} />
        </div>
      </div>
      <div style={{ marginTop: 12, background: INK, color: "#fff", fontFamily: COMIC, fontSize: 44, letterSpacing: 3, textAlign: "center", padding: "6px 0 2px" }}>
        {name}
      </div>
      <div style={{ fontFamily: COMIC, fontSize: 26, color: INK, textAlign: "center", marginTop: 6, letterSpacing: 2 }}>{num}</div>
    </div>
  );
};

const Photos: React.FC = () => (
  <AbsoluteFill style={{ background: "#2d3238" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.04) 0 22px, transparent 22px 44px)" }} />
    <Mugshot at={0.1} who="castor1" x={268} y={505} name="CASTOR" num="GAV 2026-0347" left={60} top={290} rot={-3} />
    <Mugshot at={0.7} who="porki1" x={935} y={600} name="PORKI" num="GAV 2026-0348" left={430} top={790} rot={2.5} />
    <Flash at={0.1} dur={6} max={0.95} />
    <Flash at={0.7} dur={6} max={0.95} />
  </AbsoluteFill>
);

/** 6. Teaser : couverture n°1 « La grande évasion ». */
const Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const flip = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const s = kf(t, [[0, 1.3], [2.7, 0.9]]);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Img
        src={COVER1}
        style={{ position: "absolute", left: -300, top: -40, width: 1680, height: 2000, objectFit: "cover", filter: "blur(40px) brightness(0.65)" }}
      />
      <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${(1 - flip) * -75}deg)`, transformOrigin: "0% 50%" }}>
        <Cam x={600} y={656} s={s}>
          <Img src={COVER1} style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
        </Cam>
      </div>
      <Caption at={0.9} text="PROCHAIN ÉPISODE…" top={1330} left={60} rot={-2} size={44} />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ s: readonly [number, number]; name: string; children: React.ReactNode }> = ({ s, name, children }) => (
  <Sequence from={f(s[0])} durationInFrames={f(s[1]) - f(s[0])} name={name}>
    {children}
  </Sequence>
);

const Sfx: React.FC<{ at: number; src: string; volume?: number; name: string; dur?: number }> = ({ at, src, volume = 1, name, dur }) => (
  <Sequence from={Math.max(0, f(at))} durationInFrames={dur ? f(dur) : undefined} name={name}>
    <Audio src={src} volume={volume} />
  </Sequence>
);

export const Video010: React.FC = () => {
  const musicVol = (fr: number) => {
    const t = fr / FPS;
    return 0.5 * interpolate(t, [0, 0.5], [0, 1], clamp) * interpolate(t, [28.8, 30], [1, 0], clamp);
  };
  const c = S.cellule[0];
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Scene s={S.arrivee} name="1 Arrivée">
        <Arrivee />
      </Scene>
      <Scene s={S.vitrine} name="2 Vitrine">
        <Vitrine />
      </Scene>
      <Scene s={S.sortie} name="3 Sortie avec le butin">
        <Sortie />
      </Scene>
      <Scene s={S.fuite} name="4 Fuite">
        <Fuite />
      </Scene>
      <Scene s={S.cellule} name="5 Garde à vue">
        <Cellule />
      </Scene>
      <Scene s={S.photos} name="6 Photos">
        <Photos />
      </Scene>
      <Scene s={S.teaser} name="7 Teaser">
        <Teaser />
      </Scene>
      <ComicTexture />

      {/* Son : uniquement les bruitages et la musique déjà générés (pas de voix off) */}
      <Audio src={A("musique.wav")} volume={musicVol} />
      <Sfx at={0.2} src={A("pas.wav")} volume={0.35} name="pas arrivée" dur={2.8} />
      <Sfx at={S.vitrine[0] - 0.12} src={A("whoosh.wav")} volume={0.5} name="whoosh" />
      <Sfx at={S.vitrine[0]} src={A("verre.wav")} volume={0.85} name="verre" />
      <Sfx at={S.sortie[0] + 0.2} src={A("pas.wav")} volume={0.4} name="pas sortie" />
      <Sfx at={S.fuite[0] - 0.2} src={A("sirene.wav")} volume={0.45} name="sirène" />
      <Sfx at={S.fuite[0] + 1.5} src={A("pas.wav")} volume={0.5} name="pas fuite" />
      <Sfx at={S.fuite[0] + 1.45} src={A("whoosh.wav")} volume={0.5} name="whoosh 2" />
      <Sfx at={c + 0.25} src={A("porte.wav")} volume={0.85} name="porte cellule" />
      {HITS.map((h) => (
        <Sfx key={h} at={c + h - 0.02} src={A("tampon.wav")} volume={0.5} name="coup barreau" />
      ))}
      <Sfx at={S.photos[0] + 0.07} src={A("flash.wav")} volume={0.7} name="flash 1" />
      <Sfx at={S.photos[0] + 0.67} src={A("flash.wav")} volume={0.7} name="flash 2" />
      <Sfx at={S.teaser[0] - 0.05} src={A("page.wav")} volume={0.6} name="page" />
    </AbsoluteFill>
  );
};
