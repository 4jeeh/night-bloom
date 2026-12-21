import { smooth } from './math.js'
import { layout, makeGarden } from './garden.js'
import { sky, fireflies } from './night.js'

function fit(canvas, width, height, ratio) {
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext('2d')
  context.scale(ratio, ratio)
  return context
}

export function makeScene(root) {
  const lake = root.querySelector('#lake')
  const stars = root.querySelector('#sky')
  const plants = root.querySelector('#plants')
  let context, frame, garden, width, height, density, foreground

  function resize() {
    if (root.clientWidth === width && root.clientHeight === height && density === window.devicePixelRatio) return
    density = window.devicePixelRatio
    width = root.clientWidth
    height = root.clientHeight
    const ratio = Math.min(2, density, Math.sqrt(2900000 / (width * height)))
    sky(fit(stars, width, height, ratio), width, height)
    context = fit(plants, width, height, ratio)
    frame = layout(width, height)
    garden = makeGarden(frame, ratio)
    foreground = context.createLinearGradient(0, height * .73, 0, height)
    foreground.addColorStop(0, '#03142400')
    foreground.addColorStop(1, '#020d1eaf')
  }

  function draw(t, breeze) {
    if (t <= 2 || lake.style.opacity !== '1') {
      const light = smooth(0, 2, t)
      lake.style.opacity = .26 + .74 * light
      stars.style.opacity = .08 + .92 * light
    }
    if (t < .6) {
      plants.style.opacity = 1 - smooth(0, .6, t)
      return
    }
    if (plants.style.opacity !== '1') plants.style.opacity = 1
    context.clearRect(0, 0, width, height)
    garden(context, t, breeze)
    context.fillStyle = foreground
    context.fillRect(0, height * .73, width, height * .27)
    fireflies(context, frame, t, breeze)
  }

  return { resize, draw }
}
