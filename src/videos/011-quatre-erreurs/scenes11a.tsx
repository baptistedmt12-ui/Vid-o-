import React from "react";
import { Battery, BigX, Blob, BoilG, Burst, C, CX, CalPage, Check, Easing, Face, Guy, INK, Label, Star, Stopwatch, Svg, TITLE, Tag, interpolate, lerp, rnd, useS } from "../010-marche-30-jours/cartoon";
import { Body, Cake, Dumbbell, ErrorCard, Fx, P, Sc, Week, mix } from "./kit11";

// Vidéo 011 — de 0 à ~40 s (intro, erreurs 1 et 2).

// ------------------------------------------------------------------ Intro

/** Gâteau « 30 » (début et fin, pour la boucle). */
export const CakeScene: React.FC<{ t: number }> = ({ t }) => {
  const { pop, f } = useS();
  const k = pop(t, 8, 150);
  return (
    <Svg>
      <BoilG>
        <Cake x={CX} y={860} s={1.05} k={k} f={f} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} x={CX + Math.cos(i * 1.3 + f / 12) * 380} y={800 + Math.sin(i * 1.3 + f / 12) * 330} r={30 * k} stroke rot={f * 4} />
        ))}
      </BoilG>
    </Svg>
  );
};

export const A01: React.FC = () => (
  <Sc from={0} to={1.52} bg={C.blue} pattern="rays" trans="none" name="01 plus de 30 ans">
    <CakeScene t={0} />
    <Label text="PLUS DE 30 ANS" t={0.6} y={300} size={110} />
  </Sc>
);

export const A02: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 5) + 1) / 2;
    return (
      <Svg>
        <BoilG>
          <Body pose={mix(P.stand, P.cheer, k)} x={CX} y={1300} s={1.4} shirt={C.green} mood="determined" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={1.52} to={3.02} bg={C.green} pattern="dots" trans="wipeL" name="02 remettre en forme">
      <Inner />
      <Label text="TE REMETTRE" t={1.98} y={300} size={110} />
      <Label text="EN FORME" t={2.4} y={410} size={110} color={C.yellow} rotate={2} anim="slam" />
    </Sc>
  );
};

export const A03: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(3.04, 8, 200);
    const oct = Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return `${300 * Math.cos(a)},${300 * Math.sin(a)}`;
    }).join(" ");
    return (
      <Svg>
        <BoilG>
          <rect x={CX - 18} y={860} width={36} height={500} fill="#9AA0A6" stroke={INK} strokeWidth={8} />
          <g transform={`translate(${CX} 820) scale(${Math.max(0.9, interpolate(k, [0, 1], [2.4, 1]))}) rotate(${Math.sin(f / 4) * 3})`}>
            <polygon points={oct} fill={INK} opacity={0.25} transform="translate(14 16)" />
            <polygon points={oct} fill={C.red} stroke={INK} strokeWidth={16} strokeLinejoin="round" />
            <polygon points={oct} fill="none" stroke={C.white} strokeWidth={10} transform="scale(0.88)" />
            <text y={60} textAnchor="middle" fontFamily={TITLE} fontSize={190} fill={C.white} letterSpacing={6}>
              STOP
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={3.02} to={5.02} bg={C.yellow} pattern="stripes" trans="zoom" name="03 arrête">
      <Inner />
      <Label text="ARRÊTE TOUT DE SUITE" t={3.04} y={300} size={90} />
      <Label text="DE FAIRE ÇA" t={3.94} y={1250} size={110} color={C.white} rotate={-2} anim="drop" />
      <Fx t={3.04} name="stamp" vol={0.25} />
    </Sc>
  );
};

export const A04: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const cols = [C.orange, C.blue, C.pink, C.green, C.purple, C.red, C.teal];
    return (
      <Svg>
        {cols.map((col, i) => {
          const k = pop(5.04 + i * 0.07, 8, 200);
          const x = 120 + i * 115;
          const y = 1050 + (i % 2) * 170;
          return (
            <g key={i} transform={`translate(0 ${(1 - k) * 700})`}>
              <Guy x={x} y={y} s={0.62} mood={i % 3 ? "happy" : "wow"} shirt={col} walk={f * 0.3 + i} flip={i % 2 === 1} />
            </g>
          );
        })}
      </Svg>
    );
  };
  return (
    <Sc from={5.02} to={6.34} bg={C.teal} pattern="checker" trans="slideU" name="04 tout le monde">
      <Inner />
      <Label text="PRESQUE" t={5.04} y={290} size={100} />
      <Label text="TOUT LE MONDE" t={5.4} y={400} size={110} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

export const Badge: React.FC<{ n: number; x: number; y: number; k: number; r?: number; crossed?: number; glow?: boolean }> = ({ n, x, y, k, r = 95, crossed = 0, glow = false }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {glow && <circle r={r * 1.35} fill={C.yellow} opacity={0.5} />}
    <circle r={r} fill={INK} opacity={0.25} transform="translate(8 10)" />
    <circle r={r} fill={C.red} stroke={INK} strokeWidth={10} />
    <text y={r * 0.38} textAnchor="middle" fontFamily={TITLE} fontSize={r * 1.15} fill={C.white}>
      {n}
    </text>
    {crossed > 0 && <BigX x={0} y={0} r={r * 0.95} k={crossed} />}
  </g>
);

export const A05: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <BoilG>
          {[1, 2, 3, 4].map((n, i) => (
            <Badge key={n} n={n} x={CX + ((i % 2) * 2 - 1) * 190} y={760 + Math.floor(i / 2) * 330} k={pop(6.34 + i * 0.1, 8, 210)} r={130} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={6.34} to={8.2} bg={C.purple} pattern="rays" trans="circle" name="05 quatre erreurs">
      <Inner />
      <Label text="CES 4 ERREURS" t={6.4} y={300} size={110} anim="stretch" />
      <Tag text="en reprenant le sport" t={7.24} x={CX} y={1300} bg={C.yellow} rotate={-3} />
    </Sc>
  );
};

export const A06: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(8.22, 8, 160);
    return (
      <Svg>
        <BoilG>
          <g opacity={0.35}>
            {[1, 2, 3].map((n, i) => (
              <Badge key={n} n={n} x={160 + i * 110} y={1240} k={0.5} />
            ))}
          </g>
          <g transform={`rotate(${Math.sin(f / 3) * 5} ${CX} 820)`}>
            <Badge n={4} x={CX} y={820} k={k * (1 + 0.04 * Math.sin(f / 2))} r={220} glow />
          </g>
          <Burst x={CX} y={820} r0={250} r1={380} k={(f % 20) / 20} n={12} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={8.2} to={9.68} bg={C.night} pattern="stars" trans="wipeD" name="06 la dernière">
      <Inner />
      <Label text="ET LA DERNIÈRE..." t={8.24} y={300} size={110} />
    </Sc>
  );
};

export const A07: React.FC = () => {
  const Inner = () => {
    const { lin, f, pop } = useS();
    const th = lin(10.0, 10.7, Easing.in(Easing.quad));
    const sx = lerp(CX - 120, CX + 230, th);
    const sy = 860 - Math.sin(th * Math.PI) * 360 + th * 300;
    const bin = pop(9.7, 9, 180);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX + 230} 1300) scale(${bin})`}>
            <path d="M-120 -260 L120 -260 L95 0 L-95 0 Z" fill="#9AA0A6" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <rect x={-140} y={-290} width={280} height={40} rx={14} fill="#7B8794" stroke={INK} strokeWidth={9} />
            {[-50, 0, 50].map((x) => (
              <line key={x} x1={x} y1={-220} x2={x * 0.8} y2={-40} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
            ))}
          </g>
          <Body pose={mix(P.stand, P.point, Math.min(1, th * 2))} x={CX - 170} y={1300} s={1.1} shirt={C.blue} mood="tired" />
          {th < 0.95 && <Dumbbell x={sx} y={sy} s={0.9} rot={th * 400} />}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={9.68} to={11.72} bg={C.orange} pattern="zigzag" trans="diag" name="07 abandonner">
      <Inner />
      <Label text="CELLE QUI FAIT" t={9.7} y={290} size={95} />
      <Label text="ABANDONNER" t={9.9} y={395} size={120} color={C.yellow} rotate={2} anim="slam" />
      <Tag text="le plus de gens" t={10.7} x={CX - 100} y={1380} bg={C.white} rotate={-3} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Erreur 1

export const E1: React.FC = () => (
  <Sc from={11.72} to={12.82} bg={C.red} pattern="rays" trans="circle" name="Erreur 1">
    <Svg>
      <ErrorCard n={1} t={11.74} style="stamp" />
    </Svg>
    <Fx t={11.76} name="stamp" />
  </Sc>
);

export const A09: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    return (
      <Svg>
        <BoilG>
          <Week
            x={CX + 30}
            w={100}
            y={760}
            on={(i) => pop(13.0 + i * 0.12, 8, 220)}
            icon={(i, k) => (
              <g transform={`translate(0 48) scale(${k * 0.55}) rotate(${Math.sin(f / 2 + i) * 15})`}>
                <Dumbbell x={0} y={0} />
              </g>
            )}
          />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={12.82} to={14.94} bg={C.blue} pattern="dots" trans="wipeR" name="09 tout rattraper">
      <Inner />
      <Label text="TOUT RATTRAPER" t={13.16} y={300} size={110} />
      <Label text="EN 1 SEMAINE" t={14.18} y={1120} size={110} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

export const A10: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    return (
      <Svg>
        {Array.from({ length: 8 }, (_, i) => {
          const y = 700 + i * 80;
          const off = ((f * 60 + i * 97) % 900) - 100;
          return <line key={i} x1={900 - off} y1={y} x2={1100 - off} y2={y} stroke={C.white} strokeWidth={14} strokeLinecap="round" opacity={0.85} />;
        })}
        <BoilG>
          <Guy x={CX - 60} y={1300} s={1.25} walk={f * 0.9} mood="determined" shirt={C.red} lean={14} />
          {Array.from({ length: 5 }, (_, i) => {
            const h = 70 + 40 * Math.sin(f / 1.5 + i);
            const x = CX - 300 - i * 30;
            return <path key={i} d={`M${x - 40} ${1300 - i * 50} Q${x - h} ${1280 - i * 50} ${x - h * 1.6} ${1290 - i * 50} Q${x - h} ${1310 - i * 50} ${x - 40} ${1330 - i * 50} Z`} fill={i % 2 ? C.yellow : C.orange} stroke={INK} strokeWidth={6} />;
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={14.94} to={16.0} bg={C.orange} pattern="stripes" trans="slideL" name="10 à fond">
      <Inner />
      <Label text="TU REPRENDS À FOND" t={14.96} y={300} size={95} anim="slide" />
    </Sc>
  );
};

export const A11: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    return (
      <Svg>
        <BoilG>
          {[0, 1, 2, 3, 4].map((i) => {
            const k = pop(16.0 + i * 0.1, 8, 220);
            return (
              <g key={i} transform={`translate(${CX} ${1150 - i * 120}) scale(${k * 1.9}) rotate(${Math.sin(f / 4 + i) * 6})`}>
                <Dumbbell x={0} y={0} col={[C.red, C.blue, C.green, C.purple, C.orange][i]} />
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={16.0} to={16.96} bg={C.yellow} pattern="rays" trans="wipeU" name="11 5 séances">
      <Inner />
      <Label text="5 SÉANCES D'UN COUP" t={16.02} y={300} size={95} anim="stretch" />
    </Sc>
  );
};

export const A12: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(17.1, 17.7);
    const n = 1 + Math.round(p * 3);
    const k = pop(16.98, 9, 180);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k}) rotate(${(1 - p) * -8})`}>
            <CalPage x={0} y={0} w={460} num={`+${n - 1}`} top="JOURS" color={C.purple} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={16.96} to={18.2} bg={C.teal} pattern="checker" trans="spin" name="12 3 jours après">
      <Inner />
      <Label text="3 JOURS APRÈS" t={17.28} y={300} size={110} />
    </Sc>
  );
};

export const A13: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const shake = Math.sin(f * 2) * 4;
    const k = pop(18.4, 8, 200);
    const spots: [number, number][] = [
      [CX + 40, 760],
      [CX - 30, 1000],
      [CX + 100, 1170],
      [CX - 40, 1220],
    ];
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${shake} 0)`}>
            <Body pose={P.bent} x={CX - 40} y={1320} s={1.5} shirt={C.blue} mood="sad" />
          </g>
          {spots.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${pop(18.4 + i * 0.1, 8, 220) * (1 + 0.1 * Math.sin(f / 2 + i))})`}>
              <Star x={0} y={0} r={60} fill={C.red} stroke rot={i * 20} />
            </g>
          ))}
          <g transform={`translate(${CX + 230} 620) scale(${k}) rotate(15)`}>
            <rect x={-110} y={-40} width={220} height={80} rx={30} fill={C.cream} stroke={INK} strokeWidth={8} />
            <rect x={-40} y={-40} width={80} height={80} fill="#F2D1B3" stroke={INK} strokeWidth={6} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={18.2} to={19.28} bg={C.pink} pattern="zigzag" trans="zoom" name="13 mal partout">
      <Inner />
      <Label text="MAL PARTOUT" t={18.4} y={300} size={120} anim="slam" />
      <Fx t={18.42} name="boing" vol={0.2} />
    </Sc>
  );
};

export const Snail: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const st = 1 + 0.05 * Math.sin(f / 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-200 0 L${160 * st} 0 Q${200 * st} 0 ${200 * st} -40 L${200 * st} -150 Q${200 * st} -200 ${150 * st} -200 Q${110 * st} -200 ${110 * st} -150 L${110 * st} -40 L-200 -40 Q-230 -20 -200 0 Z`} fill="#A3E06B" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <circle cx={-40} cy={-150} r={130} fill={C.orange} stroke={INK} strokeWidth={10} />
      <path d="M-40 -150 m-80 0 a80 80 0 1 1 80 80 a55 55 0 1 1 -40 -60 a30 30 0 1 1 30 30" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <line x1={140 * st} y1={-190} x2={120 * st} y2={-280} stroke={INK} strokeWidth={7} />
      <line x1={175 * st} y1={-190} x2={200 * st} y2={-275} stroke={INK} strokeWidth={7} />
      <circle cx={120 * st} cy={-285} r={14} fill={INK} />
      <circle cx={200 * st} cy={-280} r={14} fill={INK} />
      <path d={`M${135 * st} -110 Q${155 * st} -90 ${180 * st} -110`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const A14: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const x = lerp(250, 560, lin(19.3, 21.1, Easing.linear));
    return (
      <Svg>
        <rect x={0} y={1180} width={1080} height={800} fill="#5BC96B" />
        <line x1={0} y1={1180} x2={1080} y2={1180} stroke={INK} strokeWidth={10} />
        <BoilG>
          <Snail x={x} y={1180} s={1.4} f={f} />
          <g transform="translate(790 640)">
            <Stopwatch x={0} y={0} r={110} prog={(f % 60) / 60} color={C.yellow} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={19.28} to={21.08} bg={C.sky} pattern="plain" trans="wipeL" name="14 besoin de temps">
      <Inner />
      <Label text="TON CORPS A BESOIN" t={19.3} y={300} size={95} />
      <Label text="DE TEMPS" t={20.3} y={1300} size={120} color={C.yellow} rotate={2} anim="drop" />
    </Sc>
  );
};

export const A15: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const days: Record<number, number> = { 0: 21.56, 2: 21.82, 4: 22.06 };
    return (
      <Svg>
        <BoilG>
          <Week
            x={CX + 30}
            w={100}
            y={800}
            on={(i) => (days[i] !== undefined ? pop(days[i], 8, 220) : 0)}
            icon={(i, k) => (
              <g>
                <rect x={-48} y={0} width={96} height={96} rx={16} fill={C.green} opacity={k} />
                <Check x={0} y={50} r={30} k={k} color={C.white} />
              </g>
            )}
          />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={21.08} to={23.0} bg={C.green} pattern="dots" trans="circle" name="15 2 ou 3 séances">
      <Inner />
      <Label text="COMMENCE PAR" t={21.1} y={300} size={100} />
      <Label text="2 OU 3 SÉANCES" t={21.56} y={410} size={110} color={C.yellow} rotate={2} anim="slam" />
      <Tag text="par semaine" t={22.4} x={CX} y={1150} bg={C.white} rotate={-3} />
    </Sc>
  );
};

export const A16: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const k = pop(23.04, 8, 170);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k}) rotate(${Math.sin(f / 4) * 4})`}>
            <circle r={280} fill={INK} opacity={0.25} transform="translate(14 16)" />
            <circle r={280} fill={C.green} stroke={INK} strokeWidth={14} />
            <Check x={0} y={10} r={150} k={lin(23.1, 23.5)} color={C.white} />
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + f / 15;
            return <Star key={i} x={CX + 370 * Math.cos(a)} y={860 + 370 * Math.sin(a)} r={40 * pop(23.96, 8, 200)} stroke rot={f * 5} />;
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={23.0} to={24.82} bg={C.yellow} pattern="rays" trans="spin" name="16 largement suffisant">
      <Inner />
      <Label text="C'EST LARGEMENT" t={23.1} y={300} size={100} />
      <Label text="SUFFISANT" t={23.96} y={1240} size={120} color={C.green} rotate={-2} anim="slam" />
      <Fx t={23.96} name="ding" vol={0.2} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Erreur 2

export const E2: React.FC = () => (
  <Sc from={24.82} to={25.92} bg={C.purple} pattern="stripes" trans="wipeU" name="Erreur 2">
    <Svg>
      <ErrorCard n={2} t={24.84} style="drop" />
    </Svg>
    <Fx t={24.95} name="stamp" />
  </Sc>
);

export const A18: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    return (
      <Svg>
        <BoilG>
          {/* tapis de course */}
          <path d={`M${CX - 330} 1300 L${CX + 300} 1300 L${CX + 330} 1240 L${CX - 300} 1240 Z`} fill="#3B3F52" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          {Array.from({ length: 10 }, (_, i) => {
            const x = CX - 300 + ((i * 70 - f * 12) % 700 + 700) % 700;
            return <line key={i} x1={x} y1={1250} x2={x - 15} y2={1290} stroke="#6B6F80" strokeWidth={6} />;
          })}
          <path d={`M${CX + 280} 1240 L${CX + 200} 820 L${CX + 280} 800`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={CX + 200} y={740} width={150} height={90} rx={16} fill="#14213D" stroke={INK} strokeWidth={8} />
          <text x={CX + 275} y={800} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={C.green}>
            {(12.0 + (f % 30) / 100).toFixed(1)}
          </text>
          <Guy x={CX - 40} y={1250} s={1.15} walk={f * 0.7} mood="tired" shirt={C.red} lean={6} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={25.92} to={27.16} bg={C.orange} pattern="checker" trans="diag" name="18 que du cardio">
      <Inner />
      <Label text="QUE DU CARDIO" t={26.18} y={300} size={120} anim="stretch" />
    </Sc>
  );
};

export const A19: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(27.98, 8, 200);
    return (
      <Svg>
        <BoilG>
          <Guy x={CX - 80} y={1300} s={1.25} walk={f * 0.5} mood="happy" shirt={C.blue} />
          <g transform={`translate(${CX + 230} 700) scale(${k})`}>
            <circle r={110} fill={C.green} stroke={INK} strokeWidth={10} />
            <Check x={0} y={4} r={58} k={k} color={C.white} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={27.16} to={28.44} bg={C.sky} pattern="dots" trans="wipeR" name="19 courir c'est bien">
      <Inner />
      <Label text="COURIR, C'EST BIEN" t={27.2} y={300} size={100} />
    </Sc>
  );
};

export const A20: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(28.46, 9, 170);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 880) scale(${k * 0.85}) translate(${-CX} -880)`}>
            <Cake x={CX} y={880} f={f} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={28.44} to={29.58} bg={C.blue} pattern="rays" trans="circle" name="20 à partir de 30 ans">
      <Inner />
      <Label text="MAIS À PARTIR" t={28.46} y={290} size={100} />
      <Label text="DE 30 ANS" t={29.1} y={400} size={120} color={C.yellow} rotate={2} anim="slam" />
    </Sc>
  );
};

export const A21: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    return (
      <Svg>
        <BoilG>
          {/* canapé */}
          <rect x={CX - 330} y={1040} width={660} height={200} rx={50} fill={C.purple} stroke={INK} strokeWidth={10} />
          <rect x={CX - 290} y={900} width={580} height={180} rx={50} fill="#7C4FE0" stroke={INK} strokeWidth={10} />
          <rect x={CX - 380} y={960} width={110} height={280} rx={50} fill={C.purple} stroke={INK} strokeWidth={10} />
          <rect x={CX + 270} y={960} width={110} height={280} rx={50} fill={C.purple} stroke={INK} strokeWidth={10} />
          <Body pose={P.sit} x={CX - 80} y={1110} s={1.1} shirt={C.orange} mood="tired" />
          {/* télécommande + chips */}
          <rect x={CX + 15} y={900 + Math.sin(f / 5) * 4} width={36} height={90} rx={10} fill={INK} transform={`rotate(-20 ${CX + 30} 940)`} />
          <ellipse cx={CX + 180} cy={1020} rx={80} ry={30} fill={C.yellow} stroke={INK} strokeWidth={8} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={29.58} to={30.68} bg="#7B8794" pattern="dots" trans="slideU" name="21 si tu ne fais rien">
      <Inner />
      <Label text="SI TU NE FAIS RIEN" t={29.6} y={300} size={100} />
    </Sc>
  );
};

export const Bicep: React.FC<{ x: number; y: number; s: number; size: number }> = ({ x, y, s, size }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-260 60 L-40 60 L-20 -150 L60 -170 L80 -110 L30 -80 L40 60 Q60 140 -40 150 L-260 150 Z" fill={C.skin} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <ellipse cx={-110} cy={40} rx={110 * size} ry={85 * size} fill={C.skin} stroke={INK} strokeWidth={10} />
    <path d={`M${-170 * size} ${30} Q${-110} ${-20 * size} ${-50 * size} ${30}`} stroke="#E8A882" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);

export const A22: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const p = lin(30.8, 32.4, Easing.inOut(Easing.cubic));
    const year = Math.round(30 + p * 10);
    return (
      <Svg>
        <BoilG>
          <Bicep x={CX + 120} y={760} s={1.25} size={1.25 - p * 0.6} />
          <g transform={`translate(${CX} 1130)`}>
            {Array.from({ length: 5 }, (_, i) => {
              const h = (220 - i * 38) * Math.min(1, p * 5 - i + 1);
              return h > 0 ? <rect key={i} x={-300 + i * 125} y={-h} width={90} height={h} rx={14} fill={i < 2 ? C.green : i < 4 ? C.orange : C.red} stroke={INK} strokeWidth={7} /> : null;
            })}
            <line x1={-330} y1={0} x2={330} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          </g>
        </BoilG>
        <text x={CX} y={1260} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke">
          {year} ANS
        </text>
      </Svg>
    );
  };
  return (
    <Sc from={30.68} to={32.72} bg={C.pink} pattern="stripes" trans="wipeL" name="22 tu perds du muscle">
      <Inner />
      <Label text="TU PERDS DU MUSCLE" t={30.78} y={300} size={95} />
      <Tag text="chaque année" t={31.84} x={CX} y={1380} bg={C.yellow} rotate={-3} />
    </Sc>
  );
};

export const A23: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${pop(32.74, 9, 180)}) translate(${-CX} -860)`}>
            <Battery x={CX} y={860} w={560} level={1 - lin(32.8, 33.4) * 0.85} mood="tired" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={32.72} to={33.52} bg="#4A3F8C" pattern="dots" trans="zoom" name="23 moins d'énergie">
      <Inner />
      <Label text="MOINS D'ÉNERGIE" t={32.74} y={300} size={110} />
    </Sc>
  );
};

export const A24: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const crack = pop(34.12, 8, 220);
    return (
      <Svg>
        <BoilG>
          {Array.from({ length: 8 }, (_, i) => {
            const y = 560 + i * 90;
            const wob = i === 4 ? Math.sin(f * 1.5) * 8 * crack : 0;
            return (
              <g key={i} transform={`translate(${CX + wob} ${y})`}>
                <rect x={-95} y={-30} width={190} height={60} rx={30} fill={C.white} stroke={INK} strokeWidth={9} />
                <rect x={-30} y={-48} width={60} height={22} rx={8} fill={i === 4 ? C.red : C.cream} stroke={INK} strokeWidth={5} />
              </g>
            );
          })}
          <g opacity={crack}>
            <path d={`M${CX - 70} 905 L${CX - 30} 935 L${CX - 5} 910 L${CX + 30} 940 L${CX + 70} 915`} stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Burst x={CX} y={920} r0={140} r1={230} k={Math.min(0.99, crack)} n={10} color={C.red} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={33.52} to={34.74} bg={C.teal} pattern="checker" trans="blinds" name="24 dos fragile">
      <Inner />
      <Label text="UN DOS" t={33.54} y={300} size={110} />
      <Label text="PLUS FRAGILE" t={34.12} y={1300} size={110} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

export const A25: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const b = lin(35.2, 35.9, Easing.out(Easing.back(2)));
    return (
      <Svg>
        <BoilG>
          <Guy x={CX - 40} y={1300} s={1.45} mood="wow" shirt={C.blue} />
          <g transform={`translate(${CX - 10} 1000)`}>
            <ellipse cx={40 * b} cy={0} rx={70 + 90 * b} ry={95 + 30 * b} fill={C.blue} stroke={INK} strokeWidth={10} />
            <circle cx={60 * b} cy={10} r={8} fill={INK} opacity={b} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={34.74} to={36.08} bg={C.yellow} pattern="zigzag" trans="circle" name="25 ventre">
      <Inner />
      <Label text="UN VENTRE" t={34.94} y={300} size={110} />
      <Label text="QUI S'INSTALLE" t={35.4} y={410} size={100} color={C.orange} rotate={2} anim="stretch" />
      <Fx t={35.3} name="boing" vol={0.2} />
    </Sc>
  );
};

export const A26: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 4) + 1) / 2;
    const pose = mix(P.curlDown, P.curlUp, k);
    return (
      <Svg>
        <BoilG>
          <Body pose={pose} x={CX} y={1300} s={1.45} shirt={C.red} mood="determined" />
          {[pose.lh, pose.rh].map(([x, y], i) => (
            <Dumbbell key={i} x={CX + x * 1.45} y={1300 + y * 1.45} s={0.7} rot={90} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={36.08} to={37.32} bg={C.green} pattern="rays" trans="wipeD" name="26 renforcement">
      <Inner />
      <Label text="AJOUTE DU" t={36.1} y={290} size={100} />
      <Label text="RENFORCEMENT" t={36.5} y={400} size={110} color={C.yellow} rotate={2} anim="slam" />
    </Sc>
  );
};

/** Exercice en boucle entre deux poses. */
const Exo: React.FC<{ a: keyof typeof P; b: keyof typeof P; speed: number; x: number; y: number; s: number; shirt: string; extra?: React.ReactNode }> = ({ a, b, speed, x, y, s, shirt, extra }) => {
  const { f } = useS();
  const k = (Math.sin(f / speed - Math.PI / 2) + 1) / 2;
  return (
    <Svg>
      <rect x={60} y={y} width={840} height={30} rx={15} fill={INK} opacity={0.2} />
      <BoilG>
        <Body pose={mix(P[a], P[b], k)} x={x} y={y} s={s} shirt={shirt} mood="determined" />
        {extra}
      </BoilG>
    </Svg>
  );
};

export const A27: React.FC = () => (
  <Sc from={37.32} to={38.08} bg={C.blue} pattern="dots" trans="slideL" name="27 squats">
    <Exo a="squatUp" b="squatDown" speed={2.5} x={CX - 40} y={1250} s={1.5} shirt={C.orange} />
    <Label text="SQUATS" t={37.34} y={300} size={130} anim="slam" />
  </Sc>
);

export const A28: React.FC = () => (
  <Sc from={38.08} to={38.86} bg={C.orange} pattern="stripes" trans="slideL" name="28 pompes">
    <Exo a="pushUp" b="pushDown" speed={2.2} x={CX - 20} y={1150} s={1.45} shirt={C.blue} />
    <Label text="POMPES" t={38.1} y={300} size={130} anim="slam" />
  </Sc>
);

export const A29: React.FC = () => (
  <Sc from={38.86} to={39.54} bg={C.purple} pattern="checker" trans="slideL" name="29 gainage">
    <Exo a="plank" b="plank" speed={3} x={CX - 20} y={1150} s={1.5} shirt={C.green} />
    <Label text="GAINAGE" t={38.88} y={300} size={130} anim="slam" />
  </Sc>
);

export const A30: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(39.56, 8, 170);
    const sq = (Math.sin(f / 3) + 1) / 2;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 1300) scale(${k}) translate(${-CX} -1300)`}>
            <path d={`M${CX - 380} 820 L${CX} 470 L${CX + 380} 820 Z`} fill={C.red} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
            <rect x={CX - 320} y={800} width={640} height={500} fill={C.cream} stroke={INK} strokeWidth={14} />
            <rect x={CX + 160} y={880} width={110} height={110} fill={C.sky} stroke={INK} strokeWidth={8} />
            <rect x={CX - 280} y={1270} width={560} height={30} fill="#8B5A3C" />
            <Body pose={mix(P.squatUp, P.squatDown, sq)} x={CX - 80} y={1280} s={0.95} shirt={C.orange} mood="happy" />
            <path d={`M${CX + 50} 600 Q${CX + 80} 520 ${CX + 120} 600`} stroke={INK} strokeWidth={0} />
          </g>
          <g transform={`translate(${CX + 200} 520) scale(${pop(39.9, 8, 200)})`}>
            <path d="M0 40 C-60 0 -50 -50 0 -20 C50 -50 60 0 0 40 Z" fill={C.red} stroke={INK} strokeWidth={6} transform="scale(1.6)" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={39.54} to={40.58} bg={C.sky} pattern="rays" trans="circle" name="30 même chez toi">
      <Inner />
      <Label text="MÊME CHEZ TOI" t={39.56} y={300} size={110} />
    </Sc>
  );
};
