import styles from '@/styles/Home.module.css'
import Placeholder from './Placeholder'

// Placeholders until the real service contacts are supplied.
export default function AfterSalesBanner({ phone = '[Service phone number]', email = '[Service email address]', image = "/service.jpg" }) {
  return (
    <section className={styles.asBanner}>
      <div className={styles.asPhoto}><Placeholder label="Service photo" src={image} className={styles.asPh} /></div>
      <div className={styles.asShade} />
      <div className={styles.asInner}>
        <span className={styles.asEyebrow}>Customer support</span>
        <h2>After-sales service</h2>
        <p>Get in touch for help with your electric vehicle after purchase.</p>
        <div className={styles.asMeta}>
          <div><small>Phone</small><span>{phone}</span></div>
          <div><small>Email</small><span>{email}</span></div>
        </div>
      </div>
    </section>
  )
}
