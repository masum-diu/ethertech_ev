import { useEffect, useRef } from 'react'
import { createSpring2D, reducedMotion } from './spring'

// 3D tilt that follows the mouse. nx/ny are mouse position inside the
// listening element, -0.5 .. 0.5.  rotateX = -ny*2*max, rotateY = nx*2*max.
export default function Tilt({ children, max = 12, perspective = 600, stiffness = 200, damping = 15, listen = 'self', className, style }) {
  const root = useRef(null)
  const inner = useRef(null)

  useEffect(() => {
    if (reducedMotion()) return
    const el = listen === 'parent' ? root.current.parentElement : root.current
    const spring = createSpring2D({
      stiffness, damping,
      onUpdate: (x, y) => {
        inner.current.style.transform = `perspective(${perspective}px) rotateX(${-y * 2 * max}deg) rotateY(${x * 2 * max}deg)`
      },
    })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      spring.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
    }
    const leave = () => spring.set(0, 0)
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); spring.stop() }
  }, [max, perspective, stiffness, damping, listen])

  return (
    <div ref={root} className={className} style={style}>
      <div ref={inner} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>{children}</div>
    </div>
  )
}
