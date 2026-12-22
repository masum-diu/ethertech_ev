import { useEffect, useState } from 'react'
import styles from '@/styles/Home.module.css'

// Day / night switch. The choice is stored in localStorage and applied as <html data-theme="night">
// (an inline script in _document.js sets it before first paint, so there is no light flash).
export default function ThemeToggle({ className = '' }) {
  const [night, setNight] = useState(false)

  useEffect(() => {
    const read = () => setNight(document.documentElement.getAttribute('data-theme') === 'night')
    read()
    window.addEventListener('themechange', read)
    return () => window.removeEventListener('themechange', read)
  }, [])

  const toggle = () => {
    const next = night ? 'day' : 'night'
    if (next === 'night') document.documentElement.setAttribute('data-theme', 'night')
    else document.documentElement.removeAttribute('data-theme')
    try { localStorage.setItem('theme', next) } catch (e) {}
    window.dispatchEvent(new Event('themechange'))
  }

  return (
    <button type="button" className={`${styles.themeBtn} ${className}`} onClick={toggle} aria-pressed={night} aria-label={night ? 'Switch to day mode' : 'Switch to night mode'} title={night ? 'Day mode' : 'Night mode'}>
      {night ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  )
}
