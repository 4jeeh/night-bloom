// Positions and linear interpolants are in pixel space. Keep the depth test local
// to each flower so the surrounding scene can use ordinary Canvas compositing.
export function makeSurface(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(size, size)
  const pixels = image.data
  const depth = new Float32Array(size * size)

  function triangle(a, b, c) {
    const minX = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)))
    const maxX = Math.min(size - 1, Math.floor(Math.max(a.x, b.x, c.x)))
    const minY = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)))
    const maxY = Math.min(size - 1, Math.floor(Math.max(a.y, b.y, c.y)))
    const dx = b.x - a.x, dy = b.y - a.y
    const ex = c.x - a.x, ey = c.y - a.y
    const det = dx * ey - dy * ex
    if (Math.abs(det) < .00001) return
    const du = ey / det, dv = -dy / det
    for (let y = minY; y <= maxY; y++) {
      let u = du * (minX - a.x) - ex * (y - a.y) / det
      let v = dv * (minX - a.x) + dx * (y - a.y) / det
      for (let x = minX; x <= maxX; x++, u += du, v += dv) {
        const w = 1 - u - v
        if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue
        const k = y * size + x
        const z = a.z * w + b.z * u + c.z * v
        if (z < depth[k]) continue
        depth[k] = z
        const i = k * 4
        const grain = (((x * 317 + y * 463) ^ (x * y * 73)) & 7) - 3
        pixels[i] = a.r * w + b.r * u + c.r * v + grain
        pixels[i + 1] = a.g * w + b.g * u + c.g * v + grain
        pixels[i + 2] = a.b * w + b.b * u + c.b * v + grain
        pixels[i + 3] = 255
      }
    }
  }

  function paint(rings) {
    depth.fill(-Infinity)
    pixels.fill(0)
    for (let row = 1; row < rings.length; row++) {
      const inner = rings[row - 1], outer = rings[row]
      for (let i = 0; i < inner.length; i++) {
        const next = (i + 1) % inner.length
        triangle(inner[i], outer[i], outer[next])
        triangle(inner[i], inner[next], outer[next])
      }
    }
    ctx.putImageData(image, 0, 0)
  }

  return { canvas, ctx, paint }
}
