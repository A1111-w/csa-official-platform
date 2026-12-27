export type SpringAxis = { position: number; velocity: number }

// Advance the underdamped spring exactly while the target is constant during this step.
export function advanceSpring(axis: SpringAxis, target: number, seconds: number, frequency: number, damping: number) {
  const displacement = axis.position - target
  const drag = frequency * damping
  const oscillation = frequency * Math.sqrt(1 - damping * damping)
  const cosine = Math.cos(oscillation * seconds)
  const sine = Math.sin(oscillation * seconds)
  const amplitude = (axis.velocity + drag * displacement) / oscillation
  const decay = Math.exp(-drag * seconds)
  const wave = displacement * cosine + amplitude * sine
  axis.position = target + decay * wave
  axis.velocity = decay * (oscillation * (amplitude * cosine - displacement * sine) - drag * wave)
}
