import { useEffect, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Icon from './Icon'

// Round "back to top" button: appears after scrolling down, smooth-scrolls to the top.
export default function BackToTop() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const on = () => setShow(window.scrollY > 500)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      className={`${styles.toTop} ${show ? styles.toTopOn : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <Icon name="chevronDown" size="18px" className={styles.toTopIcon} />
    </button>
  )
}
