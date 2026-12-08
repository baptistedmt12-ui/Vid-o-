import React from "react";
import { BigX, BoilG, Burst, C, CX, CalPage, Check, Easing, Gauge, INK, Label, Svg, TITLE, Tag, lerp, useS } from "../010-marche-30-jours/cartoon";
import { Body, Fx, Sc, mix } from "../011-quatre-erreurs/kit11";
import { Anat, Barbell, Bench, Floor, Machine, OrderSteps, P, PullBar, Table, pmix, rep } from "./kit14";
import { Hang } from "./scenes14a";

// Vidéo 014 — de ~46 s à la fin.

const ME = C.orange;

// ------------------------------------------------------------------ Le bon ordre

export const D24: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <BoilG>
          <OrderSteps x={CX} y={1250} k={[pop(46.1, 9, 180), pop(46.3, 9, 180), pop(46.5, 9, 180)]} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={46.0} to={47.4} bg={C.blue} pattern="rays" trans="circle" name="24 le bon ordre">
      <Inner />
      <Label text="VOILÀ LE BON ORDRE" t={46.02} y={300} size={105} anim="slam" />
      <Fx t={46.6} name="ding" vol={0.15} />
    </Sc>
  );
};

export const D25: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <Svg>
        <BoilG>
          <OrderSteps x={CX} y={1250} hi={1} />
          <Body pose={mix(P.stand, P.cheer, rep(f, 30))} x={CX - 260} y={1080 - pop(47.5, 8, 180) * 0} s={0.7} shirt={ME} mood="happy" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={47.4} to={48.8} bg={C.green} pattern="dots" trans="none" name="25 poids du corps">
      <Inner />
      <Label text="D'ABORD :" t={47.42} y={300} size={110} />
      <Label text="LE POIDS DU CORPS" t={47.96} y={410} size={100} color={C.yellow} anim="slide" />
    </Sc>
  );
};

/** Exercice au poids du corps qui défile (petit compteur 1..5 sur le côté). */
const Exo: React.FC<{ a: string; b: string; n: number; bar?: boolean; s?: number; x?: number }> = ({ a, b, n, bar, s = 1.25, x = CX }) => {
  const { f } = useS();
  const k = rep(f, 14);
  return (
    <Svg>
      <Floor />
      <BoilG>
        {bar && <PullBar x={x} y={760} />}
        <Body pose={pmix(a, b, k)} x={x} y={bar ? 1230 : 1300} s={bar ? 1 : s} shirt={ME} mood="determined" />
        {Array.from({ length: 5 }, (_, i) => (
          <circle key={i} cx={120} cy={560 + i * 80} r={26} fill={i < n ? C.yellow : C.white} stroke={INK} strokeWidth={7} opacity={i < n ? 1 : 0.5} />
        ))}
      </BoilG>
    </Svg>
  );
};

export const D26: React.FC = () => (
  <Sc from={48.8} to={49.42} bg={C.orange} pattern="stripes" trans="slideL" name="26 pompes">
    <Exo a="pushUp" b="pushDown" n={1} x={CX + 60} />
    <Label text="POMPES" t={48.82} y={300} size={120} anim="slam" />
  </Sc>
);
export const D27: React.FC = () => (
  <Sc from={49.42} to={50.14} bg={C.pink} pattern="dots" trans="slideU" name="27 squat">
    <Exo a="squatUp" b="squatDown" n={2} />
    <Label text="SQUAT" t={49.42} y={300} size={120} anim="slam" />
  </Sc>
);
export const D28: React.FC = () => (
  <Sc from={50.14} to={50.76} bg={C.teal} pattern="stripes" trans="slideL" name="28 fente">
    <Exo a="lungeUp" b="lunge" n={3} />
    <Label text="FENTE" t={50.14} y={300} size={120} anim="slam" />
  </Sc>
);
export const D29: React.FC = () => (
  <Sc from={50.76} to={51.46} bg={C.purple} pattern="dots" trans="slideU" name="29 gainage">
    <Exo a="plank" b="plank" n={4} x={CX + 60} />
    <Label text="GAINAGE" t={50.76} y={300} size={120} anim="slam" />
  </Sc>
);
export const D30: React.FC = () => (
  <Sc from={51.46} to={52.12} bg={C.yellow} pattern="stripes" trans="slideL" name="30 traction">
    <Exo a="hangBottom" b="hangTop" n={5} bar />
    <Label text="TRACTION" t={51.46} y={300} size={120} anim="slam" />
  </Sc>
);

export const D31: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Hang t0={52.12} />
          <g transform={`translate(200 600) scale(${pop(52.9, 8, 200)})`}>
            <rect x={-80} y={-70} width={160} height={140} rx={30} fill={C.red} stroke={INK} strokeWidth={9} />
            <text y={30} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.white}>
              !
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={52.12} to={53.44} bg={C.night} pattern="stars" trans="circle" name="31 traction trop dure">
      <Inner />
      <Label text="TRACTION TROP DURE ?" t={52.14} y={300} size={100} />
    </Sc>
  );
};

export const D32: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const u = (f % 60) / 60;
    const k = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
    const down = Easing.inOut(Easing.quad)(Math.max(0, Math.min(1, k)));
    return (
      <Svg>
        <Floor />
        <BoilG>
          <PullBar x={CX - 40} y={760} />
          <Body pose={mix(P.hangBottom, P.hangTop, down)} x={CX - 40} y={1230} s={1} shirt={ME} mood="determined" />
          <g transform={`translate(780 ${lerp(640, 1060, 1 - down)})`}>
            <path d="M0 -90 L0 60 M-45 20 L0 70 L45 20" stroke={INK} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 -90 L0 60 M-45 20 L0 70 L45 20" stroke={C.yellow} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g opacity={lin(54.9, 55.1)}>
            <text x={780} y={1220} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={C.white} stroke={INK} strokeWidth={8} paintOrder="stroke">
              5 SEC
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={53.44} to={55.5} bg={C.blue} pattern="dots" trans="wipeD" name="32 la descente">
      <Inner />
      <Label text="COMMENCE PAR LA DESCENTE" t={53.44} y={300} size={82} />
      <Tag text="lentement" t={55.04} x={CX} y={1410} size={50} />
    </Sc>
  );
};

export const D33: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = 0.5 + 0.5 * Math.sin(f / 3) * 0.6;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform={`translate(${Math.sin(f * 1.5) * 4} 0)`}>
            <Body pose={mix(P.pushUp, P.pushDown, k)} x={CX + 60} y={1300} s={1.4} shirt={ME} mood="tired" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={55.5} to={56.86} bg={C.red} pattern="stripes" trans="wipeL" name="33 pompes trop dures">
      <Inner />
      <Label text="POMPES TROP DURES ?" t={55.54} y={300} size={100} />
    </Sc>
  );
};

export const D34: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = rep(f, 20);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Table x={CX + 60} y={1300} top={300} />
          <g transform="translate(0 0) scale(1)">
            <Body pose={pmix("tableUp", "tableDown", k)} x={CX - 120} y={1300} s={1.45} shirt={ME} mood="happy" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={56.86} to={58.5} bg={C.green} pattern="dots" trans="wipeR" name="34 contre une table">
      <Inner />
      <Label text="CONTRE UNE TABLE" t={56.9} y={300} size={110} anim="slam" />
    </Sc>
  );
};

// ------------------------------------------------------------------ Les charges

export const D35: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    const up = lin(59.8, 60.3, Easing.out(Easing.back(1.5)));
    return (
      <Svg>
        <BoilG>
          <OrderSteps x={CX} y={1250} hi={up > 0.5 ? 2 : 1} />
          <Check x={CX - 260} y={790} r={60} k={pop(59.66, 10, 200)} />
          <Body pose={P.cheer} x={lerp(CX - 260, CX, up)} y={lerp(1080, 930, up) - Math.sin(up * Math.PI) * 120} s={0.6} shirt={ME} mood="happy" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={58.5} to={60.06} bg={C.teal} pattern="rays" trans="circle" name="35 tu maîtrises ton poids">
      <Inner />
      <Label text="QUAND TU MAÎTRISES" t={58.56} y={300} size={100} />
      <Label text="TON PROPRE POIDS" t={59.02} y={410} size={95} color={C.yellow} anim="slide" />
      <Fx t={59.75} name="slide_up" vol={0.15} />
    </Sc>
  );
};

export const D36: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const k = pop(61.5, 7, 160);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Burst x={CX} y={1240} r0={300} r1={450} k={pop(61.82, 10, 160)} n={12} color={C.yellow} />
          <Barbell x={CX} y={lerp(-200, 1238, k)} s={1.15} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={60.06} to={62.36} bg={C.orange} pattern="stripes" trans="wipeU" name="36 gros mouvements">
      <Inner />
      <Label text="PASSE AUX GROS MOUVEMENTS" t={60.06} y={300} size={82} />
      <Label text="AVEC DES CHARGES" t={61.12} y={410} size={95} color={C.yellow} anim="slam" />
      <Fx t={61.85} name="stamp" vol={0.2} />
    </Sc>
  );
};

/** Gros mouvement avec barre : pose a ↔ b, barre aux mains. */
const Lift: React.FC<{ a: string; b: string; bench?: boolean; s?: number; x?: number; period?: number }> = ({ a, b, bench, s = 1.3, x = CX, period = 24 }) => {
  const { f } = useS();
  const k = rep(f, period);
  const pose = pmix(a, b, k);
  const hx = (pose.lh[0] + pose.rh[0]) / 2;
  const hy = (pose.lh[1] + pose.rh[1]) / 2;
  return (
    <Svg>
      <Floor />
      <BoilG>
        {bench && <Bench x={x} y={1300} />}
        <Body pose={pose} x={x} y={1300} s={s} shirt={ME} mood="determined" />
        <Barbell x={x + hx * s} y={1300 + hy * s} s={0.9} />
      </BoilG>
    </Svg>
  );
};

export const D37: React.FC = () => (
  <Sc from={62.36} to={63.12} bg={C.purple} pattern="dots" trans="slideL" name="37 squat">
    <Lift a="barSquatUp" b="barSquatDown" />
    <Label text="SQUAT" t={62.4} y={300} size={120} anim="slam" />
  </Sc>
);
export const D38: React.FC = () => (
  <Sc from={63.12} to={64.24} bg={C.blue} pattern="stripes" trans="slideU" name="38 développé couché">
    <Lift a="benchUp" b="benchDown" bench x={CX + 80} />
    <Label text="DÉVELOPPÉ COUCHÉ" t={63.12} y={300} size={105} anim="slam" />
  </Sc>
);
export const D39: React.FC = () => (
  <Sc from={64.24} to={65.24} bg={C.red} pattern="dots" trans="slideL" name="39 soulevé de terre">
    <Lift a="deadDown" b="deadUp" period={30} />
    <Label text="SOULEVÉ DE TERRE" t={64.24} y={300} size={105} anim="slam" />
  </Sc>
);
export const D40: React.FC = () => (
  <Sc from={65.24} to={66.04} bg={C.green} pattern="stripes" trans="slideU" name="40 rowing">
    <Lift a="rowDown" b="rowUp" period={20} />
    <Label text="ROWING" t={65.24} y={300} size={120} anim="slam" />
  </Sc>
);
export const D41: React.FC = () => (
  <Sc from={66.04} to={67.72} bg={C.pink} pattern="dots" trans="slideL" name="41 développé militaire">
    <Lift a="ohpDown" b="ohpUp" />
    <Label text="DÉVELOPPÉ" t={66.04} y={300} size={110} anim="slam" />
    <Label text="AU-DESSUS DE LA TÊTE" t={66.76} y={410} size={85} color={C.yellow} anim="slide" />
  </Sc>
);

export const D42: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = rep(f, 40);
    const pose = pmix("barSquatUp", "barSquatDown", k);
    const s = 1.4;
    const x = CX;
    const joints: [keyof typeof pose, number][] = [
      ["neck", 69.3],
      ["re", 69.45],
      ["hip", 69.6],
      ["rk", 69.75],
      ["rf", 69.9],
    ];
    const hx = (pose.lh[0] + pose.rh[0]) / 2;
    const hy = (pose.lh[1] + pose.rh[1]) / 2;
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={pose} x={x} y={1300} s={s} shirt={ME} mood="determined" />
          <Barbell x={x + hx * s} y={1300 + hy * s} s={0.9} />
          {joints.map(([j, t], i) => {
            const kk = pop(t, 8, 220);
            const pulse = 1 + 0.15 * Math.sin(f / 3 + i);
            return (
              <g key={j} transform={`translate(${x + pose[j][0] * s} ${1300 + pose[j][1] * s}) scale(${kk * pulse})`}>
                <circle r={30} fill={C.yellow} stroke={INK} strokeWidth={7} opacity={0.95} />
                <circle r={10} fill={INK} />
              </g>
            );
          })}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={67.72} to={70.4} bg={C.night} pattern="stars" trans="circle" name="42 plusieurs articulations">
      <Inner />
      <Label text="PLUSIEURS ARTICULATIONS" t={69.24} y={300} size={85} />
    </Sc>
  );
};

export const D43: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const k = (d: number) => lin(70.5 + d, 70.9 + d);
    return (
      <Svg>
        <BoilG>
          <Anat x={CX} y={1330} s={1.05} lit={{ shoulders: k(0), pecs: k(0.1), biceps: k(0.15), abs: k(0.25), quads: k(0.35), calves: k(0.45), forearms: k(0.2) }} mood="determined" glow={k(0.6) * (0.7 + 0.3 * Math.sin(f / 3))} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={70.4} to={72.04} bg={C.purple} pattern="rays" trans="zoom" name="43 plein de muscles">
      <Inner />
      <Label text="PLEIN DE MUSCLES" t={70.82} y={300} size={110} />
      <Label text="EN MÊME TEMPS" t={71.42} y={1410} size={95} color={C.yellow} anim="slide" />
    </Sc>
  );
};

export const D44: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    return (
      <Svg>
        <BoilG>
          <Gauge x={CX} y={1000} r={300} v={lin(72.3, 73.8, Easing.out(Easing.cubic))} colors={[C.red, C.orange, C.yellow, C.green]} face />
          <Burst x={CX} y={900} r0={330} r1={460} k={pop(73.8, 10, 150)} n={14} color={C.yellow} />
          <text x={CX} y={1200} textAnchor="middle" fontFamily={TITLE} fontSize={80} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke">
            FORCE
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={72.04} to={74.34} bg={C.blue} pattern="stripes" trans="wipeR" name="44 gagner en force">
      <Inner />
      <Label text="C'EST LÀ QUE TU GAGNES" t={72.06} y={300} size={90} />
      <Label text="VRAIMENT EN FORCE" t={73.22} y={1410} size={95} color={C.yellow} anim="slam" />
      <Fx t={73.8} name="tada" vol={0.18} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Et l'isolation ?

export const D45: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Machine x={CX + 40} y={1300} k={0} col={C.teal} label="BICEPS" />
          <g transform={`translate(${CX + 120} 760) scale(${pop(75.5, 7, 200)}) rotate(${Math.sin(f / 4) * 10})`}>
            <text y={80} textAnchor="middle" fontFamily={TITLE} fontSize={300} fill={C.white} stroke={INK} strokeWidth={16} paintOrder="stroke">
              ?
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={74.34} to={75.94} bg={C.pink} pattern="dots" trans="circle" name="45 et l'isolation">
      <Inner />
      <Label text="ET L'ISOLATION, ALORS ?" t={74.36} y={300} size={95} />
    </Sc>
  );
};

export const D46: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <BoilG>
          <OrderSteps x={CX} y={1250} hi={3} />
          <Check x={CX + 260} y={540} r={60} k={pop(76.5, 10, 200)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={75.94} to={77.22} bg={C.green} pattern="rays" trans="wipeL" name="46 ne disparaît pas">
      <Inner />
      <Label text="ELLE NE DISPARAÎT PAS" t={75.96} y={300} size={95} />
    </Sc>
  );
};

export const D47: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const p = lin(77.3, 78.8);
    const segs: [number, string, string][] = [
      [0.4, C.green, "CORPS"],
      [0.4, C.orange, "CHARGES"],
      [0.2, C.purple, "ISO"],
    ];
    const x0 = 120;
    const W = 720;
    let acc = 0;
    return (
      <Svg>
        <BoilG>
          <text x={CX} y={760} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke">
            TA SÉANCE
          </text>
          <rect x={x0 - 10} y={830} width={W + 20} height={170} rx={40} fill={C.white} stroke={INK} strokeWidth={10} />
          {segs.map(([w, col, t], i) => {
            const a = acc;
            acc += w;
            const vis = Math.max(0, Math.min(1, (p - a) / w));
            return (
              <g key={i}>
                <rect x={x0 + a * W + 6} y={846} width={Math.max(0, w * W * vis - 12)} height={138} rx={28} fill={col} stroke={INK} strokeWidth={vis > 0 ? 6 : 0} />
                {vis > 0.6 && (
                  <text x={x0 + (a + w / 2) * W} y={935} textAnchor="middle" fontFamily={TITLE} fontSize={i === 2 ? 46 : 54} fill={C.white} stroke={INK} strokeWidth={6} paintOrder="stroke">
                    {t}
                  </text>
                )}
              </g>
            );
          })}
          <g transform={`translate(${x0 + p * W} 1060)`}>
            <path d="M0 -30 L-30 20 L30 20 Z" fill={C.yellow} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>
          <text x={x0 + 0.9 * W} y={1160} textAnchor="middle" fontFamily={TITLE} fontSize={54} fill={C.yellow} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={lin(78.6, 78.9)}>
            FIN
          </text>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={77.22} to={79.3} bg={C.night} pattern="dots" trans="wipeU" name="47 à la fin de la séance">
      <Inner />
      <Label text="À LA FIN DE LA SÉANCE" t={77.4} y={300} size={95} />
    </Sc>
  );
};

export const D48: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const k = rep(f, 18);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Machine x={CX + 40} y={1300} k={k} col={C.purple} />
          <Body pose={pmix("curlMDown", "curlMUp", k)} x={CX + 40} y={1300} s={1.15} shirt={ME} mood="tired" />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={79.3} to={80.44} bg={C.orange} pattern="stripes" trans="slideL" name="48 finir un muscle">
      <Inner />
      <Label text="POUR FINIR UN MUSCLE" t={79.32} y={300} size={95} />
    </Sc>
  );
};

export const D49: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const rows = 5;
    return (
      <Svg>
        <BoilG>
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: 4 }, (_, i) => {
              const k = pop(80.45 + (rows - 1 - r) * 0.08 + i * 0.02, 10, 220);
              return (
                <rect key={`${r}${i}`} x={180 + i * 150 + (r % 2 ? 75 : 0)} y={760 + r * 100 - (1 - k) * 300} width={140} height={90} rx={10} fill="#D9785A" stroke={INK} strokeWidth={7} opacity={k} />
              );
            }),
          )}
          <BigX x={CX} y={1000} r={260} k={pop(80.9, 9, 220)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={80.44} to={81.64} bg={C.teal} pattern="dots" trans="wipeR" name="49 pas pour le construire">
      <Inner />
      <Label text="PAS POUR LE CONSTRUIRE" t={80.46} y={300} size={90} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Fin + boucle

export const D50: React.FC = () => {
  const Inner = () => {
    const { f, pop, at } = useS();
    const n = Math.max(0, Math.floor((f - at(82.4)) / 4)) % 40;
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 880) scale(${pop(81.7, 8, 170)})`}>
            <path d="M-300 -200 Q-300 -260 -240 -260 L240 -260 Q300 -260 300 -200 L300 140 Q300 200 240 200 L-60 200 L-160 300 L-140 200 L-240 200 Q-300 200 -300 140 Z" fill={C.white} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
            <text y={-70} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={INK}>
              MOI, J'EN FAIS
            </text>
            <text y={110} textAnchor="middle" fontFamily={TITLE} fontSize={170} fill={C.red}>
              {f >= at(82.4) ? n : "..."}
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={81.64} to={84.02} bg={C.yellow} pattern="rays" trans="zoom" name="50 dis-moi en commentaire">
      <Inner />
      <Label text="DIS-MOI EN COMMENTAIRE" t={81.66} y={300} size={90} />
      <Tag text="combien de pompes d'affilée ?" t={82.44} x={CX} y={1410} size={44} />
      <Fx t={82.06} name="pop" vol={0.15} />
    </Sc>
  );
};

export const D51: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Hang t0={84.02} />
          <g transform={`translate(200 600) scale(${pop(84.6, 9, 200)}) rotate(-6)`}>
            <CalPage x={0} y={0} w={190} num="6" top="MOIS" color={C.red} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={84.02} to={86.7} bg={C.blue} pattern="rays" trans="circle" name="51 dans 6 mois">
      <Inner />
      <Label text="SINON, DANS 6 MOIS..." t={84.04} y={300} size={95} />
    </Sc>
  );
};

export { Gauge };
