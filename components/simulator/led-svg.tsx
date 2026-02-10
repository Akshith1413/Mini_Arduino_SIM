"use client"

import { useSimulatorStore } from "@/lib/simulator-store"

interface LEDSVGProps {
  isSelected: boolean
}

export function LEDSVG({ isSelected }: LEDSVGProps) {
  const { ledOn, isSimulating, ledPin } = useSimulatorStore()

  const glowActive = isSimulating && ledOn

  return (
    <svg width="100" height="140" viewBox="0 0 100 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="led-glow-active" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="blur1" />
          <feGaussianBlur stdDeviation="20" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="led-body-on" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#a3ffa3" />
          <stop offset="40%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#166534" />
        </radialGradient>
        <radialGradient id="led-body-off" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#2a4a2a" />
          <stop offset="40%" stopColor="#1a3a1a" />
          <stop offset="100%" stopColor="#0d1f0d" />
        </radialGradient>
        <linearGradient id="led-reflection" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.4" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer glow when ON */}
      {glowActive && (
        <>
          <circle cx="50" cy="50" r="45" fill="#22c55e" opacity="0.08" />
          <circle cx="50" cy="50" r="35" fill="#22c55e" opacity="0.12" />
        </>
      )}

      {/* LED Body - 3D dome shape */}
      <g filter={glowActive ? "url(#led-glow-active)" : undefined}>
        {/* Base flat part */}
        <ellipse cx="50" cy="68" rx="22" ry="6" fill={glowActive ? "#166534" : "#0d1f0d"} />

        {/* LED dome */}
        <path
          d="M28 68 C28 68 28 30 50 20 C72 30 72 68 72 68 Z"
          fill={glowActive ? "url(#led-body-on)" : "url(#led-body-off)"}
          stroke={isSelected ? "hsl(142, 72%, 50%)" : "hsl(220, 14%, 25%)"}
          strokeWidth={isSelected ? 2 : 1}
        />

        {/* Glass reflection */}
        <path
          d="M36 55 C36 45 42 30 50 25 C45 30 40 42 40 55 Z"
          fill="url(#led-reflection)"
        />

        {/* Top highlight */}
        <ellipse cx="45" cy="32" rx="5" ry="3" fill="white" opacity={glowActive ? 0.5 : 0.1} />
      </g>

      {/* Legs */}
      {/* Anode (+) - longer */}
      <line x1="42" y1="74" x2="42" y2="115" stroke="#bbb" strokeWidth="2.5" strokeLinecap="round" />
      <text x="42" y="125" textAnchor="middle" fontSize="8" fill="#22c55e" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">+</text>

      {/* Cathode (-) - shorter */}
      <line x1="58" y1="74" x2="58" y2="105" stroke="#bbb" strokeWidth="2.5" strokeLinecap="round" />
      <text x="58" y="125" textAnchor="middle" fontSize="8" fill="#888" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">-</text>

      {/* Label */}
      <text x="50" y="138" textAnchor="middle" fontSize="8" fill="#8899aa" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">
        LED (D{ledPin})
      </text>

      {/* Status indicator */}
      {isSimulating && (
        <g>
          <circle cx="82" cy="20" r="6" fill={glowActive ? "#22c55e" : "#333"} />
          <text x="82" y="23" textAnchor="middle" fontSize="5" fill={glowActive ? "#000" : "#666"} fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">
            {glowActive ? "ON" : "OFF"}
          </text>
        </g>
      )}
    </svg>
  )
}
