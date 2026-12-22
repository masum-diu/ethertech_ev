import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import styles from '@/styles/Home.module.css'
import Tilt from './Tilt'
import Icon from './Icon'
import ThemeToggle from './ThemeToggle'
import { COMPANY } from './config'

const DEFAULT_NAV = [
  ['Home', '/', 'home'],
  ['About', '/#about', 'about'],
  ['Solutions', '/#products', 'products'],
  ['Service', '/after-sales', null],
  ['Schedule a Ride', '/#test-drive', 'test-drive'],
  ['Pricing', '/#pricing', 'pricing'],
  ['Dealership', '/#dealer', 'dealer'],
  ['Gallery', '/#gallery', 'gallery'],
]

export default function Header({ data = {} }) {
  const nav = data.items && data.items.length ? data.items : DEFAULT_NAV
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('Home')
  const router = useRouter()
  const onHome = router.pathname === '/'

  // Scroll spy: highlight the link of the section currently in view.
  useEffect(() => {
    if (!onHome) { setActive((nav.find((n) => !n[2]) || [''])[0]); return }
    const map = nav.filter((n) => n[2]).map((n) => [n[2], n[0]])
    const on = () => {
      const y = window.scrollY + 140
      let cur = 'Home'
      for (const [id, label] of map) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = label
      }
      setActive(cur)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [onHome, nav])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const close = () => { setOpen(false);  }

  return (
    <header className={styles.header}>
      <div className={styles.headerLine} />
      <div className={`${styles.headerInner} ${scrolled ? styles.compact : ''}`}>
        <Tilt max={12} perspective={600} stiffness={200} damping={15}><a href="/" className={styles.logo}><img src={data.logo || "/logo.png"} alt={COMPANY} className={styles.logoImg} /></a></Tilt>

        <nav className={`${styles.nav} ${open ? styles.navOpen : ''}`}>
          {nav.map(([label, href]) => (
            <a key={label} href={href} onClick={close} className={active === label ? styles.navActive : ''}>{label}</a>
          ))}
          <a href="/#contact" onClick={close} className={styles.navMobileOnly}>Contact Us</a>
        </nav>

        <div className={styles.headerRight}>
          <ThemeToggle />
          <a className={`${styles.btn} ${styles.btnSm} ${styles.navCta}`} href="/#contact">Contact Us</a>
        </div>

        <ThemeToggle className={styles.themeBtnM} />
        <button className={styles.burger} aria-label="Menu" onClick={() => setOpen(!open)}>{open
          ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          : <Icon name="bars" size="22px" />}</button>
      </div>
    </header>
  )
}
