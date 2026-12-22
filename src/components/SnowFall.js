import { useEffect, useRef } from 'react'

// Winter snowfall, three depth layers:
//  far  - tiny, slow, soft            mid - round flakes with a glow
//  near - big, fast, blurred crystals (six-armed) that slowly spin
// A gentle wind that changes over time pushes everything sideways, flakes swirl away from the
// mouse pointer, a few twinkle, and rare golden "sparks" match the brand colour.
// The canvas never blocks clicks; it pauses in hidden tabs and is off for reduced-motion users.

const TAU = Math.PI * 2

function sprite(size, draw) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'), size)
  return c
}
const soft = (color) => sprite(64, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  r.addColorStop(0, color.replace('A', '1'))
  r.addColorStop(0.35, color.replace('A', '.85'))
  r.addColorStop(0.7, color.replace('A', '.25'))
  r.addColorStop(1, color.replace('A', '0'))
  g.fillStyle = r; g.fillRect(0, 0, s, s)
})
const crystal = (stroke) => sprite(96, (g, s) => {
  g.translate(s / 2, s / 2)
  g.lineCap = 'round'
  g.strokeStyle = stroke
  g.shadowColor = 'rgba(90,140,215,1)'; g.shadowBlur = 5
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate((i * TAU) / 6)
    g.lineWidth = 3
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke()
    g.lineWidth = 2.2
    g.beginPath(); g.moveTo(0, -14); g.lineTo(-8, -23); g.moveTo(0, -14); g.lineTo(8, -23); g.stroke()
    g.beginPath(); g.moveTo(0, -25); g.lineTo(-5, -31); g.moveTo(0, -25); g.lineTo(5, -31); g.stroke()
    g.restore()
  }
  g.fillStyle = stroke; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill()
})

export default function SnowFall({ density = 1, contained = false, zIndex = 60 }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const white = soft('rgba(255,255,255,A)')
    const blue = soft('rgba(120,170,235,A)')
    const gold = soft('rgba(252,184,19,A)')
    const star = crystal('rgba(255,255,255,.96)')
    const starBlue = crystal('rgba(120,170,235,1)')
    let w = 0, h = 0, raf = 0, t = 0, flakes = []
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, bias: 0, on: false }

    const make = (initial, layer) => {
      const L = layer ?? (Math.random() < 0.45 ? 0 : Math.random() < 0.82 ? 1 : 2)
      const size = [4, 7.5, 26][L] * (0.75 + Math.random() * 0.6)
      return {
        L, size,
        x: Math.random() * w, y: initial ? Math.random() * h : -size * 2,
        vy: [0.35, 0.8, 1.5][L] * (0.7 + Math.random() * 0.6),
        phase: Math.random() * TAU, sway: 0.004 + Math.random() * 0.01, amp: [0.2, 0.45, 0.8][L],
        rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 0.02,
        alpha: [0.8, 0.95, 1][L] * (0.8 + Math.random() * 0.2),
        tw: Math.random() * TAU, twSpeed: 0.02 + Math.random() * 0.05,
        kind: L === 2 ? (Math.random() < 0.5 ? star : starBlue) : Math.random() < 0.07 ? gold : Math.random() < 0.5 ? blue : white,
        push: 0,
      }
    }
    const resize = () => {
      if (contained) { const r = c.parentElement.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height) }
      else { w = window.innerWidth; h = window.innerHeight }
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(contained ? 160 : 120, (w * h) / (contained ? 6500 : 11000)) * density)
      flakes = Array.from({ length: n }, () => make(true))
    }
    const onMove = (e) => {
      let x = e.clientX, y = e.clientY
      if (contained) { const r = c.getBoundingClientRect(); x -= r.left; y -= r.top }
      if (mouse.on) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y }  // how fast the pointer is moving
      mouse.x = x; mouse.y = y; mouse.on = true
    }
    const onLeave = () => { mouse.x = mouse.y = -999; mouse.on = false }

    const tick = () => {
      t += 1
      ctx.clearRect(0, 0, w, h)
      // wind: slow base breeze + occasional gusts
      // the whole sky leans toward where the mouse is (left side = blows left, right side = blows right)
      const target = mouse.on ? ((mouse.x / w) - 0.5) * 3.2 : 0
      mouse.bias += (target - mouse.bias) * 0.05
      mouse.vx *= 0.9; mouse.vy *= 0.9   // pointer speed fades when it stops
      const wind = Math.sin(t * 0.004) * 0.5 + Math.max(0, Math.sin(t * 0.0013)) * 1.1 + 0.15 + mouse.bias
      for (const f of flakes) {
        f.phase += f.sway
        f.rot += f.spin + (f.L === 2 ? 0.004 : 0)
        f.tw += f.twSpeed
        const depth = [0.5, 1, 1.7][f.L]
        // swirl away from the pointer
        const dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy
        if (mouse.on && d2 < 260 * 260) {
          const d = Math.sqrt(d2) || 1, near = 1 - d / 260
          const k = near * near * 3.4 * depth                    // gentle push away from the pointer
          f.x += (dx / d) * k; f.y += (dy / d) * k * 0.6
          f.x += mouse.vx * near * 0.28 * depth                  // dragged along with the pointer's motion
          f.y += mouse.vy * near * 0.28 * depth
          f.spin += mouse.vx * near * 0.0004                     // crystals spin faster when swept
        }
        f.spin *= 0.995
        f.x += Math.sin(f.phase) * f.amp + wind * depth
        f.y += f.vy
        if (f.y > h + f.size * 2 || f.x > w + f.size * 2 || f.x < -f.size * 3) {
          Object.assign(f, make(false, f.L), { x: Math.random() * (w + 80) - 60 })
        }
        const a = f.alpha * (f.L === 0 ? 0.75 + 0.25 * Math.sin(f.tw) : 0.88 + 0.12 * Math.sin(f.tw))
        ctx.globalAlpha = a
        if (f.L === 2) {
          ctx.save()
          ctx.translate(f.x, f.y); ctx.rotate(f.rot)
          ctx.filter = 'blur(0.8px)'
          ctx.drawImage(f.kind, -f.size / 2, -f.size / 2, f.size, f.size)
          ctx.restore()
        } else {
          const s = f.size * (f.kind === gold ? 2.6 : 2.2)
          ctx.drawImage(f.kind, f.x - s / 2, f.y - s / 2, s, s)
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(tick) }

    resize(); raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    const ro = contained && window.ResizeObserver ? new ResizeObserver(resize) : null
    if (ro) ro.observe(c.parentElement)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [density, contained])

  return <canvas ref={ref} aria-hidden="true" style={{ position: contained ? 'absolute' : 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex }} />
}
