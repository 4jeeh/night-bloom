import { TAU, mix, smooth } from './math.js'

export function cubic(points, t) {
  const [a, b, c, d] = points
  const k = 1 - t
  return [0, 1].map(i => k ** 3 * a[i] + 3 * k * k * t * b[i] + 3 * k * t * t * c[i] + t ** 3 * d[i])
}

function stroke(ctx, color, width) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

export function vine(ctx, points, progress, width) {
  const segments = 28
  const sides = [[], []]
  for (let i = 0; i <= segments; i++) {
    const t = i / segments * progress
    const [x, y] = cubic(points, t)
    const [nextX, nextY] = cubic(points, t + .001)
    const angle = Math.atan2(nextY - y, nextX - x)
    const r = width * (.56 - .33 * t)
    const dx = -r * Math.sin(angle), dy = r * Math.cos(angle)
    sides[0].push([x - dx, y - dy])
    sides[1].push([x + dx, y + dy])
  }
  ctx.beginPath()
  for (const p of sides[0]) ctx.lineTo(...p)
  for (const p of sides[1].reverse()) ctx.lineTo(...p)
  const shade = ctx.createLinearGradient(...points[0], ...points[3])
  shade.addColorStop(0, '#061a20')
  shade.addColorStop(.6, '#225044')
  shade.addColorStop(1, '#749566')
  ctx.fillStyle = shade
  ctx.fill()
  ctx.beginPath()
  for (const point of sides[0]) ctx.lineTo(...point)
  stroke(ctx, '#b4cea68c', width * .12)
}

function leafHalf(ctx, side, bend, spread, hue) {
  ctx.save()
  ctx.scale(spread * side, 1)
  const lean = bend * side / spread
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(28, -36, 67, -9, 54, 34)
  ctx.bezierCurveTo(44, 73, lean + 8, 81, lean, 112)
  ctx.quadraticCurveTo(-lean * .45, 46, 0, 0)
  ctx.closePath()
  const color = ctx.createLinearGradient(-6, 90, 40, -17)
  const palette = [
    ['#03151d', '#102f34', '#24504d', '#486e61'],
    ['#081d25', '#13433c', '#2e6551', '#699071'],
    ['#0a252b', '#1e5147', '#407360', '#719c85']
  ][hue]
  const offset = side === 1 ? 0 : 1
  color.addColorStop(0, palette[0])
  color.addColorStop(.41, palette[offset])
  color.addColorStop(.6, palette[offset + 1])
  color.addColorStop(.9, palette[offset + 1])
  color.addColorStop(1, palette[offset + 2])
  ctx.fillStyle = color
  ctx.fill()
  stroke(ctx, side === -1 ? '#afceac76' : '#4a8d7c56', .65)
  ctx.clip()
  for (let i = 0; i < 7; i++) {
    const y = i < 2 ? 0 : (i - 1) * 13
    const t = y / 110
    const x = lean * t * (1.9 * t - .9)
    const reach = 55 - 25 * t
    const rise = i * 9 - 17
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + 10, y + rise * .66, reach - 9, y + rise * .29, reach, y + rise)
    stroke(ctx, '#9cc29242', .74)
    for (let j = 1; j <= 4; j++) {
      const u = j / 5
      const tx = mix(x, reach, u), ty = y + rise * u * .82
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.quadraticCurveTo(tx + 7, ty, tx + 12, ty - 7)
      stroke(ctx, '#8bba881f', .48)
    }
  }
  ctx.restore()
}

// Leaf angles are measured from the downward midrib, in radians.
export function leaf(ctx, points, [at, angle, size, width, bend, hue], progress, wind) {
  const unfold = smooth(at, at + .23, progress)
  if (!unfold) return
  const [x, y] = cubic(points, at)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(mix(Math.PI, angle < 0 ? TAU + angle : angle, unfold) + wind * .08)
  ctx.scale(size * unfold / 100, size * unfold / 100)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(bend * .12, 12, 0, 25)
  stroke(ctx, '#54765a', 2.6)
  ctx.translate(0, 25)
  const spread = width * (.22 + .78 * unfold)
  leafHalf(ctx, 1, bend, spread, hue)
  leafHalf(ctx, -1, bend, spread * .83, hue)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-bend * .45, 46, bend, 111)
  stroke(ctx, '#99bd8999', .95)
  ctx.restore()
}

export function tube(ctx, height, width) {
  const shade = ctx.createLinearGradient(-width, 0, width, 0)
  shade.addColorStop(0, '#f1efc7')
  shade.addColorStop(.38, '#ccdbab')
  shade.addColorStop(.75, '#77916f')
  shade.addColorStop(1, '#364f47')
  ctx.beginPath()
  ctx.moveTo(-width * .33, 2)
  ctx.quadraticCurveTo(-width * .45, -height * .85, -width * .76, -height)
  ctx.lineTo(width * .76, -height)
  ctx.quadraticCurveTo(width * .38, -height * .75, width * .33, 2)
  ctx.fillStyle = shade
  ctx.fill()
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 4)
    ctx.quadraticCurveTo(width * 1.3 * side, -1, width * side, -height * .49)
    ctx.quadraticCurveTo(width * .16 * side, -height * .28, 0, 4)
    ctx.fillStyle = side === -1 ? '#80a272' : '#456649'
    ctx.fill()
  }
}

export function tendril(ctx, start, length, sign, growth, wind) {
  if (growth <= 0) return
  ctx.save()
  ctx.translate(...start)
  ctx.scale(sign * length, length)
  ctx.rotate(.055 * wind + (sign > 0 ? .51 : -.12))
  ctx.beginPath()
  ctx.moveTo(0, 0)
  const steps = Math.round(growth * 120)
  for (let i = 1; i <= steps; i++) {
    const t = i / 120
    if (t < .61) {
      ctx.lineTo(...cubic([[0, 0], [.33, -.13], [.32, -1.1], [.78, -.93]], t / .61))
    } else {
      const u = (t - .61) / .39
      const a = u * TAU * 1.35 - 1.2
      const r = .179 * (1 - u * .88)
      ctx.lineTo(.715 + Math.cos(a) * r, -.763 + Math.sin(a) * r)
    }
  }
  stroke(ctx, '#87a879bc', .008)
  ctx.restore()
}
