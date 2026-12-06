import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { Bg, BeatCtx, BgKind, C, Chip, CX, FPS, INK, ROUND_FONT, S, Sparkles, Title, clamp, lerp, useB } from "./cartoon";
import * as Sc from "./scenes";
import { BounceArrow, Street, carPoint, placeOverlay, poseAt } from "./scenes";

/*
 * Vidéo 010 — « Le créneau en 6 étapes » : motion design 100 % cartoon, entièrement dessiné en code
 * (aucune image ni banque de sons). Un nouveau plan animé toutes les ~1,3 s en moyenne
 * (jamais plus de 1,6 s), calé au mot près sur la voix off (transcription Whisper).
 */
export { FPS };
export const DURATION_S = 75.6;
export const TOTAL_FRAMES = Math.round(DURATION_S * FPS);
const sec = (t: number) => Math.round(t * FPS);
const A = (f: string) => staticFile(`010-voix-off-cartoon/assets/${f}`);
const OV = 8; // frames de chevauchement pour la transition

type Trans = "iris" | "wipeL" | "wipeUp" | "diag" | "pop" | "none";
type Sfx = [number, string, number?];
type Beat = {
  t: number;
  bg: string;
  kind?: BgKind;
  trans?: Trans;
  title?: string;
  size?: number;
  accent?: string[];
  accentColor?: string;
  top?: number;
  el: React.ReactNode;
  sfx?: Sfx[];
};

// ------------------------------------------------------------- plans de rue

const StreetPlace: React.FC = () => {
  const { f } = useB();
  return <Street cam={{ x: 690, y: 900, z: 1.2 }} cam2={{ x: 690, y: 900, z: 1.45 }} over={() => placeOverlay(f)} />;
};

const StreetBlink: React.FC = () => (
  <Street cam={{ x: 600, y: 1600, z: 1.6 }} cam2={{ x: 600, y: 1560, z: 2.3 }} blink>
    <Chip text="Clignotant à droite" x={CX} y={1290} delay={8} bg={C.orange} />
  </Street>
);

const StreetArrive: React.FC = () => (
  <Street cam={{ x: 600, y: 760, z: 0.95 }} cam2={{ x: 610, y: 640, z: 1.05 }} />
);

const StreetDevant: React.FC = () => {
  const { f } = useB();
  return (
    <Street cam={{ x: 620, y: 600, z: 1.1 }} cam2={{ x: 640, y: 620, z: 1.45 }} over={() => <BounceArrow x={690} y={420} f={f} color={C.yellow} />}>
      <Chip text="Garée devant la place" x={CX} y={1300} delay={6} bg={C.blue} color="#fff" />
    </Street>
  );
};

const StreetParallel: React.FC = () => {
  const { lin } = useB();
  const d = lin(2, 18);
  return (
    <Street
      cam={{ x: 615, y: 560, z: 1.5 }}
      cam2={{ x: 615, y: 560, z: 1.8 }}
      over={() => (
        <g>
          {[588, 642].map((x) => (
            <g key={x}>
              <line x1={x} y1={330} x2={x} y2={lerp(330, 800, d)} stroke={INK} strokeWidth={16} strokeLinecap="round" />
              <line x1={x} y1={330} x2={x} y2={lerp(330, 800, d)} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
    >
      <Chip text="Bien parallèle" x={CX} y={1300} delay={14} bg={C.yellow} />
    </Street>
  );
};

const Street50: React.FC = () => {
  const { lin } = useB();
  const d = lin(4, 24, Easing.out(Easing.cubic));
  const half = 20 * d;
  return (
    <Street
      cam={{ x: 615, y: 600, z: 2.2 }}
      cam2={{ x: 615, y: 600, z: 2.8 }}
      over={() => (
        <g>
          <line x1={615 - half} y1={600} x2={615 + half} y2={600} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <line x1={615 - half} y1={600} x2={615 + half} y2={600} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <path d={`M${615 - half} 588 L${615 - half} 612 M${615 + half} 588 L${615 + half} 612`} stroke="#fff" strokeWidth={4} />
        </g>
      )}
    >
      <Chip text={`${Math.round(50 * d)} cm`} x={CX} y={1290} delay={2} bg="#fff" size={70} />
    </Street>
  );
};

type CamP = { x: number; y: number; z: number; r?: number };
const Street50Wide: React.FC = () => (
  <Street cam={{ x: 615, y: 600, z: 1.5, r: 0 }} cam2={{ x: 615, y: 600, z: 1.15, r: 8 }}>
    <Chip text="50 cm" x={CX} y={1290} bg="#fff" size={70} rotate={-4} />
  </Street>
);

const StreetRecule: React.FC<{ cam?: CamP; cam2?: CamP }> = ({ cam = { x: 600, y: 470, z: 1.3 }, cam2 = { x: 600, y: 560, z: 1.5 } }) => {
  const { f } = useB();
  return (
    <Street
      cam={cam}
      cam2={cam2}
      over={(p) => (
        <g>
          {[0, 1, 2].map((i) => {
            const o = ((f * 2 + i * 30) % 90) / 90;
            return (
              <path key={i} d="M-40 -16 L0 16 L40 -16" fill="none" stroke={C.yellow} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={1 - o} transform={`translate(${p.x} ${p.y + 140 + o * 120})`} />
            );
          })}
        </g>
      )}
    />
  );
};

const StreetArriere: React.FC<{ cam?: CamP; cam2?: CamP }> = ({ cam = { x: 600, y: 620, z: 1.6 }, cam2 = { x: 610, y: 680, z: 2.3 } }) => {
  const { f } = useB();
  const glow = Math.sin(f / 3) > 0 ? C.yellow : "#fff";
  return (
    <Street
      cam={cam}
      cam2={cam2}
      over={(p) => (
        <g>
          <rect x={p.x - 62} y={p.y + 80} width={124} height={44} rx={20} fill="none" stroke={glow} strokeWidth={10} />
          <rect x={FRONT.x - 62} y={FRONT.y + 80} width={124} height={44} rx={20} fill="none" stroke={glow} strokeWidth={10} opacity={0.6} />
        </g>
      )}
    />
  );
};
const FRONT = Sc.FRONT_CAR;

const StreetNiveau: React.FC<{ cam: { x: number; y: number; z: number; r?: number } }> = ({ cam }) => {
  const { f, t, lin } = useB();
  const p = poseAt(t);
  const d = lin(0, 12);
  const ok = t > 30.75;
  const rear = p.y + 110;
  return (
    <Street
      cam={cam}
      over={() => (
        <g>
          <line x1={380} y1={710} x2={lerp(380, 820, d)} y2={710} stroke={ok ? C.green : C.red} strokeWidth={10} strokeDasharray="22 12" strokeDashoffset={-f * 2} />
          <line x1={480} y1={rear} x2={600} y2={rear} stroke={C.yellow} strokeWidth={10} strokeLinecap="round" />
          {ok && (
            <g transform={`translate(470 700) scale(${Math.min(1, (t - 30.75) * 6)})`}>
              <circle r={40} fill={C.green} {...S} />
              <path d="M-18 0 L-4 14 L20 -14" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      )}
    />
  );
};

const StreetTrottoir: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 640, y: 560, z: 1.6 }}
      cam2={{ x: 660, y: 540, z: 2.1 }}
      over={() => (
        <g>
          <rect x={760} y={300} width={22} height={900} fill={Math.floor(f / 5) % 2 ? C.yellow : "#fff"} />
          <BounceArrow x={690} y={530} f={f} rot={-90} />
        </g>
      )}
    />
  );
};

const StreetArc1: React.FC = () => <Street cam={{ x: 640, y: 760, z: 1.05 }} cam2={{ x: 640, y: 780, z: 1.25 }} trail={[35.4, 40]} />;

const Street45: React.FC = () => {
  const { t } = useB();
  const p = poseAt(t);
  const ang = -p.a;
  const r = 150;
  const arc = (a: number) => [p.x + Math.sin((-a * Math.PI) / 180) * r, p.y - Math.cos((-a * Math.PI) / 180) * r];
  const [ex, ey] = arc(ang);
  return (
    <Street
      cam={{ x: 600, y: 760, z: 1.7 }}
      over={() => (
        <g>
          <line x1={p.x} y1={p.y + 200} x2={p.x} y2={p.y - 220} stroke="#fff" strokeWidth={6} strokeDasharray="16 12" />
          <path d={`M${p.x} ${p.y - r} A${r} ${r} 0 0 0 ${ex} ${ey} L${p.x} ${p.y} Z`} fill="rgba(255,210,63,0.45)" stroke={C.yellow} strokeWidth={8} />
        </g>
      )}
    >
      <Chip text={`${Math.round(ang)}°`} x={CX} y={1290} bg={C.yellow} size={80} />
    </Street>
  );
};

const StreetToutDroit: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 620, y: 780, z: 1.35 }}
      cam2={{ x: 630, y: 820, z: 1.55 }}
      over={(p) => (
        <g>
          {[0, 1, 2].map((i) => {
            const o = ((f * 2 + i * 30) % 90) / 90;
            const q = carPoint(p, 0, 150 + o * 140);
            return <path key={i} d="M-40 -16 L0 16 L40 -16" fill="none" stroke={C.yellow} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={1 - o} transform={`translate(${q.x} ${q.y}) rotate(${p.a})`} />;
          })}
        </g>
      )}
    />
  );
};

const StreetAvant: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 600, y: 690, z: 2.0 }}
      cam2={{ x: 590, y: 700, z: 2.4 }}
      over={(p) => {
        const fr = carPoint(p, 0, -112);
        return (
          <g>
            <line x1={520} y1={710} x2={700} y2={710} stroke="#fff" strokeWidth={8} strokeDasharray="16 10" strokeDashoffset={-f * 2} />
            <circle cx={fr.x} cy={fr.y} r={34 + Math.sin(f / 3) * 6} fill="none" stroke={C.yellow} strokeWidth={9} />
          </g>
        );
      }}
    />
  );
};

const StreetDepasse: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(26, 6, 240);
  return (
    <Street
      cam={{ x: 600, y: 720, z: 2.2 }}
      cam2={{ x: 600, y: 740, z: 1.8 }}
      over={(p) => {
        const fr = carPoint(p, 0, -112);
        return (
          <g>
            <line x1={480} y1={710} x2={720} y2={710} stroke={f > 26 ? C.green : "#fff"} strokeWidth={8} strokeDasharray="16 10" />
            <circle cx={fr.x} cy={fr.y} r={30} fill="none" stroke={C.yellow} strokeWidth={8} />
            <g transform={`translate(${fr.x - 70} ${fr.y - 70}) scale(${k})`}>
              <circle r={44} fill={C.red} {...S} />
              <text y={22} textAnchor="middle" fontFamily="'Luckiest Guy'" fontSize={64} fill="#fff">
                !
              </text>
            </g>
          </g>
        );
      }}
    />
  );
};

const StreetRoues: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 580, y: 760, z: 2.0 }}
      cam2={{ x: 570, y: 760, z: 2.5 }}
      over={(p) => {
        const w = carPoint(p, -58, -70);
        return <BounceArrow x={w.x - 40} y={w.y} f={f} rot={90} color={C.pink} />;
      }}
    />
  );
};

const StreetColler: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 640, y: 860, z: 1.1 }}
      cam2={{ x: 660, y: 880, z: 1.3 }}
      trail={[49.9, 53]}
      over={() => (
        <g transform={`translate(${850 + Math.sin(f / 2) * 4} 885) rotate(90)`}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${-50 - i * 22} ${-130 - i * 26} Q0 ${-170 - i * 30} ${50 + i * 22} ${-130 - i * 26}`} fill="none" stroke="#fff" strokeWidth={7} opacity={((f / 4 + i) % 3) / 3} />
          ))}
          <path d="M-70 0 L-70 -60 A70 70 0 0 1 70 -60 L70 0 L30 0 L30 -60 A30 30 0 0 0 -30 -60 L-30 0 Z" fill={C.red} {...S} />
          <rect x={-70} y={-10} width={40} height={30} fill="#ddd" {...S} strokeWidth={6} />
          <rect x={30} y={-10} width={40} height={30} fill="#ddd" {...S} strokeWidth={6} />
        </g>
      )}
    />
  );
};

const StreetLeLong: React.FC = () => (
  <Street
    cam={{ x: 700, y: 900, z: 1.6 }}
    cam2={{ x: 705, y: 890, z: 1.9 }}
    over={() => (
      <g>
        <rect x={750} y={760} width={14} height={260} rx={7} fill={C.green} />
      </g>
    )}
  >
    <Sparkles x={CX + 230} y={960} r={240} n={8} delay={18} />
  </Street>
);

const StreetRedresse: React.FC = () => {
  const { t } = useB();
  const ok = t > 54.5;
  return (
    <Street
      cam={{ x: 690, y: 830, z: 2.4 }}
      cam2={{ x: 690, y: 830, z: 3.0 }}
      over={(p) => (
        <g>
          {[-58, 58].map((dx) => {
            const w = carPoint(p, dx, -70);
            return <line key={dx} x1={w.x} y1={w.y - 70} x2={w.x} y2={w.y + 70} stroke={ok ? C.green : "#fff"} strokeWidth={5} strokeDasharray="12 8" />;
          })}
        </g>
      )}
    />
  );
};

const StreetCentrer: React.FC<{ cam: { x: number; y: number; z: number }; cam2: { x: number; y: number; z: number } }> = ({ cam, cam2 }) => {
  const { t } = useB();
  const ok = t > 55.75;
  return (
    <Street
      cam={cam}
      cam2={cam2}
      over={(p) => {
        const top = p.y - 110, bot = p.y + 110;
        const col = ok ? C.green : C.yellow;
        return (
          <g>
            {[
              [714, top - 4],
              [bot + 4, 1056],
            ].map(([a, b], i) => (
              <g key={i}>
                <line x1={600} y1={a} x2={600} y2={b} stroke={col} strokeWidth={10} strokeLinecap="round" />
                <line x1={580} y1={a} x2={620} y2={a} stroke={col} strokeWidth={8} />
                <line x1={580} y1={b} x2={620} y2={b} stroke={col} strokeWidth={8} />
              </g>
            ))}
          </g>
        );
      }}
    >
      {ok && <Chip text="Pile au centre" x={CX} y={1290} bg={C.green} color="#fff" />}
    </Street>
  );
};

const StreetRecap: React.FC = () => <Street cam={{ x: 640, y: 820, z: 1.0 }} cam2={{ x: 660, y: 860, z: 1.2, r: -4 }} trail={[30, 56]} />;

const StreetRadar: React.FC = () => {
  const { f } = useB();
  return (
    <Street
      cam={{ x: 690, y: 885, z: 1.5 }}
      cam2={{ x: 690, y: 885, z: 1.2 }}
      over={(p) => (
        <g transform={`translate(${p.x} ${p.y})`}>
          {[0, 1, 2].map((i) => {
            const o = ((f + i * 12) % 36) / 36;
            return <circle key={i} r={120 + o * 300} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - o} />;
          })}
          <path d="M0 0 L0 -380 A380 380 0 0 1 269 -269 Z" fill="rgba(255,210,63,0.45)" transform={`rotate(${f * 10})`} />
        </g>
      )}
    />
  );
};

// ------------------------------------------------------------- découpage (secondes de la voix off)

const BEATS: Beat[] = [
  { t: 0, bg: C.yellow, kind: "rays", trans: "none", title: "TON CRÉNEAU", el: <Sc.RateCreneau />, sfx: [[0.85, "impact", 0.7], [0.95, "honk", 0.35]] },
  { t: 1.3, bg: C.blue, kind: "dots", trans: "iris", title: "TOUJOURS AU MÊME MOMENT", accent: ["MÊME"], el: <Sc.Reveil />, sfx: [[0.1, "tick", 0.5], [0.4, "tick", 0.5], [0.7, "tick", 0.5]] },
  { t: 2.46, bg: C.pink, kind: "stripes", trans: "wipeL", title: "C'EST PAS TA FAUTE", accent: ["PAS"], el: <Sc.PasTaFaute />, sfx: [[0.45, "ding", 0.45]] },
  { t: 3.32, bg: C.purple, kind: "rays", trans: "diag", title: "PERSONNE NE T'A DONNÉ…", el: <Sc.Perdu />, sfx: [[0.05, "pop", 0.5], [0.25, "pop", 0.5], [0.45, "pop", 0.5]] },
  { t: 4.44, bg: C.green, kind: "dots", trans: "wipeUp", title: "LES BONS REPÈRES", accent: ["REPÈRES"], el: <Sc.Reperes />, sfx: [[0.15, "boing", 0.4], [0.35, "boing", 0.3]] },
  { t: 5.22, bg: C.orange, kind: "stripes", trans: "iris", title: "RESTE JUSQU'AU BOUT", el: <Sc.JusquauBout />, sfx: [[0.1, "slide", 0.4]] },
  { t: 6.56, bg: C.red, kind: "rays", trans: "pop", title: "L'ÉTAPE…", el: <Sc.Big3 />, sfx: [[0.1, "impact", 0.6], [0.3, "sparkle", 0.3]] },
  { t: 7.46, bg: C.blue, kind: "grid", trans: "wipeL", title: "PRESQUE TOUT LE MONDE LA RATE", size: 80, accent: ["RATE"], el: <Sc.PresqueTous />, sfx: [[0.4, "pop", 0.4], [1.0, "ding", 0.35]] },

  // Étape 1
  { t: 8.98, bg: C.yellow, kind: "rays", trans: "diag", el: <Sc.StepCard n={1} color={C.red} entry="slam" />, sfx: [[0.25, "impact", 0.7]] },
  { t: 9.9, bg: C.sky, trans: "iris", title: "UNE PLACE ASSEZ GRANDE", accent: ["GRANDE"], el: <StreetPlace />, sfx: [[0.8, "sparkle", 0.35]] },
  { t: 11.1, bg: C.sky, kind: "grid", trans: "wipeUp", title: "AU MOINS 1,5× TA VOITURE", accent: ["1,5×"], size: 84, el: <Sc.UneFoisEtDemi />, sfx: [[0.75, "pop", 0.5]] },
  { t: 12.45, bg: C.sky, trans: "diag", title: "CLIGNOTANT", accent: ["CLIGNOTANT"], accentColor: C.orange, el: <StreetBlink />, sfx: [[0, "blink", 0.35], [0.5, "blink", 0.35]] },
  { t: 13.48, bg: C.lime, kind: "dots", trans: "iris", title: "POUR QUE LES AUTRES COMPRENNENT", size: 78, el: <Sc.LesAutresComprennent />, sfx: [[0.3, "pop", 0.5]] },

  // Étape 2
  { t: 14.82, bg: C.pink, kind: "rays", trans: "wipeL", el: <Sc.StepCard n={2} color={C.blue} entry="spin" />, sfx: [[0.3, "impact", 0.6]] },
  { t: 15.9, bg: C.sky, trans: "wipeUp", title: "TU T'ARRÊTES À CÔTÉ", el: <StreetArrive />, sfx: [[0.0, "whoosh", 0.4]] },
  { t: 17.0, bg: C.sky, trans: "iris", title: "DE LA VOITURE GARÉE", el: <StreetDevant />, sfx: [[0.2, "boing", 0.35]] },
  { t: 17.98, bg: C.sky, trans: "diag", title: "BIEN PARALLÈLE", accent: ["PARALLÈLE"], el: <StreetParallel />, sfx: [[0.6, "ding", 0.35]] },
  { t: 19.2, bg: C.sky, trans: "pop", title: "ENVIRON", el: <Street50 />, sfx: [[0.15, "tick", 0.4], [0.35, "tick", 0.4], [0.55, "tick", 0.4], [0.8, "pop", 0.5]] },
  { t: 20.14, bg: C.sky, trans: "iris", title: "ENTRE VOUS", accent: ["VOUS"], el: <Street50Wide /> },
  { t: 20.94, bg: C.orange, kind: "stripes", trans: "wipeL", title: "MARCHE ARRIÈRE", el: <Sc.MarcheArriere />, sfx: [[0.65, "impact", 0.6]] },
  { t: 22.2, bg: C.sky, kind: "dots", trans: "iris", title: "DOUCEMENT", accent: ["DOUCEMENT"], accentColor: C.lime, el: <Sc.Compteur />, sfx: [[0.2, "tick", 0.35], [0.6, "tick", 0.35], [1.0, "tick", 0.35]] },

  // Étape 3
  { t: 23.72, bg: C.purple, kind: "rays", trans: "diag", el: <Sc.StepCard n={3} color={C.yellow} entry="zoom" />, sfx: [[0.2, "impact", 0.6], [0.3, "sparkle", 0.35]] },
  { t: 24.8, bg: C.purple, kind: "rays", trans: "pop", title: "LE REPÈRE QUI CHANGE TOUT", accent: ["TOUT"], size: 84, el: <Sc.RepereMagique />, sfx: [[0.2, "sparkle", 0.45]] },
  { t: 26.06, bg: C.sky, trans: "wipeUp", title: "TU CONTINUES…", el: <StreetRecule /> },
  { t: 27.6, bg: C.sky, trans: "iris", title: "JUSQU'À CE QUE L'ARRIÈRE…", size: 84, el: <StreetArriere />, sfx: [[0.2, "pop", 0.45]] },
  { t: 28.46, bg: C.sky, trans: "diag", title: "…DE TA VOITURE", el: <StreetArriere cam={{ x: 560, y: 690, z: 2.6, r: -10 }} cam2={{ x: 570, y: 700, z: 2.2, r: 0 }} /> },
  { t: 29.3, bg: C.sky, trans: "wipeL", title: "AU NIVEAU…", accent: ["NIVEAU…"], el: <StreetNiveau cam={{ x: 600, y: 680, z: 1.6 }} /> },
  { t: 30.3, bg: C.sky, trans: "pop", title: "…DE L'ARRIÈRE DE L'AUTRE", size: 84, el: <StreetNiveau cam={{ x: 600, y: 705, z: 2.6 }} />, sfx: [[0.45, "ding", 0.5]] },
  { t: 31.16, bg: C.red, kind: "rays", trans: "pop", title: "LÀ, TU T'ARRÊTES", el: <Sc.Stop />, sfx: [[0.15, "impact", 0.8]] },
  { t: 32.68, bg: C.yellow, kind: "stripes", trans: "diag", title: "BRAQUE À FOND", accent: ["FOND"], accentColor: C.red, el: <Sc.Volant dir={1} />, sfx: [[0.1, "slide", 0.4]] },
  { t: 33.8, bg: C.sky, trans: "iris", title: "VERS LE TROTTOIR", el: <StreetTrottoir />, sfx: [[0.2, "boing", 0.3]] },

  // Étape 4
  { t: 34.86, bg: C.green, kind: "rays", trans: "wipeUp", el: <Sc.StepCard n={4} color={C.pink} entry="flip" />, sfx: [[0.25, "impact", 0.6]] },
  { t: 35.95, bg: C.sky, trans: "wipeL", title: "TU RECULES AU PAS", accent: ["PAS"], el: <StreetRecule cam={{ x: 600, y: 640, z: 1.9 }} cam2={{ x: 610, y: 680, z: 1.6 }} /> },
  { t: 36.58, bg: C.blue, kind: "dots", trans: "iris", title: "LES YEUX DANS LE RÉTRO", size: 84, el: <Sc.Retro />, sfx: [[0.1, "whoosh", 0.4], [0.4, "pop", 0.4]] },
  { t: 37.72, bg: C.sky, trans: "iris", title: "ÇA PREND UN ANGLE…", el: <StreetArc1 /> },
  { t: 39.1, bg: C.sky, trans: "pop", title: "ENVIRON 45°", accent: ["45°"], el: <Street45 />, sfx: [[0.2, "tick", 0.4], [0.4, "tick", 0.4], [0.6, "tick", 0.4], [0.75, "ding", 0.4]] },
  { t: 40.44, bg: C.pink, kind: "stripes", trans: "diag", title: "À CE MOMENT", el: <Sc.Volant dir={0} color={C.blue} />, sfx: [[0.1, "slide", 0.35]] },
  { t: 41.5, bg: C.lime, kind: "grid", trans: "wipeUp", title: "ROUES DROITES", accent: ["DROITES"], el: <Sc.RouesDroites />, sfx: [[0.6, "ding", 0.4]] },

  // Étape 5
  { t: 42.5, bg: C.orange, kind: "rays", trans: "iris", el: <Sc.StepCard n={5} color={C.green} entry="slide" />, sfx: [[0.0, "whoosh", 0.5], [0.3, "impact", 0.5]] },
  { t: 43.4, bg: C.sky, trans: "wipeL", title: "TU RECULES TOUT DROIT", accent: ["DROIT"], el: <StreetToutDroit /> },
  { t: 44.88, bg: C.sky, trans: "pop", title: "DÈS QUE TON AVANT…", el: <StreetAvant />, sfx: [[0.2, "pop", 0.4]] },
  { t: 46.3, bg: C.sky, trans: "diag", title: "DÉPASSE L'AUTRE", accent: ["DÉPASSE"], el: <StreetDepasse />, sfx: [[0.87, "ding", 0.5]] },
  { t: 47.94, bg: C.pink, kind: "stripes", trans: "iris", title: "À FOND DANS L'AUTRE SENS", size: 82, accent: ["AUTRE"], el: <Sc.Volant dir={-1} color={C.green} />, sfx: [[0.1, "slide", 0.4]] },
  { t: 49.0, bg: C.sky, trans: "wipeUp", title: "ROUES À GAUCHE", el: <StreetRoues />, sfx: [[0.1, "boing", 0.3]] },

  // Étape 6
  { t: 49.94, bg: C.sky, kind: "rays", trans: "wipeL", el: <Sc.StepCard n={6} color={C.orange} entry="bounce" />, sfx: [[0.2, "boing", 0.5]] },
  { t: 50.8, bg: C.sky, trans: "iris", title: "ELLE VIENT SE COLLER", accent: ["COLLER"], el: <StreetColler />, sfx: [[0.3, "whoosh", 0.4]] },
  { t: 52.2, bg: C.sky, trans: "pop", title: "LE LONG DU TROTTOIR", el: <StreetLeLong />, sfx: [[0.6, "sparkle", 0.4]] },
  { t: 53.18, bg: C.sky, trans: "diag", title: "REDRESSE LES ROUES", el: <StreetRedresse />, sfx: [[1.25, "ding", 0.4]] },
  { t: 54.5, bg: C.sky, trans: "wipeUp", title: "AVANCE UN PEU", el: <StreetCentrer cam={{ x: 690, y: 760, z: 2.2 }} cam2={{ x: 690, y: 740, z: 2.0 }} /> },
  { t: 55.4, bg: C.sky, trans: "iris", title: "POUR TE CENTRER", accent: ["CENTRER"], el: <StreetCentrer cam={{ x: 690, y: 890, z: 1.1 }} cam2={{ x: 690, y: 885, z: 1.3 }} />, sfx: [[0.4, "pop", 0.5]] },

  // Conseils
  { t: 56.28, bg: C.yellow, kind: "rays", trans: "iris", title: "TERMINÉ !", accent: ["TERMINÉ"], accentColor: C.red, el: <Sc.Termine />, sfx: [[0.05, "sparkle", 0.5], [0.1, "boing", 0.4]] },
  { t: 57.4, bg: C.purple, kind: "dots", trans: "wipeL", title: "LE VRAI SECRET", accent: ["SECRET"], el: <Sc.Tresor />, sfx: [[0.3, "impact", 0.4], [0.6, "sparkle", 0.45]] },
  { t: 58.45, bg: C.green, kind: "stripes", trans: "pop", title: "LA LENTEUR", accent: ["LENTEUR"], el: <Sc.Escargot />, sfx: [[0.2, "slide", 0.3]] },
  { t: 59.6, bg: C.orange, kind: "rays", trans: "diag", title: "PLUS TU VAS LENTEMENT", accent: ["LENTEMENT"], el: <Sc.Sablier />, sfx: [[0.2, "whoosh", 0.35]] },
  { t: 61.0, bg: C.blue, kind: "dots", trans: "iris", title: "PLUS TU ES PRÉCIS", accent: ["PRÉCIS"], el: <Sc.Cible />, sfx: [[0.2, "whoosh", 0.4], [0.43, "impact", 0.6]] },
  { t: 62.34, bg: C.pink, kind: "grid", trans: "wipeUp", title: "À L'EXAMEN", el: <Sc.Examen items={["Rétros", "Angles morts", "Clignotant"]} />, sfx: [[0.2, "pop", 0.4], [0.4, "pop", 0.4], [0.6, "pop", 0.4]] },
  { t: 63.18, bg: C.sky, trans: "wipeL", title: "REGARDER AUTOUR DE TOI", el: <StreetRadar /> },
  { t: 64.22, bg: C.yellow, kind: "stripes", trans: "pop", title: "ÇA COMPTE AUTANT…", accent: ["AUTANT…"], accentColor: C.red, el: <Sc.Balance />, sfx: [[0.2, "boing", 0.4]] },
  { t: 65.0, bg: C.sky, trans: "wipeL", title: "…QUE LA MANŒUVRE", el: <StreetRecap /> },
  { t: 65.92, bg: C.green, kind: "grid", trans: "diag", title: "AVANT CHAQUE MOUVEMENT", el: <Sc.Examen items={["Rétro", "Épaule", "Partout"]} />, sfx: [[0.2, "pop", 0.4], [0.4, "pop", 0.4], [0.6, "pop", 0.4]] },
  { t: 67.06, bg: C.purple, kind: "rays", trans: "iris", title: "UN COUP D'ŒIL PARTOUT", accent: ["PARTOUT"], el: <Sc.CoupDoeil />, sfx: [[0.0, "pop", 0.4], [0.3, "pop", 0.4], [0.6, "pop", 0.4], [0.9, "pop", 0.4]] },

  // Fin
  { t: 68.46, bg: INK, kind: "dots", trans: "pop", title: "ET TOI ?", accent: ["TOI"], el: <Sc.EtToi />, sfx: [[0.2, "boing", 0.45]] },
  { t: 69.7, bg: C.red, kind: "stripes", trans: "wipeL", title: "LA MANŒUVRE QUI TE FAIT LE PLUS PEUR ?", size: 74, accent: ["PEUR"], el: <Sc.Peur /> },
  { t: 71.12, bg: C.blue, kind: "rays", trans: "iris", title: "DIS-LE EN COMMENTAIRE", accent: ["COMMENTAIRE"], size: 84, el: <Sc.Commentaire />, sfx: [[0.1, "pop", 0.5], [0.3, "pop", 0.4]] },
  { t: 72.48, bg: C.orange, kind: "grid", trans: "diag", title: "SI TU BLOQUES ENCORE", el: <Sc.Bloque />, sfx: [[0.3, "honk", 0.3]] },
  { t: 73.92, bg: C.purple, kind: "rays", trans: "pop", title: "RAPPELLE-TOI…", el: <Sc.Ampoule />, sfx: [[0.3, "ding", 0.5]] },
];

type BeatX = Beat;

// ------------------------------------------------------------- mixage des bruitages
// Les bruitages restent toujours sous la voix : 3 niveaux (fort = moments clés, moyen, doux),
// baissés encore quand la voix parle, et variantes qui tournent pour ne pas répéter le même son.

/** Gain qui ramène chaque son au même volume perçu (moyenne -15 dB). */
const GAIN: Record<string, number> = { beep: 0.403, blink: 0.501, boing: 0.617, boing2: 0.661, ding: 1.072, ding2: 1.023, honk: 0.327, impact: 0.841, pop: 0.776, pop2: 0.776, pop3: 0.733, slide: 0.372, sparkle: 0.804, swish: 0.282, thump: 0.804, tick: 1.5, tick2: 1.5, whoosh: 1.445, whoosh2: 1.189 };
const TIER = { fort: 0.5, moyen: 0.25, doux: 0.12 };
type Tier = keyof typeof TIER;
/** Passages où la voix parle (transcription). */
const SPEECH: [number, number][] = [[0.00,7.12],[7.46,8.64],[8.98,14.48],[14.82,31.40],[31.84,32.36],[32.68,34.48],[34.86,42.12],[42.50,44.46],[44.88,49.58],[49.94,57.80],[58.48,60.60],[61.06,61.98],[62.34,68.08],[68.46,73.46],[73.92,75.34]];
const speaking = (t: number) => SPEECH.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05);
const vol = (n: string, level: number, t: number, duck: boolean) => (GAIN[n] ?? 1) * level * (duck && speaking(t) ? 0.65 : 1);

const VARIANTS: Record<string, string[]> = {
  pop: ["pop", "pop2", "pop3"],
  tick: ["tick", "tick2"],
  boing: ["boing", "boing2"],
  whoosh: ["whoosh", "whoosh2"],
};
const used: Record<string, number> = {};
const pick = (n: string) => {
  const v = VARIANTS[n];
  if (!v) return n;
  used[n] = (used[n] ?? 0) + 1;
  return v[used[n] % v.length];
};

const SFX_LIST = BEATS.flatMap((b) =>
  (b.sfx ?? []).map(([o, n, v = 0.5]) => {
    const tier: Tier = v >= 0.6 ? "fort" : v >= 0.45 ? "moyen" : "doux";
    let name = pick(n);
    if (n === "impact" && tier !== "fort") name = "thump";
    if (n === "ding" && tier === "doux") name = "ding2";
    if (n === "honk" && tier === "doux") name = "beep";
    return { t: b.t + o, n: name, tier };
  }),
);

/** Petit souffle de transition, seulement quand le plan n'a pas déjà son propre son au début. */
const TRANS_SOUNDS = ["whoosh2", "pop3", "whoosh", "swish", "pop2"];
const TRANSITIONS = BEATS.flatMap((b, i) =>
  i === 0 || (b.sfx ?? []).some(([o]) => o < 0.4) ? [] : [{ t: b.t, n: TRANS_SOUNDS[i % TRANS_SOUNDS.length] }],
);

const STEPS = [8.98, 14.82, 23.72, 34.86, 42.5, 49.94, 56.28];

// ------------------------------------------------------------- transitions

const BeatView: React.FC<{ b: BeatX; i: number; end: number }> = ({ b, i, end }) => {
  const { f } = useB();
  const k = interpolate(f, [0, OV], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const trans = b.trans ?? "iris";
  let style: React.CSSProperties = {};
  const ox = [30, 70, 50, 20, 80][i % 5];
  const oy = [40, 60, 30, 70, 50][i % 5];
  if (trans === "iris") style = { clipPath: `circle(${k * 150}% at ${ox}% ${oy}%)` };
  if (trans === "wipeL") style = { clipPath: `inset(0 0 0 ${(1 - k) * 100}%)` };
  if (trans === "wipeUp") style = { clipPath: `inset(${(1 - k) * 100}% 0 0 0)` };
  if (trans === "diag") style = { clipPath: `polygon(0 0, ${k * 220}% 0, 0 ${k * 220}%)` };
  if (trans === "pop") style = { transform: `scale(${lerp(1.3, 1, k)})`, opacity: Math.min(1, k * 2) };
  // petit « punch » d'échelle à l'entrée du plan
  const punch = 1 + Math.max(0, 1 - f / 10) * 0.04;
  return (
    <AbsoluteFill style={style}>
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        <Bg color={b.bg} kind={b.kind ?? "plain"} />
        {b.el}
        {b.title && <TitleBlock b={b} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TitleBlock: React.FC<{ b: BeatX }> = ({ b }) => {
  return <Title text={b.title!} size={b.size ?? 92} top={b.top ?? 300} accent={b.accent} accentColor={b.accentColor} />;
};

/** Petite pastille « étape n/6 » en bas à gauche pendant le tuto. */
const StepBadge: React.FC = () => {
  const { t, f } = useB();
  if (t < STEPS[0] || t >= STEPS[6]) return null;
  const n = STEPS.filter((s) => t >= s).length;
  const since = t - STEPS[n - 1];
  const pulse = since < 0.5 ? 1 + Math.sin((since / 0.5) * Math.PI) * 0.25 : 1;
  const intro = interpolate(t, [STEPS[0], STEPS[0] + 0.3], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 1360,
        transform: `scale(${pulse * intro}) rotate(${-3 + Math.sin(f / 10)}deg)`,
        transformOrigin: "0% 50%",
        background: "#fff",
        border: `6px solid ${INK}`,
        borderRadius: 999,
        padding: "8px 26px",
        boxShadow: `0 7px 0 ${INK}`,
        fontFamily: ROUND_FONT,
        fontWeight: 700,
        fontSize: 40,
        color: INK,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <span>Étape {n}/6</span>
      <span style={{ display: "flex", gap: 6 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} style={{ width: 16, height: 16, borderRadius: 8, border: `3px solid ${INK}`, background: i < n ? C.red : "#eee" }} />
        ))}
      </span>
    </div>
  );
};

export const Video010: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow }}>
    {BEATS.map((b, i) => {
      const end = i + 1 < BEATS.length ? BEATS[i + 1].t : DURATION_S;
      const from = sec(b.t);
      const dur = sec(end) - from + (i + 1 < BEATS.length ? OV : 0);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`${String(i + 1).padStart(2, "0")} ${b.title ?? "Étape"}`}>
          <BeatCtx.Provider value={{ start: b.t, dur }}>
            <BeatView b={b as BeatX} i={i} end={end} />
          </BeatCtx.Provider>
        </Sequence>
      );
    })}
    <BeatCtx.Provider value={{ start: 0, dur: TOTAL_FRAMES }}>
      <StepBadge />
    </BeatCtx.Provider>

    <Audio src={staticFile("010-voix-off-cartoon/rushes/voix-off-v1.mp3")} />
    <Audio src={A("musique.wav")} volume={0.13} />
    {TRANSITIONS.map(({ t, n }, k) => (
      <Sequence key={"w" + k} from={Math.max(0, sec(t) - 3)} durationInFrames={20} name={n}>
        <Audio src={A(`${n}.wav`)} volume={(f) => vol(n, TIER.doux * 0.8, t + f / FPS, true)} />
      </Sequence>
    ))}
    {SFX_LIST.map(({ t, n, tier }, k) => (
      <Sequence key={"s" + k} from={Math.max(0, sec(t))} durationInFrames={sec(1.6)} name={`${n} (${tier})`}>
        <Audio src={A(`${n}.wav`)} volume={(f) => vol(n, TIER[tier], t + f / FPS, tier !== "fort")} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
