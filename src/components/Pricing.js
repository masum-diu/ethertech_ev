import styles from '@/styles/Home.module.css'
import Reveal from './Reveal'
import Placeholder from './Placeholder'

// Amounts are intentionally "pending" until the real prices are confirmed.
const ROWS = [
  { tag: 'Vehicle purchase', title: 'Electric three-wheeler', note: 'Vehicle price · Amount pending', price: null },
  { tag: 'City licensing', title: 'City corporation licence', note: 'Licence fee · Amount pending', price: null },
]

export default function Pricing({ data = {} }) {
  const rows = data.rows || ROWS
  const image = data.image
  return (
    <section id="pricing" className={`${styles.section} ${styles.priceSec}`}>
      <div className={styles.container}>
        <Reveal>
          <span className={styles.eyebrowLine}>{data.eyebrow || 'Pricing'}</span>
          <h2 className={`${styles.secTitle} ${styles.priceTitle}`}>{data.title || 'Vehicle price & licence fee'}</h2>
          <p className={styles.secSub}>{data.sub || 'View the two costs separately, in Bangladeshi taka.'}</p>
        </Reveal>
        <div className={styles.priceGrid}>
          <Reveal className={styles.priceImg}>
            <Placeholder label="Vehicle image" src={image} className={styles.priceImgIn} />
          </Reveal>
          <Reveal delay={120} className={styles.priceCard}>
            <div className={styles.priceHead}><h3>{data.boxTitle || 'Price breakdown'}</h3><span>BDT</span></div>
            {rows.map((r, i) => (
              <div key={r.tag} className={`${styles.priceRow} ${i === 0 ? styles.priceRowHot : ''}`}>
                <div className={styles.priceTop}><b>{r.tag}</b><b>{`0${i + 1}`}</b></div>
                <h4>{r.title}</h4>
                <div className={styles.priceAmt}>BDT{r.price ? ` - ${r.price}` : <> <i /></>}</div>
                <small>{r.note}</small>
              </div>
            ))}
            {rows.some((r) => r.price == null) && <p className={styles.priceFoot}>No prices are listed until the amounts are confirmed.</p>}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
