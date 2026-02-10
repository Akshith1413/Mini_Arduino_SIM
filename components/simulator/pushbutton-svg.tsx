"use client"

import { useSimulatorStore, pressButton, releaseButton } from "@/lib/simulator-store"

interface PushButtonSVGProps {
  isSelected: boolean
}

export function PushButtonSVG({ isSelected }: PushButtonSVGProps) {
  const { buttonPressed, isSimulating, buttonPin } = useSimulatorStore()

  return (
    <svg width="100" height="120" viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="btn-shadow" x="-5" y="-5" width="110" height="130">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.4" />
        </filter>
        <linearGradient id="btn-body-grad" x1="0" y1="0" x2="100" y2="100">
          <stop offset="0%" stopColor="#2d3748" />
          <stop offset="100%" stopColor="#1a202c" />
        </linearGradient>
        <linearGradient id="btn-cap-idle" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="btn-cap-pressed" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <filter id="btn-press-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Button housing */}
      <g filter="url(#btn-shadow)">
        <rect
          x="15" y="20" width="70" height="60" rx="6"
          fill="url(#btn-body-grad)"
          stroke={isSelected ? "hsl(199, 89%, 48%)" : "hsl(220, 14%, 25%)"}
          strokeWidth={isSelected ? 2 : 1}
        />

        {/* Housing details - grooves */}
        <line x1="20" y1="25" x2="80" y2="25" stroke="#3a4558" strokeWidth="0.5" />
        <line x1="20" y1="75" x2="80" y2="75" stroke="#3a4558" strokeWidth="0.5" />

        {/* Button cap - 3D effect */}
        <g
          filter={buttonPressed && isSimulating ? "url(#btn-press-glow)" : undefined}
          style={{ cursor: isSimulating ? "pointer" : "default" }}
          onMouseDown={() => {
            if (isSimulating) pressButton()
          }}
          onMouseUp={() => {
            if (isSimulating) releaseButton()
          }}
          onMouseLeave={() => {
            if (isSimulating && buttonPressed) releaseButton()
          }}
          onTouchStart={(e) => {
            e.preventDefault()
            if (isSimulating) pressButton()
          }}
          onTouchEnd={(e) => {
            e.preventDefault()
            if (isSimulating) releaseButton()
          }}
        >
          {/* Button shadow ring */}
          <circle cx="50" cy={buttonPressed && isSimulating ? 52 : 50} r="18" fill="#111" opacity="0.3" />

          {/* Main button cap */}
          <circle
            cx="50"
            cy={buttonPressed && isSimulating ? 52 : 48}
            r="15"
            fill={buttonPressed && isSimulating ? "url(#btn-cap-pressed)" : "url(#btn-cap-idle)"}
            stroke="#b45309"
            strokeWidth="1.5"
          />

          {/* Button cap highlight */}
          <ellipse
            cx="46"
            cy={buttonPressed && isSimulating ? 46 : 42}
            rx="7"
            ry="4"
            fill="white"
            opacity={buttonPressed && isSimulating ? 0.15 : 0.3}
          />
        </g>
      </g>

      {/* Pins */}
      {/* Left pins */}
      <line x1="25" y1="80" x2="25" y2="100" stroke="#bbb" strokeWidth="2" strokeLinecap="round" />
      <line x1="45" y1="80" x2="45" y2="100" stroke="#bbb" strokeWidth="2" strokeLinecap="round" />
      {/* Right pins */}
      <line x1="55" y1="80" x2="55" y2="100" stroke="#bbb" strokeWidth="2" strokeLinecap="round" />
      <line x1="75" y1="80" x2="75" y2="100" stroke="#bbb" strokeWidth="2" strokeLinecap="round" />

      {/* Labels */}
      <text x="25" y="112" textAnchor="middle" fontSize="6" fill="#0ea5e9" fontFamily="var(--font-jetbrains-mono)">OUT</text>
      <text x="75" y="112" textAnchor="middle" fontSize="6" fill="#888" fontFamily="var(--font-jetbrains-mono)">GND</text>

      {/* Component label */}
      <text x="50" y="16" textAnchor="middle" fontSize="7" fill="#8899aa" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">
        BTN (D{buttonPin})
      </text>

      {/* Status indicator */}
      {isSimulating && (
        <g>
          <rect x="70" y="5" width="26" height="14" rx="7" fill={buttonPressed ? "#0ea5e9" : "#1a2333"} stroke="#0ea5e9" strokeWidth="0.5" />
          <text x="83" y="15" textAnchor="middle" fontSize="5" fill={buttonPressed ? "#000" : "#555"} fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">
            {buttonPressed ? "HIGH" : "LOW"}
          </text>
        </g>
      )}
    </svg>
  )
}
