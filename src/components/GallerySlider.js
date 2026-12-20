import { useEffect, useRef, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Placeholder from './Placeholder'

// One gallery slider that shows 3 pictures at a time (2 on tablets, 1 on phones).
export default function GallerySlider({ images = [], autoplay = 3500 }) {
  const [pv, setPv] = useState(3)
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  const startX = useRef(null)
  const max = Math.max(0, images.length - pv)

  useEffect(() => {
    const set = () => setPv(window.innerWidth <= 560 ? 1 : window.innerWidth <= 900 ? 2 : 3)
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [])
  useEffect(() => { if (i > max) setI(max) }, [max, i])
  useEffect(() => {
    if (!autoplay || hover || max < 1) return
    const t = setInterval(() => setI((v) => (v >= max ? 0 : v + 1)), autoplay)
    return () => clearInterval(t)
  }, [autoplay, hover, max])

  const go = (d) => setI((v) => (v + d > max ? 0 : v + d < 0 ? max : v + d))

  return (
    <div
      className={styles.gs}
      style={{ '--pv': pv }}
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
      <div className={styles.gsViewport}>
        <div className={styles.gsTrack} style={{ transform: `translateX(calc(${i} * (var(--slideW) + var(--gap)) * -1))` }}>
          {images.map((src, k) => (
            <div className={styles.gsSlide} key={k}><Placeholder label={`Gallery ${k + 1}`} src={src} className={styles.phFlat} /></div>
          ))}
        </div>
      </div>
      {max > 0 && (
        <>
          <div className={styles.gsDots}>
            {Array.from({ length: max + 1 }).map((_, k) => (
              <button key={k} aria-label={`Show pictures from ${k + 1}`} className={k === i ? styles.dotOn : ''} onClick={() => setI(k)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
