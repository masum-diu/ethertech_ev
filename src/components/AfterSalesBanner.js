import styles from '@/styles/Home.module.css'
import Placeholder from './Placeholder'

// `data` comes from the CMS home page (section 11); anything missing keeps the built-in default.
export default function AfterSalesBanner({ data = {} }) {
  const { eyebrow = 'Customer support', title = 'After-sales service', text = 'Get in touch for help with your electric vehicle after purchase.',
    phoneLabel = 'Phone', phone = '[Service phone number]', emailLabel = 'Email', email = '[Service email address]', image = '/service.jpg' } = data
  return (
    <section className={styles.asBanner}>
      <div className={styles.asPhoto}><Placeholder label="Service photo" src={image} className={styles.asPh} /></div>
      <div className={styles.asShade} />
      <div className={styles.asInner}>
        <span className={styles.asEyebrow}>{eyebrow}</span>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className={styles.asMeta}>
          <div><small>{phoneLabel}</small><span>{phone}</span></div>
          <div><small>{emailLabel}</small><span>{email}</span></div>
        </div>
      </div>
    </section>
  )
}
