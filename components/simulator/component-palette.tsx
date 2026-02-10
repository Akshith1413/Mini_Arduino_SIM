"use client"

import { useSimulatorStore, setDraggedComponent, type ComponentType } from "@/lib/simulator-store"
import { Cpu, Lightbulb, ToggleLeft } from "lucide-react"

const PALETTE_ITEMS: { type: ComponentType; label: string; description: string; icon: typeof Cpu }[] = [
  {
    type: "arduino",
    label: "Arduino Uno",
    description: "ATmega328P Microcontroller",
    icon: Cpu,
  },
  {
    type: "led",
    label: "LED",
    description: "Light Emitting Diode",
    icon: Lightbulb,
  },
  {
    type: "pushbutton",
    label: "Push Button",
    description: "Momentary Tactile Switch",
    icon: ToggleLeft,
  },
]

export function ComponentPalette() {
  const { components, draggedComponent } = useSimulatorStore()

  return (
    <div className="flex flex-col gap-2 p-3">
      <div className="flex items-center gap-2 mb-1 px-1">
        <div className="h-2 w-2 rounded-full bg-primary" />
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">
          Components
        </span>
      </div>

      {PALETTE_ITEMS.map((item) => {
        const alreadyPlaced = components.some((c) => c.type === item.type)
        const isDragging = draggedComponent === item.type
        const Icon = item.icon

        return (
          <div
            key={item.type}
            draggable={!alreadyPlaced}
            onDragStart={(e) => {
              if (alreadyPlaced) return
              setDraggedComponent(item.type)
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData("text/plain", item.type)
            }}
            onDragEnd={() => setDraggedComponent(null)}
            className={`
              group relative flex items-center gap-3 rounded-xl p-3 transition-all duration-300
              ${alreadyPlaced
                ? "opacity-40 cursor-not-allowed bg-secondary/30"
                : isDragging
                  ? "scale-95 opacity-70 bg-primary/10 border border-primary/30 shadow-lg shadow-primary/10"
                  : "cursor-grab active:cursor-grabbing hover:bg-secondary/60 border border-transparent hover:border-border"
              }
            `}
          >
            {/* Glowing indicator for available items */}
            {!alreadyPlaced && (
              <div className="absolute -left-0.5 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            )}

            <div className={`
              flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300
              ${alreadyPlaced
                ? "bg-muted/50"
                : "bg-secondary group-hover:bg-primary/10 group-hover:shadow-md group-hover:shadow-primary/5"
              }
            `}>
              <Icon className={`w-5 h-5 transition-colors duration-300 ${alreadyPlaced ? "text-muted-foreground/50" : "text-foreground group-hover:text-primary"}`} />
            </div>

            <div className="flex flex-col min-w-0">
              <span className={`text-sm font-semibold truncate transition-colors duration-300 ${alreadyPlaced ? "text-muted-foreground/50" : "text-foreground"}`}>
                {item.label}
              </span>
              <span className="text-xs text-muted-foreground truncate">
                {alreadyPlaced ? "Already on canvas" : item.description}
              </span>
            </div>

            {alreadyPlaced && (
              <div className="ml-auto flex items-center justify-center w-5 h-5 rounded-full bg-primary/20">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5L4 7L8 3" stroke="hsl(142, 72%, 50%)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
        )
      })}

      {/* Help text */}
      <div className="mt-3 px-2 py-3 rounded-lg bg-secondary/30 border border-border/50">
        <p className="text-xs text-muted-foreground leading-relaxed">
          Drag components to the canvas to build your circuit. Auto-wiring activates when all three components are placed.
        </p>
      </div>
    </div>
  )
}
