import React from "react";
import { BigX, BoilG, Burst, C, CX, CalPage, Check, Easing, Gauge, INK, Label, Stopwatch, Svg, TITLE, Tag, lerp, useS } from "../010-marche-30-jours/cartoon";
import { Body, Fx, Sc, mix } from "../011-quatre-erreurs/kit11";
import { Anat, Buddy, Counter, Floor, Kid, Bag, Machine, P, PullBar, Stairs, Treadmill, pmix, rep } from "./kit14";

// Vidéo 014 — de 0 à ~46 s.

const ME = C.orange;

// ------------------------------------------------------------------ Accroche

/** Le bonhomme suspendu qui n'arrive pas à monter (début, et reprise en fin pour la boucle). */
export const Hang: React.FC<{ t0: number; fail?: number }> = ({ t0, fail }) => {
  const { f, at, lin } = useS();
  const e = Math.max(0, f - at(t0));
  const tries = Math.min(0.35, 0.35 * Math.abs(Math.sin(e / 7)));
  const drop = fail ? lin(fail, fail + 0.25) : 0;
  const pose = mix(mix(P.hangBottom, P.hangTop, tries), P.hangBottom, drop);
  const shake = Math.sin(f * 1.7) * 4;
  return (
    <g>
      <PullBar x={CX} y={760} />
      <Body pose={pose} x={CX + shake} y={1230} s={1} shirt={ME} mood={drop > 0.5 ? "sad" : "determined"} />
    </g>
  );
};

export const D01: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform={`translate(${lerp(-200, 0, lin(0, 0.7, Easing.out(Easing.cubic)))} 0)`}>
            <path d="M560 1300 L560 760 L860 760 L860 1300" fill={C.cream} stroke={INK} strokeWidth={10} />
            <rect x={540} y={700} width={340} height={90} rx={18} fill={C.red} stroke={INK} strokeWidth={10} />
            <text x={710} y={765} textAnchor="middle" fontFamily={TITLE} fontSize={60} fill={C.white}>
              SALLE
            </text>
            <rect x={640} y={1000} width={140} height={300} rx={10} fill={C.sky} stroke={INK} strokeWidth={8} />
          </g>
          <Body pose={mix(P.stand, P.point, 0.0)} x={lerp(160, 400, lin(0.1, 1.3))} y={1300 - Math.abs(Math.sin(f / 3)) * 10} s={1.3} shirt={ME} mood="determined" />
          <g transform={`translate(240 620) scale(${pop(1.4, 9, 200)}) rotate(-6)`}>
            <CalPage x={0} y={0} w={200} num="6" top="MOIS" color={C.red} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={0} to={2.24} bg={C.blue} pattern="rays" trans="none" name="01 la salle depuis 6 mois">
      <Inner />
      <Label text="À LA SALLE DEPUIS 6 MOIS" t={0} y={300} size={90} />
    </Sc>
  );
};

export const D02: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Hang t0={2.3} />
          <g transform={`translate(200 560) scale(${pop(3.4, 9, 200)})`}>
            <text fontFamily={TITLE} fontSize={180} fill={C.white} stroke={INK} strokeWidth={14} paintOrder="stroke" textAnchor="middle" y={60}>
              ?
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={2.24} to={4.4} bg={C.purple} pattern="dots" trans="wipeU" name="02 toujours pas">
      <Inner />
      <Label text="TOUJOURS PAS..." t={2.3} y={300} size={110} />
    </Sc>
  );
};

export const D03: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Hang t0={4.4} fail={4.75} />
          <Counter x={180} y={640} v="0" label="TRACTION" k={pop(4.55, 8, 200)} col={C.yellow} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={4.4} to={5.3} bg={C.red} pattern="stripes" trans="zoom" name="03 une seule traction">
      <Inner />
      <Label text="UNE SEULE TRACTION" t={4.42} y={300} size={100} anim="slam" />
      <Fx t={4.78} name="boing" vol={0.2} />
    </Sc>
  );
};

export const D04: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) scale(${pop(5.4, 9, 180)})`}>
            <rect x={-260} y={-120} width={480} height={240} rx={40} fill={C.white} stroke={INK} strokeWidth={12} />
            <rect x={-230} y={-90} width={420 * lin(5.5, 6.6)} height={180} rx={26} fill={C.green} />
            <rect x={220} y={-50} width={40} height={100} rx={12} fill={INK} />
            <text x={-20} y={40} textAnchor="middle" fontFamily={TITLE} fontSize={110} fill={INK}>
              {`${Math.round(lin(5.5, 6.6) * 100)} %`}
            </text>
          </g>
          <g transform={`translate(${CX} 1220)`}>
            <text textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke">
              MOTIVATION
            </text>
          </g>
          <Check x={CX + 260} y={640} r={80} k={pop(6.9, 10, 200)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={5.3} to={7.8} bg={C.green} pattern="dots" trans="circle" name="04 pas la motivation">
      <Inner />
      <Label text="CE N'EST PAS" t={5.32} y={300} size={110} />
      <Label text="UN MANQUE DE MOTIVATION" t={6.16} y={1380} size={80} color={C.yellow} anim="slide" />
    </Sc>
  );
};

const PLAN = ["TAPIS 20'", "BICEPS", "CUISSES", "ÉPAULES"];

export const D05: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 900) rotate(-3) scale(${pop(7.85, 9, 170)})`}>
            <rect x={-250} y={-360} width={500} height={700} rx={30} fill="#B5774D" stroke={INK} strokeWidth={12} />
            <rect x={-215} y={-310} width={430} height={620} rx={14} fill={C.white} stroke={INK} strokeWidth={8} />
            <rect x={-90} y={-390} width={180} height={70} rx={20} fill="#9AA0B5" stroke={INK} strokeWidth={9} />
            <text y={-230} textAnchor="middle" fontFamily={TITLE} fontSize={60} fill={INK}>
              MON PROGRAMME
            </text>
            {PLAN.map((t, i) => (
              <g key={i} transform={`translate(0 ${-120 + i * 110})`} opacity={pop(8.2 + i * 0.25, 10, 200)}>
                <rect x={-180} y={-34} width={44} height={44} rx={8} fill="none" stroke={INK} strokeWidth={6} />
                <text x={-110} y={4} fontFamily={TITLE} fontSize={56} fill={INK}>
                  {t}
                </text>
                <BigX x={-158} y={-12} r={40} k={pop(9.9 + i * 0.1, 10, 220)} />
              </g>
            ))}
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={7.8} to={10.6} bg={C.yellow} pattern="stripes" trans="wipeR" name="05 ta façon de t'entraîner">
      <Inner />
      <Label text="C'EST TA FAÇON" t={7.86} y={300} size={110} />
      <Label text="DE T'ENTRAÎNER" t={9.08} y={410} size={95} color={C.red} anim="slide" />
    </Sc>
  );
};

export const D06: React.FC = () => {
  const Inner = () => {
    const { pop, lin, f } = useS();
    const k = lin(12.2, 12.9, Easing.out(Easing.back(2)));
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Burst x={CX} y={900} r0={260} r1={420} k={pop(13.08, 10, 150)} n={14} color={C.yellow} />
          <Body pose={mix(P.stand, P.flex, k)} x={CX} y={1300} s={1.6 + 0.08 * pop(13.08, 6, 200)} shirt={ME} mood={k > 0.5 ? "determined" : "happy"} />
          <g opacity={pop(13.08, 10, 200)}>
            {[-1, 1].map((d) => (
              <text key={d} x={CX + d * 270} y={760 + Math.sin(f / 4) * 8} textAnchor="middle" fontSize={80}>
                ✨
              </text>
            ))}
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={10.6} to={13.7} bg={C.pink} pattern="rays" trans="spin" name="06 devenir vraiment fort">
      <Inner />
      <Label text="JE TE MONTRE COMMENT" t={10.68} y={300} size={90} />
      <Label text="DEVENIR VRAIMENT FORT" t={12.1} y={1400} size={85} color={C.yellow} anim="slam" />
      <Fx t={13.1} name="sparkle" vol={0.18} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Ce que font les débutants

export const D07: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    const loop = lin(15.8, 16.9);
    return (
      <Svg>
        <Floor />
        <BoilG>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${(1 - pop(13.8 + i * 0.25, 10, 180)) * 800})`}>
              <Body pose={P.stand} x={230 + i * 230} y={1300 - Math.abs(Math.sin(f / 4 + i)) * 8} s={1.05} shirt={[C.blue, ME, C.green][i]} mood="happy" />
            </g>
          ))}
          <g transform={`translate(${CX} 650) rotate(${loop * 720}) scale(${pop(15.8, 9, 200)})`}>
            <path d="M-110 0 A110 110 0 1 1 0 110" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" />
            <path d="M-110 0 A110 110 0 1 1 0 110" stroke={C.white} strokeWidth={24} fill="none" strokeLinecap="round" />
            <path d="M-40 80 L10 110 L-30 150" stroke={C.white} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={13.7} to={17.0} bg={C.teal} pattern="dots" trans="wipeL" name="07 les débutants">
      <Inner />
      <Label text="LA PLUPART DES DÉBUTANTS" t={13.78} y={300} size={85} />
      <Label text="TOUJOURS LA MÊME CHOSE" t={15.8} y={1400} size={85} color={C.yellow} anim="slide" />
    </Sc>
  );
};

export const D08: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    return (
      <Svg>
        <BoilG>
          <Treadmill x={CX - 20} y={1260} f={f} />
          <g transform="translate(0 -40)">
            <Body pose={mix(P.lunge, P.stand, rep(f, 16))} x={CX - 60} y={1260} s={1.1} shirt={ME} mood="tired" />
          </g>
          <Stopwatch x={190} y={640} r={110} prog={lin(17.1, 18.1)} label="20 MIN" color={C.yellow} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={17.0} to={18.3} bg={C.sky} pattern="stripes" trans="slideL" name="08 20 min de tapis">
      <Inner />
      <Label text="20 MIN DE TAPIS" t={17.1} y={300} size={110} />
    </Sc>
  );
};

export const D09: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const cols = [C.teal, C.purple, C.orange];
    return (
      <Svg>
        <Floor />
        <BoilG>
          {cols.map((c, i) => (
            <g key={i} transform={`translate(${170 + i * 270} ${1300 - (1 - pop(18.3 + i * 0.12, 9, 200)) * 1300}) scale(0.62)`}>
              <Machine x={200} y={0} k={0} col={c} />
            </g>
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={18.3} to={19.06} bg={C.night} pattern="stars" trans="wipeD" name="09 puis les machines">
      <Inner />
      <Label text="PUIS LES MACHINES" t={18.3} y={300} size={110} anim="slam" />
      <Fx t={18.55} name="pop" vol={0.18} />
    </Sc>
  );
};

/** Bonhomme sur une machine (aMuscle = muscle travaillé). */
const OnMachine: React.FC<{ a: string; b: string; col: string; label: string; t: number }> = ({ a, b, col, label, t }) => {
  const { f, pop } = useS();
  const k = rep(f, 22);
  return (
    <Svg>
      <Floor />
      <BoilG>
        <Machine x={CX + 40} y={1300} k={k} col={col} label={label} />
        <Body pose={pmix(a, b, k)} x={CX + 40} y={1300} s={1.15} shirt={ME} mood="determined" />
        <g transform={`translate(760 620) scale(${pop(t, 8, 200)})`}>
          <circle r={70} fill={C.white} stroke={INK} strokeWidth={9} />
          <text y={22} textAnchor="middle" fontFamily={TITLE} fontSize={60} fill={C.red}>
            1
          </text>
        </g>
      </BoilG>
    </Svg>
  );
};

export const D10: React.FC = () => (
  <Sc from={19.06} to={20.34} bg={C.teal} pattern="dots" trans="wipeR" name="10 biceps">
    <OnMachine a="curlMDown" b="curlMUp" col={C.purple} label="BICEPS" t={19.7} />
    <Label text="UNE POUR LES BICEPS" t={19.08} y={300} size={95} />
  </Sc>
);

export const D11: React.FC = () => (
  <Sc from={20.34} to={21.22} bg={C.orange} pattern="stripes" trans="wipeL" name="11 cuisses">
    <OnMachine a="legExtDown" b="legExtUp" col={C.teal} label="CUISSES" t={20.8} />
    <Label text="UNE POUR LES CUISSES" t={20.36} y={300} size={95} />
  </Sc>
);

export const D12: React.FC = () => (
  <Sc from={21.22} to={22.26} bg={C.purple} pattern="dots" trans="wipeU" name="12 épaules">
    <OnMachine a="shPressDown" b="shPressUp" col={C.yellow} label="ÉPAULES" t={21.7} />
    <Label text="UNE POUR LES ÉPAULES" t={21.24} y={300} size={95} />
  </Sc>
);

export const D13: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    const one = lin(23.8, 24.4);
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX} 0)`}>
            <Anat x={0} y={1330} s={1.05} lit={{ biceps: one }} mood="calm" />
          </g>
          <g transform={`translate(${CX + 220} 700) scale(${pop(24.0, 8, 200)})`}>
            <circle r={58} fill={C.red} stroke={INK} strokeWidth={8} />
            <text y={22} textAnchor="middle" fontFamily={TITLE} fontSize={64} fill={C.white}>
              1
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={22.26} to={25.6} bg={C.blue} pattern="rays" trans="zoom" name="13 l'isolation">
      <Inner />
      <Label text="L'ISOLATION" t={22.9} y={300} size={130} anim="slam" />
      <Tag text="1 seul muscle à la fois" t={23.8} x={CX} y={1410} size={44} />
      <Fx t={23.0} name="stamp" vol={0.18} />
    </Sc>
  );
};

// ------------------------------------------------------------------ La vraie vie

export const D14: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform="translate(-60 0)">
            <Machine x={CX + 80} y={1300} k={0} col={C.teal} />
            <Body pose={P.curlMDown} x={CX + 80} y={1300} s={1.15} shirt={ME} mood="wow" />
          </g>
          <BigX x={CX} y={980} r={280} k={pop(27.4, 9, 220)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={25.6} to={28.4} bg={C.red} pattern="stripes" trans="circle" name="14 le problème">
      <Inner />
      <Label text="TON CORPS NE FONCTIONNE" t={26.5} y={300} size={85} />
      <Label text="JAMAIS COMME ÇA" t={27.4} y={410} size={100} color={C.yellow} anim="slam" />
      <Fx t={27.42} name="buzz" vol={0.15} />
    </Sc>
  );
};

export const D15: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const w = lin(28.5, 30.3);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform={`translate(${lerp(120, 380, w)} 0)`}>
            <Body pose={P.carry} x={0} y={1300 - Math.abs(Math.sin(f / 3)) * 10} s={1.4} shirt={ME} mood="determined" />
            <Bag x={-115} y={1140} s={0.9} />
            <Bag x={115} y={1140} s={0.9} col={C.sky} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={28.4} to={30.4} bg={C.yellow} pattern="dots" trans="wipeL" name="15 tes courses">
      <Inner />
      <Label text="DANS LA VRAIE VIE" t={28.5} y={300} size={105} />
      <Tag text="porter tes courses" t={29.48} x={CX} y={1410} size={46} />
    </Sc>
  );
};

export const D16: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const u = lin(30.45, 31.5, Easing.linear);
    const step = u * 3;
    const i = Math.floor(step);
    const k = rep(step * 24, 24);
    return (
      <Svg>
        <BoilG>
          <Stairs x={140} y={1300} n={6} />
          <Body pose={mix(P.lungeUp, P.stand, k)} x={190 + step * 120} y={1300 - 70 * (i + 1) - k * 10} s={1.0} shirt={ME} mood="determined" />
          <g opacity={0}>{f}</g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={30.4} to={31.6} bg={C.green} pattern="stripes" trans="wipeU" name="16 escaliers">
      <Inner />
      <Label text="MONTER DES ESCALIERS" t={30.45} y={300} size={95} />
    </Sc>
  );
};

export const D17: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const k = lin(31.7, 32.5, Easing.out(Easing.cubic));
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Body pose={mix(P.deadDown, P.liftKid, k)} x={CX - 80} y={1300} s={1.5} shirt={ME} mood="happy" />
          <Kid x={lerp(CX + 40, CX + 90, k)} y={lerp(1200, 820, k)} s={1.2} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={31.6} to={33.1} bg={C.pink} pattern="dots" trans="wipeR" name="17 soulever un enfant">
      <Inner />
      <Label text="SOULEVER UN ENFANT" t={31.62} y={300} size={100} />
    </Sc>
  );
};

export const D18: React.FC = () => {
  const Inner = () => {
    const { lin, pop, f } = useS();
    const k = (d: number) => lin(33.2 + d, 33.6 + d);
    return (
      <Svg>
        <BoilG>
          <Anat x={CX} y={1330} s={1.05} lit={{ shoulders: k(0), pecs: k(0.1), biceps: k(0.2), abs: k(0.3), quads: k(0.4), calves: k(0.5), forearms: k(0.25) }} mood="happy" glow={pop(34.4, 10, 160) * (0.7 + 0.3 * Math.sin(f / 3))} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={33.1} to={35.3} bg={C.purple} pattern="rays" trans="zoom" name="18 tous ensemble">
      <Inner />
      <Label text="TOUS TES MUSCLES" t={33.16} y={300} size={110} />
      <Label text="TRAVAILLENT ENSEMBLE" t={33.76} y={1410} size={85} color={C.yellow} anim="slam" />
      <Fx t={34.42} name="sparkle" vol={0.18} />
    </Sc>
  );
};

// ------------------------------------------------------------------ Le test

export const D19: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = rep(f, 20);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <Machine x={CX + 40} y={1300} k={k} col={C.purple} />
          <Body pose={pmix("curlMDown", "curlMUp", k)} x={CX + 40} y={1300} s={1.15} shirt={C.blue} mood="happy" />
          <g transform={`translate(760 640) scale(${pop(36.94, 8, 200)})`}>
            <rect x={-90} y={-60} width={180} height={120} rx={26} fill={C.white} stroke={INK} strokeWidth={9} />
            <text y={22} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={INK}>
              100 %
            </text>
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={35.3} to={37.5} bg={C.teal} pattern="stripes" trans="wipeL" name="19 que des machines">
      <Inner />
      <Label text="DEMANDE À QUELQU'UN" t={35.34} y={300} size={95} />
      <Label text="QUI NE FAIT QUE DES MACHINES" t={36.18} y={1410} size={70} color={C.yellow} anim="slide" />
    </Sc>
  );
};

export const D20: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <Svg>
        <BoilG>
          <g transform={`translate(${CX - 170} 860) scale(${pop(37.64, 8, 200)}) rotate(-4)`}>
            <Counter x={0} y={0} v="10" label="POMPES" col={C.yellow} />
          </g>
          <text x={CX} y={890} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={pop(38.2, 10, 200)}>
            OU
          </text>
          <g transform={`translate(${CX + 170} 860) scale(${pop(38.4, 8, 200)}) rotate(4)`}>
            <Counter x={0} y={0} v="1" label="TRACTION" col={C.green} />
          </g>
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={37.5} to={39.7} bg={C.orange} pattern="dots" trans="circle" name="20 10 pompes ou 1 traction">
      <Inner />
      <Label text="DE FAIRE..." t={37.42} y={300} size={110} />
    </Sc>
  );
};

export const D21: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const k = lin(40.0, 40.7, Easing.in(Easing.cubic));
    const wob = Math.sin(f * 1.3) * 6 * (1 - k);
    return (
      <Svg>
        <Floor />
        <BoilG>
          <g transform={`translate(${wob} 0)`}>
            <Body pose={mix(mix(P.pushUp, P.pushDown, 0.4), P.collapse, k)} x={CX + 10} y={1300} s={1.4} shirt={C.blue} mood={k > 0.5 ? "sad" : "tired"} />
          </g>
          {k > 0.9 && (
            <g opacity={lin(40.8, 41.0)}>
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={CX + 260 + i * 30} cy={1150 - i * 40 - ((f % 20) * 2)} r={10 + i * 4} fill={C.white} stroke={INK} strokeWidth={4} />
              ))}
            </g>
          )}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={39.7} to={41.7} bg={C.red} pattern="stripes" trans="wipeD" name="21 il n'y arrive pas">
      <Inner />
      <Label text="SOUVENT..." t={39.76} y={300} size={110} />
      <Label text="IL N'Y ARRIVE PAS" t={40.4} y={410} size={100} color={C.yellow} anim="slam" />
      <Fx t={40.75} name="buzz" vol={0.15} />
    </Sc>
  );
};

export const D22: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    const g = pop(42.4, 6, 180);
    return (
      <Svg>
        <BoilG>
          <Anat x={CX} y={1330} s={1.05} lit={{ biceps: g, pecs: g * 0.8, shoulders: g * 0.8 }} mood="happy" />
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${CX + d * 190} 760) scale(${g})`}>
              <path d="M0 -40 L0 40 M-30 -10 L0 -40 L30 -10" stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={41.7} to={43.2} bg={C.green} pattern="rays" trans="zoom" name="22 ont grossi">
      <Inner />
      <Label text="SES MUSCLES ONT GROSSI" t={41.72} y={300} size={90} />
    </Sc>
  );
};

export const D23: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const cols = [C.red, C.pink, C.orange];
    return (
      <Svg>
        <BoilG>
          {cols.map((c, i) => {
            const a = (i / 3) * Math.PI * 2 + f / 30;
            const k = pop(43.25 + i * 0.12, 9, 200);
            return <Buddy key={i} x={CX + Math.cos(a) * 230} y={900 + Math.sin(a) * 200} s={0.9 * k} rot={Math.sin(f / 5 + i) * 25} col={c} mood={["angry", "sad", "wow"][i] as "angry"} armL={Math.sin(f / 4 + i)} armR={Math.cos(f / 4 + i)} />;
          })}
          <BigX x={CX} y={900} r={120} k={pop(44.7, 9, 220)} />
        </BoilG>
      </Svg>
    );
  };
  return (
    <Sc from={43.2} to={46.0} bg={C.night} pattern="stars" trans="circle" name="23 jamais en équipe">
      <Inner />
      <Label text="JAMAIS APPRIS À" t={43.56} y={300} size={110} />
      <Label text="TRAVAILLER EN ÉQUIPE" t={44.34} y={1410} size={90} color={C.yellow} anim="slide" />
    </Sc>
  );
};

export { Gauge };
