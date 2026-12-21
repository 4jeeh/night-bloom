import { TAU, clamp, mix, smooth, seeded, glow } from './math.js'
import { makeSurface } from './surface.js'

const { cos, sin, abs, exp, PI } = Math
const petalCount = 5
const aperture = 1.42

function vertex(a, s, seed) {
  const phase = a * petalCount
  const fold = cos(phase)
  const seam = Math.pow((fold + 1) / 2, 14)
  const edge = Math.pow(s, 5)
  const ripple = .015 * sin(a * 13 + seed) + .009 * sin(a * 27 - seed) + .004 * sin(a * 47)
  const asymmetry = .031 * sin(a * 3 - seed) + .04 * sin(a * 2 + seed)
  return {
    x: 0, y: 0, z: 0, r: 0, g: 0, b: 0,
    a, s, seam, fold, edge,
    delay: .082 * sin(a + seed) + .05 * sin(2 * a - seed) + .044 * fold,
    radius: .025 + s * (.935 + asymmetry + .027 * fold) + edge * (ripple + .034 * seam),
    height: .57 * (1 - exp(-s * 4.7)) + .036 * s
      + (.062 * fold + .023 * seam) * sin(s * PI)
      + edge * (.06 * sin(a * 5 + .6) + .039 * sin(a * 3 + seed) + ripple * 1.6 - .07),
    blade: .13 * sin(phase * 3 + s * 3) + .075 * sin(a * 43 - s * 2.5 + seed),
    vein: 4 * sin(81 * a + s * 5) + 2 * sin(113 * a + s * 7)
  }
}

// The axis points out of the screen. Tilt it toward the sky, then turn the
// entire head in the plane of the stem. The bud and open funnel share a throat.
function project(v, shape, progress, scale, origin) {
  const { angle } = shape
  const tilt = budTilt(shape, progress)
  const { a, s, delay, fold } = v
  const open = smooth(.025 + delay, .875 + delay, progress)
  const closed = 1 - open
  const radius = mix(.048 * (1 - s) + .116 * sin(s * PI) * (1 + .12 * fold), v.radius, open)
  const theta = a + angle + (.18 + 3.25 * closed) * s
  const x = radius * cos(theta), y = radius * sin(theta)
  const axial = mix(1.15 * s, v.height, open) + .07 * sin(PI * open) * s
  v.x = origin + scale * x
  v.y = origin + scale * (y * cos(tilt) - axial * sin(tilt))
  v.z = scale * (y * sin(tilt) + axial * cos(tilt))
}

function light(v, left, right, inner, outer, shape) {
  const ax = right.x - left.x, ay = right.y - left.y, az = right.z - left.z
  const bx = outer.x - inner.x, by = outer.y - inner.y, bz = outer.z - inner.z
  const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
  const normal = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
  const incidence = (nx * shape.lx + ny * shape.ly - nz * .62) * normal
  const diffuse = clamp(.50 + .52 * incidence + v.blade * .27)
  const rim = Math.pow(1 - abs(nz * normal), 3)
  const center = exp(-v.s * 4.4)
  const flutes = v.seam * (1 - v.s * .78)
  const silk = 103 * diffuse + 32 * rim + 8 * v.edge + 8 * v.fold + v.vein
  const shade = 1 - v.s
  v.r = 145 + silk - 66 * center + 15 * flutes - 12 * shade
  v.g = 163 + silk * .87 - 61 * center + 17 * flutes - 4 * shade
  v.b = 199 + silk * .42 - 143 * center - 35 * flutes + 6 * shade
}

function stamens(ctx, shape, scale, progress) {
  const emerge = smooth(.33, .9, progress)
  if (!emerge) return
  const rand = seeded(34)
  ctx.save()
  ctx.scale(scale, scale)
  glow(ctx, 0, -.045, .32, '255,237,142', .55 * emerge)
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 5 + shape.angle
    const reach = i === 5 ? .025 : .145 + .05 * rand()
    const x = cos(a) * reach * emerge
    const y = (sin(a) * reach * cos(shape.tilt) - (.62 + rand() * .18) * sin(shape.tilt)) * emerge
    ctx.beginPath()
    ctx.moveTo(.01 * cos(a), 0)
    ctx.quadraticCurveTo(x * .26, y * .76, x, y)
    ctx.strokeStyle = '#917635'
    ctx.lineWidth = .013
    ctx.stroke()
    ctx.strokeStyle = '#fff6b5'
    ctx.lineWidth = .009
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(x, y, i === 5 ? .018 : .032, .014, a + .7, 0, TAU)
    ctx.fillStyle = i === 5 ? '#ffefbb' : '#c28833'
    ctx.fill()
    ctx.strokeStyle = '#fff4a2'
    ctx.lineWidth = .005
    ctx.stroke()
  }
  ctx.restore()
}

export function corolla(shape, resolution, fine) {
  const scale = Math.round(resolution)
  const size = Math.ceil(scale * aperture) * 2
  const patch = makeSurface(size)
  const count = fine ? 310 : 160
  const rows = fine ? 48 : 27
  const rings = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: count }, (_, i) => vertex(TAU * i / count, j / rows, shape.seed)))
  const basis = {
    ...shape,
    lx: -.72 * cos(shape.roll) - .38 * sin(shape.roll),
    ly: .72 * sin(shape.roll) - .38 * cos(shape.roll)
  }
  let last = -1

  return progress => {
    if (last === progress) return patch.canvas
    last = progress
    for (const ring of rings) {
      for (const v of ring) project(v, basis, progress, scale, size / 2)
    }
    for (let j = 0; j <= rows; j++) {
      const ring = rings[j]
      for (let i = 0; i < count; i++) {
        light(ring[i], ring[(i + count - 1) % count], ring[(i + 1) % count],
          rings[Math.max(j - 1, 0)][i], rings[Math.min(j + 1, rows)][i], basis)
      }
    }
    patch.paint(rings)
    const { ctx } = patch
    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.fillStyle = progress > .3 ? '#786a2e' : '#b8c8a0'
    ctx.beginPath()
    ctx.arc(0, 0, scale * .027, 0, TAU)
    ctx.fill()
    stamens(ctx, shape, scale, progress)
    ctx.restore()
    return patch.canvas
  }
}

function budTilt(shape, progress) {
  return mix(Math.max(1.01, shape.tilt), shape.tilt, smooth(.08, .95, progress))
}

export function neckLength(shape, progress) {
  return Math.sin(budTilt(shape, progress)) * .67
}

export function drawHead(ctx, shape, radius, progress, texture, shine) {
  const neck = neckLength(shape, progress) * radius
  ctx.translate(0, -neck)
  if (shine) glow(ctx, 0, -radius * .28, radius * 1.95, '183,218,192', .22 * shine)
  const size = aperture * radius
  ctx.drawImage(texture, -size, -size, size * 2, size * 2)
  if (shine) glow(ctx, 0, -radius * .18, radius * .56, '255,225,126', .54 * shine)
}
