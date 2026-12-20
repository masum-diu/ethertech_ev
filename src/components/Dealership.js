import { useState } from 'react'
import styles from '@/styles/Home.module.css'
import Reveal from './Reveal'
import Icon from './Icon'

const EMPTY = { name: '', phone: '', email: '', business: '', city: '', experience: 'New to the industry', msg: '', website: '' }

export default function Dealership() {
  const [step, setStep] = useState(1)
  const [f, setF] = useState(EMPTY)
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const next = (e) => {
    e.preventDefault()
    if (f.name.trim().length < 2) return setErr('Please enter your full name.')
    if (!/^\+?[0-9\s-]{7,15}$/.test(f.phone.trim())) return setErr('Please enter a valid mobile number.')
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setErr('Please enter a valid email address.')
    setErr(''); setStep(2)
  }
  const submit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    if (f.city.trim().length < 2) return setErr('Please tell us where you would like to operate.')
    setState('sending'); setErr('')
    try {
      const r = await fetch('/api/dealer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.ok) throw new Error(d.error || 'Something went wrong. Please try again.')
      setState('sent')
    } catch (x) { setErr(x.message); setState('error') }
  }

  return (
    <section id="dealer" className={styles.dealerSec}>
      <div className={styles.dealerBand} />
      <div className={styles.dealerWrap}>
        <Reveal className={styles.dealerHead}>
          <span className={styles.pill}>Dealership</span>
          <h2 className={styles.secTitle}>Become an Ether Tech EV dealer</h2>
          <p>Tell us about yourself and where you’d like to operate a dealership.</p>
        </Reveal>
        <Reveal delay={100}>
          {state === 'sent' ? (
            <div className={`${styles.dealerCard} ${styles.tdDone}`}>
              <div className={styles.tdDoneIcon}><Icon name="award" size="30px" /></div>
              <h3>Application received!</h3>
              <p>Thank you, {f.name.split(' ')[0]}. Our team will contact you about the dealership soon.</p>
            </div>
          ) : (
            <form className={styles.dealerCard} onSubmit={step === 1 ? next : submit} noValidate>
              <div className={styles.dealerTop}><b>Dealership application</b><b className={styles.dealerStep}>{step} / 2</b></div>
              <div className={styles.dealerBar}><i className={step >= 1 ? styles.on : ''} /><i className={step >= 2 ? styles.on : ''} /></div>
              <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', opacity: 0 }} />
              {step === 1 ? (
                <>
                  <h3>Contact details</h3>
                  <p className={styles.dealerSub}>Who should we contact about the dealership?</p>
                  <label className={styles.tdField}><span>Full name</span><input value={f.name} onChange={set('name')} placeholder="Enter your full name" /></label>
                  <div className={styles.dealerRow}>
                    <label className={styles.tdField}><span>Mobile number</span><input value={f.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" inputMode="tel" /></label>
                    <label className={styles.tdField}><span>Email address</span><input value={f.email} onChange={set('email')} placeholder="you@example.com" type="email" /></label>
                  </div>
                </>
              ) : (
                <>
                  <h3>Dealership details</h3>
                  <p className={styles.dealerSub}>Where and how would you like to operate?</p>
                  <div className={styles.dealerRow}>
                    <label className={styles.tdField}><span>City / area</span><input value={f.city} onChange={set('city')} placeholder="e.g. Dhaka, Gazipur" /></label>
                    <label className={styles.tdField}><span>Business name (optional)</span><input value={f.business} onChange={set('business')} placeholder="Your company" /></label>
                  </div>
                  <label className={styles.tdField}><span>Experience</span>
                    <select value={f.experience} onChange={set('experience')}>
                      <option>New to the industry</option><option>1–3 years in vehicles / retail</option><option>3+ years in vehicles / retail</option>
                    </select>
                  </label>
                  <label className={styles.tdField}><span>Anything we should know (optional)</span><textarea value={f.msg} onChange={set('msg')} placeholder="Showroom space, investment plan…" /></label>
                </>
              )}
              {err && <div className={styles.tdErr} role="alert">{err}</div>}
              <div className={styles.dealerFoot}>
                {step === 2 && <button type="button" className={styles.dealerBack} onClick={() => { setStep(1); setErr('') }}>Back</button>}
                <button type="submit" className={styles.dealerBtn} disabled={state === 'sending'}>
                  {step === 1 ? 'Continue' : state === 'sending' ? 'Sending…' : 'Submit application'} <Icon name="arrowRight" size="13px" />
                </button>
              </div>
            </form>
          )}
        </Reveal>
        <p className={styles.dealerNote}>For existing businesses and prospective dealers.</p>
      </div>
    </section>
  )
}
