import { motion, useReducedMotion } from 'motion/react';

interface CoffeeCupArtProps {
  showSteam?: boolean;
  highlighted?: boolean;
}

export function CoffeeCupArt({ showSteam = true, highlighted = false }: CoffeeCupArtProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <g>
      {/* Vapor suave acima da tampa */}
      {showSteam && (
        <g>
          <motion.path
            d="M46 24C44 17 49 14 47 7"
            stroke={highlighted ? '#E3C4F0' : 'var(--accent-text)'}
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={shouldReduceMotion ? undefined : { opacity: [0.35, 0.9, 0.35], y: [0, -4, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M62 22C60 14 66 11 63 3"
            stroke={highlighted ? '#E3C4F0' : 'var(--accent-text)'}
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={
              shouldReduceMotion ? undefined : { opacity: [0.85, 0.3, 0.85], y: [-2, -6, -2] }
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M76 25C74 18 79 15 77 8"
            stroke={highlighted ? '#E3C4F0' : 'var(--accent-text)'}
            strokeWidth="2.8"
            strokeLinecap="round"
            animate={shouldReduceMotion ? undefined : { opacity: [0.3, 0.8, 0.3], y: [0, -3.5, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )}

      {/* Sombra na base */}
      <ellipse cx="60" cy="127" rx="28" ry="6" fill="#1B0D24" fillOpacity="0.28" />

      {/* Corpo do copo (creme com sombra lateral cel-shaded) */}
      <path
        d="M31 46H89L80 122C79.5 125.5 76.5 128 73 128H47C43.5 128 40.5 125.5 40 122L31 46Z"
        fill="#F5EDE3"
        stroke="#1B0D24"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path d="M68 46H89L80 122C79.5 125.5 76.5 128 73 128H64L68 46Z" fill="#DECDBB" />

      {/* Luva térmica Terracota com destaque </> */}
      <path
        d="M34 65H86L82 103H38L34 65Z"
        fill="#31003D"
        stroke="#1B0D24"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M67 65H86L82 103H65L67 65Z" fill="#B63B1B" />
      <path d="M36 69H62" stroke="#8A3FA8" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <text
        x="60"
        y="89"
        textAnchor="middle"
        fill="#FFF8ED"
        fontFamily="JetBrains Mono, monospace"
        fontSize="14"
        fontWeight="700"
      >
        &lt;/&gt;
      </text>

      {/* Tampa estruturada ameixa-escuro */}
      <path
        d="M27 38C27 34.5 29.8 32 33.3 32H86.7C90.2 32 93 34.5 93 38V45C93 46.7 91.7 48 90 48H30C28.3 48 27 46.7 27 45V38Z"
        fill="#3E244A"
        stroke="#1B0D24"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path
        d="M34 32L39 24C40 22.5 41.6 21.5 43.4 21.5H76.6C78.4 21.5 80 22.5 81 24L86 32H34Z"
        fill="#2A1733"
        stroke="#1B0D24"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M35 38H74" stroke="#6B467C" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

interface CoffeeCupSvgProps {
  className?: string;
  showSteam?: boolean;
  highlighted?: boolean;
}

export function CoffeeCupSvg({
  className = 'h-16 w-16',
  showSteam = true,
  highlighted = false,
}: CoffeeCupSvgProps) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
      className={`${className} select-none overflow-visible`}
    >
      <CoffeeCupArt showSteam={showSteam} highlighted={highlighted} />
    </svg>
  );
}
