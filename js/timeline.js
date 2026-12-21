export const duration = 15

export function timeline(paint, onPhaseChange) {
  let frame = 0, previous = 0, lastPaint = -Infinity
  let time = duration, breeze = 0
  let phase = 'welcome'
  let paused = false, obscured = false, reduced = false

  function change(next) {
    if (phase === next) return
    phase = next
    onPhaseChange(next)
  }

  function advance(ms) {
    frame = 0
    const delta = Math.max(0, (ms - previous) / 1000)
    time = Math.min(duration, time + delta)
    breeze += delta
    previous = ms
    if (phase === 'playing' && time >= 12) change('message')
    if (phase === 'message' && time >= duration) change('end')
    const interval = time < duration ? 1000 / 60 : 1000 / 30
    if (ms - lastPaint >= interval - 1) {
      paint(time, breeze)
      lastPaint = ms
    }
    frame = requestAnimationFrame(advance)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    frame = 0
    previous = performance.now()
    lastPaint = -Infinity
    if (obscured || document.hidden) return
    paint(time, breeze)
    if (!reduced && !paused) frame = requestAnimationFrame(advance)
  }

  function reset(next) {
    time = next === 'playing' ? 0 : duration
    breeze = 0
    paused = false
    change(next)
    refresh()
  }

  return {
    refresh,
    play() { reset(reduced ? 'end' : 'playing') },
    skip() { reset('end') },
    welcome() { reset('welcome') },
    pause(value) { paused = value; refresh() },
    suspend(value) { obscured = value; refresh() },
    reduce(value) {
      paused = false
      reduced = value
      if (value && phase !== 'welcome') reset('end')
      else refresh()
    }
  }
}
