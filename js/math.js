export const TAU = Math.PI * 2
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = t => Math.max(0, Math.min(1, t))
export function smooth(a, b, time) {
  const t = clamp((time - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function seeded(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function glow(ctx, x, y, radius, rgb, opacity) {
  const shade = ctx.createRadialGradient(x, y, 0, x, y, radius)
  for (const [at, strength] of [[0, 1], [.14, .68], [.38, .26], [.68, .06], [1, 0]]) {
    shade.addColorStop(at, 'rgba(' + rgb + ',' + opacity * strength + ')')
  }
  ctx.fillStyle = shade
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}
