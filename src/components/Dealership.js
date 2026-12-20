import { useState } from 'react'
import styles from '@/styles/Home.module.css'
import Reveal from './Reveal'
import Icon from './Icon'

const EMPTY = { name: '', phone: '', email: '', business: '', interest: '', district: '', city: '', website: '' }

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
    if (f.district.trim().length < 2) return setErr('Please enter your district.')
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
          <form className={styles.dealerCard} onSubmit={step === 1 ? next : submit} noValidate>
            <div className={styles.dealerTop}><b>Dealership application</b><b className={styles.dealerStep}>{state === 'sent' ? 'Complete' : `${step} / 2`}</b></div>
            <div className={styles.dealerBar}><i className={styles.on} /><i className={step >= 2 || state === 'sent' ? styles.on : ''} /></div>
            <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', opacity: 0 }} />
            <div className={styles.dealerBody}>
              {state === 'sent' ? (
                <div className={styles.dealerDone}>
                  <span className={styles.dealerCheck}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                  <h3>Application received</h3>
                  <p>Thank you, {f.name.split(' ')[0]}. Our team will contact you about the dealership soon.</p>
                </div>
              ) : step === 1 ? (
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
                  <h3>Business details</h3>
                  <p className={styles.dealerSub}>Where do you plan to operate?</p>
                  <div className={styles.dealerRow}>
                    <label className={styles.tdField}><span>Business or showroom name</span><input value={f.business} onChange={set('business')} placeholder="Enter your business name" /></label>
                    <label className={styles.tdField}><span>Dealership interest</span><input value={f.interest} onChange={set('interest')} placeholder="e.g. Electric three-wheelers" /></label>
                  </div>
                  <div className={styles.dealerRow}>
                    <label className={styles.tdField}><span>District</span><input value={f.district} onChange={set('district')} placeholder="Enter your district" /></label>
                    <label className={styles.tdField}><span>City or upazila</span><input value={f.city} onChange={set('city')} placeholder="Enter your city or upazila" /></label>
                  </div>
                </>
              )}
            </div>
            {err && <div className={styles.tdErr} role="alert">{err}</div>}
            <div className={styles.dealerFoot}>
              {state === 'sent' ? (
                <button type="button" className={styles.dealerBack} onClick={() => { setF(EMPTY); setStep(1); setState('idle'); setErr('') }}>Start over</button>
              ) : (
                <>
                  {step === 2 ? <button type="button" className={styles.dealerBack} onClick={() => { setStep(1); setErr('') }}>← Back</button> : <span />}
                  <button type="submit" className={styles.dealerBtn} disabled={state === 'sending'}>
                    {step === 1 ? <>Continue <Icon name="arrowRight" size="13px" /></> : state === 'sending' ? 'Sending…' : 'Submit application'}
                  </button>
                </>
              )}
            </div>
          </form>
        </Reveal>
        <p className={styles.dealerNote}>For existing businesses and prospective dealers.</p>
      </div>
    </section>
  )
}
