import React from "react";
import { BigX, Blob, BoilG, Burst, C, CX, CalPage, Check, Easing, Face, Guy, INK, Label, Star, Stopwatch, Svg, TITLE, Tag, interpolate, lerp, rnd, useS } from "../010-marche-30-jours/cartoon";
import { Sneaker } from "../010-marche-30-jours/scenes2";
import { Body, ErrorCard, Fx, P, Sc, mix } from "./kit11";
import { Badge, Bicep, CakeScene } from "./scenes11a";

// Vidéo 011 — de ~40 s à la fin (erreurs 3 et 4, conclusion, boucle).

// ------------------------------------------------------------------ Erreur 3

export const E3: React.FC = () => (
  <Sc from={40.58} to={41.68} bg={C.blue} pattern="rays" trans="spin" name="Erreur 3">
    <Svg>
      <ErrorCard n={3} t={40.6} style="spin" />
    </Svg>
    <Fx t={40.75} name="stamp" />
  </Sc>
);

const Bed: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-380} y={0} width={760} height={150} rx={30} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
    <rect x={-400} y={-150} width={50} height={380} rx={20} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
    <rect x={350} y={-50} width={50} height={280} rx={20} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
    <rect x={-340} y={-70} width={170} height={90} rx={40} fill={C.white} stroke={INK} strokeWidth={9} />
    {children}
    <path d="M-180 -60 Q80 -120 350 -40 L350 40 L-180 40 Z" fill={C.blue} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
  </g>
);

export const A32: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const web = pop(42.0, 10, 120);
    return (
      <Svg>
        <BoilG>
          <Bed x={CX} y={1000} />
          {/* toiles d'araignée : lit oublié */}
          <g opacity={web} stroke={C.white} strokeWidth={5} fill="none">
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={CX - 400} y1={850} x2={CX - 400 + 200 * Math.cos((i * Math.PI) / 8)} y2={850 + 200 * Math.sin((i * Math.PI) / 8)} />
            ))}
            {[60, 120, 180].map((r) => (
              <path key={r} d={Array.from({ length: 5 }, (_, i) => `${i ? "L" : "M"}${CX - 400 + r * Math.cos((i * Math.PI) / 8)} ${850 + r * Math.sin((i * Math.PI) / 8)}`).join(" ")} />
            ))}
          </g>
          <g transform={`translate(${CX - 380 + 60} ${880 + 60 * web + Math.sin(f / 5) * 10})`} opacity={web}>
            <line x1={0} y1={-60 * web} x2={0} y2={0} stroke={C.white} strokeWidth={3} />
            <circle r={18} fill={INK} />
          </g>
          <text x={CX + 140} y={760} textAnchor="middle" fontFamily={TITLE} fontSize={180} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${Math.sin(f / 4) * 10} ${CX + 140} 700)`} opacity={pop(42.44, 8, 200)}>
            ?
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={41.68} to={43.3} bg="#7B8794" pattern="dots" trans="wipeL" name="32 oublier la récup">
      <Inner />
      <Label text="OUBLIER LA" t={41.7} y={290} size={100} />
      <Label text="RÉCUPÉRATION" t={42.44} y={400} size={110} color={C.yellow} rotate={2} anim="slam" />
    </Sc>
  );
};

export const A33: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 3) + 1) / 2;
    return (
      <Svg>
        <BoilG>
          <Body pose={mix(P.stand, P.cheer, k)} x={CX} y={1300} s={1.4} shirt={C.yellow} mood="happy" cap />
          {[0, 1, 2].map((i) => (
            <text key={i} x={CX + 260 + i * 30} y={700 - ((f * 6 + i * 50) % 150)} fontFamily={TITLE} fontSize={80} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={0.9}>
              ♪
            </text>
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={43.3} to={44.26} bg={C.pink} pattern="zigzag" trans="zoom" name="33 à 20 ans">
      <Inner />
      <Label text="À 20 ANS" t={43.32} y={300} size={130} anim="slam" />
    </Sc>
  );
};

export const A34: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(44.28, 9, 170);
    const ok = pop(45.0, 8, 200);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX - 120} 800) scale(${k})`}>
            <circle r={230} fill={INK} opacity={0.25} transform="translate(12 14)" />
            <circle r={230} fill={C.white} stroke={INK} strokeWidth={14} />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={0} y1={-195} x2={0} y2={-170} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${150})`} />
            <line x1={0} y1={0} x2={0} y2={-110} stroke={C.red} strokeWidth={16} strokeLinecap="round" transform={`rotate(${f * 12})`} />
            <circle r={18} fill={INK} />
            <text y={110} textAnchor="middle" fontFamily={TITLE} fontSize={80} fill={INK}>
              5 H
            </text>
          </g>
          <g transform={`translate(${CX + 220} 1080) scale(${ok}) rotate(${Math.sin(f / 4) * 8})`}>
            <rect x={-60} y={-40} width={120} height={150} rx={30} fill={C.skin} stroke={INK} strokeWidth={10} />
            <rect x={-30} y={-150} width={60} height={130} rx={30} fill={C.skin} stroke={INK} strokeWidth={10} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={44.26} to={45.9} bg={C.yellow} pattern="rays" trans="circle" name="34 5 heures">
      <Inner />
      <Label text="TU DORMAIS 5 H" t={44.28} y={300} size={110} />
      <Tag text="et tout allait bien" t={45.0} x={CX - 100} y={1340} bg={C.white} rotate={-3} />
    </Sc>
  );
};

export const A35: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(45.92, 10, 130);
    return (
      <Svg>
        <g transform={`translate(${CX + 230} ${lerp(300, 560, k)})`}>
          <path d="M40 -140 A150 150 0 1 0 40 140 A115 115 0 1 1 40 -140 Z" fill={C.yellow} stroke={INK} strokeWidth={10} />
        </g>
        <BoilG>
          <Bed x={CX} y={1100}>
            <circle cx={-250} cy={-100} r={80} fill={C.skin} stroke={INK} strokeWidth={9} />
            <Face x={-245} y={-95} s={1} mood="sleep" blink={false} />
          </Bed>
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 10) % 30) / 30;
            return (
              <text key={i} x={CX - 200 + e * 80} y={900 - e * 220} fontFamily={TITLE} fontSize={70 + i * 15} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={1 - e}>
                Z
              </text>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={45.9} to={47.64} bg={C.night} pattern="stars" trans="wipeD" name="35 pendant ton sommeil">
      <Inner />
      <Label text="AUJOURD'HUI" t={45.92} y={290} size={100} />
      <Label text="PENDANT TON SOMMEIL" t={46.62} y={400} size={90} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

export const A36: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const fix = lin(48.2, 49.2);
    return (
      <Svg>
        <BoilG>
          <Bicep x={CX + 130} y={880} s={1.3} size={1 + fix * 0.2} />
          {/* pansements qui se posent */}
          {[0, 1].map((i) => {
            const k = pop(48.2 + i * 0.3, 8, 200);
            return (
              <g key={i} transform={`translate(${CX - 20 + i * 120} ${880 - i * 60}) rotate(${-30 + i * 60}) scale(${k})`}>
                <rect x={-80} y={-28} width={160} height={56} rx={26} fill={C.cream} stroke={INK} strokeWidth={7} />
                <rect x={-26} y={-28} width={52} height={56} fill="#F2D1B3" stroke={INK} strokeWidth={5} />
              </g>
            );
          })}
          {/* clé à molette */}
          <g transform={`translate(${CX - 230} 620) rotate(${Math.sin(f / 2) * 25})`}>
            <rect x={-18} y={0} width={36} height={170} rx={16} fill="#C8CCD6" stroke={INK} strokeWidth={8} />
            <path d="M-50 -20 Q-50 -70 0 -70 Q50 -70 50 -20 L22 -20 L22 -50 L-22 -50 L-22 -20 Z" fill="#C8CCD6" stroke={INK} strokeWidth={8} strokeLinejoin="round" transform="translate(0 20)" />
          </g>
          {[0, 1, 2, 3].map((i) => (
            <Star key={i} x={CX + 300 + Math.cos(i * 1.6 + f / 8) * 120} y={700 + Math.sin(i * 1.6 + f / 8) * 120} r={26 * fix} stroke rot={f * 6} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={47.64} to={49.6} bg={C.purple} pattern="dots" trans="circle" name="36 répare tes muscles">
      <Inner />
      <Label text="TON CORPS RÉPARE" t={47.82} y={300} size={100} />
      <Label text="TES MUSCLES" t={48.74} y={1240} size={120} color={C.yellow} rotate={-2} anim="slam" />
      <Fx t={48.3} name="sparkle" vol={0.18} />
    </Sc>
  );
};

export const A37: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(49.7, 50.5);
    const h = lerp(8, 4, p);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${pop(49.62, 9, 180)})`}>
            <text x={0} y={-150} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.white} stroke={INK} strokeWidth={9} paintOrder="stroke">
              SOMMEIL
            </text>
            <rect x={-330} y={-80} width={660} height={160} rx={40} fill={C.white} stroke={INK} strokeWidth={12} />
            <rect x={-310} y={-60} width={620 * (h / 9)} height={120} rx={28} fill={h > 6 ? C.green : C.red} />
            <text x={0} y={34} textAnchor="middle" fontFamily={TITLE} fontSize={100} fill={INK}>
              {h.toFixed(0)} H
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={49.6} to={50.62} bg={C.night} pattern="dots" trans="slideL" name="37 moins tu dors">
      <Inner />
      <Label text="MOINS TU DORS" t={49.62} y={300} size={115} />
    </Sc>
  );
};

export const A38: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(50.8, 51.6, Easing.out(Easing.cubic));
    const x0 = 140;
    const x1 = 820;
    let d = `M${x0} 1150`;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      if (u > p) break;
      const y = 1150 - Math.min(u, 0.45) * 900 + Math.max(0, u - 0.45) * 250 + Math.sin(u * 30) * 15;
      d += ` L${x0 + (x1 - x0) * u} ${y}`;
    }
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${pop(50.64, 9, 180)}) translate(${-CX} -900)`}>
            <rect x={90 + 14} y={560 + 16} width={790} height={680} rx={40} fill={INK} opacity={0.25} />
            <rect x={90} y={560} width={790} height={680} rx={40} fill={C.white} stroke={INK} strokeWidth={12} />
            <line x1={x0} y1={1170} x2={x1} y2={1170} stroke={INK} strokeWidth={8} />
            <line x1={x0} y1={1170} x2={x0} y2={620} stroke={INK} strokeWidth={8} />
            <path d={d} stroke={C.red} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={50.62} to={51.78} bg={C.orange} pattern="stripes" trans="wipeU" name="38 moins tu progresses">
      <Inner />
      <Label text="MOINS TU PROGRESSES" t={50.64} y={300} size={95} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Erreur 4

export const E4: React.FC = () => (
  <Sc from={51.78} to={53.2} bg={C.red} pattern="rays" trans="zoom" name="Erreur 4">
    <Svg>
      <ErrorCard n={4} t={52.22} style="zoom" />
    </Svg>
    <Label text="LA DERNIÈRE" t={51.8} y={300} size={110} />
    <Fx t={52.25} name="stamp" />
  </Sc>
);

export const A40: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const flash = Math.floor(f / 4) % 2 === 0;
    const k = pop(53.22, 8, 200);
    return (
      <Svg>
        <rect width={1080} height={1920} fill={C.red} opacity={flash ? 0.25 : 0} />
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${k}) rotate(${Math.sin(f) * 3})`}>
            <path d="M0 -300 L320 250 L-320 250 Z" fill={INK} opacity={0.25} transform="translate(14 16)" />
            <path d="M0 -300 L320 250 L-320 250 Z" fill={flash ? C.yellow : C.orange} stroke={INK} strokeWidth={22} strokeLinejoin="round" />
            <rect x={-28} y={-140} width={56} height={240} rx={28} fill={INK} />
            <circle cx={0} cy={175} r={34} fill={INK} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={53.2} to={54.14} bg={C.night} pattern="stripes" trans="circle" name="40 la plus grave">
      <Inner />
      <Label text="LA PLUS GRAVE" t={53.22} y={300} size={120} anim="slam" />
    </Sc>
  );
};

export const A41: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const look = Math.floor(f / 12) % 2;
    return (
      <Svg>
        <BoilG>
          <rect x={CX - 300} y={1130} width={600} height={40} rx={20} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <rect x={CX - 270} y={1170} width={30} height={130} fill="#8B5A3C" stroke={INK} strokeWidth={6} />
          <rect x={CX + 240} y={1170} width={30} height={130} fill="#8B5A3C" stroke={INK} strokeWidth={6} />
          <Body pose={mix(P.sit, P.point, 0)} x={CX - 60} y={1200} s={1.2} shirt={C.teal} mood={look ? "tired" : "calm"} />
          <g transform={`translate(${CX + 250} 640)`}>
            <Stopwatch x={0} y={0} r={130} prog={(f % 90) / 90} color={C.orange} />
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={CX - 220 + i * 50} cy={680} r={16} fill={C.white} stroke={INK} strokeWidth={5} opacity={(Math.floor(f / 6) % 4) > i ? 1 : 0.2} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={54.14} to={55.22} bg={C.sky} pattern="dots" trans="wipeR" name="41 attendre">
      <Inner />
      <Label text="ATTENDRE" t={54.16} y={290} size={110} />
      <Label text="LE BON MOMENT" t={54.78} y={400} size={100} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

export const A42: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(55.24, 8, 170);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k}) rotate(${Math.sin(f / 5) * 4})`}>
            <CalPage x={0} y={0} w={520} num="1ER" top="LUNDI" color={C.blue} />
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} x={CX + Math.cos(i * 1.25 + f / 10) * 360} y={860 + Math.sin(i * 1.25 + f / 10) * 360} r={34 * pop(55.96, 8, 200)} stroke rot={f * 5} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={55.22} to={56.62} bg={C.yellow} pattern="rays" trans="spin" name="42 un lundi parfait">
      <Inner />
      <Label text="UN LUNDI PARFAIT" t={55.24} y={290} size={105} />
    </Sc>
  );
};

export const A43: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(56.64, 8, 170);
    return (
      <Svg>
        <rect x={0} y={1080} width={1080} height={900} fill="#F6D58E" />
        <path d={`M0 1080 Q270 ${1050 + Math.sin(f / 5) * 15} 540 1080 T1080 1080 L1080 980 L0 980 Z`} fill="#3DA5FF" />
        <BoilG>
          <g transform={`translate(${CX - 120} 1200) scale(${k})`}>
            <line x1={0} y1={0} x2={30} y2={-480} stroke={INK} strokeWidth={14} />
            <path d="M-260 -380 Q30 -620 320 -380 Z" fill={C.red} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <path d="M-260 -380 Q-120 -440 -60 -380 Q30 -460 120 -380 Q200 -440 320 -380" fill="none" stroke={INK} strokeWidth={8} />
          </g>
          <g transform={`translate(${CX + 230} ${1250 - pop(56.74, 8, 200) * 40})`}>
            <rect x={-110} y={-200} width={220} height={200} rx={24} fill={C.orange} stroke={INK} strokeWidth={10} />
            <path d="M-40 -200 L-40 -250 L40 -250 L40 -200" stroke={INK} strokeWidth={12} fill="none" />
            <rect x={-110} y={-120} width={220} height={24} fill={INK} opacity={0.3} />
          </g>
          <g transform={`translate(${CX + 260} 560) rotate(${f * 2})`}>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={-10} y={-150} width={20} height={44} rx={10} fill={C.yellow} stroke={INK} strokeWidth={5} transform={`rotate(${i * 45})`} />
            ))}
            <circle r={90} fill={C.yellow} stroke={INK} strokeWidth={8} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={56.62} to={57.72} bg={C.sky} pattern="plain" trans="wipeL" name="43 fin des vacances">
      <Inner />
      <Label text="LA FIN DES VACANCES" t={56.64} y={290} size={95} />
    </Sc>
  );
};

export const A44: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(57.74, 9, 170);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k})`}>
            <circle r={300} fill={INK} opacity={0.25} transform="translate(14 16)" />
            <circle r={300} fill={C.white} stroke={INK} strokeWidth={16} />
            {Array.from({ length: 12 }, (_, i) => (
              <text key={i} x={240 * Math.sin((i * Math.PI) / 6 + f / 10)} y={240 * -Math.cos((i * Math.PI) / 6 + f / 10) + 20} textAnchor="middle" fontFamily={TITLE} fontSize={50} fill={INK} opacity={0.6}>
                ?
              </text>
            ))}
            <line x1={0} y1={0} x2={0} y2={-200} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${f * 25})`} />
            <line x1={0} y1={0} x2={0} y2={-140} stroke={C.red} strokeWidth={16} strokeLinecap="round" transform={`rotate(${-f * 9})`} />
            <circle r={20} fill={INK} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={57.72} to={59.46} bg={C.purple} pattern="zigzag" trans="circle" name="44 quand t'auras le temps">
      <Inner />
      <Label text="LE JOUR OÙ T'AURAS" t={57.74} y={290} size={95} />
      <Label text="PLUS DE TEMPS" t={58.52} y={1250} size={110} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

export const A45: React.FC = () => {
  const Inner = () => {
    const { f, at, pop } = useS();
    const st = pop(60.56, 9, 230);
    const days = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
    const stopped = f >= at(60.56);
    const idx = stopped ? 0 : Math.floor(f / 3) % 7;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) rotate(${stopped ? 0 : Math.sin(f) * 3})`}>
            <CalPage x={0} y={0} w={500} num={days[idx]} top="UN JOUR..." color={C.teal} />
          </g>
          {st > 0.01 && (
            <g transform={`translate(${CX} 880) rotate(-14) scale(${Math.max(0.9, interpolate(st, [0, 1], [2.2, 1]))})`} opacity={Math.min(1, st * 3)}>
              <rect x={-300} y={-95} width={600} height={190} rx={20} fill={C.white} opacity={0.85} stroke={C.red} strokeWidth={18} />
              <text y={60} textAnchor="middle" fontFamily={TITLE} fontSize={170} fill={C.red} letterSpacing={10}>
                JAMAIS
              </text>
            </g>
          )}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={59.46} to={61.48} bg={C.night} pattern="stars" trans="wipeD" name="45 n'arrive jamais">
      <Inner />
      <Label text="CE JOUR-LÀ" t={59.48} y={290} size={110} />
      <Label text="N'ARRIVE JAMAIS" t={60.12} y={400} size={100} color={C.yellow} rotate={2} anim="slide" />
      <Fx t={60.56} name="stamp" />
    </Sc>
  );
};

// ------------------------------------------------------------------ Conclusion

export const A46: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(61.5, 9, 170);
    const x = pop(63.14, 9, 220);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(0 ${(1 - k) * 600})`}>
            {[
              [CX, 1080, 260, C.yellow, "1"],
              [CX - 260, 1160, 180, "#C8CCD6", "2"],
              [CX + 260, 1200, 140, C.orange, "3"],
            ].map(([px, py, h, col, n], i) => (
              <g key={i}>
                <rect x={(px as number) - 120} y={py as number} width={240} height={h as number} fill={col as string} stroke={INK} strokeWidth={10} />
                <text x={px as number} y={(py as number) + 110} textAnchor="middle" fontFamily={TITLE} fontSize={100} fill={INK}>
                  {n}
                </text>
              </g>
            ))}
            <Guy x={CX} y={1085} s={0.95} mood="happy" shirt={C.green} armsUp={0.8 + 0.2 * Math.sin(f / 3)} />
          </g>
          <g transform={`translate(${CX + 250} 620) scale(${x})`}>
            <rect x={-150} y={-55} width={300} height={110} rx={24} fill={C.white} stroke={INK} strokeWidth={8} />
            <text y={22} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={INK}>
              MOTIVATION
            </text>
            <BigX x={0} y={0} r={140} k={x} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={61.48} to={63.78} bg={C.blue} pattern="rays" trans="circle" name="46 ceux qui réussissent">
      <Inner />
      <Label text="CEUX QUI RÉUSSISSENT" t={61.5} y={290} size={95} />
      <Tag text="pas les plus motivés" t={62.58} x={CX - 60} y={1390} bg={C.yellow} rotate={-3} />
    </Sc>
  );
};

export const A47: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const g = lin(64.4, 65.1, Easing.out(Easing.back(1.5)));
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 1250)`}>
            <path d="M-170 0 L170 0 L130 200 L-130 200 Z" fill="#C8693B" stroke={INK} strokeWidth={10} strokeLinejoin="round" transform="translate(0 -40)" />
            <rect x={-190} y={-60} width={380} height={50} rx={14} fill="#D97C4A" stroke={INK} strokeWidth={10} />
            <path d={`M0 -60 Q${8 * Math.sin(f / 6)} ${-60 - 200 * g} 0 ${-60 - 260 * g}`} stroke="#3BA55C" strokeWidth={18} fill="none" strokeLinecap="round" />
            <g transform={`translate(0 ${-60 - 230 * g}) scale(${g}) rotate(${Math.sin(f / 6) * 6})`}>
              <path d="M0 0 Q-110 -40 -150 30 Q-60 70 0 0 Z" fill={C.green} stroke={INK} strokeWidth={8} />
              <path d="M0 0 Q110 -60 160 10 Q70 60 0 0 Z" fill={C.green} stroke={INK} strokeWidth={8} />
            </g>
            <g transform={`translate(0 -60) scale(${g * 0.8})`}>
              <Face x={0} y={-140} s={0.7} mood="happy" />
            </g>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={63.78} to={65.14} bg={C.yellow} pattern="dots" trans="wipeU" name="47 commencent petit">
      <Inner />
      <Label text="CEUX QUI" t={63.8} y={290} size={100} />
      <Label text="COMMENCENT PETIT" t={64.42} y={400} size={105} color={C.green} rotate={2} anim="slam" />
    </Sc>
  );
};

export const A48: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const day = 1 + Math.floor(lin(65.2, 67.0, Easing.linear) * 99);
    return (
      <Svg>
        <rect x={0} y={1100} width={1080} height={900} fill="#5BC96B" />
        <path d="M-50 1300 Q540 1180 1130 1300 L1130 1400 Q540 1280 -50 1400 Z" fill="#E9D8C4" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 5 }, (_, i) => {
          const x = ((i * 260 - f * 10) % 1300 + 1300) % 1300 - 100;
          return (
            <g key={i} transform={`translate(${x} 1090)`}>
              <rect x={-12} y={-80} width={24} height={80} fill="#8B5A3C" stroke={INK} strokeWidth={5} />
              <Blob circles={[[0, -120, 60], [-40, -90, 45], [40, -90, 45]]} fill="#3BA55C" sw={6} />
            </g>
          );
        })}
        <BoilG>
          <Guy x={CX - 40} y={1320} s={1.1} walk={f * 0.4} mood="determined" shirt={C.orange} />
          <g transform={`translate(${CX + 230} 640)`}>
            <rect x={-130} y={-70} width={260} height={140} rx={30} fill={C.white} stroke={INK} strokeWidth={9} />
            <text y={30} textAnchor="middle" fontFamily={TITLE} fontSize={80} fill={INK}>
              JOUR {day}
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={65.14} to={67.02} bg={C.sky} pattern="plain" trans="slideL" name="48 ne s'arrêtent pas">
      <Inner />
      <Label text="ET QUI NE S'ARRÊTENT PAS" t={65.46} y={290} size={85} />
    </Sc>
  );
};

export const A49: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    const k = pop(67.04, 8, 170);
    const p = lin(67.1, 67.9, Easing.out(Easing.cubic));
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(${k}) translate(${-CX} -860)`}>
            <Stopwatch x={CX} y={860} r={260} prog={p / 6} label={`${Math.round(p * 10)} MIN`} color={C.green} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={67.02} to={68.1} bg={C.green} pattern="rays" trans="zoom" name="49 10 minutes">
      <Inner />
      <Label text="10 MINUTES" t={67.04} y={290} size={110} />
      <Label text="AUJOURD'HUI" t={67.38} y={1240} size={110} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

export const A50: React.FC = () => {
  const Inner = () => {
    const { lin, f, pop } = useS();
    const tilt = lin(68.3, 69.0, Easing.out(Easing.back(2))) * 18;
    const k = pop(68.12, 9, 170);
    const ly = Math.sin((tilt * Math.PI) / 180) * 300;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 1000) scale(${k})`}>
            <path d="M-60 330 L60 330 L20 0 L-20 0 Z" fill="#8B5A3C" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <rect x={-180} y={320} width={360} height={40} rx={16} fill="#8B5A3C" stroke={INK} strokeWidth={9} />
            <g transform={`rotate(${-tilt})`}>
              <rect x={-330} y={-14} width={660} height={28} rx={14} fill="#C8CCD6" stroke={INK} strokeWidth={8} />
            </g>
            <circle r={26} fill={C.yellow} stroke={INK} strokeWidth={8} />
            {/* plateau gauche : 10 min (lourd, en bas) */}
            <g transform={`translate(-300 ${ly})`}>
              <line x1={0} y1={0} x2={0} y2={120} stroke={INK} strokeWidth={6} />
              <path d="M-130 120 L130 120 Q100 190 0 190 Q-100 190 -130 120 Z" fill={C.yellow} stroke={INK} strokeWidth={8} />
              <g transform="translate(0 30)">
                <Stopwatch x={0} y={0} r={80} prog={1 / 6} color={C.green} label="10" />
              </g>
            </g>
            {/* plateau droit : 1 h « jamais » (fantôme, léger, en haut) */}
            <g transform={`translate(300 ${-ly})`}>
              <line x1={0} y1={0} x2={0} y2={120} stroke={INK} strokeWidth={6} />
              <path d="M-130 120 L130 120 Q100 190 0 190 Q-100 190 -130 120 Z" fill={C.yellow} stroke={INK} strokeWidth={8} />
              <g transform="translate(0 30)" opacity={0.35 + 0.15 * Math.sin(f / 3)}>
                <Stopwatch x={0} y={0} r={80} prog={1} color="#C8CCD6" label="1 H" />
              </g>
            </g>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={68.1} to={70.14} bg={C.teal} pattern="checker" trans="circle" name="50 valent mieux">
      <Inner />
      <Label text="VALENT MIEUX" t={68.12} y={290} size={110} />
      <Label text="QU'UNE HEURE JAMAIS" t={68.8} y={400} size={90} color={C.yellow} rotate={2} anim="slide" />
      <Fx t={69.0} name="ding" vol={0.2} />
    </Sc>
  );
};

export const A51: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(70.16, 8, 170);
    const arrow = pop(70.76, 9, 200);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX - 20} 860) scale(${k})`}>
            <path d="M-330 -200 Q-330 -260 -270 -260 L270 -260 Q330 -260 330 -200 L330 140 Q330 200 270 200 L-60 200 L-180 310 L-160 200 L-270 200 Q-330 200 -330 140 Z" fill={INK} opacity={0.3} transform="translate(14 16)" />
            <path d="M-330 -200 Q-330 -260 -270 -260 L270 -260 Q330 -260 330 -200 L330 140 Q330 200 270 200 L-60 200 L-180 310 L-160 200 L-270 200 Q-330 200 -330 140 Z" fill={C.white} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={-130 + i * 130} cy={-30 - Math.max(0, Math.sin(f / 3 - i * 0.9)) * 40} r={44} fill={[C.orange, C.pink, C.blue][i]} stroke={INK} strokeWidth={8} />
            ))}
          </g>
        </BoilG>
        <g transform={`translate(${lerp(600, 760, arrow)} 1210) rotate(-25) scale(${arrow})`} opacity={arrow}>
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={C.yellow} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    );
  };
  return (
    <Sc from={70.14} to={71.24} bg={C.orange} pattern="dots" trans="zoom" name="51 dis-moi en commentaire">
      <Inner />
      <Label text="DIS-MOI" t={70.16} y={290} size={120} anim="slam" />
      <Label text="EN COMMENTAIRE" t={70.76} y={1250} size={90} color={C.yellow} rotate={-2} anim="slide" />
    </Sc>
  );
};

export const A52: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const p = lin(71.4, 72.6, Easing.linear);
    const sel = Math.floor(p * 8) % 4;
    return (
      <Svg>
        <BoilG>
          {[1, 2, 3, 4].map((n, i) => {
            const x = CX + ((i % 2) * 2 - 1) * 190;
            const y = 760 + Math.floor(i / 2) * 330;
            const on = sel === i;
            return (
              <g key={n}>
                <Badge n={n} x={x} y={y} k={pop(71.26 + i * 0.08, 8, 220) * (on ? 1.15 : 0.95)} r={130} glow={on} />
              </g>
            );
          })}
          {/* curseur main */}
          {(() => {
            const x = CX + ((sel % 2) * 2 - 1) * 190 + 80;
            const y = 760 + Math.floor(sel / 2) * 330 + 90;
            return (
              <g transform={`translate(${x} ${y + Math.sin(f / 2) * 6}) rotate(-20)`}>
                <rect x={-18} y={-90} width={36} height={100} rx={18} fill={C.white} stroke={INK} strokeWidth={7} />
                <rect x={-40} y={-10} width={90} height={90} rx={30} fill={C.white} stroke={INK} strokeWidth={7} />
              </g>
            );
          })()}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={71.24} to={72.96} bg={C.purple} pattern="rays" trans="wipeL" name="52 laquelle">
      <Inner />
      <Label text="LAQUELLE TU FAIS ?" t={71.26} y={300} size={105} />
    </Sc>
  );
};

export const A53: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(73.4, 9, 180);
    return (
      <Svg>
        <BoilG>
          <Body pose={mix(P.stand, P.point, k)} x={CX - 230} y={1300} s={1.1} shirt={C.orange} mood="happy" />
          <Guy x={CX + 200} y={1300} s={1.1} mood={k > 0.5 ? "wow" : "tired"} shirt={C.blue} flip />
          <g transform={`translate(${CX + 220} 650) scale(${pop(74.4, 8, 200)})`}>
            <Blob circles={[[0, 0, 70], [60, -10, 55], [-55, 10, 50]]} fill={C.white} sw={7} />
            <text y={30} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.red}>
              !
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={72.96} to={75.14} bg={C.green} pattern="dots" trans="circle" name="53 tu connais quelqu'un">
      <Inner />
      <Label text="TU CONNAIS QUELQU'UN" t={73.38} y={290} size={90} />
      <Label text="QUI VEUT S'Y REMETTRE ?" t={74.16} y={395} size={80} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

export const A54: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const p = lin(75.2, 76.0, Easing.inOut(Easing.cubic));
    const x = lerp(150, 980, p);
    const y = 1150 - Math.sin(p * Math.PI) * 400 - p * 200;
    return (
      <Svg>
        <path d={`M150 1150 Q${(150 + x) / 2} ${y - 250} ${x} ${y}`} stroke={C.white} strokeWidth={8} strokeDasharray="20 18" fill="none" opacity={0.8} />
        <BoilG>
          <g transform={`translate(${x} ${y}) rotate(${-20 + p * 10}) scale(1.6)`}>
            <path d="M-110 20 L120 -60 L20 70 Z" fill={C.white} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d="M-110 20 L120 -60 L-20 40 L-30 90 Z" fill="#E2E8F0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={75.14} to={76.1} bg={C.blue} pattern="stripes" trans="wipeR" name="54 envoie-lui">
      <Inner />
      <Label text="ENVOIE-LUI" t={75.16} y={290} size={120} anim="slam" />
      <Label text="CETTE VIDÉO" t={75.46} y={400} size={100} color={C.yellow} rotate={2} anim="slide" />
      <Fx t={75.2} name="whoosh" vol={0.2} />
    </Sc>
  );
};

export const A55: React.FC = () => (
  <Sc from={76.1} to={79.0} bg={C.blue} pattern="rays" trans="zoom" name="55 boucle">
    <CakeScene t={76.12} />
    <Label text="PLUS DE 30 ANS..." t={76.78} y={300} size={110} />
  </Sc>
);
