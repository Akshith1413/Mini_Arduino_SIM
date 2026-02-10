"use client"

import { useSyncExternalStore, useCallback } from "react"

// ─── Types ───────────────────────────────────────────────────────────────────
export type ComponentType = "arduino" | "led" | "pushbutton"

export interface CircuitComponent {
  id: string
  type: ComponentType
  x: number
  y: number
  pin?: number
  label: string
}

export interface Wire {
  id: string
  from: { componentId: string; pin: string }
  to: { componentId: string; pin: string }
  color: string
}

export interface SimulatorState {
  components: CircuitComponent[]
  wires: Wire[]
  ledPin: number
  buttonPin: number
  isSimulating: boolean
  buttonPressed: boolean
  ledOn: boolean
  viewMode: "circuit" | "code" | "split"
  draggedComponent: ComponentType | null
  selectedComponentId: string | null
}

// ─── Initial State ───────────────────────────────────────────────────────────
const initialState: SimulatorState = {
  components: [],
  wires: [],
  ledPin: 10,
  buttonPin: 2,
  isSimulating: false,
  buttonPressed: false,
  ledOn: false,
  viewMode: "circuit",
  draggedComponent: null,
  selectedComponentId: null,
}

// ─── Store ───────────────────────────────────────────────────────────────────
let state: SimulatorState = { ...initialState }
const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function getState(): SimulatorState {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// ─── Actions ─────────────────────────────────────────────────────────────────
export function setDraggedComponent(type: ComponentType | null) {
  state = { ...state, draggedComponent: type }
  emitChange()
}

export function addComponent(type: ComponentType, x: number, y: number) {
  // Only allow one of each type
  if (state.components.some((c) => c.type === type)) return

  const labels: Record<ComponentType, string> = {
    arduino: "Arduino Uno",
    led: "LED",
    pushbutton: "Push Button",
  }

  const newComponent: CircuitComponent = {
    id: `${type}-${Date.now()}`,
    type,
    x,
    y,
    pin: type === "led" ? state.ledPin : type === "pushbutton" ? state.buttonPin : undefined,
    label: labels[type],
  }

  const newComponents = [...state.components, newComponent]
  state = { ...state, components: newComponents, draggedComponent: null }
  emitChange()

  // Auto-wire if all components are present
  autoWire()
}

export function moveComponent(id: string, x: number, y: number) {
  state = {
    ...state,
    components: state.components.map((c) => (c.id === id ? { ...c, x, y } : c)),
  }
  emitChange()
}

export function selectComponent(id: string | null) {
  state = { ...state, selectedComponentId: id }
  emitChange()
}

export function removeComponent(id: string) {
  const comp = state.components.find((c) => c.id === id)
  if (!comp) return

  state = {
    ...state,
    components: state.components.filter((c) => c.id !== id),
    wires: state.wires.filter(
      (w) => w.from.componentId !== id && w.to.componentId !== id
    ),
    selectedComponentId: state.selectedComponentId === id ? null : state.selectedComponentId,
  }
  emitChange()
}

export function setLedPin(pin: number) {
  if (pin === state.buttonPin) return
  if (pin < 2 || pin > 13) return

  state = {
    ...state,
    ledPin: pin,
    components: state.components.map((c) =>
      c.type === "led" ? { ...c, pin } : c
    ),
  }
  emitChange()
  autoWire()
}

export function setButtonPin(pin: number) {
  if (pin === state.ledPin) return
  if (pin < 2 || pin > 13) return

  state = {
    ...state,
    buttonPin: pin,
    components: state.components.map((c) =>
      c.type === "pushbutton" ? { ...c, pin } : c
    ),
  }
  emitChange()
  autoWire()
}

export function autoWire() {
  const arduino = state.components.find((c) => c.type === "arduino")
  const led = state.components.find((c) => c.type === "led")
  const button = state.components.find((c) => c.type === "pushbutton")

  if (!arduino) return

  const newWires: Wire[] = []

  if (led) {
    newWires.push({
      id: `wire-led-${state.ledPin}`,
      from: { componentId: arduino.id, pin: `D${state.ledPin}` },
      to: { componentId: led.id, pin: "anode" },
      color: "hsl(142, 72%, 50%)",
    })
    newWires.push({
      id: `wire-led-gnd`,
      from: { componentId: arduino.id, pin: "GND" },
      to: { componentId: led.id, pin: "cathode" },
      color: "hsl(0, 0%, 40%)",
    })
  }

  if (button) {
    newWires.push({
      id: `wire-btn-${state.buttonPin}`,
      from: { componentId: arduino.id, pin: `D${state.buttonPin}` },
      to: { componentId: button.id, pin: "out" },
      color: "hsl(199, 89%, 48%)",
    })
    newWires.push({
      id: `wire-btn-gnd`,
      from: { componentId: arduino.id, pin: "GND2" },
      to: { componentId: button.id, pin: "gnd" },
      color: "hsl(0, 0%, 40%)",
    })
  }

  state = { ...state, wires: newWires }
  emitChange()
}

export function setViewMode(mode: "circuit" | "code" | "split") {
  state = { ...state, viewMode: mode }
  emitChange()
}

export function startSimulation() {
  const hasArduino = state.components.some((c) => c.type === "arduino")
  const hasLed = state.components.some((c) => c.type === "led")
  const hasButton = state.components.some((c) => c.type === "pushbutton")

  if (!hasArduino || !hasLed || !hasButton) return

  state = { ...state, isSimulating: true, buttonPressed: false, ledOn: false }
  emitChange()
}

export function stopSimulation() {
  state = { ...state, isSimulating: false, buttonPressed: false, ledOn: false }
  emitChange()
}

export function pressButton() {
  if (!state.isSimulating) return
  state = { ...state, buttonPressed: true, ledOn: true }
  emitChange()
}

export function releaseButton() {
  if (!state.isSimulating) return
  state = { ...state, buttonPressed: false, ledOn: false }
  emitChange()
}

export function generateArduinoCode(): string {
  const ledP = state.ledPin
  const btnP = state.buttonPin

  return `// Arduino Uno - LED Control with Push Button
// Auto-generated by Arduino Simulator

const int LED_PIN = ${ledP};      // LED connected to Digital Pin ${ledP}
const int BUTTON_PIN = ${btnP};   // Push Button connected to Digital Pin ${btnP}

int buttonState = 0;

void setup() {
  pinMode(LED_PIN, OUTPUT);          // Set LED pin as OUTPUT
  pinMode(BUTTON_PIN, INPUT_PULLUP); // Set Button pin as INPUT with pull-up
}

void loop() {
  buttonState = digitalRead(BUTTON_PIN);  // Read button state

  if (buttonState == LOW) {               // Button pressed (active LOW)
    digitalWrite(LED_PIN, HIGH);          // Turn LED ON
  } else {
    digitalWrite(LED_PIN, LOW);           // Turn LED OFF
  }
}`
}

export function getAvailablePinsForLed(): number[] {
  const pins: number[] = []
  for (let i = 2; i <= 13; i++) {
    if (i !== state.buttonPin) pins.push(i)
  }
  return pins
}

export function getAvailablePinsForButton(): number[] {
  const pins: number[] = []
  for (let i = 2; i <= 13; i++) {
    if (i !== state.ledPin) pins.push(i)
  }
  return pins
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useSimulatorStore(): SimulatorState {
  return useSyncExternalStore(subscribe, getState, getState)
}

export function useSimulatorAction<T extends (...args: never[]) => void>(action: T): T {
  return useCallback(action, [action]) as T
}
