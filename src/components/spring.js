// Tiny 2D spring (mass 1) driven by requestAnimationFrame.
// Mirrors a "stiffness / damping" spring; calls onUpdate(x, y) every frame until settled.
export function createSpring2D({ stiffness, damping, onUpdate }) {
  const t = { x: 0, y: 0 }, p = { x: 0, y: 0 }, v = { x: 0, y: 0 }
  let raf = 0, last = 0
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.032)
    last = now
    let moving = false
    for (const k of ['x', 'y']) {
      const a = -stiffness * (p[k] - t[k]) - damping * v[k]
      v[k] += a * dt
      p[k] += v[k] * dt
      if (Math.abs(v[k]) > 1e-4 || Math.abs(p[k] - t[k]) > 1e-4) moving = true
    }
    onUpdate(p.x, p.y)
    raf = moving ? requestAnimationFrame(frame) : 0
  }
  return {
    set(x, y) {
      t.x = x; t.y = y
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) }
    },
    stop() { cancelAnimationFrame(raf); raf = 0 },
  }
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
