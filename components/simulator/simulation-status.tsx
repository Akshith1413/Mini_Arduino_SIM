"use client"

import { useSimulatorStore } from "@/lib/simulator-store"
import { Activity, Lightbulb, ToggleLeft, Cpu, Zap } from "lucide-react"

export function SimulationStatus() {
  const { isSimulating, ledOn, buttonPressed, ledPin, buttonPin, components } = useSimulatorStore()

  const hasArduino = components.some((c) => c.type === "arduino")
  const hasLed = components.some((c) => c.type === "led")
  const hasButton = components.some((c) => c.type === "pushbutton")

  if (!isSimulating) {
    return (
      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center gap-2 mb-1 px-1">
          <Activity className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">
            Status
          </span>
        </div>

        <div className="rounded-xl bg-secondary/30 border border-border/50 p-3">
          <div className="flex flex-col gap-2">
            {[
              { name: "Arduino Uno", placed: hasArduino, icon: Cpu },
              { name: "LED", placed: hasLed, icon: Lightbulb },
              { name: "Push Button", placed: hasButton, icon: ToggleLeft },
            ].map(({ name, placed, icon: Icon }) => (
              <div key={name} className="flex items-center gap-2">
                <Icon className={`w-3.5 h-3.5 ${placed ? "text-primary" : "text-muted-foreground/30"}`} />
                <span className={`text-xs font-mono ${placed ? "text-foreground" : "text-muted-foreground/50"}`}>
                  {name}
                </span>
                <div className={`ml-auto h-1.5 w-1.5 rounded-full ${placed ? "bg-primary" : "bg-muted-foreground/20"}`} />
              </div>
            ))}
          </div>

          {hasArduino && hasLed && hasButton && (
            <div className="mt-3 pt-2 border-t border-border/30">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-mono text-primary">Ready to simulate</span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 p-3">
      <div className="flex items-center gap-2 mb-1 px-1">
        <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
          Simulating
        </span>
      </div>

      {/* GPIO States */}
      <div className="rounded-xl bg-secondary/40 border border-primary/20 p-3">
        <p className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-wider">GPIO States</p>

        <div className="flex flex-col gap-3">
          {/* Button State */}
          <div className="flex items-center gap-3">
            <div className={`
              w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
              ${buttonPressed ? "bg-sky-500/20 shadow-md shadow-sky-500/10" : "bg-muted/30"}
            `}>
              <ToggleLeft className={`w-4 h-4 transition-colors duration-200 ${buttonPressed ? "text-sky-400" : "text-muted-foreground/40"}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-foreground">D{buttonPin}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${buttonPressed ? "bg-sky-500/20 text-sky-400" : "bg-muted/50 text-muted-foreground/50"}`}>
                  {buttonPressed ? "HIGH" : "LOW"}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-muted/30 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${buttonPressed ? "bg-sky-400 w-full" : "bg-muted-foreground/10 w-0"}`}
                />
              </div>
            </div>
          </div>

          {/* LED State */}
          <div className="flex items-center gap-3">
            <div className={`
              w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
              ${ledOn ? "bg-emerald-500/20 shadow-md shadow-emerald-500/10" : "bg-muted/30"}
            `}>
              <Lightbulb className={`w-4 h-4 transition-colors duration-200 ${ledOn ? "text-emerald-400" : "text-muted-foreground/40"}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-foreground">D{ledPin}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${ledOn ? "bg-emerald-500/20 text-emerald-400" : "bg-muted/50 text-muted-foreground/50"}`}>
                  {ledOn ? "HIGH" : "LOW"}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-muted/30 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${ledOn ? "bg-emerald-400 w-full" : "bg-muted-foreground/10 w-0"}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Logic flow */}
        <div className="mt-3 pt-2 border-t border-border/30">
          <p className="text-[10px] font-mono text-muted-foreground/60 mb-1">Signal Flow:</p>
          <div className="flex items-center gap-1 text-[10px] font-mono">
            <span className={buttonPressed ? "text-sky-400" : "text-muted-foreground/30"}>BTN</span>
            <span className="text-muted-foreground/30">{"-->"}</span>
            <span className={buttonPressed ? "text-sky-400" : "text-muted-foreground/30"}>D{buttonPin}</span>
            <span className="text-muted-foreground/30">{"-->"}</span>
            <span className={ledOn ? "text-emerald-400" : "text-muted-foreground/30"}>D{ledPin}</span>
            <span className="text-muted-foreground/30">{"-->"}</span>
            <span className={ledOn ? "text-emerald-400" : "text-muted-foreground/30"}>LED</span>
          </div>
        </div>
      </div>

      {/* Instruction */}
      <div className="rounded-lg bg-sky-500/5 border border-sky-500/20 p-2">
        <p className="text-[10px] font-mono text-sky-400/80 text-center leading-relaxed">
          Press and hold the push button on the canvas to turn on the LED
        </p>
      </div>
    </div>
  )
}
