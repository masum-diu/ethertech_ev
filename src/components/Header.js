import { useEffect, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Tilt from './Tilt'
import Icon from './Icon'
import { COMPANY, PHONE, PHONE_RAW, EMAIL } from './config'

const nav = [
  ['Home', '/'],
  ['About', '/#about'],
  ['Products', '/#products'],
  ['Category', '/#category'],
  ['Gallery', '/#gallery'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [svc, setSvc] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const close = () => { setOpen(false); setSvc(false) }

  return (
    <header className={styles.header}>
      <div className={styles.headerLine} />
      <div className={`${styles.headerInner} ${scrolled ? styles.compact : ''}`}>
        <Tilt max={12} perspective={600} stiffness={200} damping={15}><a href="/" className={styles.logo}><img src="/logo.png" alt={COMPANY} className={styles.logoImg} /></a></Tilt>

        <nav className={`${styles.nav} ${open ? styles.navOpen : ''}`}>
          {nav.map(([label, href]) => (
            <a key={label} href={href} onClick={close}>{label}</a>
          ))}
          <div className={styles.dropWrap}>
            <button className={styles.dropBtn} onClick={() => setSvc(!svc)} aria-expanded={svc}>
              Service <Icon name="chevronDown" className={styles.caret} size="10px" />
            </button>
            <div className={`${styles.dropMenu} ${svc ? styles.dropShow : ''}`}>
              <a href="/after-sales" onClick={close}>After-sales Service</a>
              <a href="/after-sales#faq" onClick={close}>FAQ</a>
            </div>
          </div>
          <a href="/#contact" onClick={close} className={styles.navMobileOnly}>Contact Us</a>
        </nav>

        <div className={styles.headerRight}>
          <a className={`${styles.btn} ${styles.btnSm}`} href="/#contact">Contact Us</a>
          <span className={styles.vline} />
          <div className={styles.contactMini}>
            <a href={`tel:${PHONE_RAW}`}><i><Icon name="phone" size="10px" /></i><span><small>Call us</small>{PHONE}</span></a>
            <a href={`mailto:${EMAIL}`}><i><Icon name="mail" size="10px" /></i><span><small>Email</small>{EMAIL}</span></a>
          </div>
        </div>

        <button className={styles.burger} aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'bars'} size="22px" /></button>
      </div>
    </header>
  )
}
