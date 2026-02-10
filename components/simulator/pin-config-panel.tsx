"use client"

import {
  useSimulatorStore,
  setLedPin,
  setButtonPin,
  getAvailablePinsForLed,
  getAvailablePinsForButton,
} from "@/lib/simulator-store"
import { Settings2, Lightbulb, ToggleLeft } from "lucide-react"

export function PinConfigPanel() {
  const { ledPin, buttonPin, components, isSimulating } = useSimulatorStore()

  const hasLed = components.some((c) => c.type === "led")
  const hasButton = components.some((c) => c.type === "pushbutton")
  const hasArduino = components.some((c) => c.type === "arduino")

  const availableLedPins = getAvailablePinsForLed()
  const availableButtonPins = getAvailablePinsForButton()

  if (!hasArduino) return null

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2 mb-1 px-1">
        <Settings2 className="w-3.5 h-3.5 text-accent" />
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">
          Pin Configuration
        </span>
      </div>

      {/* LED Pin Config */}
      {hasLed && (
        <div className="rounded-xl bg-secondary/40 border border-border/50 p-3 transition-all duration-300 hover:border-primary/30">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">LED Pin</p>
              <p className="text-[10px] text-muted-foreground">Digital Output</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {availableLedPins.map((pin) => (
              <button
                key={pin}
                onClick={() => !isSimulating && setLedPin(pin)}
                disabled={isSimulating}
                className={`
                  relative w-9 h-9 rounded-lg text-xs font-mono font-bold transition-all duration-200
                  ${pin === ledPin
                    ? "bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-500/30 scale-105"
                    : "bg-card hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/50 hover:border-emerald-500/30"
                  }
                  ${isSimulating ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95"}
                `}
              >
                {pin}
                {pin === ledPin && (
                  <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <div className="h-1 w-1 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-mono text-emerald-400/70">
              Current: D{ledPin}
            </span>
          </div>
        </div>
      )}

      {/* Button Pin Config */}
      {hasButton && (
        <div className="rounded-xl bg-secondary/40 border border-border/50 p-3 transition-all duration-300 hover:border-accent/30">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center">
              <ToggleLeft className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Button Pin</p>
              <p className="text-[10px] text-muted-foreground">Digital Input (Pull-up)</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {availableButtonPins.map((pin) => (
              <button
                key={pin}
                onClick={() => !isSimulating && setButtonPin(pin)}
                disabled={isSimulating}
                className={`
                  relative w-9 h-9 rounded-lg text-xs font-mono font-bold transition-all duration-200
                  ${pin === buttonPin
                    ? "bg-sky-500 text-sky-950 shadow-md shadow-sky-500/30 scale-105"
                    : "bg-card hover:bg-secondary text-muted-foreground hover:text-foreground border border-border/50 hover:border-sky-500/30"
                  }
                  ${isSimulating ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95"}
                `}
              >
                {pin}
                {pin === buttonPin && (
                  <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-sky-300 animate-pulse" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <div className="h-1 w-1 rounded-full bg-sky-500" />
            <span className="text-[10px] font-mono text-sky-400/70">
              Current: D{buttonPin}
            </span>
          </div>
        </div>
      )}

      {/* Pin conflict warning */}
      {isSimulating && (
        <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-[10px] text-amber-400/80 font-mono">
            Stop simulation to change pin assignments
          </p>
        </div>
      )}

      {/* Pin rules info */}
      <div className="px-3 py-2 rounded-lg bg-secondary/30 border border-border/30">
        <p className="text-[10px] text-muted-foreground font-mono leading-relaxed">
          Pins 2-13 available. Each component must use a unique pin. Code updates automatically.
        </p>
      </div>
    </div>
  )
}
