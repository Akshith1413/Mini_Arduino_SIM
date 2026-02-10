"use client"

import {
  useSimulatorStore,
  setViewMode,
  startSimulation,
  stopSimulation,
} from "@/lib/simulator-store"
import {
  Play,
  Square,
  Monitor,
  Code2,
  Columns2,
  Cpu,
  CircleDot,
  Zap,
} from "lucide-react"

export function SimulatorToolbar() {
  const { isSimulating, viewMode, components, ledOn, buttonPressed } = useSimulatorStore()

  const hasAllComponents = components.length === 3
  const canSimulate = hasAllComponents

  return (
    <header className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/80 backdrop-blur-sm">
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Cpu className="w-6 h-6 text-primary" />
            {isSimulating && (
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            )}
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight text-foreground">Arduino Simulator</h1>
            <span className="text-[10px] text-muted-foreground font-mono">Interactive Circuit Builder</span>
          </div>
        </div>
      </div>

      {/* Center: View Toggle */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/60 border border-border/50">
        {[
          { mode: "circuit" as const, icon: Monitor, label: "Circuit" },
          { mode: "split" as const, icon: Columns2, label: "Split" },
          { mode: "code" as const, icon: Code2, label: "Code" },
        ].map(({ mode, icon: Icon, label }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
              ${viewMode === mode
                ? "bg-background text-foreground shadow-sm border border-border/50"
                : "text-muted-foreground hover:text-foreground"
              }
            `}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Right: Simulation Controls */}
      <div className="flex items-center gap-3">
        {/* Status indicators during simulation */}
        {isSimulating && (
          <div className="flex items-center gap-3 mr-2">
            <div className="flex items-center gap-1.5">
              <CircleDot className={`w-3.5 h-3.5 ${ledOn ? "text-emerald-400" : "text-muted-foreground/40"}`} />
              <span className={`text-[10px] font-mono ${ledOn ? "text-emerald-400" : "text-muted-foreground/40"}`}>
                LED {ledOn ? "ON" : "OFF"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className={`w-3.5 h-3.5 ${buttonPressed ? "text-sky-400" : "text-muted-foreground/40"}`} />
              <span className={`text-[10px] font-mono ${buttonPressed ? "text-sky-400" : "text-muted-foreground/40"}`}>
                BTN {buttonPressed ? "HIGH" : "LOW"}
              </span>
            </div>
          </div>
        )}

        {/* Start/Stop buttons */}
        {!isSimulating ? (
          <button
            onClick={startSimulation}
            disabled={!canSimulate}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300
              ${canSimulate
                ? "bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/25 active:scale-95 hover:scale-[1.02]"
                : "bg-secondary text-muted-foreground cursor-not-allowed opacity-50"
              }
            `}
          >
            <Play className="w-4 h-4" />
            <span>Start</span>
          </button>
        ) : (
          <button
            onClick={stopSimulation}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-destructive text-destructive-foreground hover:shadow-lg hover:shadow-destructive/25 active:scale-95 hover:scale-[1.02] transition-all duration-300"
          >
            <Square className="w-4 h-4" />
            <span>Stop</span>
          </button>
        )}
      </div>
    </header>
  )
}
