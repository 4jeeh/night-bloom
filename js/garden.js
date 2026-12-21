import { cubic, leaf, vine, tube, tendril } from './foliage.js'
import { corolla, drawHead, neckLength } from './moonflower.js'
import { smooth } from './math.js'

// Coordinates are relative to the centre of the bouquet in a 1000-unit field.
// Each leaf specifies stem position, angle, length, foreshortening, bend and palette.
const stems = [
  {
    seed: 2, tip: [248, -118], controls: [[-110, 60], [173, 45]], foot: -170,
    radius: 136, roll: .41, tilt: 1.33, angle: 1.6, bud: true, delay: .25,
    leaves: [[.48, -1.97, 156, .71, -25, 0], [.68, -1.48, 137, .62, -29, 1], [.78, 2.42, 124, .64, 21, 0]]
  },
  {
    seed: 4, tip: [-287, -56], controls: [[-204, 225], [-239, 19]], foot: 53,
    radius: 102, roll: -.62, tilt: 1.38, angle: .3, bud: true, delay: .52,
    leaves: [[.43, 1.98, 142, .66, 25, 0], [.69, 1.62, 93, .69, 17, 2]]
  },
  {
    seed: 7, tip: [42, -50], controls: [[-63, 231], [137, 109]], foot: 74,
    radius: 220, roll: -.39, tilt: .60, angle: -1.81, delay: 0,
    leaves: [[.28, 1.15, 205, .67, 34, 1], [.43, -1.51, 149, .89, -28, 1],
      [.55, 2.12, 181, .88, 21, 1], [.71, -2.1, 147, .82, -34, 2]]
  },
  {
    seed: 8, tip: [159, 223], controls: [[154, 425], [11, 305]], foot: -104,
    radius: 170, roll: 1.06, tilt: .98, angle: -1.24, delay: .47,
    leaves: [[.34, -1.31, 141, .76, -26, 0], [.57, -1.09, 160, .87, -19, 1], [.74, 2.7, 134, .76, 26, 0]]
  },
  {
    seed: 11, tip: [-153, 244], controls: [[-30, 354], [-41, 318]], foot: 94,
    radius: 150, roll: -.89, tilt: .89, angle: -.46, delay: .87,
    leaves: [[.34, 1.68, 158, .71, 21, 0], [.57, 1.04, 142, .78, 18, 1], [.74, -1.04, 135, .65, -22, 1]]
  }
]

export function layout(width, height) {
  const upright = width <= height
  const size = upright ? Math.min(width * .94, height * .65) : Math.min(width * .54, height * .97)
  const x = width * (upright ? .5 : .71)
  const y = upright ? Math.min(height * .685, height * .45 + size * .4) : height * .52
  return { x, y, scale: size / 1000, bottom: (height - y) * 1000 / size + 80 }
}

function createBloom(shape, ratio) {
  let animate, still
  return (ctx, radius, progress, shine) => {
    const fine = progress === 1 || shape.bud
    const size = shape.radius * ratio
    if (fine) {
      still ??= corolla(shape, Math.min(430, Math.max(75, size * 1.9)), true)(progress)
    } else {
      animate ??= corolla(shape, Math.min(278, Math.max(75, size * 1.13)), false)
    }
    drawHead(ctx, shape, radius, progress, fine ? still : animate(progress), shine)
  }
}

export function makeGarden(frame, ratio) {
  const flowers = stems.map(shape => createBloom(shape, frame.scale * ratio))
  return (ctx, t, breeze) => {
    if (t < 2) return
    ctx.save()
    ctx.translate(frame.x, frame.y)
    ctx.scale(frame.scale, frame.scale)
    const wind = Math.sin(breeze * .64) + .32 * Math.sin(breeze * 1.46)
    const branches = stems.map((shape, index) => {
      const { foot, controls, tip, delay, seed, radius } = shape
      const wave = .62 * wind + .37 * Math.sin(breeze * .81 + seed)
      const points = [[foot, frame.bottom], controls[0],
        [controls[1][0] + wave * 5, controls[1][1]],
        [tip[0] + wave * 11, tip[1] + 3 * Math.sin(breeze * .57 + seed)]]
      const sprout = smooth(2 + delay * .6, 3.98 + delay * .52, t)
      const growth = smooth(4 + delay, 6.86 + delay * .4, t)
      const open = shape.bud ? 0 : smooth(7 + delay, 9.25 + delay, t)
      if (sprout) vine(ctx, points, sprout, 13)
      for (const spec of shape.leaves) leaf(ctx, points, spec, sprout, wave)
      if (index === 0 || index === 1) {
        tendril(ctx, cubic(points, index ? .65 : .72), index ? 147 : 180, index ? -1 : 1, smooth(.73, 1, sprout), wave)
      }
      if (growth) {
        ctx.save()
        ctx.translate(...points[3])
        ctx.rotate(shape.roll + wave * .032)
        tube(ctx, neckLength(shape, open) * radius * growth + 2, radius * .066 * growth)
        ctx.restore()
      }
      return { tip: points[3], wave, growth, open }
    })

    for (const [index, branch] of branches.entries()) {
      const { tip, wave, growth, open } = branch
      if (!growth) continue
      const shape = stems[index]
      ctx.save()
      ctx.translate(...tip)
      ctx.rotate(shape.roll + wave * .032)
      const shine = smooth(10, 11.8, t) * open * (.92 + .08 * Math.sin(breeze + index))
      flowers[index](ctx, shape.radius * growth, open, shine)
      ctx.restore()
    }
    ctx.restore()
  }
}
