import styles from '@/styles/Home.module.css'

// Dummy picture. Swap for <Image> / <img> when real photos are ready.
export default function Placeholder({ label = 'Image', className = '', style, src, fit = 'cover' }) {
  if (src) {
    return (
      <div className={`${styles.ph} ${className}`} style={{ padding: 0, overflow: 'hidden', ...(fit === 'contain' ? { background: '#fff' } : null), ...style }} role="img" aria-label={label}>
        <img src={src} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit }} />
      </div>
    )
  }
  return (
    <div className={`${styles.ph} ${className}`} style={style} role="img" aria-label={label}>
      <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="10" width="52" height="44" rx="6" />
        <circle cx="22" cy="26" r="5" />
        <path d="M6 46l16-14 12 10 8-6 16 14" />
      </svg>
      <span>{label}</span>
    </div>
  )
}
