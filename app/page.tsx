"use client"

import { SimulatorToolbar } from "@/components/simulator/simulator-toolbar"
import { ComponentPalette } from "@/components/simulator/component-palette"
import { SimulatorCanvas } from "@/components/simulator/simulator-canvas"
import { CodePanel } from "@/components/simulator/code-panel"
import { PinConfigPanel } from "@/components/simulator/pin-config-panel"
import { SimulationStatus } from "@/components/simulator/simulation-status"
import { useSimulatorStore } from "@/lib/simulator-store"

export default function SimulatorPage() {
  const { viewMode } = useSimulatorStore()

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      {/* Top Toolbar */}
      <SimulatorToolbar />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Component Palette + Config */}
        <aside className="w-64 flex-shrink-0 border-r border-border bg-card/50 backdrop-blur-sm flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <ComponentPalette />

            {/* Divider */}
            <div className="mx-3 border-t border-border/50" />

            <PinConfigPanel />

            {/* Divider */}
            <div className="mx-3 border-t border-border/50" />

            <SimulationStatus />
          </div>

          {/* Sidebar footer */}
          <div className="px-3 py-2 border-t border-border/50 bg-card/30">
            <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground/40">
              <div className="h-1 w-1 rounded-full bg-primary/50" />
              <span>FOSSEE Arduino Simulator v1.0</span>
            </div>
          </div>
        </aside>

        {/* Main Canvas Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Circuit View */}
          {(viewMode === "circuit" || viewMode === "split") && (
            <div className={`${viewMode === "split" ? "w-1/2" : "flex-1"} flex flex-col overflow-hidden`}>
              <SimulatorCanvas />
            </div>
          )}

          {/* Split divider */}
          {viewMode === "split" && (
            <div className="w-px bg-border flex-shrink-0" />
          )}

          {/* Code View */}
          {(viewMode === "code" || viewMode === "split") && (
            <div className={`${viewMode === "split" ? "w-1/2" : "flex-1"} flex flex-col overflow-hidden bg-[hsl(220,20%,6%)]`}>
              <CodePanel />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
