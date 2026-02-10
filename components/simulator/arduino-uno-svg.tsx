"use client"

import { useSimulatorStore } from "@/lib/simulator-store"

interface ArduinoUnoSVGProps {
  isSelected: boolean
}

export function ArduinoUnoSVG({ isSelected }: ArduinoUnoSVGProps) {
  const { isSimulating, ledPin, buttonPin } = useSimulatorStore()

  return (
    <svg width="220" height="320" viewBox="0 0 220 320" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="board-shadow" x="-10" y="-10" width="240" height="340">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.5" />
        </filter>
        <linearGradient id="board-gradient" x1="0" y1="0" x2="220" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1a5276" />
          <stop offset="1" stopColor="#0d3446" />
        </linearGradient>
        <filter id="led-power-glow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Main Board */}
      <rect
        x="2" y="2" width="216" height="316" rx="8"
        fill="url(#board-gradient)"
        stroke={isSelected ? "hsl(142, 72%, 50%)" : "hsl(220, 14%, 22%)"}
        strokeWidth={isSelected ? 2.5 : 1.5}
        filter="url(#board-shadow)"
      />

      {/* Circuit Traces */}
      <g opacity="0.15">
        {[40, 80, 120, 160, 200, 240, 280].map((y) => (
          <line key={`h-${y}`} x1="15" y1={y} x2="205" y2={y} stroke="#4ec9b0" strokeWidth="0.5" />
        ))}
        {[40, 80, 120, 160, 180].map((x) => (
          <line key={`v-${x}`} x1={x} y1="15" x2={x} y2="305" stroke="#4ec9b0" strokeWidth="0.5" />
        ))}
      </g>

      {/* USB Connector */}
      <rect x="85" y="2" width="50" height="35" rx="3" fill="#888" stroke="#666" strokeWidth="1" />
      <rect x="92" y="5" width="36" height="25" rx="2" fill="#555" />
      <text x="110" y="22" textAnchor="middle" fontSize="6" fill="#ddd" fontFamily="var(--font-jetbrains-mono)">USB</text>

      {/* Reset Button */}
      <circle cx="40" cy="50" r="8" fill="#333" stroke="#555" strokeWidth="1" />
      <circle cx="40" cy="50" r="5" fill="#e74c3c" />
      <text x="40" y="67" textAnchor="middle" fontSize="5" fill="#8899aa" fontFamily="var(--font-jetbrains-mono)">RST</text>

      {/* Power LED */}
      <g filter={isSimulating ? "url(#led-power-glow)" : undefined}>
        <circle cx="175" cy="50" r="4" fill={isSimulating ? "#22c55e" : "#1a3a2a"} />
        {isSimulating && (
          <circle cx="175" cy="50" r="6" fill="none" stroke="#22c55e" strokeWidth="0.5" opacity="0.5" />
        )}
      </g>
      <text x="175" y="64" textAnchor="middle" fontSize="5" fill="#8899aa" fontFamily="var(--font-jetbrains-mono)">ON</text>

      {/* MCU Chip */}
      <rect x="65" y="100" width="90" height="50" rx="4" fill="#111" stroke="#333" strokeWidth="1" />
      <text x="110" y="120" textAnchor="middle" fontSize="7" fill="#8899aa" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">ATmega328P</text>
      <text x="110" y="135" textAnchor="middle" fontSize="5" fill="#667788" fontFamily="var(--font-jetbrains-mono)">Arduino Uno</text>

      {/* Chip pins (decoration) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={`chip-pin-l-${i}`}>
          <rect x="58" y={105 + i * 5} width="7" height="2" fill="#888" />
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={`chip-pin-r-${i}`}>
          <rect x="155" y={105 + i * 5} width="7" height="2" fill="#888" />
        </g>
      ))}

      {/* Digital Pins Header */}
      <text x="110" y="175" textAnchor="middle" fontSize="6" fill="#66aacc" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">DIGITAL PINS</text>

      {/* Digital Pins 2-13 */}
      {Array.from({ length: 12 }, (_, i) => {
        const pinNum = i + 2
        const col = i % 6
        const row = Math.floor(i / 6)
        const px = 25 + col * 32
        const py = 190 + row * 35

        const isLedPin = pinNum === ledPin
        const isBtnPin = pinNum === buttonPin
        const pinColor = isLedPin ? "#22c55e" : isBtnPin ? "#0ea5e9" : "#888"

        return (
          <g key={`dpin-${pinNum}`}>
            <rect x={px - 8} y={py - 8} width="16" height="16" rx="2" fill="#1a1f2e" stroke={pinColor} strokeWidth="1" />
            <rect x={px - 3} y={py - 3} width="6" height="6" rx="1" fill={pinColor} />
            <text x={px} y={py + 18} textAnchor="middle" fontSize="6" fill={pinColor} fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">
              D{pinNum}
            </text>
            {isLedPin && (
              <text x={px} y={py + 26} textAnchor="middle" fontSize="4" fill="#22c55e" fontFamily="var(--font-jetbrains-mono)">LED</text>
            )}
            {isBtnPin && (
              <text x={px} y={py + 26} textAnchor="middle" fontSize="4" fill="#0ea5e9" fontFamily="var(--font-jetbrains-mono)">BTN</text>
            )}
          </g>
        )
      })}

      {/* GND & 5V */}
      <g>
        <rect x="20" y="275" width="40" height="14" rx="3" fill="#1a1f2e" stroke="#e74c3c" strokeWidth="1" />
        <text x="40" y="285" textAnchor="middle" fontSize="7" fill="#e74c3c" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">GND</text>
      </g>
      <g>
        <rect x="70" y="275" width="40" height="14" rx="3" fill="#1a1f2e" stroke="#e74c3c" strokeWidth="1" />
        <text x="90" y="285" textAnchor="middle" fontSize="7" fill="#e74c3c" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">GND</text>
      </g>
      <g>
        <rect x="120" y="275" width="30" height="14" rx="3" fill="#1a1f2e" stroke="#f39c12" strokeWidth="1" />
        <text x="135" y="285" textAnchor="middle" fontSize="7" fill="#f39c12" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">5V</text>
      </g>
      <g>
        <rect x="160" y="275" width="40" height="14" rx="3" fill="#1a1f2e" stroke="#f39c12" strokeWidth="1" />
        <text x="180" y="285" textAnchor="middle" fontSize="7" fill="#f39c12" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">3.3V</text>
      </g>

      {/* Corner mounting holes */}
      <circle cx="15" cy="15" r="5" fill="none" stroke="#4a5568" strokeWidth="1" />
      <circle cx="205" cy="15" r="5" fill="none" stroke="#4a5568" strokeWidth="1" />
      <circle cx="15" cy="305" r="5" fill="none" stroke="#4a5568" strokeWidth="1" />
      <circle cx="205" cy="305" r="5" fill="none" stroke="#4a5568" strokeWidth="1" />

      {/* Brand label */}
      <text x="110" y="305" textAnchor="middle" fontSize="8" fill="#4a6a8a" fontWeight="bold" fontFamily="var(--font-jetbrains-mono)">ARDUINO UNO R3</text>
    </svg>
  )
}
