import React from "react";
import { BigX, Blob, BoilG, Burst, C, CX, Check, Confetti, Easing, Face, Guy, INK, Label, Star, Svg, TITLE, Tag, heartPath, interpolate, lerp, useS } from "../010-marche-30-jours/cartoon";
import { Body, Fx, Sc, Week, mix } from "../011-quatre-erreurs/kit11";
import { P, Phone, Score, sitPose } from "./kit12";
import { SitDown } from "./scenes12a";

// Vidéo 012 — de ~33 s à la fin.

const Floor: React.FC<{ y?: number }> = ({ y = 1300 }) => <rect x={60} y={y} width={840} height={26} rx={13} fill={INK} opacity={0.18} />;

// ------------------------------------------------------------------ Résultats

export const B25: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const vals = ["3", "4", "2,5"];
    return (
      <Svg>
        <BoilG>
          {vals.map((v, i) => (
            <g key={i} transform={`rotate(${(i - 1) * 8 + Math.sin(f / 4 + i) * 3} ${CX} 880)`}>
              <Score x={CX + (i - 1) * 250} y={860 + (i % 2) * 150} v={v} k={pop(33.0 + i * 0.12, 8, 210)} r={140} color={C.red} />
            </g>
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={32.9} to={34.3} bg={C.night} pattern="dots" trans="wipeL" name="25 plus mauvais scores">
      <Inner />
      <Label text="LES PLUS MAUVAIS" t={32.92} y={290} size={105} />
      <Label text="SCORES" t={33.72} y={1250} size={120} color={C.red} rotate={-2} anim="slam" />
    </Sc>
  );
};

export const B26: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const a = lin(34.4, 34.7);
    const b = lin(34.9, 35.6, Easing.out(Easing.cubic));
    const base = 1250;
    return (
      <Svg>
        <BoilG>
          <line x1={140} y1={base} x2={820} y2={base} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <rect x={200} y={base - 120 * a} width={200} height={120 * a} rx={16} fill={C.green} stroke={INK} strokeWidth={10} />
          <rect x={560} y={base - 600 * b} width={200} height={600 * b} rx={16} fill={C.red} stroke={INK} strokeWidth={10} />
          <text x={300} y={base + 70} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke">
            BONS SCORES
          </text>
          <text x={660} y={base + 70} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke">
            MAUVAIS
          </text>
          <g transform={`translate(660 ${base - 600 * b - 90}) scale(${pop(34.88, 8, 210)}) rotate(-8)`}>
            <circle r={95} fill={C.yellow} stroke={INK} strokeWidth={10} />
            <text y={38} textAnchor="middle" fontFamily={TITLE} fontSize={110} fill={INK}>
              ×5
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={34.3} to={36.16} bg={C.pink} pattern="stripes" trans="wipeU" name="26 5 fois plus de risques">
      <Inner />
      <Label text="5 FOIS PLUS DE RISQUES" t={34.88} y={300} size={95} anim="slam" />
      <Fx t={34.9} name="stamp" vol={0.22} />
    </Sc>
  );
};

export const B27: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const sand = lin(36.2, 37.5, Easing.linear);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 860) scale(1.7) rotate(${Math.sin(f / 6) * 4})`}>
            <rect x={-120} y={-200} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
            <rect x={-120} y={166} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
            <path d="M-95 -166 L95 -166 L15 0 L95 166 L-95 166 L-15 0 Z" fill="#E8F4FF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d={`M${-80 * (1 - sand)} ${-150 + sand * 135} L${80 * (1 - sand)} ${-150 + sand * 135} L10 -10 L-10 -10 Z`} fill={C.red} />
            <path d={`M-80 150 L80 150 L${80 - sand * 50} ${150 - sand * 110} L${-80 + sand * 50} ${150 - sand * 110} Z`} fill={C.red} />
            <line x1={0} y1={-10} x2={0} y2={150} stroke={C.red} strokeWidth={6} strokeDasharray="10 10" strokeDashoffset={-f * 5} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={36.16} to={37.6} bg="#4A3F8C" pattern="dots" trans="circle" name="27 années suivantes">
      <Inner />
      <Label text="DANS LES ANNÉES" t={36.46} y={290} size={105} />
      <Label text="SUIVANTES" t={37.0} y={400} size={110} color={C.yellow} rotate={2} anim="drop" />
    </Sc>
  );
};

export const B28: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(38.6, 8, 180);
    return (
      <Svg>
        <BoilG>
          <Score x={CX} y={900} v="10" k={k * (1 + 0.03 * Math.sin(f / 3))} r={260} />
          <g transform={`translate(${CX} ${620 - 30 * k}) scale(${pop(38.8, 8, 200)}) rotate(${Math.sin(f / 4) * 5})`}>
            <path d="M-140 60 L-160 -60 L-80 0 L0 -90 L80 0 L160 -60 L140 60 Z" fill={C.yellow} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            {[-160, 0, 160].map((x, i) => (
              <circle key={i} cx={x} cy={i === 1 ? -95 : -65} r={16} fill={C.red} stroke={INK} strokeWidth={5} />
            ))}
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} x={CX + Math.cos(i * 1.25 + f / 10) * 380} y={900 + Math.sin(i * 1.25 + f / 10) * 380} r={34 * k} stroke rot={f * 5} />
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={37.6} to={40.08} bg={C.green} pattern="rays" trans="spin" name="28 meilleurs scores">
      <Inner />
      <Label text="QUE CEUX QUI AVAIENT" t={37.62} y={290} size={95} />
      <Label text="LES MEILLEURS SCORES" t={38.6} y={1300} size={95} color={C.yellow} rotate={-2} anim="slam" />
    </Sc>
  );
};

// ------------------------------------------------------------------ Pourquoi ?

export const B29: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(40.1, 6, 200);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${k}) rotate(${Math.sin(f / 2) * 8})`}>
            <text y={200} textAnchor="middle" fontFamily={TITLE} fontSize={700} fill={C.yellow} stroke={INK} strokeWidth={22} paintOrder="stroke">
              ?
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={40.08} to={40.88} bg={C.purple} pattern="rays" trans="zoom" name="29 pourquoi">
      <Inner />
      <Label text="POURQUOI" t={40.1} y={290} size={120} />
      <Fx t={40.12} name="boing" vol={0.18} />
    </Sc>
  );
};

const Icon: React.FC<{ kind: "force" | "souplesse" | "equilibre" | "controle"; x: number; y: number; k: number; r?: number }> = ({ kind, x, y, k, r = 95 }) => {
  const col = { force: C.red, souplesse: C.green, equilibre: C.blue, controle: C.purple }[kind];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r} fill={INK} opacity={0.25} transform="translate(8 10)" />
      <circle r={r} fill={col} stroke={INK} strokeWidth={9} />
      {kind === "force" && <path d="M-15 -55 L-40 10 L-5 10 L-20 60 L40 -15 L5 -15 L20 -55 Z" fill={C.yellow} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      {kind === "souplesse" && <path d="M-50 30 Q-50 -50 0 -20 Q50 10 50 -50" stroke={C.white} strokeWidth={16} fill="none" strokeLinecap="round" />}
      {kind === "equilibre" && (
        <g>
          <line x1={-55} y1={0} x2={55} y2={0} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
          <path d="M0 0 L-20 45 L20 45 Z" fill={C.white} />
          <circle cx={-55} cy={-18} r={16} fill={C.yellow} stroke={INK} strokeWidth={5} />
          <circle cx={55} cy={-18} r={16} fill={C.yellow} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {kind === "controle" && (
        <g>
          <rect x={-55} y={0} width={110} height={45} rx={20} fill={C.white} stroke={INK} strokeWidth={6} />
          <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <circle cx={0} cy={-55} r={20} fill={C.red} stroke={INK} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

export const B30: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const kinds = ["force", "souplesse", "equilibre", "controle"] as const;
    const k = (Math.sin(f / 7 - Math.PI / 2) + 1) / 2;
    return (
      <Svg>
        <Floor y={1260} />
        <BoilG>
          <Body pose={sitPose(k)} x={CX} y={1260} s={1.1} shirt={C.orange} mood="determined" />
          {kinds.map((kd, i) => {
            const a = (i / 4) * Math.PI * 2 + f / 20 - Math.PI / 2;
            return <Icon key={kd} kind={kd} x={CX + Math.cos(a) * 330} y={930 + Math.sin(a) * 300} k={pop(42.2 + i * 0.15, 8, 210)} r={85} />;
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={40.88} to={43.72} bg={C.teal} pattern="dots" trans="circle" name="30 demande tout">
      <Inner />
      <Label text="CE MOUVEMENT DEMANDE" t={40.9} y={290} size={90} />
      <Label text="TOUT EN MÊME TEMPS" t={42.18} y={395} size={95} color={C.yellow} rotate={2} anim="slide" />
    </Sc>
  );
};

const Quality: React.FC<{ from: number; to: number; kind: "force" | "souplesse" | "equilibre" | "controle"; title: string; sub: string; bg: string; trans: "wipeL" | "wipeR" | "wipeU" | "slideL"; children: React.ReactNode }> = ({
  from,
  to,
  kind,
  title,
  sub,
  bg,
  trans,
  children,
}) => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          {children}
          <Icon kind={kind} x={CX + 300} y={640} k={pop(from + 0.05, 8, 210)} r={80} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={from} to={to} bg={bg} pattern="rays" trans={trans} name={title}>
      <Inner />
      <Label text={title} t={from + 0.02} y={290} size={115} anim="slam" />
      <Tag text={sub} t={from + 0.3} x={CX - 40} y={1390} bg={C.white} rotate={-3} />
    </Sc>
  );
};

const Squat: React.FC<{ speed: number; s: number; shirt: string; x?: number }> = ({ speed, s, shirt, x = CX - 60 }) => {
  const { f } = useS();
  const k = (Math.sin(f / speed - Math.PI / 2) + 1) / 2;
  return <Body pose={mix(P.squatUp, P.squatDown, k)} x={x} y={1300} s={s} shirt={shirt} mood="determined" />;
};

const Stretch: React.FC = () => {
  const { f } = useS();
  const k = (Math.sin(f / 4) + 1) / 2;
  return <Body pose={mix(P.floorSit, P.butterfly, 0.5 + 0.5 * k)} x={CX - 40} y={1300} s={1.6} shirt={C.green} mood="calm" />;
};

const Balance: React.FC = () => {
  const { f } = useS();
  return (
    <g transform={`rotate(${Math.sin(f / 5) * 4} ${CX - 40} 1300)`}>
      <Body pose={P.oneLeg} x={CX - 40} y={1300} s={1.45} shirt={C.blue} mood="determined" />
    </g>
  );
};

const Control: React.FC = () => {
  const { f } = useS();
  const k = (Math.sin(f / 5) + 1) / 2;
  return (
    <g>
      <Body pose={sitPose(k)} x={CX - 40} y={1300} s={1.3} shirt={C.purple} mood="calm" />
      {[-90, 0, 90].map((dx, i) => (
        <line key={i} x1={CX - 40 + dx} y1={420} x2={CX - 40 + dx * 0.6} y2={1300 - 330 * 1.3 + (1 - k) * 0 + k * 130 * 1.3} stroke={C.white} strokeWidth={4} opacity={0.7} />
      ))}
      <rect x={CX - 190} y={400} width={300} height={30} rx={15} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
    </g>
  );
};

export const B31: React.FC = () => (
  <Quality from={43.72} to={44.84} kind="force" title="FORCE" sub="dans les jambes" bg={C.red} trans="wipeL">
    <Squat speed={3} s={1.5} shirt={C.orange} />
  </Quality>
);
export const B32: React.FC = () => (
  <Quality from={44.84} to={46.34} kind="souplesse" title="SOUPLESSE" sub="dans les hanches" bg={C.green} trans="wipeU">
    <Stretch />
  </Quality>
);
export const B33: React.FC = () => (
  <Quality from={46.34} to={47.22} kind="equilibre" title="ÉQUILIBRE" sub="sur un pied" bg={C.blue} trans="wipeR">
    <Balance />
  </Quality>
);
export const B34: React.FC = () => (
  <Quality from={47.22} to={48.6} kind="controle" title="CONTRÔLE" sub="du corps" bg={C.purple} trans="slideL">
    <Control />
  </Quality>
);

export const B35: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const kinds = ["force", "souplesse", "equilibre", "controle"] as const;
    return (
      <Svg>
        <ellipse cx={CX} cy={1250} rx={300} ry={70} fill={INK} />
        <BoilG>
          {kinds.map((kd, i) => {
            const d = lin(49.3 + i * 0.12, 49.9 + i * 0.12, Easing.in(Easing.quad));
            const x0 = CX + (i - 1.5) * 200;
            return (
              <g key={kd} opacity={1 - d * 0.9}>
                <Icon kind={kd} x={lerp(x0, CX, d)} y={lerp(820, 1250, d)} k={1 - d * 0.7} r={85} />
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={48.6} to={50.0} bg="#7B8794" pattern="dots" trans="circle" name="35 ce qu'on perd">
      <Inner />
      <Label text="C'EST CE QU'ON PERD" t={48.62} y={300} size={100} />
      <Fx t={49.5} name="slide_down" vol={0.18} />
    </Sc>
  );
};

export const B36: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <Svg>
        <BoilG>
          <rect x={CX - 330} y={1060} width={660} height={200} rx={50} fill="#8C6A4F" stroke={INK} strokeWidth={10} />
          <rect x={CX - 290} y={920} width={580} height={180} rx={50} fill="#A47E60" stroke={INK} strokeWidth={10} />
          <Body pose={P.sit} x={CX - 80} y={1130} s={1.1} shirt="#9AA0A6" mood="tired" hair="#D9DDE5" />
          <line x1={CX + 170} y1={900} x2={CX + 210} y2={1260} stroke="#8B5A3C" strokeWidth={18} strokeLinecap="round" />
          <path d={`M${CX + 170} 900 Q${CX + 160} 850 ${CX + 120} 870`} stroke="#8B5A3C" strokeWidth={18} fill="none" strokeLinecap="round" />
          {[0, 1].map((i) => {
            const e = ((f + i * 15) % 30) / 30;
            return (
              <text key={i} x={CX + 50 + e * 40} y={800 - e * 150} fontFamily={TITLE} fontSize={70} fill={C.white} stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - e}>
                Z
              </text>
            );
          })}
          <g transform={`translate(${CX + 240} 620) scale(${pop(50.6, 8, 200)})`}>
            <rect x={-150} y={-50} width={300} height={100} rx={20} fill={C.white} stroke={INK} strokeWidth={8} />
            <text y={20} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={INK}>
              0 PAS
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={50.0} to={51.84} bg={C.orange} pattern="checker" trans="wipeD" name="36 en vieillissant">
      <Inner />
      <Label text="EN VIEILLISSANT" t={50.02} y={290} size={110} />
      <Tag text="quand on ne bouge pas" t={50.6} x={CX - 40} y={1390} bg={C.white} rotate={-3} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Bonne nouvelle & exercices

export const B37: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(51.86, 8, 160);
    return (
      <Svg>
        <g transform={`translate(${CX} 880) rotate(${f * 1.5})`} opacity={k}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 0 L-60 -600 L60 -600 Z" fill={C.white} opacity={0.4} transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <BoilG>
          <Body pose={mix(P.stand, P.cheer, (Math.sin(f / 3) + 1) / 2)} x={CX} y={1300} s={1.45} shirt={C.green} mood="happy" />
        </BoilG>
        <Confetti t={52.1} n={45} />
      </Svg>
    );
  };
  return (
    <Sc from={51.84} to={53.24} bg={C.yellow} pattern="rays" trans="zoom" name="37 bonne nouvelle">
      <Inner />
      <Label text="LA BONNE NOUVELLE" t={51.86} y={300} size={110} anim="slam" />
      <Fx t={52.06} name="tada" vol={0.2} />
    </Sc>
  );
};

export const B38: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const ages: [string, string, boolean, string][] = [
      ["#5B3A29", C.red, true, "20"],
      ["#5B3A29", C.blue, false, "45"],
      ["#D9DDE5", C.purple, false, "70"],
    ];
    return (
      <Svg>
        <Floor />
        <BoilG>
          {ages.map(([hair, shirt, cap, age], i) => {
            const k = pop(53.3 + i * 0.12, 8, 200);
            const x = 210 + i * 270;
            return (
              <g key={i} transform={`translate(0 ${(1 - k) * 600})`}>
                <Body pose={mix(P.stand, P.cheer, (Math.sin(f / 3 + i) + 1) / 2)} x={x} y={1300} s={0.85} shirt={shirt} mood="happy" hair={hair} cap={cap} />
                <text x={x} y={780} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.white} stroke={INK} strokeWidth={8} paintOrder="stroke">
                  {age} ANS
                </text>
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={53.24} to={54.36} bg={C.sky} pattern="dots" trans="wipeL" name="38 à n'importe quel âge">
      <Inner />
      <Label text="À N'IMPORTE QUEL ÂGE" t={53.26} y={300} size={95} />
    </Sc>
  );
};

export const B39: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 4 - Math.PI / 2) + 1) / 2;
    return (
      <Svg>
        <Floor />
        <BoilG>
          {/* chaise */}
          <rect x={CX - 330} y={1060} width={200} height={26} rx={10} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <rect x={CX - 330} y={820} width={26} height={480} rx={10} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <rect x={CX - 160} y={1080} width={26} height={220} rx={10} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <Body pose={mix(P.squatUp, P.chairSit, k)} x={CX - 130} y={1300} s={1.5} shirt={C.orange} mood="determined" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={54.36} to={56.2} bg={C.blue} pattern="stripes" trans="circle" name="39 squats chaise">
      <Inner />
      <Label text="FAIS DES SQUATS" t={54.38} y={300} size={110} />
      <Tag text="même avec une chaise" t={55.2} x={CX} y={1390} bg={C.yellow} rotate={-3} />
    </Sc>
  );
};

export const B40: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = (Math.sin(f / 3 - Math.PI / 2) + 1) / 2;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={mix(P.lungeUp, P.lunge, k)} x={CX} y={1300} s={1.5} shirt={C.pink} mood="determined" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={56.2} to={56.96} bg={C.green} pattern="checker" trans="slideL" name="40 fentes">
      <Inner />
      <Label text="FENTES" t={56.22} y={300} size={140} anim="slam" />
    </Sc>
  );
};

export const B41: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    return (
      <Svg>
        <rect x={60} y={1150} width={840} height={26} rx={13} fill={INK} opacity={0.18} />
        <BoilG>
          <g transform={`translate(0 ${Math.sin(f / 2) * 3})`}>
            <Body pose={P.plank} x={CX - 20} y={1150} s={1.5} shirt={C.teal} mood="determined" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={56.96} to={57.6} bg={C.orange} pattern="stripes" trans="slideL" name="41 gainage">
      <Inner />
      <Label text="GAINAGE" t={56.98} y={300} size={140} anim="slam" />
    </Sc>
  );
};

export const B42: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(57.78, 7, 200);
    return (
      <Svg>
        <rect width={1080} height={1920} fill={INK} opacity={0.55} />
        <path d={`M${CX - 90} -50 L${CX + 90} -50 L${CX + 330} 1300 L${CX - 330} 1300 Z`} fill={C.yellow} opacity={0.2} />
        <ellipse cx={CX} cy={1300} rx={300} ry={50} fill={C.yellow} opacity={0.45} />
        <BoilG>
          <Body pose={P.point} x={CX} y={1300} s={1.45} shirt={C.orange} mood="determined" />
          {[-1, 1].map((d) => (
            <text key={d} x={CX + d * 330} y={760} textAnchor="middle" fontFamily={TITLE} fontSize={190 * k} fill={C.yellow} stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${d * 12 + Math.sin(f / 3) * 4} ${CX + d * 330} 760)`}>
              !
            </text>
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={57.6} to={58.92} bg={C.purple} pattern="plain" trans="spin" name="42 et surtout">
      <Inner />
      <Label text="ET SURTOUT" t={57.76} y={290} size={130} color={C.yellow} anim="slam" />
    </Sc>
  );
};

export const B43: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const days: Record<number, number> = { 0: 59.8, 2: 60.0, 4: 60.2, 6: 60.4 };
    const k = (Math.sin(f / 5 - Math.PI / 2) + 1) / 2;
    return (
      <Svg>
        <BoilG>
          <Week
            x={CX}
            w={110}
            y={620}
            on={(i) => (days[i] !== undefined ? pop(days[i], 8, 220) : 0)}
            icon={(i, kk) => (
              <g>
                <rect x={-47} y={0} width={94} height={94} rx={16} fill={C.green} opacity={kk} />
                <Check x={0} y={48} r={28} k={kk} color={C.white} />
              </g>
            )}
          />
          <rect x={160} y={1300} width={640} height={22} rx={11} fill={INK} opacity={0.18} />
          <Body pose={sitPose(k)} x={CX} y={1300} s={1.05} shirt={C.orange} mood="determined" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={58.92} to={60.98} bg={C.teal} pattern="dots" trans="wipeR" name="43 le test lui-même">
      <Inner />
      <Label text="LE TEST LUI-MÊME" t={58.94} y={300} size={110} />
      <Tag text="plusieurs fois par semaine" t={59.82} x={CX} y={1400} bg={C.yellow} rotate={-3} />
    </Sc>
  );
};

export const B44: React.FC = () => {
  const Inner = () => {
    const { lin, pop, f } = useS();
    const p = lin(61.6, 62.9, Easing.out(Easing.cubic));
    const v = Math.round(lerp(6, 9, p));
    return (
      <Svg>
        <BoilG>
          <Score x={CX} y={860} v={`${v}`} r={250} color={v >= 9 ? C.green : v >= 8 ? C.yellow : C.orange} k={pop(61.0, 9, 170) * (1 + 0.03 * Math.sin(f / 3))} />
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 8) % 24) / 24;
            return (
              <path key={i} d="M0 30 L0 -30 M-24 -6 L0 -32 L24 -6" transform={`translate(${CX + 290} ${980 - e * 300}) scale(1.6)`} stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0 ? 1 - e : 0} />
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={60.98} to={63.6} bg={C.green} pattern="rays" trans="zoom" name="44 ton score remonte">
      <Inner />
      <Label text="EN QUELQUES SEMAINES" t={61.0} y={290} size={95} />
      <Label text="TON SCORE REMONTE" t={62.38} y={1250} size={100} color={C.yellow} rotate={-2} anim="slam" />
      <Fx t={62.9} name="ding" vol={0.18} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Appel à commenter + boucle

export const B45: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(63.62, 8, 170);
    const arrow = pop(64.14, 9, 200);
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
    <Sc from={63.6} to={64.54} bg={C.orange} pattern="dots" trans="circle" name="45 dis-moi en commentaire">
      <Inner />
      <Label text="DIS-MOI" t={63.62} y={290} size={120} anim="slam" />
      <Label text="EN COMMENTAIRE" t={64.14} y={1250} size={90} color={C.yellow} rotate={-2} anim="slide" />
    </Sc>
  );
};

export const B46: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const p = lin(64.6, 65.9, Easing.out(Easing.cubic));
    const opts = ["7", "10", "5", "8,5", "9", "6", "?"];
    const v = p >= 1 ? "?" : opts[Math.floor(p * 18) % opts.length];
    return (
      <Svg>
        <BoilG>
          <Score x={CX} y={860} v={v} r={260} color={C.purple} k={1 + 0.03 * Math.sin(f / 2)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={64.54} to={66.06} bg={C.yellow} pattern="checker" trans="spin" name="46 ton score sur 10">
      <Inner />
      <Label text="TON SCORE SUR 10" t={64.56} y={300} size={110} />
    </Sc>
  );
};

export const B47: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(66.08, 8, 180);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={P.heart} x={CX} y={1300} s={1.5} shirt={C.blue} mood="calm" />
          <ellipse cx={CX} cy={1300 - 420 * 1.5 + Math.sin(f / 4) * 6} rx={80} ry={22} fill="none" stroke={C.yellow} strokeWidth={14} opacity={k} />
          <path d={heartPath(CX - 25, 1300 - 225 * 1.5, 40 * k)} fill={C.red} stroke={INK} strokeWidth={5} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={66.06} to={66.88} bg={C.pink} pattern="rays" trans="wipeU" name="47 sois honnête">
      <Inner />
      <Label text="ET SOIS HONNÊTE" t={66.08} y={300} size={110} anim="stretch" />
    </Sc>
  );
};

export const B48: React.FC = () => {
  const Inner = () => {
    const { pop, lin, f } = useS();
    const drop = lin(67.75, 68.15, Easing.in(Easing.quad));
    const land = pop(68.15, 7, 220);
    const py = lerp(700, 1290, drop);
    const rot = lerp(-20, 90, drop);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={P.stand} x={CX - 20} y={1300} s={1.6} shirt={C.orange} mood="determined" />
          <g transform={`translate(0 ${drop >= 1 ? -Math.abs(Math.sin(land * Math.PI)) * 25 * (1 - land) : 0})`}>
            <Phone x={CX + 280} y={py} s={0.6 + 0.0 * f} rot={rot} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={66.88} to={68.5} bg={C.blue} pattern="rays" trans="zoom" name="48 pose ton téléphone">
      <Inner />
      <Label text="ET MAINTENANT..." t={66.9} y={290} size={100} />
      <Label text="POSE TON TÉLÉPHONE" t={67.72} y={400} size={95} color={C.yellow} rotate={2} anim="slam" />
      <Fx t={68.15} name="stamp" vol={0.2} />
    </Sc>
  );
};
