import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef } from 'react';

import type { CharacterExpression } from '../data/companionDialogues';
import type { AvatarState } from '../hooks/useAvatarStateMachine';
import { usePointerLook } from '../hooks/usePointerLook';
import type { Theme } from '../hooks/useTheme';

import { CoffeeCupArt } from './CoffeeCupSvg';

export type ArmState =
  | 'rest'
  | 'anticipating'
  | 'receiving'
  | 'holding'
  | 'drinking';

interface CharacterAvatarProps {
  expression?: CharacterExpression;
  avatarState?: AvatarState;
  armState?: ArmState;
  hasCoffee?: boolean;
  isBlushing?: boolean;
  targetPoint?: { x: number; y: number } | null;
  isHovered?: boolean;
  isWaving?: boolean;
  theme?: Theme;
  compactMode?: boolean;
  ariaLabel?: string;
  className?: string;
}

interface ArmPose {
  shoulderY: number;
  shoulderRotate: number;
  upperArmScale: number;
  elbowRotate: number;
  wristRotate: number;
}

// Pivôs em coordenadas absolutas do SVG (2048 x 2048)
const SHOULDER_X = 1302;
const SHOULDER_Y = 1215;
const ELBOW_X = 1330;
const ELBOW_Y = 1560;
const WRIST_X = 1330;
const WRIST_Y = 1875;
const UPPER_ARM_LEN = ELBOW_Y - SHOULDER_Y; // 345 px

function getArmPose(armState: ArmState): ArmPose {
  switch (armState) {
    case 'anticipating':
      return {
        shoulderY: 0,
        shoulderRotate: -2,
        upperArmScale: 1,
        elbowRotate: -88,
        wristRotate: -4,
      };
    case 'receiving':
      return {
        shoulderY: 0,
        shoulderRotate: -6,
        upperArmScale: 1,
        elbowRotate: -112,
        wristRotate: 28,
      };
    case 'holding':
      return {
        shoulderY: 0,
        shoulderRotate: -6,
        upperArmScale: 1,
        elbowRotate: -134,
        wristRotate: 50, // -6 - 134 + 90 + 50 = 0° (copo vertical na altura do peito)
      };
    case 'drinking':
      return {
        shoulderY: -84,
        shoulderRotate: -68,
        upperArmScale: 0.36,
        elbowRotate: -160,
        wristRotate: 110, // -68 - 160 + 90 + 110 = -28° (borda da tampa encaixa sob o lábio superior)
      };
    case 'rest':
    default:
      return {
        shoulderY: 0,
        shoulderRotate: 0,
        upperArmScale: 1,
        elbowRotate: 0,
        wristRotate: 0,
      };
  }
}

export function CharacterAvatar({
  expression = 'neutral',
  avatarState = 'idle',
  armState = 'rest',
  hasCoffee = false,
  isBlushing = false,
  targetPoint = null,
  isHovered = false,
  compactMode = false,
  ariaLabel,
  className = 'h-24 w-24',
}: CharacterAvatarProps) {
  const shouldReduceMotion = useReducedMotion();

  const svgRef = useRef<SVGSVGElement>(null);

  const rawId = useId().replace(/:/g, '');

  const sleeveHideMaskId = `arm-sleeve-hide-${rawId}`;
  const torsoPatchGradId = `torso-patch-${rawId}`;
  const sleeveUpperGradId = `sleeve-upper-${rawId}`;
  const sleeveForearmGradId = `sleeve-forearm-${rawId}`;
  const skinToneGradId = `hand-skin-${rawId}`;
  const mouthSkinGradId = `mouth-skin-${rawId}`;
  const leftBlushGradId = `blush-left-${rawId}`;
  const rightBlushGradId = `blush-right-${rawId}`;

  const leftLensClipId = `lens-left-${rawId}`;
  const rightLensClipId = `lens-right-${rawId}`;

  const { lookOffset: activeLook } = usePointerLook(svgRef, {
    disabled: Boolean(shouldReduceMotion || compactMode),
    maxX: 8,
    maxY: 6,
    targetPoint,
  });

  const effectiveExpression: CharacterExpression =
    armState === 'anticipating' || armState === 'receiving'
      ? 'excited'
      : isHovered && expression === 'neutral'
        ? 'curious'
        : expression;

  const avatarSrc = `${import.meta.env.BASE_URL}avatar-cutout.png`;

  const isExcited = effectiveExpression === 'excited';
  const isFocused = effectiveExpression === 'focused';

  const showExtendedArm = armState !== 'rest';
  const isDrinking = armState === 'drinking';
  const isSavoringFace = !isDrinking && avatarState === 'savoring_coffee';
  const isHolding = armState === 'holding';
  const hasCupInHand =
    armState === 'receiving' || armState === 'holding' || armState === 'drinking';

  const pupilX = isDrinking && !shouldReduceMotion ? 5.5 : activeLook.x;
  const pupilY = isDrinking && !shouldReduceMotion ? 5.5 : activeLook.y;

  const pose = getArmPose(armState);

  const armSpringTransition = shouldReduceMotion
    ? { duration: 0 }
    : isDrinking
      ? {
          type: 'spring' as const,
          stiffness: 155,
          damping: 20,
        }
      : {
          type: 'spring' as const,
          stiffness: 175,
          damping: 21,
        };

  return (
    <motion.svg
      ref={svgRef}
      data-testid="character-avatar"
      data-avatar-state={avatarState}
      data-holding-coffee={String(hasCoffee)}
      data-expression={effectiveExpression}
      viewBox="340 200 1560 1848"
      fill="none"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={`${className} select-none overflow-visible`}
    >
      <defs>
        <clipPath id={leftLensClipId}>
          <circle cx="1071" cy="672" r="95" />
        </clipPath>

        <clipPath id={rightLensClipId}>
          <circle cx="1219" cy="670" r="95" />
        </clipPath>

        <mask
          id={sleeveHideMaskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="2048"
          height="2048"
        >
          <rect x="0" y="0" width="2048" height="2048" fill="#ffffff" />

          {showExtendedArm && (
            <path
              d="
                M1275 1135
                C1278 1265 1285 1440 1282 1620
                C1285 1780 1298 1915 1314 2048
                L1520 2048
                L1520 1125
                L1325 1125
                C1305 1127 1288 1130 1275 1135Z
              "
              fill="#000000"
            />
          )}
        </mask>

        <linearGradient
          id={torsoPatchGradId}
          x1="1270"
          y1="1150"
          x2="1302"
          y2="2048"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#562F5B" />
          <stop offset="40%" stopColor="#502A57" />
          <stop offset="78%" stopColor="#482852" />
          <stop offset="100%" stopColor="#462750" />
        </linearGradient>

        <linearGradient
          id={sleeveUpperGradId}
          x1={SHOULDER_X - 75}
          y1={SHOULDER_Y - 30}
          x2={SHOULDER_X + 125}
          y2={ELBOW_Y}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#5A305D" />
          <stop offset="50%" stopColor="#502A57" />
          <stop offset="100%" stopColor="#472651" />
        </linearGradient>

        <linearGradient
          id={sleeveForearmGradId}
          x1={ELBOW_X - 138}
          y1={ELBOW_Y}
          x2={ELBOW_X + 95}
          y2={WRIST_Y}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#572E5B" />
          <stop offset="55%" stopColor="#4D2955" />
          <stop offset="100%" stopColor="#44244D" />
        </linearGradient>

        <linearGradient
          id={skinToneGradId}
          x1="-10"
          y1="-45"
          x2="110"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FDD0B1" />
          <stop offset="65%" stopColor="#FAC7A6" />
          <stop offset="100%" stopColor="#F4B796" />
        </linearGradient>

        <linearGradient
          id={mouthSkinGradId}
          x1="1072"
          y1="802"
          x2="1204"
          y2="854"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FDC8A7" />
          <stop offset="100%" stopColor="#FCCBA8" />
        </linearGradient>

        <radialGradient id={leftBlushGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F26D7D" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#F26D7D" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F26D7D" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={rightBlushGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F26D7D" stopOpacity="0.35" />
          <stop offset="65%" stopColor="#F26D7D" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#F26D7D" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Avatar original */}
      <g mask={`url(#${sleeveHideMaskId})`}>
        <image
          href={avatarSrc}
          x={0}
          y={0}
          width={2048}
          height={2048}
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      {/* Patch lateral do tronco quando o braço original é mascarado */}
      {showExtendedArm && (
        <g id="torso-side-patch" pointerEvents="none">
          <path
            d="
              M1254 1130
              C1282 1128 1306 1136 1322 1154
              C1324 1265 1306 1475 1300 1635
              C1302 1780 1312 1920 1326 2048
              L1254 2048Z
            "
            fill={`url(#${torsoPatchGradId})`}
          />
          <path
            d="
              M1284 1235
              L1308 1235
              C1308 1340 1303 1495 1300 1635
              C1302 1780 1312 1920 1326 2048
              L1302 2048
              C1292 1915 1284 1775 1282 1635
              C1284 1485 1286 1350 1284 1235Z
            "
            fill="#3B1E46"
            opacity="0.52"
          />
          <path
            d="
              M1308 1255
              C1306 1365 1302 1500 1300 1635
              C1302 1780 1312 1920 1326 2048
            "
            stroke="#24102B"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Pupilas acompanhando o cursor (ou olhando para o copo durante o gole) */}
      <g id="pupils" pointerEvents="none">
        <g
          data-testid="left-pupil"
          transform={`translate(${pupilX} ${pupilY})`}
        >
          <ellipse
            cx="1071"
            cy="672"
            rx="12"
            ry="20"
            fill="#684536"
            opacity="0.72"
          />
          <ellipse
            cx="1074"
            cy="671"
            rx="7"
            ry="13"
            fill="#30212A"
            opacity="0.88"
          />
          <ellipse
            cx="1078"
            cy="660"
            rx={isExcited ? 6.5 : 5}
            ry={isExcited ? 9.5 : 8}
            fill="#FFF8ED"
          />
          <circle
            cx="1066"
            cy="680"
            r={isExcited ? 3.2 : 2.4}
            fill="#F5DFC9"
          />
        </g>

        <g
          data-testid="right-pupil"
          transform={`translate(${pupilX} ${pupilY})`}
        >
          <ellipse
            cx="1219"
            cy="670"
            rx="12"
            ry="20"
            fill="#684536"
            opacity="0.72"
          />
          <ellipse
            cx="1222"
            cy="669"
            rx="7"
            ry="13"
            fill="#30212A"
            opacity="0.88"
          />
          <ellipse
            cx="1226"
            cy="658"
            rx={isExcited ? 6.5 : 5}
            ry={isExcited ? 9.5 : 8}
            fill="#FFF8ED"
          />
          <circle
            cx="1214"
            cy="678"
            r={isExcited ? 3.2 : 2.4}
            fill="#F5DFC9"
          />
        </g>
      </g>

      {/* Olhos semicerrados (half-lidded) olhando para o copo durante o gole */}
      {isDrinking && (
        <motion.g
          data-testid="avatar-closed-eyes"
          pointerEvents="none"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 0 }}
          animate={{
            opacity: 1,
            y: shouldReduceMotion ? 0 : [0, 1.2, 0.8, -1.8],
          }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  opacity: { delay: 0.14, duration: 0.12 },
                  y: { delay: 0.2, duration: 0.95, ease: 'easeInOut' },
                }
          }
        >
          {/* Pálpebra superior esquerda (cobre apenas a metade de cima do olho) */}
          <path
            d="
              M1012 668
              C1022 642 1084 636 1111 658
              L1110 665
              Q1064 672 1014 668Z
            "
            fill="#F9C5A3"
          />
          <path
            d="M1018 655C1042 644 1086 644 1106 659"
            stroke="#DF9A7E"
            strokeWidth="3.8"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M1014 668Q1064 672 1110 665"
            stroke="#3B2022"
            strokeWidth="4.8"
            strokeLinecap="round"
          />

          {/* Pálpebra superior direita (cobre apenas a metade de cima do olho) */}
          <path
            d="
              M1185 666
              C1192 642 1230 638 1249 656
              L1248 664
              Q1218 670 1186 666Z
            "
            fill="#F9C5A3"
          />
          <path
            d="M1190 654C1206 645 1232 646 1245 657"
            stroke="#DF9A7E"
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M1186 666Q1218 670 1248 664"
            stroke="#3B2022"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </motion.g>
      )}

      {/* Olhos felizes em arco (⌒ ⌒) imediatamente após o gole */}
      {isSavoringFace && (
        <motion.g
          data-testid="avatar-happy-eyes"
          pointerEvents="none"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.14 }}
        >
          <path
            d="
              M1012 668
              C1022 642 1084 636 1110 658
              C1114 674 1109 694 1088 700
              C1056 704 1020 694 1012 668Z
            "
            fill="#F9C5A3"
          />
          <path
            d="M1017 676Q1064 648 1109 673"
            stroke="#3B2022"
            strokeWidth="5.2"
            strokeLinecap="round"
          />

          <path
            d="
              M1185 666
              C1192 642 1230 638 1248 656
              C1252 672 1248 690 1232 695
              C1210 698 1190 688 1185 666Z
            "
            fill="#F9C5A3"
          />
          <path
            d="M1187 674Q1218 650 1247 671"
            stroke="#3B2022"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </motion.g>
      )}

      {/* Base facial da boca durante o gole (atrás do copo: pele limpa + engolir sutil) */}
      {isDrinking && (
        <motion.g
          data-testid="avatar-sipping-mouth"
          pointerEvents="none"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { delay: 0.22, duration: 0.1 }
          }
        >
          {/* Patch contínuo cobrindo a linha estática do sorriso */}
          <path
            d="
              M1072 800
              Q1142 795 1214 800
              L1210 858
              Q1140 864 1074 852Z
            "
            fill={`url(#${mouthSkinGradId})`}
          />

          {/* Deglutição sutil na garganta */}
          <motion.path
            d="M1130 946Q1142 952 1152 945"
            stroke="#CC836E"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
            initial={shouldReduceMotion ? false : { y: 0 }}
            animate={shouldReduceMotion ? undefined : { y: [0, 0, 3.5, 0] }}
            transition={{
              delay: 0.55,
              duration: 0.55,
              ease: 'easeInOut',
            }}
          />
        </motion.g>
      )}

      {/* Sorriso fechado satisfeito pós-gole (sem buraco escuro para transição suave) */}
      {isSavoringFace && (
        <motion.g
          data-testid="avatar-savoring-mouth"
          pointerEvents="none"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.14 }}
        >
          <path
            d="
              M1072 802
              Q1140 796 1204 800
              L1200 854
              Q1138 864 1074 850Z
            "
            fill={`url(#${mouthSkinGradId})`}
          />
          <path
            d="M1082 813Q1144 830 1200 809"
            stroke="#3B2022"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M1136 846Q1155 851 1172 845"
            stroke="#D98E76"
            strokeWidth="4.4"
            strokeLinecap="round"
            opacity="0.72"
          />
        </motion.g>
      )}

      {/* Reflexos nas lentes */}
      {isFocused && (
        <g pointerEvents="none">
          <g clipPath={`url(#${leftLensClipId})`}>
            <polygon
              points="965,735 1110,590 1150,590 1005,735"
              fill="#FFFFFF"
              fillOpacity="0.22"
            />
          </g>

          <g clipPath={`url(#${rightLensClipId})`}>
            <polygon
              points="1115,735 1260,590 1300,590 1155,735"
              fill="#FFFFFF"
              fillOpacity="0.22"
            />
          </g>
        </g>
      )}

      {/* Rubor suave nas bochechas após o gole (dura 3 s) */}
      <AnimatePresence>
        {isBlushing && (
          <motion.g
            key="coffee-blush"
            data-testid="avatar-coffee-blush"
            pointerEvents="none"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: 'easeInOut' }
            }
          >
            <ellipse
              cx="1030"
              cy="776"
              rx="42"
              ry="20"
              fill={`url(#${leftBlushGradId})`}
            />
            <path
              d="
                M1012 780L1022 768
                M1028 782L1038 770
                M1044 781L1053 771
              "
              stroke="#E05A6D"
              strokeWidth="2.8"
              strokeOpacity="0.48"
              strokeLinecap="round"
            />

            <ellipse
              cx="1232"
              cy="766"
              rx="25"
              ry="15"
              fill={`url(#${rightBlushGradId})`}
            />
            <path
              d="
                M1222 771L1230 760
                M1236 770L1243 760
              "
              stroke="#E05A6D"
              strokeWidth="2.6"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Braço articulado FK: Ombro -> Cotovelo -> Punho + Mão em 3 camadas */}
      {showExtendedArm && (
        <g data-testid="character-coffee-arm" pointerEvents="none">
          {/* Pivô do Ombro em (SHOULDER_X, SHOULDER_Y) */}
          <motion.g
            initial={false}
            animate={{
              y: pose.shoulderY,
              rotate: pose.shoulderRotate,
              originX: `${SHOULDER_X}px`,
              originY: `${SHOULDER_Y}px`,
            }}
            transition={armSpringTransition}
            style={{
              transformBox: 'view-box',
            }}
          >
            {/* Parte superior da manga (escorço suave com scaleY no ombro) */}
            <motion.g
              initial={false}
              animate={{
                scaleY: pose.upperArmScale,
                originX: `${SHOULDER_X}px`,
                originY: `${SHOULDER_Y}px`,
              }}
              transition={armSpringTransition}
              style={{
                transformBox: 'view-box',
              }}
            >
              {/* Silhueta do braço superior (~204 px de largura no cotovelo) */}
              <path
                d={`
                  M${SHOULDER_X - 38} ${SHOULDER_Y - 76}
                  C${SHOULDER_X + 10} ${SHOULDER_Y - 82} ${SHOULDER_X + 56} ${SHOULDER_Y - 36} ${SHOULDER_X + 76} ${SHOULDER_Y + 48}
                  C${SHOULDER_X + 98} ${SHOULDER_Y + 146} ${SHOULDER_X + 114} ${SHOULDER_Y + 258} ${ELBOW_X + 86} ${ELBOW_Y + 8}
                  C${ELBOW_X + 82} ${ELBOW_Y + 62} ${ELBOW_X + 42} ${ELBOW_Y + 88} ${ELBOW_X - 16} ${ELBOW_Y + 88}
                  C${ELBOW_X - 72} ${ELBOW_Y + 88} ${ELBOW_X - 114} ${ELBOW_Y + 54} ${ELBOW_X - 118} ${ELBOW_Y - 4}
                  C${SHOULDER_X - 76} ${SHOULDER_Y + 184} ${SHOULDER_X - 54} ${SHOULDER_Y + 44} ${SHOULDER_X - 38} ${SHOULDER_Y - 76}Z
                `}
                fill={`url(#${sleeveUpperGradId})`}
              />

              {/* Sombra cel-shaded interna da manga superior */}
              <path
                d={`
                  M${SHOULDER_X - 42} ${SHOULDER_Y + 12}
                  L${SHOULDER_X - 2} ${SHOULDER_Y + 12}
                  C${SHOULDER_X - 10} ${SHOULDER_Y + 108} ${SHOULDER_X - 14} ${SHOULDER_Y + 216} ${ELBOW_X - 42} ${ELBOW_Y - 14}
                  C${ELBOW_X - 28} ${ELBOW_Y + 42} ${ELBOW_X + 18} ${ELBOW_Y + 64} ${ELBOW_X + 74} ${ELBOW_Y + 48}
                  C${ELBOW_X + 60} ${ELBOW_Y + 74} ${ELBOW_X + 24} ${ELBOW_Y + 88} ${ELBOW_X - 16} ${ELBOW_Y + 88}
                  C${ELBOW_X - 72} ${ELBOW_Y + 88} ${ELBOW_X - 114} ${ELBOW_Y + 54} ${ELBOW_X - 118} ${ELBOW_Y - 4}
                  C${SHOULDER_X - 76} ${SHOULDER_Y + 184} ${SHOULDER_X - 52} ${SHOULDER_Y + 82} ${SHOULDER_X - 42} ${SHOULDER_Y + 12}Z
                `}
                fill="#351B40"
              />

              {/* Dobras sutis de tecido na axila/bíceps */}
              <path
                d={`
                  M${SHOULDER_X + 2} ${SHOULDER_Y - 6}C${SHOULDER_X - 14} ${SHOULDER_Y + 70} ${SHOULDER_X - 34} ${SHOULDER_Y + 150} ${SHOULDER_X - 46} ${SHOULDER_Y + 230}
                  M${SHOULDER_X + 22} ${SHOULDER_Y + 112}C${SHOULDER_X + 16} ${SHOULDER_Y + 172} ${SHOULDER_X + 8} ${SHOULDER_Y + 228} ${SHOULDER_X - 2} ${SHOULDER_Y + 276}
                `}
                stroke="#24102B"
                strokeWidth="3.6"
                strokeLinecap="round"
                opacity={isDrinking ? 0 : 1}
              />

              {/* Luz de borda externa da manga superior */}
              <path
                d={`M${SHOULDER_X + 54} ${SHOULDER_Y - 12}C${SHOULDER_X + 82} ${SHOULDER_Y + 102} ${SHOULDER_X + 102} ${SHOULDER_Y + 220} ${ELBOW_X + 76} ${ELBOW_Y - 16}`}
                stroke="#7D467D"
                strokeWidth="4.8"
                strokeLinecap="round"
                opacity="0.68"
              />

              {/* Contornos externo e interno do braço superior */}
              <path
                d={`
                  M${SHOULDER_X + 4} ${SHOULDER_Y - 76}
                  C${SHOULDER_X + 34} ${SHOULDER_Y - 56} ${SHOULDER_X + 56} ${SHOULDER_Y - 18} ${SHOULDER_X + 76} ${SHOULDER_Y + 48}
                  C${SHOULDER_X + 98} ${SHOULDER_Y + 146} ${SHOULDER_X + 114} ${SHOULDER_Y + 258} ${ELBOW_X + 86} ${ELBOW_Y + 8}
                `}
                stroke="#24102B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d={`M${SHOULDER_X - 40} ${SHOULDER_Y + 44}C${SHOULDER_X - 54} ${SHOULDER_Y + 148} ${SHOULDER_X - 74} ${SHOULDER_Y + 244} ${ELBOW_X - 116} ${ELBOW_Y}`}
                stroke="#24102B"
                strokeWidth="4"
                strokeLinecap="round"
                opacity={isDrinking ? 0 : 1}
              />
            </motion.g>

            {/* Pivô do Cotovelo em (ELBOW_X, ELBOW_Y) */}
            <motion.g
              initial={false}
              animate={
                isHolding && !shouldReduceMotion
                  ? {
                      y: UPPER_ARM_LEN * (pose.upperArmScale - 1),
                      rotate: [
                        pose.elbowRotate,
                        pose.elbowRotate - 2,
                        pose.elbowRotate,
                      ],
                      originX: `${ELBOW_X}px`,
                      originY: `${ELBOW_Y}px`,
                    }
                  : {
                      y: UPPER_ARM_LEN * (pose.upperArmScale - 1),
                      rotate: pose.elbowRotate,
                      originX: `${ELBOW_X}px`,
                      originY: `${ELBOW_Y}px`,
                    }
              }
              transition={
                isHolding && !shouldReduceMotion
                  ? {
                      y: armSpringTransition,
                      rotate: {
                        duration: 3.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }
                  : armSpringTransition
              }
              style={{
                transformBox: 'view-box',
              }}
            >
              {/* Antebraço de (ELBOW_X, ELBOW_Y) até o punho (WRIST_X, WRIST_Y) — caimento oversized ~224 px */}
              <path
                d={`
                  M${ELBOW_X - 118} ${ELBOW_Y - 6}
                  C${ELBOW_X - 104} ${ELBOW_Y - 82} ${ELBOW_X + 84} ${ELBOW_Y - 82} ${ELBOW_X + 88} ${ELBOW_Y - 6}
                  C${ELBOW_X + 94} ${ELBOW_Y + 84} ${ELBOW_X + 82} ${ELBOW_Y + 188} ${ELBOW_X + 66} ${ELBOW_Y + 264}
                  C${ELBOW_X + 63} ${ELBOW_Y + 282} ${ELBOW_X + 52} ${ELBOW_Y + 298} ${ELBOW_X} ${ELBOW_Y + 300}
                  C${ELBOW_X - 54} ${ELBOW_Y + 298} ${ELBOW_X - 72} ${ELBOW_Y + 284} ${ELBOW_X - 76} ${ELBOW_Y + 264}
                  C${ELBOW_X - 122} ${ELBOW_Y + 206} ${ELBOW_X - 142} ${ELBOW_Y + 114} ${ELBOW_X - 118} ${ELBOW_Y - 6}Z
                `}
                fill={`url(#${sleeveForearmGradId})`}
              />

              {/* Sombra cel-shaded ampla na barriga inferior e dobra do cotovelo */}
              <path
                d={`
                  M${ELBOW_X - 118} ${ELBOW_Y - 6}
                  C${ELBOW_X - 100} ${ELBOW_Y - 52} ${ELBOW_X - 58} ${ELBOW_Y - 62} ${ELBOW_X - 42} ${ELBOW_Y - 40}
                  C${ELBOW_X - 54} ${ELBOW_Y + 22} ${ELBOW_X - 44} ${ELBOW_Y + 122} ${ELBOW_X - 32} ${ELBOW_Y + 204}
                  C${ELBOW_X - 24} ${ELBOW_Y + 246} ${ELBOW_X - 12} ${ELBOW_Y + 276} ${ELBOW_X + 4} ${ELBOW_Y + 296}
                  C${ELBOW_X - 44} ${ELBOW_Y + 298} ${ELBOW_X - 68} ${ELBOW_Y + 284} ${ELBOW_X - 76} ${ELBOW_Y + 264}
                  C${ELBOW_X - 122} ${ELBOW_Y + 206} ${ELBOW_X - 142} ${ELBOW_Y + 114} ${ELBOW_X - 118} ${ELBOW_Y - 6}Z
                `}
                fill="#351B40"
              />

              {/* Dobras orgânicas de moletom no cotovelo e próximo ao punho */}
              <path
                d={`
                  M${ELBOW_X - 52} ${ELBOW_Y + 26}Q${ELBOW_X - 4} ${ELBOW_Y + 38} ${ELBOW_X + 34} ${ELBOW_Y + 14}
                  M${ELBOW_X - 44} ${ELBOW_Y + 232}Q${ELBOW_X - 12} ${ELBOW_Y + 246} ${ELBOW_X + 18} ${ELBOW_Y + 236}
                `}
                stroke="#24102B"
                strokeWidth="3.4"
                strokeLinecap="round"
              />

              {/* Luz sutil na face superior iluminada do antebraço */}
              <path
                d={`M${ELBOW_X + 76} ${ELBOW_Y + 24}C${ELBOW_X + 78} ${ELBOW_Y + 112} ${ELBOW_X + 70} ${ELBOW_Y + 198} ${ELBOW_X + 58} ${ELBOW_Y + 258}`}
                stroke="#7D467D"
                strokeWidth="4.6"
                strokeLinecap="round"
                opacity="0.65"
              />

              {/* Contornos do antebraço (topo aberto para fundir na dobra do cotovelo) */}
              <path
                d={`
                  M${ELBOW_X - 118} ${ELBOW_Y - 6}
                  C${ELBOW_X - 142} ${ELBOW_Y + 114} ${ELBOW_X - 122} ${ELBOW_Y + 206} ${ELBOW_X - 76} ${ELBOW_Y + 264}
                  C${ELBOW_X - 72} ${ELBOW_Y + 274} ${ELBOW_X - 64} ${ELBOW_Y + 280} ${ELBOW_X - 58} ${ELBOW_Y + 282}
                  M${ELBOW_X + 88} ${ELBOW_Y - 6}
                  C${ELBOW_X + 94} ${ELBOW_Y + 84} ${ELBOW_X + 82} ${ELBOW_Y + 188} ${ELBOW_X + 66} ${ELBOW_Y + 264}
                  C${ELBOW_X + 63} ${ELBOW_Y + 274} ${ELBOW_X + 58} ${ELBOW_Y + 280} ${ELBOW_X + 54} ${ELBOW_Y + 282}
                `}
                stroke="#24102B"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Punho canelado da manga (~114 px de largura) */}
              <path
                d={`
                  M${WRIST_X - 59} ${WRIST_Y - 45}
                  C${WRIST_X - 24} ${WRIST_Y - 49} ${WRIST_X + 20} ${WRIST_Y - 49} ${WRIST_X + 55} ${WRIST_Y - 45}
                  C${WRIST_X + 60} ${WRIST_Y - 29} ${WRIST_X + 58} ${WRIST_Y - 11} ${WRIST_X + 51} ${WRIST_Y + 1}
                  C${WRIST_X + 20} ${WRIST_Y + 6} ${WRIST_X - 24} ${WRIST_Y + 6} ${WRIST_X - 54} ${WRIST_Y + 1}
                  C${WRIST_X - 62} ${WRIST_Y - 11} ${WRIST_X - 63} ${WRIST_Y - 29} ${WRIST_X - 59} ${WRIST_Y - 45}Z
                `}
                fill="#3E214A"
                stroke="#24102B"
                strokeWidth="4"
                strokeLinejoin="round"
              />

              {/* Sombra interna do punho */}
              <path
                d={`
                  M${WRIST_X - 59} ${WRIST_Y - 45}
                  C${WRIST_X - 36} ${WRIST_Y - 48} ${WRIST_X - 18} ${WRIST_Y - 48} ${WRIST_X - 8} ${WRIST_Y - 47}
                  L${WRIST_X - 14} ${WRIST_Y + 3}
                  C${WRIST_X - 30} ${WRIST_Y + 3} ${WRIST_X - 43} ${WRIST_Y + 2} ${WRIST_X - 54} ${WRIST_Y + 1}
                  C${WRIST_X - 62} ${WRIST_Y - 11} ${WRIST_X - 63} ${WRIST_Y - 29} ${WRIST_X - 59} ${WRIST_Y - 45}Z
                `}
                fill="#2D1638"
              />

              {/* Canelado do punho */}
              <path
                d={`
                  M${WRIST_X - 40} ${WRIST_Y - 42}L${WRIST_X - 37} ${WRIST_Y - 2}
                  M${WRIST_X - 20} ${WRIST_Y - 43}L${WRIST_X - 18} ${WRIST_Y - 1}
                  M${WRIST_X} ${WRIST_Y - 43}L${WRIST_X} ${WRIST_Y}
                  M${WRIST_X + 20} ${WRIST_Y - 43}L${WRIST_X + 18} ${WRIST_Y - 1}
                  M${WRIST_X + 38} ${WRIST_Y - 42}L${WRIST_X + 35} ${WRIST_Y - 2}
                `}
                stroke="#24102B"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Abertura escura por onde o pulso sai */}
              <ellipse
                cx={WRIST_X}
                cy={WRIST_Y - 2}
                rx="38"
                ry="8.5"
                fill="#210E2A"
              />

              {/* Pivô do Punho em (WRIST_X, WRIST_Y) */}
              <motion.g
                initial={false}
                animate={{
                  rotate: pose.wristRotate,
                  originX: `${WRIST_X}px`,
                  originY: `${WRIST_Y}px`,
                }}
                transition={armSpringTransition}
                style={{
                  transformBox: 'view-box',
                }}
              >
                {/* Referencial local da mão: +X vai para os dedos, -Y vai para cima (escala 1.32x) */}
                <g transform={`translate(${WRIST_X} ${WRIST_Y}) rotate(90) scale(1.32)`}>
                  {!hasCupInHand ? (
                    /* Mão aberta pronta para receber o copo */
                    <g data-testid="avatar-open-hand">
                      {/* Dedos de fundo (indicador e mínimo) */}
                      <path
                        d="
                          M54 -22
                          C76 -26 98 -28 111 -22
                          C118 -18 117 -8 108 -6
                          C94 -4 72 -4 56 -6Z
                        "
                        fill="#E5A28B"
                        stroke="#4A2229"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="
                          M48 14
                          C68 15 86 14 96 17
                          C102 20 100 28 91 29
                          C76 30 58 29 44 26Z
                        "
                        fill="#E5A28B"
                        stroke="#4A2229"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                      />

                      {/* Pulso, palma e dedos principais */}
                      <path
                        d="
                          M-10 -20
                          C8 -23 22 -28 34 -44
                          C42 -52 55 -51 57 -42
                          C59 -34 48 -24 44 -17
                          C64 -16 96 -14 114 -7
                          C123 -3 122 8 111 10
                          C94 12 76 11 64 11
                          C82 12 102 15 109 21
                          C115 26 112 34 102 35
                          C82 36 62 34 42 32
                          C20 30 2 25 -10 20Z
                        "
                        fill={`url(#${skinToneGradId})`}
                        stroke="#4A2229"
                        strokeWidth="2.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Sombra da palma em concha */}
                      <path
                        d="
                          M12 12
                          C28 21 52 24 76 24
                          C66 32 48 33 30 30
                          C14 27 0 23 -8 18Z
                        "
                        fill="#DF9381"
                      />
                      <path
                        d="M26 -14C34 -6 38 4 36 14"
                        stroke="#C47768"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                      />
                      <path
                        d="
                          M64 -4C78 -3 94 -2 108 1
                          M62 15C76 16 92 18 103 22
                        "
                        stroke="#4A2229"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : (
                    /* Mão em 3 camadas ("sanduíche") segurando o copo */
                    <g>
                      {/* Camada 1 (ATRÁS do copo): dorso dos 4 dedos contornando por trás */}
                      <path
                        d="
                          M44 -30
                          C68 -33 98 -34 109 -29
                          L109 18
                          C92 20 64 20 44 16Z
                        "
                        fill="#DC9782"
                        stroke="#4A2229"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                      />

                      {/* Camada 2 (MEIO): CoffeeCupArt em escala realista + sombra de contato */}
                      <motion.g
                        data-testid="avatar-held-coffee"
                        initial={false}
                        animate={
                          isDrinking && !shouldReduceMotion
                            ? { y: [0, -3.5, -0.8, -3.5, 0] }
                            : { y: 0 }
                        }
                        transition={
                          isDrinking && !shouldReduceMotion
                            ? { delay: 0.24, duration: 0.9, ease: 'easeInOut' }
                            : { duration: 0.2 }
                        }
                      >
                        <g transform="translate(74 -8) scale(1.3) translate(-60 -84)">
                          <CoffeeCupArt
                            showSteam={true}
                            highlighted={true}
                          />
                        </g>
                        {/* Sombra sutil de contato da palma/polegar no copo */}
                        <path
                          d="
                            M40 -31
                            C48 -28 53 -15 51 3
                            C50 12 46 17 41 19
                            C39 7 39 -13 40 -31Z
                          "
                          fill="#1B0D24"
                          fillOpacity="0.16"
                        />
                      </motion.g>

                      {/* Camada 3 (FRENTE): 4 pontas arredondadas dos dedos à direita + palma/polegar à esquerda */}
                      <g>
                        <path
                          d="
                            M101 -31
                            C111 -32 117 -27 116 -21
                            C115 -16 108 -14 100 -16
                            C96 -20 96 -27 101 -31Z
                          "
                          fill={`url(#${skinToneGradId})`}
                          stroke="#4A2229"
                          strokeWidth="2.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="
                            M102 -16
                            C113 -17 119 -11 118 -5
                            C117 0 109 2 100 0
                            C96 -4 96 -12 102 -16Z
                          "
                          fill={`url(#${skinToneGradId})`}
                          stroke="#4A2229"
                          strokeWidth="2.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="
                            M101 0
                            C111 -1 117 4 116 10
                            C115 15 108 16 99 14
                            C95 10 95 4 101 0Z
                          "
                          fill={`url(#${skinToneGradId})`}
                          stroke="#4A2229"
                          strokeWidth="2.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="
                            M98 13
                            C107 13 112 17 111 22
                            C110 26 104 27 96 25
                            C93 21 93 16 98 13Z
                          "
                          fill="#F3B393"
                          stroke="#4A2229"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="
                            M100 -18C106 -17 111 -17 114 -19
                            M100 -2C107 -1 113 -1 116 -3
                            M99 12C106 13 111 13 114 11
                          "
                          stroke="#DF9381"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </g>

                      {/* Pulso, palma e polegar na frente da borda esquerda do copo */}
                      <path
                        d="
                          M-10 -20
                          C8 -23 21 -28 35 -34
                          C48 -39 60 -35 64 -28
                          C67 -22 63 -15 55 -14
                          C48 -13 43 -13 40 -12
                          C47 -4 50 7 49 18
                          C48 25 39 28 24 27
                          C10 26 -2 23 -10 20Z
                        "
                        fill={`url(#${skinToneGradId})`}
                        stroke="#4A2229"
                        strokeWidth="2.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <path
                        d="
                          M-7 13
                          C8 18 24 21 44 19
                          C41 25 32 27 20 26
                          C8 25 -3 22 -9 18Z
                        "
                        fill="#DF9381"
                      />

                      <path
                        d="M28 -12C35 -6 38 3 36 13"
                        stroke="#C97D6C"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M34 -30C44 -33 53 -32 58 -28"
                        stroke="#FFE3CC"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        opacity="0.8"
                      />
                    </g>
                  )}
                </g>
              </motion.g>
            </motion.g>
          </motion.g>
        </g>
      )}

      {/* Lábio curto encostado na quina esquerda da tampa durante o gole (estilo GIF) */}
      {isDrinking && (
        <motion.g
          data-testid="avatar-sipping-upper-lip"
          pointerEvents="none"
          initial={shouldReduceMotion ? false : { opacity: 0, x: 0, y: 0 }}
          animate={
            shouldReduceMotion
              ? { opacity: 1, x: 0, y: 0 }
              : {
                  opacity: 1,
                  x: [0, 2, 0.4, 2, 0],
                  y: [0, 0.7, 0, 0.7, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  opacity: { delay: 0.22, duration: 0.1 },
                  x: { delay: 0.24, duration: 0.88, ease: 'easeInOut' },
                  y: { delay: 0.24, duration: 0.88, ease: 'easeInOut' },
                }
          }
        >
          {/* Pequeno encaixe do lábio superior na quina esquerda da tampa (sem invadir a tampa) */}
          <path
            d="
              M1160 806
              Q1182 806 1200 812
              L1199 819
              Q1180 819 1162 817Z
            "
            fill="#FCCCA8"
          />
          {/* Linha curta da boca encontrando o copo + cantinho da bochecha */}
          <path
            d="M1162 817Q1181 819 1199 819"
            stroke="#3B2022"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M1161 811Q1156 817 1162 823"
            stroke="#C47B67"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </motion.g>
      )}
    </motion.svg>
  );
}
