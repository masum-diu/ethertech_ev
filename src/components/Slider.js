import { useEffect, useRef, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Icon from './Icon'

// Small dependency-free slider: arrows, dots, swipe, autoplay.
export default function Slider({ children, className = '', autoplay = 0, arrows = true, dots = true }) {
  const slides = Array.isArray(children) ? children : [children]
  const n = slides.length
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  const startX = useRef(null)

  const go = (d) => setI((v) => (v + d + n) % n)

  useEffect(() => {
    if (!autoplay || hover || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), autoplay)
    return () => clearInterval(t)
  }, [autoplay, hover, n])

  return (
    <div
      className={`${styles.slider} ${className}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
        startX.current = null
      }}
    >
      <div className={styles.track} style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <div className={styles.slide} key={k}>{s}</div>
        ))}
      </div>
      {arrows && n > 1 && (
        <>
          <button className={`${styles.arrow} ${styles.arrowL}`} aria-label="Previous" onClick={() => go(-1)}><Icon name="chevronLeft" size="16px" /></button>
          <button className={`${styles.arrow} ${styles.arrowR}`} aria-label="Next" onClick={() => go(1)}><Icon name="chevronRight" size="16px" /></button>
        </>
      )}
      {dots && n > 1 && (
        <div className={styles.dots}>
          {slides.map((_, k) => (
            <button key={k} aria-label={`Slide ${k + 1}`} className={k === i ? styles.dotOn : ''} onClick={() => setI(k)} />
          ))}
        </div>
      )}
    </div>
  )
}
