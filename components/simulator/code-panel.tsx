"use client"

import { useSimulatorStore, generateArduinoCode } from "@/lib/simulator-store"
import { useCallback, useMemo, useState } from "react"
import { Copy, Check, FileCode2 } from "lucide-react"
import { JSX } from "react/jsx-runtime"

function highlightArduinoCode(code: string): JSX.Element[] {
  const lines = code.split("\n")

  const keywords = ["const", "int", "void", "if", "else"]
  const builtins = ["pinMode", "digitalRead", "digitalWrite", "OUTPUT", "INPUT_PULLUP", "HIGH", "LOW"]
  const types = ["setup", "loop"]

  return lines.map((line, i) => {
    // Comments
    if (line.trimStart().startsWith("//")) {
      return (
        <div key={i} className="flex">
          <span className="inline-block w-8 text-right pr-4 select-none opacity-30 text-xs">{i + 1}</span>
          <span className="text-emerald-500/60 italic">{line}</span>
        </div>
      )
    }

    // Apply syntax highlighting
    const tokens: JSX.Element[] = []
    let tokenKey = 0

    // Simple tokenizer
    const parts = line.split(/(\b\w+\b|[{}();,=]|\s+|"[^"]*"|\d+)/g)

    for (const part of parts) {
      if (!part) continue

      if (keywords.includes(part)) {
        tokens.push(<span key={tokenKey++} className="text-sky-400 font-semibold">{part}</span>)
      } else if (builtins.includes(part)) {
        tokens.push(<span key={tokenKey++} className="text-amber-400">{part}</span>)
      } else if (types.includes(part)) {
        tokens.push(<span key={tokenKey++} className="text-emerald-400 font-semibold">{part}</span>)
      } else if (/^\d+$/.test(part)) {
        tokens.push(<span key={tokenKey++} className="text-orange-300">{part}</span>)
      } else if (part.startsWith('"')) {
        tokens.push(<span key={tokenKey++} className="text-green-300">{part}</span>)
      } else if (/^[{}();,=]$/.test(part)) {
        tokens.push(<span key={tokenKey++} className="text-gray-400">{part}</span>)
      } else {
        tokens.push(<span key={tokenKey++} className="text-gray-200">{part}</span>)
      }
    }

    return (
      <div key={i} className="flex">
        <span className="inline-block w-8 text-right pr-4 select-none opacity-30 text-xs">{i + 1}</span>
        <span>{tokens}</span>
      </div>
    )
  })
}

export function CodePanel() {
  const { components, ledPin, buttonPin } = useSimulatorStore()
  const [copied, setCopied] = useState(false)

  const hasAllComponents = components.length === 3
  const code = useMemo(() => generateArduinoCode(), [components, ledPin, buttonPin]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [code])

  const highlighted = useMemo(() => highlightArduinoCode(code), [code])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <FileCode2 className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono font-semibold text-foreground">sketch.ino</span>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-secondary">
            Arduino
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-all duration-200 active:scale-95"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Code content */}
      <div className="flex-1 overflow-auto p-4">
        {hasAllComponents ? (
          <pre className="font-mono text-sm leading-6 animate-fade-in-up">
            {highlighted}
          </pre>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center">
              <FileCode2 className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">No code generated yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Place all three components on the canvas to auto-generate Arduino code
              </p>
            </div>

            <div className="flex flex-col gap-2 text-left mt-2">
              {["Arduino Uno", "LED", "Push Button"].map((name) => {
                const typeMap: Record<string, string> = { "Arduino Uno": "arduino", LED: "led", "Push Button": "pushbutton" }
                const placed = components.some((c) => c.type === typeMap[name])
                return (
                  <div key={name} className="flex items-center gap-2 text-xs">
                    <div className={`w-3 h-3 rounded-full ${placed ? "bg-primary" : "bg-secondary border border-border"}`} />
                    <span className={placed ? "text-primary" : "text-muted-foreground"}>{name}</span>
                    <span className="text-muted-foreground/50">{placed ? "- placed" : "- required"}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Auto-update indicator */}
      {hasAllComponents && (
        <div className="px-4 py-2 border-t border-border bg-primary/5 flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-xs text-primary/80 font-mono">Auto-updating with pin changes</span>
        </div>
      )}
    </div>
  )
}
