import styles from '@/styles/Home.module.css'
import Reveal from './Reveal'
import Icon from './Icon'

const svg = (d) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const ICONS = {
  seat: svg(<><path d="M6 3h4l1 9h6a2 2 0 0 1 2 2v2H8a3 3 0 0 1-3-3L6 3z" /><path d="M8 20v-4M18 20v-4" /></>),
  shield: svg(<><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></>),
  leaf: svg(<><path d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16z" /><path d="M4 20c3-6 7-9 12-11" /></>),
}

const FEATURES = [
  { title: 'Advanced Battery Technology', text: 'Efficient lithium-ion battery for reliable performance.', icon: <Icon name="battery" size="22px" />, hot: true },
  { title: 'GPS Tracking System', text: 'Built-in GPS for vehicle tracking and fleet monitoring.', icon: <Icon name="pin" size="20px" /> },
  { title: 'Comfortable Seating', text: 'Spacious passenger seating for convenient travel.', icon: ICONS.seat },
  { title: 'Enhanced Safety Features', text: 'Reliable braking, suspension, and road-tested performance.', icon: ICONS.shield },
  { title: 'Eco-Friendly Mobility', text: 'Electric-powered transportation with zero tailpipe emissions.', icon: ICONS.leaf },
]

export default function Features() {
  return (
    <section id="features" className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <span className={styles.eyebrowLine}>Vehicle Features</span>
          <h2 className={styles.secTitle}>Built for everyday electric travel</h2>
        </Reveal>
        <div className={styles.featGrid}>
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 70} className={`${styles.featCard} ${i < 3 ? styles.f3 : styles.f2} ${f.hot ? styles.featHot : ''}`}>
              <i className={styles.featIc}>{f.icon}</i>
              <div><h3>{f.title}</h3><p>{f.text}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
