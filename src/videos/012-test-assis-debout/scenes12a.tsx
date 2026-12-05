import React from "react";
import { BigX, Blob, BoilG, Burst, C, CX, CalPage, Check, Easing, Face, Guy, INK, Label, Star, Svg, TITLE, Tag, heartPath, interpolate, lerp, rnd, useS } from "../010-marche-30-jours/cartoon";
import { Body, Fx, Sc, mix } from "../011-quatre-erreurs/kit11";
import { P, Phone, Ping, Score, sitPose } from "./kit12";

// Vidéo 012 — de 0 à ~33 s.

const Floor: React.FC<{ y?: number }> = ({ y = 1300 }) => <rect x={60} y={y} width={840} height={26} rx={13} fill={INK} opacity={0.18} />;

// ------------------------------------------------------------------ Accroche

/** Le bonhomme s'assoit (début, et reprise en fin de vidéo pour la boucle). */
export const SitDown: React.FC<{ t0: number; t1: number; phone?: boolean }> = ({ t0, t1, phone }) => {
  const { lin } = useS();
  const k = lin(t0, t1, Easing.inOut(Easing.cubic));
  return (
    <Svg>
      <Floor />
      <BoilG>
        {phone && <Phone x={CX + 280} y={1290} s={0.6} rot={90} />}
        <Body pose={sitPose(k)} x={CX - 20} y={1300} s={1.6} shirt={C.orange} mood={k > 0.9 ? "happy" : "determined"} />
      </BoilG>
    </Svg>
  );
};

export const B01: React.FC = () => (
  <Sc from={0} to={1.08} bg={C.blue} pattern="rays" trans="none" name="01 assieds-toi">
    <SitDown t0={0.05} t1={0.95} phone />
    <Label text="ASSIEDS-TOI PAR TERRE" t={0} y={300} size={95} />
  </Sc>
);

export const B02: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const k = 1 - lin(1.2, 2.2, Easing.inOut(Easing.cubic));
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={sitPose(k)} x={CX - 20} y={1300} s={1.6} shirt={C.orange} mood="determined" />
          <path d={`M${CX + 230} 1150 L${CX + 230} ${lerp(1150, 700, 1 - k)}`} stroke={C.white} strokeWidth={22} strokeLinecap="round" opacity={0.8} />
          <path d={`M${CX + 190} ${lerp(1150, 700, 1 - k) + 40} L${CX + 230} ${lerp(1150, 700, 1 - k)} L${CX + 270} ${lerp(1150, 700, 1 - k) + 40}`} stroke={C.white} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={1.08} to={2.32} bg={C.green} pattern="dots" trans="wipeU" name="02 relève-toi">
      <Inner />
      <Label text="PUIS RELÈVE-TOI" t={1.1} y={300} size={110} />
    </Sc>
  );
};

const Hand: React.FC<{ x: number; y: number; s: number; flip?: boolean }> = ({ x, y, s, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <rect x={-70} y={-40} width={140} height={150} rx={50} fill={C.skin} stroke={INK} strokeWidth={10} />
    {[-48, -16, 16, 48].map((fx, i) => (
      <rect key={i} x={fx - 15} y={-140 + Math.abs(i - 1.5) * 18} width={30} height={120} rx={15} fill={C.skin} stroke={INK} strokeWidth={9} />
    ))}
    <rect x={-120} y={-10} width={70} height={30} rx={15} fill={C.skin} stroke={INK} strokeWidth={9} transform="rotate(-35 -70 0)" />
  </g>
);

export const B03: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const k = pop(2.34, 8, 180);
    const x = pop(2.82, 9, 230);
    return (
      <Svg>
        <BoilG>
          <Hand x={CX - 170} y={880} s={1.4 * k} />
          <Hand x={CX + 170} y={880} s={1.4 * k} flip />
          <BigX x={CX} y={860} r={330} k={x} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={2.32} to={3.3} bg={C.yellow} pattern="stripes" trans="zoom" name="03 sans les mains">
      <Inner />
      <Label text="SANS TES MAINS" t={2.34} y={300} size={120} anim="slam" />
      <Fx t={2.84} name="stamp" />
    </Sc>
  );
};

export const B04: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = (Math.sin(f / 3) + 1) / 2;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={mix(P.stand, P.shrug, 0.6 + 0.4 * k)} x={CX} y={1300} s={1.5} shirt={C.purple} mood="wow" />
          <text x={CX + 250} y={700} textAnchor="middle" fontFamily={TITLE} fontSize={180 * pop(3.4, 8, 200)} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${Math.sin(f / 4) * 10} ${CX + 250} 650)`}>
            ?
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={3.3} to={4.28} bg={C.pink} pattern="checker" trans="wipeL" name="04 ça a l'air bête">
      <Inner />
      <Label text="ÇA A L'AIR BÊTE..." t={3.32} y={300} size={110} />
    </Sc>
  );
};

export const B05: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(4.3, 9, 170);
    const mx = CX + Math.sin(f / 8) * 120;
    const my = 900 + Math.cos(f / 10) * 80;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 880) scale(${k}) rotate(-4)`}>
            <rect x={-260 + 12} y={-330 + 14} width={520} height={660} rx={30} fill={INK} opacity={0.25} />
            <rect x={-260} y={-330} width={520} height={660} rx={30} fill="#C8693B" stroke={INK} strokeWidth={12} />
            <rect x={-220} y={-280} width={440} height={580} rx={14} fill={C.white} stroke={INK} strokeWidth={8} />
            <rect x={-90} y={-360} width={180} height={70} rx={20} fill="#C8CCD6" stroke={INK} strokeWidth={9} />
            <text y={-190} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={INK}>
              LE TEST
            </text>
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={-170} y={-120 + i * 100} width={50} height={50} rx={10} fill={C.white} stroke={INK} strokeWidth={6} />
                <rect x={-95} y={-105 + i * 100} width={250 - i * 30} height={20} rx={10} fill="#D9DDE5" />
              </g>
            ))}
          </g>
          <g transform={`translate(${mx} ${my})`}>
            <circle r={110} fill={C.sky} opacity={0.4} stroke={INK} strokeWidth={14} />
            <line x1={80} y1={80} x2={190} y2={190} stroke={INK} strokeWidth={34} strokeLinecap="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={4.28} to={5.96} bg={C.teal} pattern="dots" trans="circle" name="05 ce petit test">
      <Inner />
      <Label text="MAIS CE PETIT TEST" t={4.3} y={290} size={100} />
      <Label text="EN DIT BEAUCOUP" t={5.04} y={1300} size={100} color={C.yellow} rotate={-2} anim="slide" />
    </Sc>
  );
};

export const B06: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(5.98, 9, 160);
    const beat = 1 + 0.07 * Math.abs(Math.sin(f * 0.25));
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k * beat}) translate(${-CX} -860)`}>
            <path d={heartPath(CX, 870, 280)} fill={INK} opacity={0.25} transform="translate(12 14)" />
            <path d={heartPath(CX, 860, 280)} fill={C.red} stroke={INK} strokeWidth={22} strokeLinejoin="round" />
            <path d={`M${CX - 220} 860 L${CX - 90} 860 L${CX - 50} 760 L${CX} 960 L${CX + 50} 820 L${CX + 80} 860 L${CX + 220} 860`} stroke={C.white} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={5.96} to={6.96} bg={C.pink} pattern="rays" trans="zoom" name="06 espérance de vie">
      <Inner />
      <Label text="TON ESPÉRANCE DE VIE" t={5.98} y={300} size={95} anim="stretch" />
      <Fx t={6.1} name="heart" vol={0.3} />
    </Sc>
  );
};

export const B07: React.FC = () => {
  const Inner = () => {
    const { lin, pop, f } = useS();
    const p = lin(7.9, 8.8, Easing.out(Easing.cubic));
    const v = Math.round(lerp(6, 10, p));
    const k = pop(7.0, 9, 170);
    return (
      <Svg>
        <BoilG>
          <Score x={CX} y={860} v={`${v}`} k={k * (1 + 0.03 * Math.sin(f / 3))} r={240} color={v >= 9 ? C.green : C.orange} />
          <g transform={`translate(${CX + 250} ${700 - p * 60}) scale(${pop(7.94, 8, 200)})`}>
            <circle r={75} fill={C.yellow} stroke={INK} strokeWidth={8} />
            <path d="M0 40 L0 -36 M-30 -6 L0 -38 L30 -6" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={6.96} to={9.26} bg={C.purple} pattern="stripes" trans="wipeR" name="07 améliorer ton score">
      <Inner />
      <Label text="ET À LA FIN..." t={7.0} y={290} size={100} />
      <Label text="AMÉLIORER TON SCORE" t={7.94} y={1210} size={95} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

// ------------------------------------------------------------------ Origine du test

export const B08: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(9.3, 8, 160);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k}) rotate(${Math.sin(f / 4) * 5})`}>
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={-12} y={-380} width={24} height={70} rx={12} fill={C.white} transform={`rotate(${i * 36 + f})`} opacity={0.8} />
            ))}
            <circle cx={0} cy={-40} r={230} fill={INK} opacity={0.25} transform="translate(12 14)" />
            <circle cx={0} cy={-40} r={230} fill={C.yellow} stroke={INK} strokeWidth={14} />
            <rect x={-100} y={170} width={200} height={130} rx={20} fill="#C8CCD6" stroke={INK} strokeWidth={12} />
            <line x1={-100} y1={215} x2={100} y2={215} stroke={INK} strokeWidth={8} />
            <line x1={-100} y1={255} x2={100} y2={255} stroke={INK} strokeWidth={8} />
            <path d="M-60 110 Q-60 20 0 20 Q60 20 60 110" stroke={C.orange} strokeWidth={14} fill="none" />
            <Face x={0} y={-80} s={1.6} mood="happy" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={9.26} to={10.52} bg={C.orange} pattern="rays" trans="circle" name="08 inventé">
      <Inner />
      <Label text="CE TEST A ÉTÉ INVENTÉ" t={9.28} y={290} size={95} />
    </Sc>
  );
};

/** Médecin : bonhomme en blouse blanche avec stéthoscope. */
export const Doctor: React.FC<{ x: number; y: number; s: number; pose?: keyof typeof P; mood?: "happy" | "wow" | "determined" | "calm" }> = ({ x, y, s, pose = "stand", mood = "happy" }) => (
  <g>
    <Body pose={P[pose]} x={x} y={y} s={s} shirt={C.white} mood={mood} />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30 -260 Q-40 -170 0 -165 Q40 -170 30 -260" stroke={INK} strokeWidth={8} fill="none" />
      <circle cx={0} cy={-160} r={16} fill="#C8CCD6" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

const Flag: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) skewY(${Math.sin(f / 5) * 3})`}>
    <line x1={-160} y1={-110} x2={-160} y2={330} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <rect x={-160} y={-110} width={320} height={220} rx={10} fill="#1F9D55" stroke={INK} strokeWidth={9} />
    <path d="M0 -85 L135 0 L0 85 L-135 0 Z" fill={C.yellow} />
    <circle r={52} fill="#2D4EC8" />
    <path d="M-50 -8 Q0 -25 50 10" stroke={C.white} strokeWidth={8} fill="none" />
  </g>
);

export const B09: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform={`translate(0 ${(1 - pop(10.54, 9, 170)) * 700})`}>
            <Doctor x={CX - 120} y={1300} s={1.4} pose="cheer" />
          </g>
          <g transform={`scale(${pop(10.8, 8, 200)})`} style={{ transformOrigin: `${CX + 250}px 700px` }}>
            <Flag x={CX + 250} y={700} s={0.9} f={f} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={10.52} to={11.54} bg={C.sky} pattern="dots" trans="slideL" name="09 médecin brésilien">
      <Inner />
      <Label text="PAR UN MÉDECIN" t={10.54} y={290} size={110} />
      <Label text="BRÉSILIEN" t={10.8} y={400} size={110} color={C.green} rotate={2} anim="slam" />
    </Sc>
  );
};

export const B10: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Doctor x={CX - 60} y={1300} s={1.45} pose="point" mood="determined" />
          <g transform={`translate(${CX + 230} 770) rotate(${8 + Math.sin(f / 4) * 4})`}>
            <rect x={-100} y={-130} width={200} height={260} rx={18} fill="#C8693B" stroke={INK} strokeWidth={9} />
            <rect x={-80} y={-105} width={160} height={215} rx={8} fill={C.white} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={-60} y={-80 + i * 50} width={120 - i * 15} height={16} rx={8} fill="#D9DDE5" />
            ))}
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={11.54} to={13.02} bg={C.yellow} pattern="zigzag" trans="wipeD" name="10 il a demandé">
      <Inner />
      <Label text="IL A DEMANDÉ À..." t={11.56} y={300} size={110} />
    </Sc>
  );
};

export const B11: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const p = lin(13.0, 14.1, Easing.out(Easing.cubic));
    const n = Math.round(p * 2000);
    const cols = [C.orange, C.blue, C.pink, C.green, C.purple, C.red, C.teal, C.yellow];
    const total = 80;
    const shown = Math.floor(p * total);
    return (
      <Svg>
        {Array.from({ length: total }, (_, i) => {
          if (i >= shown) return null;
          const c = i % 10;
          const r = Math.floor(i / 10);
          const x = 140 + c * 78;
          const y = 620 + r * 82;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.sin(f / 3 + i) * 3})`}>
              <rect x={-18} y={4} width={36} height={36} rx={14} fill={cols[i % 8]} stroke={INK} strokeWidth={4} />
              <circle r={20} fill={C.skin} stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
        <text x={CX} y={1380} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.yellow} stroke={INK} strokeWidth={14} paintOrder="stroke">
          {n.toLocaleString("fr-FR")}
        </text>
      </Svg>
    );
  };
  return (
    <Sc from={13.02} to={14.26} bg={C.blue} pattern="checker" trans="circle" name="11 2000 personnes">
      <Inner />
      <Label text="+ DE 2 000 PERSONNES" t={13.04} y={300} size={100} />
    </Sc>
  );
};

export const B12: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const cols = [C.orange, C.blue, C.pink, C.green, C.purple, C.red];
    return (
      <Svg>
        {Array.from({ length: 2 }, (_, r) => (
          <rect key={r} x={60} y={1000 + r * 300} width={840} height={16} rx={8} fill={INK} opacity={0.18} />
        ))}
        <BoilG>
          {cols.map((col, i) => {
            const r = Math.floor(i / 3);
            const c = i % 3;
            const k = (Math.sin(f / 7 - Math.PI / 2 - r * 0.6) + 1) / 2;
            return <Body key={i} pose={sitPose(k)} x={230 + c * 250} y={1000 + r * 300} s={0.72} shirt={col} mood="determined" />;
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={14.26} to={15.94} bg={C.teal} pattern="dots" trans="wipeL" name="12 exactement ce mouvement">
      <Inner />
      <Label text="DE FAIRE CE MOUVEMENT" t={14.28} y={300} size={95} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Les règles

export const B13: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const o = lin(16.0, 16.6, Easing.out(Easing.back(1.4)));
    const h = 620 * o;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 880) rotate(${Math.sin(f / 5) * 2})`}>
            <rect x={-280} y={-h / 2} width={560} height={h} fill={C.cream} stroke={INK} strokeWidth={10} />
            {o > 0.5 &&
              [0, 1, 2].map((i) => (
                <g key={i} opacity={Math.min(1, (o - 0.5) * 3)}>
                  <text x={-210} y={-150 + i * 140} fontFamily={TITLE} fontSize={80} fill={C.red}>
                    {i + 1}.
                  </text>
                  <rect x={-120} y={-185 + i * 140} width={300 - i * 40} height={30} rx={15} fill="#D9C7A8" />
                </g>
              ))}
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(0 ${(d * h) / 2})`}>
                <rect x={-320} y={-40} width={640} height={80} rx={40} fill="#E7D2AE" stroke={INK} strokeWidth={10} />
              </g>
            ))}
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={15.94} to={17.12} bg={C.red} pattern="rays" trans="spin" name="13 les règles">
      <Inner />
      <Label text="LES RÈGLES" t={15.96} y={290} size={120} />
      <Label text="SONT SIMPLES" t={16.32} y={1300} size={100} color={C.yellow} rotate={-2} anim="slide" />
    </Sc>
  );
};

export const B14: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(18.02, 8, 200);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={P.stand} x={CX - 150} y={1300} s={1.5} shirt={C.orange} mood="happy" />
          <Score x={CX + 210} y={780} v="10" k={k * (1 + 0.03 * Math.sin(f / 3))} r={170} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={17.12} to={18.72} bg={C.green} pattern="stripes" trans="wipeU" name="14 debout avec 10 points">
      <Inner />
      <Label text="TU COMMENCES DEBOUT" t={17.14} y={290} size={95} />
      <Label text="AVEC 10 POINTS" t={18.02} y={400} size={100} color={C.yellow} rotate={2} anim="slam" />
      <Fx t={18.04} name="pop" vol={0.22} />
    </Sc>
  );
};

export const B15: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const down = lin(18.8, 19.5, Easing.inOut(Easing.cubic));
    const up = lin(19.7, 20.45, Easing.inOut(Easing.cubic));
    const k = down * (1 - up);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={sitPose(k)} x={CX} y={1300} s={1.6} shirt={C.blue} mood="determined" />
          {[0, 1].map((i) => {
            const on = i === 0 ? down > 0.1 && up < 0.1 : up > 0.1;
            return (
              <g key={i} transform={`translate(${CX + 290} ${760 + i * 140})`} opacity={on ? 1 : 0.3}>
                <circle r={50} fill={C.white} stroke={INK} strokeWidth={8} />
                <path d={i === 0 ? "M0 -26 L0 22 M-20 4 L0 24 L20 4" : "M0 26 L0 -22 M-20 -4 L0 -24 L20 -4"} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={18.72} to={20.54} bg={C.purple} pattern="dots" trans="circle" name="15 assis puis debout">
      <Inner />
      <Label text="TU T'ASSOIS" t={18.74} y={290} size={110} />
      <Label text="PUIS TU TE RELÈVES" t={19.86} y={400} size={95} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

const Contact: React.FC<{ from: number; to: number; pose: keyof typeof P; hit: [number, number]; t: number; label: string; bg: string; trans: "wipeL" | "wipeR" | "slideL" }> = ({ from, to, pose, hit, t, label, bg, trans }) => {
  const Inner = () => {
    const { lin } = useS();
    const k = lin(from, from + 0.35, Easing.out(Easing.cubic));
    const s = 1.6;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={mix(P.floorSit, P[pose], k)} x={CX} y={1300} s={s} shirt={C.orange} mood="wow" />
          <Ping x={CX + hit[0] * s} y={1300 + hit[1] * s} t={t} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={from} to={to} bg={bg} pattern="rays" trans={trans} name={`contact ${label}`}>
      <Inner />
      <Label text={label} t={t} y={300} size={130} anim="slam" />
    </Sc>
  );
};

export const B16: React.FC = () => <Contact from={20.54} to={21.98} pose="handDown" hit={[165, -6]} t={21.4} label="UNE MAIN" bg={C.teal} trans="wipeL" />;
export const B17: React.FC = () => <Contact from={21.98} to={22.44} pose="kneeDown" hit={[-40, -12]} t={22.0} label="UN GENOU" bg={C.blue} trans="slideL" />;
export const B17b: React.FC = () => <Contact from={22.44} to={23.04} pose="elbowDown" hit={[130, -12]} t={22.46} label="UN COUDE" bg={C.pink} trans="wipeR" />;

export const B18: React.FC = () => {
  const Inner = () => {
    const { lin, pop, f, at } = useS();
    const flip = lin(23.3, 23.6);
    const v = f >= at(23.5) ? "9" : "10";
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(1 ${Math.max(0.05, Math.abs(Math.cos(flip * Math.PI)))}) translate(${-CX} -860)`}>
            <Score x={CX} y={860} v={v} r={250} color={v === "9" ? C.orange : C.green} />
          </g>
          <text x={CX + 260} y={640 - lin(23.5, 23.98) * 80} textAnchor="middle" fontFamily={TITLE} fontSize={130 * pop(23.5, 8, 200)} fill={C.red} stroke={INK} strokeWidth={10} paintOrder="stroke">
            −1
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={23.04} to={23.98} bg={C.yellow} pattern="checker" trans="zoom" name="18 -1 point">
      <Inner />
      <Label text="TU PERDS 1 POINT" t={23.06} y={300} size={110} />
      <Fx t={23.5} name="pop" vol={0.2} />
    </Sc>
  );
};

export const B19: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 3.5) + 1) / 2;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={mix(P.wobbleL, P.wobbleR, k)} x={CX} y={1300} s={1.5} shirt={C.green} mood="wow" />
          {[-1, 1].map((d) => (
            <path key={d} d={`M${CX + d * 250} 820 q${d * 30} 40 0 80 q${-d * 30} 40 0 80`} stroke={C.white} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={23.98} to={25.02} bg={C.orange} pattern="zigzag" trans="wipeD" name="19 équilibre">
      <Inner />
      <Label text="SI TU PERDS" t={24.0} y={290} size={110} />
      <Label text="L'ÉQUILIBRE" t={24.52} y={400} size={110} color={C.yellow} rotate={2} anim="stretch" />
    </Sc>
  );
};

export const B20: React.FC = () => {
  const Inner = () => {
    const { pop, at, f, lin } = useS();
    const half = f >= at(25.84);
    const cut = lin(25.6, 25.84);
    return (
      <Svg>
        <BoilG>
          <Score x={CX} y={860} v={half ? "8,5" : "9"} r={250} color={half ? C.orange : C.orange} k={1 + 0.05 * pop(25.84, 8, 200) - 0.05} />
          {!half && (
            <line x1={CX} y1={560} x2={CX} y2={lerp(560, 1160, cut)} stroke={C.white} strokeWidth={16} strokeDasharray="30 20" strokeLinecap="round" />
          )}
          <text x={CX + 260} y={640} textAnchor="middle" fontFamily={TITLE} fontSize={110 * pop(25.84, 8, 200)} fill={C.red} stroke={INK} strokeWidth={10} paintOrder="stroke">
            −0,5
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={25.02} to={26.6} bg={C.sky} pattern="stripes" trans="spin" name="20 demi-point">
      <Inner />
      <Label text="TU PERDS UN DEMI-POINT" t={25.04} y={300} size={90} />
      <Fx t={25.86} name="pop" vol={0.2} />
    </Sc>
  );
};

// ------------------------------------------------------------------ L'étude

export const B21: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const cols = [C.orange, C.blue, C.pink, C.green];
    return (
      <Svg>
        <Floor />
        <BoilG>
          {cols.map((col, i) => (
            <Guy key={i} x={((i * 150 + f * 6) % 560) + 400} y={1300 - (i % 2) * 50} s={0.6} walk={f * 0.4 + i} shirt={col} mood="happy" />
          ))}
          <Doctor x={200} y={1300} s={1.1} pose="stand" mood="determined" />
          <g transform="translate(225 935) scale(0.55)">
            <circle cx={-55} cy={0} r={60} fill={C.sky} stroke={INK} strokeWidth={14} />
            <circle cx={55} cy={0} r={60} fill={C.sky} stroke={INK} strokeWidth={14} />
            <rect x={-12} y={-15} width={24} height={30} fill={INK} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={26.6} to={28.1} bg={C.green} pattern="dots" trans="circle" name="21 il a suivi">
      <Inner />
      <Label text="IL A SUIVI CES PERSONNES" t={26.62} y={300} size={90} />
    </Sc>
  );
};

export const B22: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const p = lin(28.15, 29.6, Easing.inOut(Easing.quad));
    const y = Math.round(lerp(1, 12, p));
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) rotate(${Math.sin(f / 2) * 4})`}>
            <CalPage x={0} y={0} w={480} num={`${y}`} top="ANNÉE" color={C.blue} />
          </g>
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 6) % 18) / 18;
            return (
              <g key={i} opacity={(1 - e) * 0.45 * (e > 0.15 ? 1 : 0)} transform={`translate(${CX + e * 500} ${860 - e * 400}) rotate(${e * 60})`}>
                <rect x={-200} y={-200} width={400} height={420} rx={30} fill={C.white} stroke={INK} strokeWidth={10} />
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={28.1} to={29.7} bg={C.purple} pattern="checker" trans="wipeR" name="22 plusieurs années">
      <Inner />
      <Label text="PENDANT DES ANNÉES" t={28.12} y={300} size={100} />
    </Sc>
  );
};

export const B23: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const o = lin(30.2, 30.9, Easing.out(Easing.cubic));
    const k = pop(29.72, 9, 170);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${k})`}>
            <rect x={-300} y={-140} width={600} height={360} rx={24} fill={INK} opacity={0.25} transform="translate(12 14)" />
            <g transform={`translate(0 ${-o * 260})`}>
              <rect x={-250} y={-200} width={500} height={330} rx={16} fill={C.white} stroke={INK} strokeWidth={8} />
              <text y={-110} textAnchor="middle" fontFamily={TITLE} fontSize={64} fill={INK}>
                RÉSULTATS
              </text>
              {[0, 1, 2].map((i) => (
                <rect key={i} x={-180} y={-70 + i * 50} width={360 - i * 60} height={22} rx={11} fill="#D9DDE5" />
              ))}
            </g>
            <rect x={-300} y={-140} width={600} height={360} rx={24} fill="#F5C76A" stroke={INK} strokeWidth={12} />
            <path d={`M-300 -140 L0 ${60 - o * 380} L300 -140`} fill="#E8B04B" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={29.7} to={31.08} bg={C.night} pattern="stars" trans="zoom" name="23 le résultat">
      <Inner />
      <Label text="ET LE RÉSULTAT..." t={29.72} y={300} size={110} />
    </Sc>
  );
};

export const B24: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const cols = [C.orange, C.blue, C.pink, C.green, C.purple];
    return (
      <Svg>
        <BoilG>
          {cols.map((col, i) => {
            const k = pop(31.1 + i * 0.06, 7, 230);
            const x = 150 + i * 160;
            const y = 1000 + (i % 2) * 140;
            return (
              <g key={i} transform={`translate(${x} ${y - k * 40}) scale(${k})`}>
                <rect x={-60} y={40} width={120} height={150} rx={50} fill={col} stroke={INK} strokeWidth={9} />
                <circle r={72} fill={C.skin} stroke={INK} strokeWidth={9} />
                <Face x={0} y={6} s={0.85} mood="wow" />
                <text y={-95} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.yellow} stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(${Math.sin(f / 2 + i) * 12})`}>
                  !
                </text>
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={31.08} to={32.9} bg={C.yellow} pattern="rays" trans="circle" name="24 surpris tout le monde">
      <Inner />
      <Label text="A SURPRIS" t={31.08} y={290} size={120} anim="slam" />
      <Label text="TOUT LE MONDE" t={31.54} y={405} size={100} color={C.orange} rotate={2} anim="slide" />
      <Fx t={31.12} name="boing" vol={0.18} />
    </Sc>
  );
};
