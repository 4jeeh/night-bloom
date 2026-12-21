import { TAU, glow, seeded, smooth } from './math.js'

function moon(ctx, x, y, radius) {
  glow(ctx, x, y, radius * 9.5, '122,180,220', .38)
  glow(ctx, x, y, radius * 3.5, '255,248,202', .4)
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.clip()
  ctx.fillStyle = '#fff7db'
  ctx.fill()
  const random = seeded(7507)
  for (let i = 0; i < 30; i++) {
    const cx = x + (random() * 2 - 1) * radius
    const cy = y + (random() * 2 - 1) * radius
    const r = radius * (.05 + .32 * random())
    ctx.fillStyle = 'rgba(122,139,146,' + random() * .08 + ')'
    for (let j = 0; j < 18; j++) {
      ctx.beginPath()
      ctx.arc(cx + (random() - .5) * r * 2, cy + (random() - .5) * r * 2, r * random(), 0, TAU)
      ctx.fill()
    }
  }
  const shade = ctx.createRadialGradient(x + radius * .3, y + radius * .1, 0, x, y, radius)
  shade.addColorStop(0, '#fff5d600')
  shade.addColorStop(1, '#fffdeac5')
  ctx.fillStyle = shade
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  ctx.restore()
}

export function sky(ctx, width, height) {
  const upright = width <= height
  const random = seeded(941)
  const stars = Math.min(135, Math.ceil(width * height / 9600))
  for (let i = 0; i < stars; i++) {
    const x = random() * width, y = random() * height * .51
    ctx.fillStyle = 'rgba(236,241,255,' + (.22 + .54 * random()) + ')'
    ctx.beginPath()
    ctx.arc(x, y, .35 + .83 * random() ** 3, 0, TAU)
    ctx.fill()
  }
  const radius = upright ? Math.min(width * .057, height * .032) : Math.min(width * .027, height * .045)
  if (height > 540 || upright) moon(ctx, width * (upright ? .5 : .258), upright ? Math.max(72, height * .106) : height * .169, radius)
  else moon(ctx, width * .41, height * .18, radius)
}

const random = seeded(151)
const lights = Array.from({ length: 21 }, () => ({
  x: random() - .5, y: random() - .4, phase: random() * TAU,
  speed: .62 + random() * .7, size: .8 + random() * 1.55
}))

export function fireflies(ctx, frame, t, breeze) {
  if (t < 10) return
  for (const fly of lights) {
    const wave = breeze * fly.speed + fly.phase
    const reveal = smooth(10 + fly.phase * .18, 11 + fly.phase * .18, t)
    const alpha = reveal * (.26 + .74 * (.5 + .5 * Math.sin(2.3 * wave)) ** 2)
    const x = frame.x + frame.scale * (fly.x * 1220 + Math.sin(wave) * 35 + 11 * Math.sin(1.75 * wave))
    const y = frame.y + frame.scale * (fly.y * 930 + Math.cos(.74 * wave) * 43 + 9 * Math.sin(2.1 * wave))
    const size = fly.size * (.7 + frame.scale * .52)
    glow(ctx, x, y, size * 10, '254,198,72', .59 * alpha)
    ctx.fillStyle = 'rgba(255,239,148,' + alpha + ')'
    ctx.beginPath()
    ctx.arc(x, y, size, 0, TAU)
    ctx.fill()
  }
}
