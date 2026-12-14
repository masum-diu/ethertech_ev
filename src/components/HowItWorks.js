import { useEffect, useRef, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Icon from './Icon'
import Reveal from './Reveal'

const PATH = 'M 50 50 Q 250 10 500 50 T 950 50'
const DURATION = 12000 // ms for one trip along the curve
const steps = [
  ['Contact Us', 'stepPhone'],
  ['Project Analysis', 'stepDoc'],
  ['Planning', 'stepClock'],
  ['Delivery', 'stepTruck'],
]

// Truck drives along a dashed wavy path; the card dot that matches
// its progress (0-25-50-75-100%) lights up.
export default function HowItWorks() {
  const truck = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    let raf, last = -1
    const t0 = performance.now()
    const tick = (now) => {
      const pct = (((now - t0) % DURATION) / DURATION) * 100
      if (truck.current) truck.current.style.offsetDistance = pct + '%'
      const a = pct > 75 ? 3 : pct > 50 ? 2 : pct > 25 ? 1 : 0
      if (a !== last) { last = a; setActive(a) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className={styles.howSec}>
      <div className={styles.container6}>
        <Reveal><h2 className={styles.howTitle}>How It Works</h2></Reveal>

        <div className={styles.howPath}>
          <svg className={styles.howSvg} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={PATH} fill="none" stroke="#e5e7eb" strokeWidth="3" strokeDasharray="12 12" />
          </svg>
          <div ref={truck} className={styles.howTruck} style={{ offsetPath: `path("${PATH}")` }}>
            <Icon name="truckMove" className={styles.howTruckIcon} size="100%" />
          </div>
        </div>

        <div className={styles.howGrid}>
          {steps.map(([t, ic], i) => (
            <div key={t} className={styles.howCol}>
              <div className={`${styles.howDot} ${active === i ? styles.howDotOn : ''}`} />
              <div className={styles.howCard}>
                <div className={styles.howIconBox}><Icon name={ic} className={styles.howIcon} size="100%" /></div>
                <h3>{t}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
