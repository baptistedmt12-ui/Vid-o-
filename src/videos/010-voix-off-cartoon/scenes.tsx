import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import {
  ArcArrow,
  C,
  CarSide,
  CREAM,
  CX,
  Chip,
  Eyes,
  INK,
  Pop,
  ROUND_FONT,
  S,
  Shake,
  Sparkles,
  SpeedLines,
  SteeringWheel,
  TITLE_FONT,
  clamp,
  lerp,
  useB,
} from "./cartoon";
import { BACK_CAR, CURB_X, FRONT_CAR, carPoint, poseAt } from "./street";

// Une scène = un visuel animé (le titre et le fond sont posés par Video010).

const svgAbs: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };

// --------------------------------------------------------------- intro

/** La voiture rate son créneau et tape la voiture de derrière. */
export const RateCreneau: React.FC = () => {
  const { f, lin } = useB();
  const back = lin(4, 24, Easing.in(Easing.quad));
  const hit = 25;
  const rebound = f > hit ? Math.sin((f - hit) / 2.2) * Math.exp(-(f - hit) / 6) * 30 : 0;
  const x = lerp(560, 330, back) + rebound;
  const tilt = f > hit ? Math.sin((f - hit) / 1.8) * Math.exp(-(f - hit) / 7) * 8 : 0;
  return (
    <Shake at={hit} amp={26}>
      <div style={{ position: "absolute", left: 0, top: 1180, width: 1080, height: 60, background: "#4A4E69", borderTop: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: -40, top: 860, width: 330, height: 330 * 0.58 }}>
        <CarSide color={C.green} mood={f > hit ? "scared" : "neutral"} look={[0.8, 0]} />
      </div>
      <div style={{ position: "absolute", left: x, top: 880, width: 340, height: 340 * 0.58, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 90%" }}>
        <CarSide color={C.red} wheel={-back * 400} mood={f > hit ? "scared" : "neutral"} look={[-0.9, 0]} squash={f > hit ? Math.max(0, 1 - (f - hit) / 8) : 0} />
      </div>
      {f > hit && <Sparkles x={320} y={1010} r={120} n={7} delay={hit} />}
    </Shake>
  );
};

/** Réveil qui sonne + flèche qui boucle. */
export const Reveil: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(0);
  const ring = Math.sin(f * 2.4) * 8;
  return (
    <>
      <Pop x={CX} y={930} w={520} h={520} from="spin">
        <svg viewBox="-200 -200 400 400" width="100%" height="100%" style={{ overflow: "visible" }}>
          <g transform={`rotate(${f * 6})`}>
            <ArcArrow r={185} from={20} to={300} color={C.yellow} />
          </g>
          <g transform={`rotate(${ring})`}>
            <circle cx={-80} cy={-112} r={40} fill={C.red} {...S} />
            <circle cx={80} cy={-112} r={40} fill={C.red} {...S} />
            <path d="M-80 120 L-100 150 M80 120 L100 150" {...S} strokeWidth={14} />
            <circle r={130} fill={C.red} {...S} />
            <circle r={100} fill={CREAM} {...S} strokeWidth={6} />
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1={0} y1={-84} x2={0} y2={-72} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-70} {...S} strokeWidth={10} transform={`rotate(${f * 24})`} />
            <line x1={0} y1={0} x2={0} y2={-48} {...S} strokeWidth={12} transform={`rotate(${f * 2})`} />
            <circle r={12} fill={INK} />
          </g>
        </svg>
      </Pop>
      <div style={{ position: "absolute", left: 0, top: 0, opacity: k }} />
    </>
  );
};

/** Badge vert « validé » qui se dessine. */
export const PasTaFaute: React.FC = () => {
  const { lin } = useB();
  const d = lin(6, 18);
  return (
    <>
      <Pop x={CX} y={950} w={440} h={440}>
        <svg viewBox="-200 -200 400 400" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M0 -180 L150 -120 Q160 60 0 180 Q-160 60 -150 -120 Z" fill={C.green} {...S} strokeWidth={10} />
          <path d="M-70 0 L-15 55 L80 -60" fill="none" stroke="#fff" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
        </svg>
      </Pop>
      <Sparkles x={CX} y={950} r={290} n={10} delay={14} />
    </>
  );
};

/** La voiture regarde autour d'elle, des « ? » apparaissent. */
export const Perdu: React.FC = () => {
  const { f, sp } = useB();
  const look: [number, number] = [Math.sin(f / 5) * 0.9, -0.3];
  return (
    <>
      <Pop x={CX} y={1050} w={520} h={300} from="left">
        <CarSide color={C.red} mood="sad" look={look} />
      </Pop>
      {[
        [CX - 200, 760, 0, -14],
        [CX + 10, 670, 6, 8],
        [CX + 220, 780, 12, 16],
      ].map(([x, y, d, r], i) => {
        const k = sp(d, 7, 220);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 60,
              top: y - 80 + Math.sin(f / 5 + i) * 12,
              width: 120,
              textAlign: "center",
              fontFamily: TITLE_FONT,
              fontSize: 170,
              color: [C.yellow, "#fff", C.pink][i],
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: "stroke fill",
              transform: `scale(${k}) rotate(${r}deg)`,
            }}
          >
            ?
          </div>
        );
      })}
    </>
  );
};

/** Des repères (épingles) tombent sur la route. */
export const Reperes: React.FC = () => {
  const { sp } = useB();
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 1110, width: 860, height: 90, background: "#4A4E69", border: `8px solid ${INK}`, borderRadius: 30 }} />
      <div style={{ position: "absolute", left: 100, top: 1148, width: 780, height: 0, borderTop: "10px dashed #fff" }} />
      {[180, 490, 800].map((x, i) => {
        const k = sp(i * 5, 7, 200);
        return (
          <div key={i} style={{ position: "absolute", left: x - 90, top: 820, width: 180, height: 300, transform: `translateY(${(1 - k) * -800}px) scaleY(${1 + (1 - k) * 0.4})`, transformOrigin: "50% 100%" }}>
            <svg viewBox="-90 -20 180 300" width="100%" height="100%" style={{ overflow: "visible" }}>
              <ellipse cx={0} cy={262} rx={50} ry={14} fill="rgba(30,27,46,0.35)" />
              <path d="M0 260 C-30 180 -80 140 -80 70 A80 80 0 1 1 80 70 C80 140 30 180 0 260 Z" fill={[C.red, C.yellow, C.blue][i]} {...S} />
              <circle cx={0} cy={70} r={30} fill="#fff" {...S} strokeWidth={6} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

/** Barre de progression avec la voiture qui roule jusqu'au drapeau. */
export const JusquauBout: React.FC = () => {
  const { f, lin } = useB();
  const k = lin(0, 34, Easing.inOut(Easing.quad));
  return (
    <>
      <SpeedLines y={860} h={200} />
      <div style={{ position: "absolute", left: 90, top: 1150, width: 800, height: 60, background: "#fff", border: `8px solid ${INK}`, borderRadius: 40, overflow: "hidden" }}>
        <div style={{ width: `${k * 100}%`, height: "100%", background: `repeating-linear-gradient(135deg, ${C.green} 0 30px, ${C.lime} 30px 60px)`, backgroundPosition: `${f * 3}px 0` }} />
      </div>
      <div style={{ position: "absolute", left: lerp(40, 560, k), top: 930 + Math.abs(Math.sin(f / 2.5)) * -10, width: 300, height: 180 }}>
        <CarSide color={C.red} wheel={f * 30} mood="happy" />
      </div>
      <svg style={svgAbs} width={1080} height={1920}>
        <line x1={860} y1={1140} x2={860} y2={880} {...S} strokeWidth={12} />
        <g transform={`translate(860 880) skewY(${Math.sin(f / 4) * 6})`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={(i % 4) * 30} y={Math.floor(i / 4) * 30} width={30} height={30} fill={(i + Math.floor(i / 4)) % 2 ? "#fff" : INK} />
          ))}
          <rect x={0} y={0} width={120} height={90} fill="none" stroke={INK} strokeWidth={6} />
        </g>
      </svg>
    </>
  );
};

/** Gros « 3 » qui tourne et atterrit. */
export const Big3: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(0, 8, 120);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: CX - 300,
          top: 620,
          width: 600,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: 620,
          lineHeight: 1,
          color: C.yellow,
          WebkitTextStroke: `40px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 40px 0 ${INK}`,
          transform: `perspective(1200px) rotateY(${(1 - k) * 540}deg) scale(${0.4 + k * 0.6 + Math.sin(f / 4) * 0.02})`,
        }}
      >
        3
      </div>
      <Sparkles x={CX} y={930} r={330} n={12} delay={8} />
    </>
  );
};

/** 10 têtes : 9 ratent (rouges), 1 réussit. */
export const PresqueTous: React.FC = () => {
  const { f, sp } = useB();
  return (
    <svg style={svgAbs} width={1080} height={1920}>
      {Array.from({ length: 10 }).map((_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const x = 130 + col * 180, y = 830 + row * 260;
        const k = sp(i * 1.5, 8, 220);
        const fail = i !== 7 && f > 10 + i * 2.2;
        const win = i === 7 && f > 30;
        return (
          <g key={i} transform={`translate(${x} ${y + Math.sin(f / 4 + i) * 5}) scale(${k})`}>
            <path d="M-70 120 Q-70 40 0 40 Q70 40 70 120 Z" fill={fail ? "#B8B3C9" : win ? C.yellow : "#fff"} {...S} />
            <circle r={62} fill={fail ? C.red : win ? C.green : "#fff"} {...S} />
            <Eyes x={0} y={-8} r={11} gap={40} mood={fail ? "sad" : "happy"} />
            <path d={fail ? "M-20 34 Q0 18 20 34" : "M-22 22 Q0 42 22 22"} fill="none" {...S} strokeWidth={6} />
            {win && <circle r={88} fill="none" stroke={C.yellow} strokeWidth={10} strokeDasharray="10 16" transform={`rotate(${f * 6})`} />}
          </g>
        );
      })}
    </svg>
  );
};

// --------------------------------------------------------------- cartes d'étape

export type StepEntry = "slam" | "spin" | "slide" | "zoom" | "flip" | "bounce";

export const StepCard: React.FC<{ n: number; color: string; entry: StepEntry }> = ({ n, color, entry }) => {
  const { f, sp } = useB();
  const k = sp(0, entry === "bounce" ? 6 : 9, 150);
  const tr: Record<StepEntry, string> = {
    slam: `translateY(${(1 - k) * -1300}px) scale(${1 + Math.max(0, k - 1) * 2}, ${1 - Math.max(0, k - 1) * 2})`,
    spin: `rotate(${(1 - k) * 720}deg) scale(${k})`,
    slide: `translateX(${(1 - k) * 1300}px) skewX(${(1 - k) * -25}deg)`,
    zoom: `scale(${0.05 + k * 0.95})`,
    flip: `perspective(1400px) rotateX(${(1 - k) * 180}deg)`,
    bounce: `translateY(${(1 - k) * 1300}px)`,
  };
  return (
    <>
      <div style={{ position: "absolute", left: CX - 330, top: 560, width: 660, height: 720, transform: tr[entry], filter: `drop-shadow(0 22px 0 ${INK})` }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#fff",
            border: `12px solid ${INK}`,
            borderRadius: 70,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${Math.sin(f / 8) * 2 - 2}deg)`,
          }}
        >
          <div style={{ fontFamily: TITLE_FONT, fontSize: 120, color: INK, letterSpacing: "0.05em" }}>ÉTAPE</div>
          <div
            style={{
              fontFamily: TITLE_FONT,
              fontSize: 320,
              lineHeight: 0.9,
              marginTop: 30,
              color,
              WebkitTextStroke: `26px ${INK}`,
              paintOrder: "stroke fill",
              textShadow: `0 22px 0 ${INK}`,
              transform: `scale(${sp(8, 6, 260)})`,
            }}
          >
            {n}
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 30 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  border: `7px solid ${INK}`,
                  background: i < n ? color : "#EEE",
                  transform: `scale(${i === n - 1 ? 1 + Math.abs(Math.sin(f / 4)) * 0.3 : sp(10 + i * 2, 8, 200)})`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

// --------------------------------------------------------------- vues de la rue

export { Street } from "./street";

/** Loupe qui balaie l'emplacement, puis le contour vert apparaît. */
export const placeOverlay = (f: number) => {
  const scan = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ok = interpolate(f, [20, 28], [0, 1], clamp);
  const pulse = 1 + Math.sin(f / 3) * 0.03 * ok;
  return (
    <g>
      <g transform={`translate(690 885) scale(${pulse}) translate(-690 -885)`} opacity={ok}>
        <rect x={628} y={718} width={124} height={334} rx={20} fill="rgba(46,196,182,0.35)" stroke={C.green} strokeWidth={12} strokeDasharray="30 18" strokeDashoffset={-f * 3} />
      </g>
      <g transform={`translate(${690 + Math.sin(scan * Math.PI * 2) * 30} ${lerp(700, 1060, scan)})`} opacity={1 - ok * 0.9}>
        <circle r={80} fill="rgba(255,255,255,0.35)" {...S} strokeWidth={14} />
        <line x1={56} y1={56} x2={120} y2={120} {...S} strokeWidth={28} />
      </g>
    </g>
  );
};

/** Profil : notre voiture + une demi-voiture en pointillés, et la flèche « ×1,5 ». */
export const UneFoisEtDemi: React.FC = () => {
  const { lin, sp } = useB();
  const ghost = lin(8, 20);
  const arrow = lin(16, 28);
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 900, width: 520, height: 300 }}>
        <CarSide color={C.red} mood="happy" />
      </div>
      <div style={{ position: "absolute", left: 550, top: 900, width: 260 * ghost, height: 300, overflow: "hidden", opacity: 0.85 }}>
        <div style={{ width: 520, height: 300, transform: "translateX(-260px)", opacity: 0.55, filter: "grayscale(1) brightness(1.6)" }}>
          <CarSide color="#fff" mood="neutral" />
        </div>
      </div>
      <svg style={svgAbs} width={1080} height={1920}>
        <rect x={548} y={905} width={262 * ghost} height={240} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="20 14" rx={30} />
        <g opacity={arrow}>
          <line x1={60} y1={1250} x2={lerp(60, 830, arrow)} y2={1250} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <line x1={60} y1={1250} x2={lerp(60, 830, arrow)} y2={1250} stroke={C.yellow} strokeWidth={10} strokeLinecap="round" />
          <line x1={60} y1={1215} x2={60} y2={1285} {...S} strokeWidth={12} />
          <line x1={lerp(60, 830, arrow)} y1={1215} x2={lerp(60, 830, arrow)} y2={1285} {...S} strokeWidth={12} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: CX - 160,
          top: 650,
          width: 320,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: 190,
          color: C.yellow,
          WebkitTextStroke: `18px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 14px 0 ${INK}`,
          transform: `scale(${sp(22, 6, 220)}) rotate(-6deg)`,
        }}
      >
        ×1,5
      </div>
    </>
  );
};

/** Profil : la voiture de derrière « comprend » le clignotant. */
export const LesAutresComprennent: React.FC = () => {
  const { f, sp } = useB();
  const on = Math.floor(f / 8) % 2 === 0;
  const nod = f > 16 ? Math.sin((f - 16) / 2.5) * Math.exp(-(f - 16) / 14) * 6 : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1180, width: 1080, height: 60, background: "#4A4E69", borderTop: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 470, top: 930, width: 440, height: 260 }}>
        <CarSide color={C.red} blinker={on} mood="happy" look={[-0.8, 0]} />
        {on && <div style={{ position: "absolute", left: -40, top: 90, width: 110, height: 110, borderRadius: 60, background: "rgba(255,159,28,0.55)" }} />}
      </div>
      <div style={{ position: "absolute", left: 20, top: 950, width: 400, height: 240, transform: `rotate(${nod}deg)`, transformOrigin: "50% 100%" }}>
        <CarSide color={C.blue} mood="happy" look={[0.9, -0.2]} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 640, width: 300, height: 250, transform: `scale(${sp(8, 8, 200)})`, transformOrigin: "60% 100%" }}>
        <svg viewBox="0 0 300 250" width="100%" height="100%" style={{ overflow: "visible" }}>
          <ellipse cx={150} cy={100} rx={140} ry={95} fill="#fff" {...S} />
          <circle cx={190} cy={215} r={18} fill="#fff" {...S} strokeWidth={6} />
          <circle cx={215} cy={245} r={10} fill="#fff" {...S} strokeWidth={5} />
          <path d="M80 100 L190 100 M150 60 L195 100 L150 140" fill="none" stroke={C.orange} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

/** Levier de vitesse qui passe en R. */
export const MarcheArriere: React.FC = () => {
  const { f, lin } = useB();
  const a = lin(4, 12), b = lin(12, 20);
  const kx = lerp(0, -120, a), ky = lerp(0, 0, a) + lerp(0, 150, b);
  const lit = f > 20;
  return (
    <Shake at={20} amp={14}>
      <Pop x={CX} y={980} w={560} h={560}>
        <svg viewBox="-280 -280 560 560" width="100%" height="100%" style={{ overflow: "visible" }}>
          <rect x={-250} y={-250} width={500} height={500} rx={70} fill="#3B3753" {...S} strokeWidth={10} />
          <path d="M-120 -150 L-120 150 M0 -150 L0 150 M120 -150 L120 150 M-120 0 L120 0" stroke="#24212F" strokeWidth={40} strokeLinecap="round" />
          {[
            ["1", -120, -195],
            ["2", -120, 215],
            ["3", 0, -195],
            ["4", 0, 215],
            ["5", 120, -195],
          ].map(([l, x, y]) => (
            <text key={l} x={x as number} y={y as number} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={48} fill="#fff">
              {l}
            </text>
          ))}
          <text x={120} y={215} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={lit ? 70 : 48} fill={lit ? C.red : "#fff"} stroke={lit ? INK : "none"} strokeWidth={6} paintOrder="stroke">
            R
          </text>
          <g transform={`translate(${lit ? 120 : kx} ${lit ? 150 : ky})`}>
            <rect x={-14} y={-10} width={28} height={70} fill="#777" {...S} strokeWidth={6} />
            <circle r={62} fill={C.red} {...S} />
            <circle cx={-18} cy={-20} r={18} fill="rgba(255,255,255,0.5)" />
          </g>
        </svg>
      </Pop>
    </Shake>
  );
};

/** Compteur de vitesse : l'aiguille reste au ralenti. */
export const Compteur: React.FC<{ from?: number; to?: number; color?: string }> = ({ from = 0, to = 8, color = C.green }) => {
  const { f, lin } = useB();
  const v = lerp(from, to, lin(4, 26)) + Math.sin(f / 3) * 1.2;
  const ang = -120 + (v / 130) * 240;
  return (
    <Pop x={CX} y={960} w={600} h={600}>
      <svg viewBox="-300 -300 600 600" width="100%" height="100%" style={{ overflow: "visible" }}>
        <circle r={270} fill="#fff" {...S} strokeWidth={12} />
        <path d={`M${Math.cos((-210 * Math.PI) / 180) * 220} ${Math.sin((-210 * Math.PI) / 180) * 220} A220 220 0 0 1 ${Math.cos((-150 * Math.PI) / 180) * 220} ${Math.sin((-150 * Math.PI) / 180) * 220}`} fill="none" stroke={color} strokeWidth={36} />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={0} y1={-235} x2={0} y2={i % 2 ? -210 : -190} stroke={INK} strokeWidth={i % 2 ? 6 : 10} transform={`rotate(${-120 + (i / 13) * 240})`} />
        ))}
        {[0, 30, 60, 90, 120].map((n) => {
          const a = ((-120 + (n / 130) * 240 - 90) * Math.PI) / 180;
          return (
            <text key={n} x={Math.cos(a) * 150} y={Math.sin(a) * 150 + 18} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={48} fill={INK}>
              {n}
            </text>
          );
        })}
        <g transform={`rotate(${ang})`}>
          <path d="M-16 0 L0 -210 L16 0 Z" fill={C.red} {...S} strokeWidth={6} />
        </g>
        <circle r={34} fill={INK} />
        <text x={0} y={140} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={80} fill={INK}>
          {Math.max(0, Math.round(v))}
        </text>
        <text x={0} y={190} textAnchor="middle" fontFamily={ROUND_FONT} fontWeight={700} fontSize={38} fill={INK}>
          km/h
        </text>
      </svg>
    </Pop>
  );
};

/** Étoile dorée « le repère qui change tout ». */
export const RepereMagique: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(0, 7, 120);
  return (
    <>
      <div style={{ position: "absolute", left: CX - 450, top: 500, width: 900, height: 900, background: `repeating-conic-gradient(from ${f * 2}deg, rgba(255,210,63,0.55) 0deg 12deg, transparent 12deg 24deg)`, borderRadius: "50%", opacity: k, WebkitMaskImage: "radial-gradient(circle, #000 30%, transparent 70%)" }} />
      <Pop x={CX} y={950} w={460} h={460} from="spin">
        <svg viewBox="-220 -220 440 440" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path
            d={Array.from({ length: 10 })
              .map((_, i) => {
                const r = i % 2 ? 90 : 200;
                const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
                return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`;
              })
              .join(" ") + " Z"}
            fill={C.yellow}
            {...S}
            strokeWidth={12}
          />
          <Eyes x={0} y={-6} r={20} gap={58} mood="happy" look={[0, 0]} blink={f % 40 > 36 ? 1 : 0} />
          <path d="M-30 44 Q0 70 30 44" fill="none" {...S} strokeWidth={8} />
        </svg>
      </Pop>
      <Sparkles x={CX} y={950} r={330} n={12} delay={6} />
    </>
  );
};

/** Panneau STOP qui s'écrase. */
export const Stop: React.FC = () => {
  const { sp } = useB();
  const k = sp(0, 6, 260);
  const oct = Array.from({ length: 8 })
    .map((_, i) => {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      return `${i ? "L" : "M"}${Math.cos(a) * 230} ${Math.sin(a) * 230}`;
    })
    .join(" ");
  return (
    <Shake at={5} amp={30}>
      <svg style={svgAbs} width={1080} height={1920}>
        <rect x={CX - 18} y={1100} width={36} height={500} fill="#A9A9B8" {...S} />
      </svg>
      <div style={{ position: "absolute", left: CX - 260, top: 640, width: 520, height: 520, transform: `scale(${lerp(3, 1, k)}) rotate(${(1 - k) * 30}deg)`, filter: `drop-shadow(0 16px 0 ${INK})` }}>
        <svg viewBox="-260 -260 520 520" width="100%" height="100%">
          <path d={oct + " Z"} fill={C.red} {...S} strokeWidth={14} />
          <path d={oct + " Z"} fill="none" stroke="#fff" strokeWidth={12} transform="scale(0.88)" />
          <text x={0} y={52} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={160} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
            STOP
          </text>
        </svg>
      </div>
    </Shake>
  );
};

/** Volant qui tourne à fond (dir = 1 droite, -1 gauche, 0 retour au centre). */
export const Volant: React.FC<{ dir: 1 | -1 | 0; color?: string }> = ({ dir, color = C.red }) => {
  const { lin } = useB();
  const k = lin(3, 26, Easing.out(Easing.cubic));
  const angle = dir === 0 ? lerp(540, 0, k) : dir * 540 * k;
  return (
    <>
      <Pop x={CX} y={960} w={560} h={560}>
        <SteeringWheel angle={angle} color={color} />
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        <g transform={`translate(${CX} 960)`} opacity={Math.min(1, k * 3)}>
          {dir === 0 ? (
            <g>
              <ArcArrow r={340} from={40} to={-30} color={C.yellow} />
              <ArcArrow r={340} from={140} to={210} color={C.yellow} />
            </g>
          ) : (
            <ArcArrow r={340} from={dir === 1 ? -60 : 60} to={dir === 1 ? 60 : -60} color={C.yellow} />
          )}
        </g>
      </svg>
    </>
  );
};

/** Rétroviseur cartoon : le trottoir défile dans le reflet. */
export const Retro: React.FC = () => {
  const { f, sp } = useB();
  return (
    <>
      <Pop x={CX} y={960} w={640} h={440} from="right">
        <svg viewBox="-320 -220 640 440" width="100%" height="100%" style={{ overflow: "visible" }}>
          <defs>
            <clipPath id="miroir">
              <ellipse rx={270} ry={170} />
            </clipPath>
          </defs>
          <rect x={250} y={-40} width={110} height={80} rx={20} fill="#3B3753" {...S} />
          <ellipse rx={300} ry={200} fill="#3B3753" {...S} strokeWidth={12} />
          <g clipPath="url(#miroir)">
            <rect x={-300} y={-200} width={600} height={400} fill="#9ED8FF" />
            <rect x={-300} y={20} width={600} height={200} fill="#4A4E69" />
            <path d={`M-300 ${60} L300 ${-10} L300 200 L-300 200 Z`} fill={CREAM} transform={`translate(0 ${Math.sin(f / 10) * 6})`} />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={((i * 140 + f * 8) % 840) - 420} y={56 - ((i * 140 + f * 8) % 840 - 420) * 0.117} width={70} height={10} fill="#D8CBA8" />
            ))}
            <g transform={`translate(${-140 + Math.sin(f / 8) * 10} 40)`}>
              <rect x={-90} y={-60} width={180} height={110} rx={30} fill={C.green} {...S} />
              <rect x={-70} y={-40} width={140} height={40} rx={12} fill="#CFEFFF" {...S} strokeWidth={5} />
            </g>
            <ellipse cx={-120} cy={-110} rx={160} ry={40} fill="rgba(255,255,255,0.4)" transform="rotate(-12)" />
          </g>
        </svg>
      </Pop>
      <div style={{ position: "absolute", left: CX - 120, top: 640, width: 240, height: 140, transform: `scale(${sp(10, 7, 220)})` }}>
        <svg viewBox="-120 -70 240 140" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M-110 0 Q0 -90 110 0 Q0 90 -110 0 Z" fill="#fff" {...S} strokeWidth={10} />
          <circle cx={Math.sin(f / 6) * 30} cy={0} r={38} fill={C.blue} {...S} strokeWidth={8} />
          <circle cx={Math.sin(f / 6) * 30} cy={0} r={16} fill={INK} />
        </svg>
      </div>
    </>
  );
};

/** Deux grosses roues qui se remettent droites. */
export const RouesDroites: React.FC<{ from?: number }> = ({ from = 35 }) => {
  const { f, lin, sp } = useB();
  const k = lin(4, 18, Easing.out(Easing.back(2)));
  const a = lerp(from, 0, k);
  return (
    <>
      <svg style={svgAbs} width={1080} height={1920}>
        <line x1={CX - 230} y1={700} x2={CX - 230} y2={1260} stroke="#fff" strokeWidth={10} strokeDasharray="24 20" opacity={0.8} />
        <line x1={CX + 230} y1={700} x2={CX + 230} y2={1260} stroke="#fff" strokeWidth={10} strokeDasharray="24 20" opacity={0.8} />
        <rect x={CX - 230} y={950} width={460} height={40} fill="#777" {...S} />
        {[-230, 230].map((dx) => (
          <g key={dx} transform={`translate(${CX + dx} 970) rotate(${a}) scale(${sp(0, 9, 200)})`}>
            <rect x={-75} y={-190} width={150} height={380} rx={50} fill={INK} />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={-75} y={-170 + ((i * 55 + f * 6) % 385)} width={150} height={18} fill="#3B3753" />
            ))}
            <rect x={-40} y={-80} width={80} height={160} rx={20} fill="#C9C9D6" stroke={INK} strokeWidth={6} />
          </g>
        ))}
      </svg>
      {f > 18 && <Sparkles x={CX} y={970} r={320} n={8} delay={18} />}
    </>
  );
};

/** Coffre au trésor qui s'ouvre (le vrai secret). */
export const Tresor: React.FC = () => {
  const { lin } = useB();
  const open = lin(8, 18, Easing.out(Easing.back(3)));
  return (
    <>
      <div style={{ position: "absolute", left: CX - 300, top: 600, width: 600, height: 500, background: "radial-gradient(circle at 50% 70%, rgba(255,210,63,0.9), transparent 60%)", opacity: open }} />
      <Pop x={CX} y={1000} w={560} h={460} from="drop">
        <svg viewBox="-280 -230 560 460" width="100%" height="100%" style={{ overflow: "visible" }}>
          <rect x={-240} y={-40} width={480} height={250} rx={30} fill="#B5651D" {...S} strokeWidth={10} />
          <rect x={-240} y={30} width={480} height={30} fill={C.yellow} {...S} strokeWidth={6} />
          <rect x={-40} y={-20} width={80} height={100} rx={14} fill={C.yellow} {...S} strokeWidth={8} />
          <g transform={`translate(0 -40) rotate(${-open * 35} -240 0)`}>
            <path d="M-240 0 L-240 -60 Q0 -170 240 -60 L240 0 Z" fill="#C97B2E" {...S} strokeWidth={10} />
          </g>
        </svg>
      </Pop>
      <Sparkles x={CX} y={880} r={260} n={10} delay={14} />
    </>
  );
};

/** L'escargot de la lenteur. */
export const Escargot: React.FC = () => {
  const { f } = useB();
  const x = lerp(-40, 120, f / 40);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1210, width: 1080, height: 40, background: C.lime, borderTop: `8px solid ${INK}` }} />
      <Pop x={CX + x} y={1020} w={560} h={400} from="left">
        <svg viewBox="-280 -200 560 400" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d={`M-240 180 Q-250 120 -170 120 L160 120 Q${220 + Math.sin(f / 4) * 8} 120 230 40 Q240 -40 190 -50 Q150 -50 150 10 L150 100 Z`} fill="#FFD7A8" {...S} strokeWidth={10} />
          <line x1={180} y1={-46} x2={160} y2={-140} {...S} strokeWidth={8} />
          <line x1={205} y1={-44} x2={230} y2={-135} {...S} strokeWidth={8} />
          <circle cx={160} cy={-140} r={16} fill="#fff" {...S} strokeWidth={6} />
          <circle cx={230} cy={-135} r={16} fill="#fff" {...S} strokeWidth={6} />
          <circle cx={163} cy={-138} r={6} fill={INK} />
          <circle cx={233} cy={-133} r={6} fill={INK} />
          <path d="M175 40 Q195 58 215 40" fill="none" {...S} strokeWidth={6} />
          <g transform={`rotate(${f * 1.5} -40 0)`}>
            <circle cx={-40} cy={0} r={130} fill={C.orange} {...S} strokeWidth={10} />
            <path d="M-40 0 m-90 0 a90 90 0 1 1 90 90 a60 60 0 1 1 -60 -60 a30 30 0 1 1 30 30" fill="none" {...S} strokeWidth={10} />
          </g>
        </svg>
      </Pop>
    </>
  );
};

/** Sablier qui se retourne. */
export const Sablier: React.FC = () => {
  const { f, lin } = useB();
  const flip = lin(2, 12, Easing.out(Easing.back(2)));
  const sand = lin(12, 40, Easing.linear);
  return (
    <Pop x={CX} y={960} w={380} h={600}>
      <svg viewBox="-190 -300 380 600" width="100%" height="100%" style={{ overflow: "visible", transform: `rotate(${180 - flip * 180}deg)` }}>
        <rect x={-170} y={-290} width={340} height={50} rx={20} fill="#B5651D" {...S} />
        <rect x={-170} y={240} width={340} height={50} rx={20} fill="#B5651D" {...S} />
        <path d="M-130 -240 L130 -240 Q130 -100 20 0 Q130 100 130 240 L-130 240 Q-130 100 -20 0 Q-130 -100 -130 -240 Z" fill="rgba(220,240,255,0.85)" {...S} />
        <path d={`M${-120 + sand * 100} ${-230 + sand * 200} L${120 - sand * 100} ${-230 + sand * 200} L0 -10 Z`} fill={C.yellow} stroke={INK} strokeWidth={5} />
        <path d={`M-120 230 L120 230 L${120 - (1 - sand) * 80} ${230 - sand * 140} L${-120 + (1 - sand) * 80} ${230 - sand * 140} Z`} fill={C.yellow} stroke={INK} strokeWidth={5} />
        {f > 12 && <line x1={0} y1={0} x2={0} y2={225} stroke={C.yellow} strokeWidth={8} strokeDasharray="10 8" strokeDashoffset={-f * 4} />}
      </svg>
    </Pop>
  );
};

/** Cible : la flèche se plante au centre. */
export const Cible: React.FC = () => {
  const { f, lin } = useB();
  const k = lin(6, 13, Easing.in(Easing.quad));
  const hit = 13;
  const wob = f > hit ? Math.sin((f - hit) * 1.6) * Math.exp(-(f - hit) / 8) * 10 : 0;
  return (
    <Shake at={hit} amp={16}>
      <Pop x={CX} y={980} w={560} h={560}>
        <svg viewBox="-280 -280 560 560" width="100%" height="100%">
          {[260, 200, 140, 80].map((r, i) => (
            <circle key={r} r={r} fill={i % 2 ? "#fff" : C.red} {...S} strokeWidth={10} />
          ))}
          <circle r={34} fill={C.yellow} {...S} strokeWidth={8} />
        </svg>
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        <g transform={`translate(${lerp(1200, CX, k)} ${lerp(500, 980, k)}) rotate(${-38 + wob})`}>
          <line x1={0} y1={0} x2={300} y2={0} {...S} strokeWidth={22} />
          <line x1={0} y1={0} x2={300} y2={0} stroke="#B5651D" strokeWidth={10} />
          <path d="M300 0 L340 -30 L370 -30 L330 0 L370 30 L340 30 Z" fill={C.blue} {...S} strokeWidth={5} />
        </g>
      </svg>
      {f > hit && <Sparkles x={CX} y={980} r={200} n={8} delay={hit} />}
    </Shake>
  );
};

/** Feuille d'examen : les cases se cochent. */
export const Examen: React.FC<{ items: string[] }> = ({ items }) => {
  const { sp } = useB();
  return (
    <Pop x={CX} y={980} w={620} h={680} from="up">
      <div style={{ width: "100%", height: "100%", background: "#fff", border: `10px solid ${INK}`, borderRadius: 40, position: "relative", padding: "110px 50px 0", boxSizing: "border-box", transform: "rotate(-3deg)" }}>
        <div style={{ position: "absolute", left: 200, top: -40, width: 200, height: 80, background: "#A9A9B8", border: `8px solid ${INK}`, borderRadius: 20 }} />
        {items.map((it, i) => {
          const k = sp(6 + i * 6, 7, 240);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, marginBottom: 46 }}>
              <div style={{ width: 80, height: 80, border: `8px solid ${INK}`, borderRadius: 16, position: "relative", flexShrink: 0 }}>
                <svg viewBox="0 0 80 80" width={110} height={110} style={{ position: "absolute", left: -6, top: -26, transform: `scale(${k})`, overflow: "visible" }}>
                  <path d="M10 40 L35 65 L85 5" fill="none" stroke={C.green} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div style={{ fontFamily: ROUND_FONT, fontWeight: 700, fontSize: 56, color: INK }}>{it}</div>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

/** Balance : le regard pèse autant que la manœuvre. */
export const Balance: React.FC = () => {
  const { f, lin } = useB();
  const tilt = Math.sin(f / 4) * 14 * (1 - lin(4, 30, Easing.out(Easing.quad)));
  const arm = (dx: number) => ({ x: CX + Math.cos((tilt * Math.PI) / 180) * dx, y: 820 + Math.sin((tilt * Math.PI) / 180) * dx });
  const L = arm(-260), Rr = arm(260);
  return (
    <>
      <svg style={svgAbs} width={1080} height={1920}>
        <path d={`M${CX - 120} 1300 L${CX + 120} 1300 L${CX + 30} 1240 L${CX - 30} 1240 Z`} fill={C.yellow} {...S} />
        <rect x={CX - 16} y={820} width={32} height={430} fill={C.yellow} {...S} />
        <line x1={L.x} y1={L.y} x2={Rr.x} y2={Rr.y} {...S} strokeWidth={22} />
        <circle cx={CX} cy={820} r={26} fill={C.red} {...S} />
        {[L, Rr].map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={p.x - 110} y2={p.y + 200} {...S} strokeWidth={6} />
            <line x1={p.x} y1={p.y} x2={p.x + 110} y2={p.y + 200} {...S} strokeWidth={6} />
            <path d={`M${p.x - 140} ${p.y + 200} Q${p.x} ${p.y + 280} ${p.x + 140} ${p.y + 200} Z`} fill="#fff" {...S} />
          </g>
        ))}
        <g transform={`translate(${L.x} ${L.y + 150})`}>
          <path d="M-90 0 Q0 -70 90 0 Q0 70 -90 0 Z" fill="#fff" {...S} />
          <circle r={30} fill={C.blue} {...S} strokeWidth={6} />
          <circle r={12} fill={INK} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: Rr.x - 120, top: Rr.y + 80, width: 240, height: 140 }}>
        <CarSide color={C.red} mood="happy" />
      </div>
    </>
  );
};

/** Gros œil qui regarde partout + flèches dans 4 directions. */
export const CoupDoeil: React.FC = () => {
  const { f, sp } = useB();
  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const cur = dirs[Math.min(3, Math.floor(f / 9))];
  const blink = f % 36 > 32 ? 1 : 0;
  return (
    <>
      <Pop x={CX} y={960} w={500} h={340}>
        <svg viewBox="-250 -170 500 340" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M-230 0 Q0 -200 230 0 Q0 200 -230 0 Z" fill="#fff" {...S} strokeWidth={12} />
          {blink < 1 && (
            <g transform={`translate(${cur[0] * 90} ${cur[1] * 45})`}>
              <circle r={75} fill={C.blue} {...S} strokeWidth={10} />
              <circle r={34} fill={INK} />
              <circle cx={-20} cy={-22} r={14} fill="#fff" />
            </g>
          )}
          {blink >= 1 && <path d="M-230 0 Q0 80 230 0" fill="none" {...S} strokeWidth={12} />}
        </svg>
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        {dirs.map(([dx, dy], i) => {
          const k = sp(i * 9, 7, 240);
          const x = CX + dx * 340, y = 960 + dy * 300;
          const rot = Math.atan2(dy, dx) * (180 / Math.PI);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
              <path d="M-50 -24 L10 -24 L10 -56 L70 0 L10 56 L10 24 L-50 24 Z" fill={C.yellow} {...S} />
            </g>
          );
        })}
      </svg>
    </>
  );
};

/** Projecteur sur le spectateur (« Et toi ? »). */
export const EtToi: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(0, 10, 120);
  return (
    <>
      <svg style={svgAbs} width={1080} height={1920}>
        <path d={`M${CX - 60} 560 L${CX + 60} 560 L${CX + 330} 1330 L${CX - 330} 1330 Z`} fill="rgba(255,244,220,0.35)" opacity={k} />
        <ellipse cx={CX} cy={1330} rx={330 * k} ry={60 * k} fill="rgba(255,244,220,0.5)" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: CX - 200,
          top: 820,
          width: 400,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: 520,
          lineHeight: 1,
          color: C.yellow,
          WebkitTextStroke: `34px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 30px 0 ${INK}`,
          transform: `scale(${sp(6, 5, 200)}) rotate(${Math.sin(f / 4) * 8}deg)`,
        }}
      >
        ?
      </div>
    </>
  );
};

/** Voiture qui tremble de peur, gouttes de sueur. */
export const Peur: React.FC = () => {
  const { f } = useB();
  const sh = Math.sin(f * 2.2) * 8;
  return (
    <>
      <Pop x={CX} y={1040} w={600} h={350}>
        <div style={{ width: "100%", height: "100%", transform: `translateX(${sh}px)` }}>
          <CarSide color={C.red} mood="scared" look={[0, 0]} />
        </div>
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        {[0, 1, 2].map((i) => {
          const l = (f + i * 10) % 30;
          return (
            <path
              key={i}
              d="M0 -30 Q22 0 0 22 Q-22 0 0 -30 Z"
              transform={`translate(${CX + 240 + i * 40} ${860 + l * 5}) scale(${1.4 - l / 40})`}
              fill="#9ED8FF"
              {...S}
              strokeWidth={5}
              opacity={1 - l / 30}
            />
          );
        })}
      </svg>
    </>
  );
};

/** Bulle de commentaire avec points qui s'écrivent + cœurs. */
export const Commentaire: React.FC = () => {
  const { f } = useB();
  return (
    <>
      <Pop x={CX} y={980} w={600} h={460} from="spin">
        <svg viewBox="-300 -230 600 460" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M-260 -180 Q-260 -210 -230 -210 L230 -210 Q260 -210 260 -180 L260 100 Q260 130 230 130 L-60 130 L-150 210 L-130 130 L-230 130 Q-260 130 -260 100 Z" fill="#fff" {...S} strokeWidth={12} />
          {[-120, 0, 120].map((x, i) => (
            <circle key={x} cx={x} cy={-40 - Math.max(0, Math.sin((f - i * 4) / 3.5)) * 30} r={36} fill={[C.pink, C.blue, C.yellow][i]} {...S} strokeWidth={8} />
          ))}
        </svg>
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        {[0, 1, 2, 3].map((i) => {
          const l = (f + i * 11) % 40;
          return (
            <path
              key={i}
              d="M0 12 C-30 -10 -24 -38 0 -22 C24 -38 30 -10 0 12 Z"
              transform={`translate(${CX + 200 + Math.sin(l / 4 + i) * 30 - i * 40} ${760 - l * 9}) scale(${1.6})`}
              fill={C.red}
              {...S}
              strokeWidth={4}
              opacity={1 - l / 40}
            />
          );
        })}
      </svg>
    </>
  );
};

/** Voiture coincée entre deux autres + nuage d'énervement. */
export const Bloque: React.FC = () => {
  const { f } = useB();
  const jig = Math.sin(f * 1.4) * 14;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1190, width: 1080, height: 60, background: "#4A4E69", borderTop: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: -150, top: 980, width: 380, height: 220 }}>
        <CarSide color={C.green} mood="neutral" look={[0.8, 0]} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 980, width: 380, height: 220 }}>
        <CarSide color={C.blue} mood="neutral" look={[-0.8, 0]} />
      </div>
      <Pop x={CX + jig} y={1090} w={380} h={220}>
        <CarSide color={C.red} mood="sad" look={[Math.sin(f / 3), 0]} />
      </Pop>
      <svg style={svgAbs} width={1080} height={1920}>
        <g transform={`translate(${CX} 760) rotate(${f * 4})`}>
          <path
            d={Array.from({ length: 40 })
              .map((_, i) => {
                const a = i * 0.9;
                const r = 30 + i * 2.6;
                return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r * 0.6}`;
              })
              .join(" ")}
            fill="none"
            stroke={INK}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </>
  );
};

/** Ampoule qui s'allume. */
export const Ampoule: React.FC = () => {
  const { f, lin } = useB();
  const on = lin(8, 12, Easing.linear);
  return (
    <>
      <div style={{ position: "absolute", left: CX - 400, top: 480, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,210,63,0.85), transparent 65%)", opacity: on, transform: `scale(${1 + Math.sin(f / 5) * 0.04})` }} />
      <Pop x={CX} y={920} w={420} h={600} from="drop">
        <svg viewBox="-210 -300 420 600" width="100%" height="100%" style={{ overflow: "visible" }}>
          {on > 0.5 &&
            Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1={0} y1={-220} x2={0} y2={-290} {...S} strokeWidth={14} transform={`rotate(${-100 + i * 25} 0 -40)`} />
            ))}
          <path d="M-150 -60 A150 150 0 1 1 150 -60 Q150 30 80 100 L80 150 L-80 150 L-80 100 Q-150 30 -150 -60 Z" fill={on > 0.5 ? C.yellow : "#EEE"} {...S} strokeWidth={12} />
          <path d="M-40 140 L-40 40 Q0 0 40 40 L40 140" fill="none" {...S} strokeWidth={8} />
          <rect x={-90} y={150} width={180} height={50} rx={14} fill="#A9A9B8" {...S} />
          <rect x={-70} y={200} width={140} height={44} rx={14} fill="#A9A9B8" {...S} />
          <Eyes x={0} y={-80} r={18} gap={70} mood="happy" look={[0, 0]} blink={on > 0.5 ? 0 : 1} />
        </svg>
      </Pop>
    </>
  );
};

/** Trophée + confettis. */
export const Termine: React.FC = () => {
  const { f, sp } = useB();
  return (
    <>
      <svg style={svgAbs} width={1080} height={1920}>
        {Array.from({ length: 40 }).map((_, i) => {
          const a = (i / 40) * Math.PI * 2 + i;
          const v = 18 + (i % 7) * 4;
          const x = CX + Math.cos(a) * v * f;
          const y = 950 + Math.sin(a) * v * f * 0.8 + 0.9 * f * f;
          return <rect key={i} x={x} y={y} width={22} height={34} rx={4} fill={[C.red, C.yellow, C.blue, C.green, C.pink][i % 5]} stroke={INK} strokeWidth={4} transform={`rotate(${f * 12 + i * 40} ${x + 11} ${y + 17})`} />;
        })}
      </svg>
      <Pop x={CX} y={980} w={460} h={560} from="up">
        <svg viewBox="-230 -280 460 560" width="100%" height="100%" style={{ overflow: "visible", transform: `rotate(${Math.sin(f / 4) * 4}deg) scale(${1 + Math.max(0, Math.sin(f / 3)) * 0.04 * sp(0)})` }}>
          <path d="M-150 -240 L150 -240 L140 -40 Q120 60 0 80 Q-120 60 -140 -40 Z" fill={C.yellow} {...S} strokeWidth={12} />
          <path d="M-150 -200 Q-230 -200 -220 -120 Q-210 -60 -140 -60" fill="none" {...S} strokeWidth={22} />
          <path d="M150 -200 Q230 -200 220 -120 Q210 -60 140 -60" fill="none" {...S} strokeWidth={22} />
          <rect x={-30} y={80} width={60} height={90} fill={C.yellow} {...S} />
          <rect x={-130} y={170} width={260} height={80} rx={16} fill="#B5651D" {...S} />
          <Eyes x={0} y={-140} r={20} gap={70} mood="happy" look={[0, 0]} />
          <path d="M-40 -80 Q0 -40 40 -80" fill="none" {...S} strokeWidth={8} />
        </svg>
      </Pop>
    </>
  );
};

// --------------------------------------------------------------- calques pour la rue

/** Flèche rebondissante (dans le monde de la rue). */
export const BounceArrow: React.FC<{ x: number; y: number; f: number; rot?: number; color?: string }> = ({ x, y, f, rot = 0, color = C.yellow }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) translate(0 ${-Math.abs(Math.sin(f / 4)) * 30})`}>
    <path d="M-30 -120 L30 -120 L30 -50 L70 -50 L0 20 L-70 -50 L-30 -50 Z" fill={color} {...S} />
  </g>
);

export { BACK_CAR, CURB_X, FRONT_CAR, carPoint, poseAt };
