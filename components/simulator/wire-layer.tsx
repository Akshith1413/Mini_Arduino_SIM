"use client"

import { useSimulatorStore } from "@/lib/simulator-store"
import { useMemo } from "react"

interface WirePoint {
  x: number
  y: number
}

function getComponentAnchor(
  component: { type: string; x: number; y: number },
  pinType: string
): WirePoint {
  const cx = component.x
  const cy = component.y

  if (component.type === "arduino") {
    // Pin positions on the Arduino SVG
    if (pinType.startsWith("D")) {
      const pinNum = parseInt(pinType.slice(1))
      const idx = pinNum - 2
      const col = idx % 6
      const row = Math.floor(idx / 6)
      return {
        x: cx + 25 + col * 32,
        y: cy + 190 + row * 35,
      }
    }
    if (pinType === "GND") {
      return { x: cx + 40, y: cy + 282 }
    }
    if (pinType === "GND2") {
      return { x: cx + 90, y: cy + 282 }
    }
  }

  if (component.type === "led") {
    if (pinType === "anode") {
      return { x: cx + 42, y: cy + 74 }
    }
    if (pinType === "cathode") {
      return { x: cx + 58, y: cy + 74 }
    }
  }

  if (component.type === "pushbutton") {
    if (pinType === "out") {
      return { x: cx + 25, y: cy + 80 }
    }
    if (pinType === "gnd") {
      return { x: cx + 75, y: cy + 80 }
    }
  }

  return { x: cx, y: cy }
}

function createCurvedPath(from: WirePoint, to: WirePoint): string {
  const dy = to.y - from.y
  const midY = from.y + dy * 0.5

  return `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`
}

export function WireLayer() {
  const { wires, components, isSimulating, ledOn } = useSimulatorStore()

  const wirePaths = useMemo(() => {
    return wires.map((wire) => {
      const fromComp = components.find((c) => c.id === wire.from.componentId)
      const toComp = components.find((c) => c.id === wire.to.componentId)

      if (!fromComp || !toComp) return null

      const fromPoint = getComponentAnchor(fromComp, wire.from.pin)
      const toPoint = getComponentAnchor(toComp, wire.to.pin)
      const path = createCurvedPath(fromPoint, toPoint)

      const isSignalWire = (wire.id.includes("led-") && !wire.id.includes("gnd")) ||
                           (wire.id.includes("btn-") && !wire.id.includes("gnd"))
      const isActive = isSimulating && ledOn && isSignalWire

      return {
        ...wire,
        path,
        fromPoint,
        toPoint,
        isActive,
        isSignalWire,
      }
    }).filter(Boolean)
  }, [wires, components, isSimulating, ledOn])

  if (wirePaths.length === 0) return null

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 5 }}
    >
      <defs>
        <filter id="wire-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="wire-strong-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {wirePaths.map((wp) => {
        if (!wp) return null
        return (
          <g key={wp.id}>
            {/* Wire shadow */}
            <path
              d={wp.path}
              fill="none"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Main wire */}
            <path
              d={wp.path}
              fill="none"
              stroke={wp.color}
              strokeWidth="3"
              strokeLinecap="round"
              filter={wp.isActive ? "url(#wire-strong-glow)" : wp.isSignalWire ? "url(#wire-glow)" : undefined}
              opacity={wp.isActive ? 1 : 0.8}
            />

            {/* Animated flow dots */}
            {wp.isActive && (
              <circle r="3" fill="white" opacity="0.8">
                <animateMotion dur="1s" repeatCount="indefinite" path={wp.path} />
              </circle>
            )}

            {/* Connection dots */}
            <circle cx={wp.fromPoint.x} cy={wp.fromPoint.y} r="4" fill={wp.color} stroke="#000" strokeWidth="1" />
            <circle cx={wp.toPoint.x} cy={wp.toPoint.y} r="4" fill={wp.color} stroke="#000" strokeWidth="1" />
          </g>
        )
      })}
    </svg>
  )
}
