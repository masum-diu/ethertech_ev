import { useEffect } from 'react'
import { createSpring2D, reducedMotion } from './spring'

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const lerp = (n, a, b) => a + (b - a) * n

// Hero: mouse tilt of content, blobs shift, glow follows mouse,
// plus scroll parallax of background and content.
export default function useHeroEffects({ section, bg, glow, blob1, blob2, content, tilt }) {
  useEffect(() => {
    const sec = section.current
    if (!sec || reducedMotion()) return

    const spring = createSpring2D({
      stiffness: 120, damping: 18,
      onUpdate: (x, y) => {
        // rotateX: [7,-7]  rotateY: [-7,7]
        tilt.current.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 14}deg)`
      },
    })

    const onMove = (e) => {
      const r = sec.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      spring.set(nx, ny)
      const bx = lerp(nx + 0.5, -30, 30), by = lerp(ny + 0.5, -20, 20)
      blob1.current.style.translate = `${bx}px ${by}px`
      blob2.current.style.translate = `${bx}px ${by}px`
      glow.current.style.background = `radial-gradient(600px circle at ${lerp(nx + 0.5, 35, 65)}% ${lerp(ny + 0.5, 35, 65)}%, rgba(252,184,19,0.28), transparent 65%)`
    }
    const onLeave = () => {
      spring.set(0, 0)
      blob1.current.style.translate = '0px 0px'
      blob2.current.style.translate = '0px 0px'
      glow.current.style.background = 'radial-gradient(600px circle at 50% 50%, rgba(252,184,19,0.28), transparent 65%)'
    }
    const onScroll = () => {
      const r = sec.getBoundingClientRect()
      const p = clamp(-r.top / r.height)
      bg.current.style.transform = `translateY(${p * 28}%) scale(${lerp(p, 1.12, 1.28)})`
      content.current.style.transform = `translateY(${p * 140}px)`
      content.current.style.opacity = String(clamp(1 - p / 0.7))
    }

    sec.addEventListener('mousemove', onMove)
    sec.addEventListener('mouseleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      sec.removeEventListener('mousemove', onMove)
      sec.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      spring.stop()
    }
  }, [section, bg, glow, blob1, blob2, content, tilt])
}
