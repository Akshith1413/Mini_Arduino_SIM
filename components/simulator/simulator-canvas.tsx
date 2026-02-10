"use client"

import React from "react"

import { useRef, useCallback, useState, useEffect } from "react"
import {
  useSimulatorStore,
  addComponent,
  moveComponent,
  selectComponent,
  removeComponent,
  type ComponentType,
} from "@/lib/simulator-store"
import { ArduinoUnoSVG } from "./arduino-uno-svg"
import { LEDSVG } from "./led-svg"
import { PushButtonSVG } from "./pushbutton-svg"
import { WireLayer } from "./wire-layer"
import { Trash2 } from "lucide-react"

interface DragState {
  componentId: string
  startX: number
  startY: number
  offsetX: number
  offsetY: number
}

export function SimulatorCanvas() {
  const { components, selectedComponentId, isSimulating, wires } = useSimulatorStore()
  const canvasRef = useRef<HTMLDivElement>(null)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dropHighlight, setDropHighlight] = useState(false)

  // Default positions for auto-placement
  const getDefaultPosition = (type: ComponentType): { x: number; y: number } => {
    switch (type) {
      case "arduino":
        return { x: 120, y: 40 }
      case "led":
        return { x: 420, y: 60 }
      case "pushbutton":
        return { x: 420, y: 240 }
      default:
        return { x: 200, y: 200 }
    }
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDropHighlight(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDropHighlight(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDropHighlight(false)

    const type = e.dataTransfer.getData("text/plain") as ComponentType
    if (!type) return

    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const defaultPos = getDefaultPosition(type)
    const x = Math.max(0, Math.min(e.clientX - rect.left - 60, rect.width - 220))
    const y = Math.max(0, Math.min(e.clientY - rect.top - 40, rect.height - 320))

    addComponent(type, x || defaultPos.x, y || defaultPos.y)
  }, [])

  // Component dragging on canvas
  const handleComponentMouseDown = useCallback(
    (e: React.MouseEvent, componentId: string) => {
      if (isSimulating) {
        // During simulation, only allow button press, not drag
        return
      }
      e.stopPropagation()
      const comp = components.find((c) => c.id === componentId)
      if (!comp) return

      selectComponent(componentId)

      setDragState({
        componentId,
        startX: comp.x,
        startY: comp.y,
        offsetX: e.clientX - comp.x,
        offsetY: e.clientY - comp.y,
      })
    },
    [components, isSimulating]
  )

  useEffect(() => {
    if (!dragState) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const newX = e.clientX - dragState.offsetX
      const newY = e.clientY - dragState.offsetY

      moveComponent(dragState.componentId, newX, newY)
    }

    const handleMouseUp = () => {
      setDragState(null)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [dragState])

  const handleCanvasClick = useCallback(() => {
    selectComponent(null)
  }, [])

  const renderComponent = (comp: typeof components[0]) => {
    const isSelected = selectedComponentId === comp.id

    return (
      <div
        key={comp.id}
        className={`
          absolute transition-shadow duration-300
          ${dragState?.componentId === comp.id ? "z-20 cursor-grabbing" : "z-10 cursor-grab"}
          ${isSelected ? "ring-2 ring-primary/30 rounded-xl" : ""}
        `}
        style={{
          left: comp.x,
          top: comp.y,
          transition: dragState?.componentId === comp.id ? "none" : "box-shadow 0.3s",
        }}
        onMouseDown={(e) => handleComponentMouseDown(e, comp.id)}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent(comp.id)
        }}
      >
        {/* Delete button */}
        {isSelected && !isSimulating && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              removeComponent(comp.id)
            }}
            className="absolute -top-3 -right-3 z-30 w-7 h-7 rounded-full bg-destructive flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5 text-destructive-foreground" />
          </button>
        )}

        {/* Component */}
        <div className={`
          transition-transform duration-200
          ${dragState?.componentId === comp.id ? "scale-105" : ""}
          ${isSelected && !dragState ? "animate-fade-in-up" : ""}
        `}>
          {comp.type === "arduino" && <ArduinoUnoSVG isSelected={isSelected} />}
          {comp.type === "led" && <LEDSVG isSelected={isSelected} />}
          {comp.type === "pushbutton" && <PushButtonSVG isSelected={isSelected} />}
        </div>

        {/* Component label */}
        <div className={`
          mt-1 text-center text-xs font-mono font-semibold px-2 py-0.5 rounded-md
          ${isSelected ? "text-primary bg-primary/10" : "text-muted-foreground/70"}
        `}>
          {comp.label}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={canvasRef}
      className={`
        relative flex-1 overflow-hidden canvas-grid
        transition-colors duration-300
        ${dropHighlight ? "bg-primary/5" : "bg-[hsl(var(--canvas))]"}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleCanvasClick}
    >
      {/* Drop zone overlay */}
      {dropHighlight && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="border-2 border-dashed border-primary/40 rounded-3xl px-12 py-8 bg-primary/5">
            <p className="text-lg font-semibold text-primary/60">Drop component here</p>
          </div>
        </div>
      )}

      {/* Wire layer */}
      {wires.length > 0 && <WireLayer />}

      {/* Components */}
      {components.map(renderComponent)}

      {/* Empty state */}
      {components.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-4 animate-fade-in-up">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border/50 flex items-center justify-center">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground/30">
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground/50">Drag components from the palette</p>
              <p className="text-xs text-muted-foreground/30 mt-1">Start by adding an Arduino Uno</p>
            </div>
          </div>
        </div>
      )}

      {/* Canvas coordinates indicator */}
      <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] font-mono text-muted-foreground/30">
        <span>{components.length}/3 components</span>
        {wires.length > 0 && <span>{wires.length} wires</span>}
      </div>
    </div>
  )
}
