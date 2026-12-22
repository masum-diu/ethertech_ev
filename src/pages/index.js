import Head from 'next/head'
import { useEffect, useRef, useState } from 'react'
import styles from '@/styles/Home.module.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Slider from '@/components/Slider'
import Placeholder from '@/components/Placeholder'
import ParticleCanvas from '@/components/ParticleCanvas'
import Tilt from '@/components/Tilt'
import HowItWorks from '@/components/HowItWorks'
import Icon from '@/components/Icon'
import Features from '@/components/Features'
import AfterSalesBanner from '@/components/AfterSalesBanner'
import GallerySlider from '@/components/GallerySlider'
import Pricing from '@/components/Pricing'
import Dealership from '@/components/Dealership'
import useHeroEffects from '@/components/useHeroEffects'
import Reveal, { Counter } from '@/components/Reveal'
import { COMPANY, PHONE, PHONE_RAW, EMAIL } from '@/components/config'
import { fetchPage, pickHome, fetchFooter, fetchNavbar } from '@/lib/cms'

const SHOW = { extras: false, energy: false } // false = hidden (code kept)
const HIDDEN_PRODUCTS = ['Battery Swap Cabinet', 'Electric Motor Cycle']

const products = [
  ['Electric Tricycle', 3],
  ['Electric Motor Cycle', 2],
  ['Power Batteries', 2],
  ['Battery Swap Cabinet', 2],
]
const energyTags = ['Electric Motorcycle', 'Electric Golf Cart', 'Solar Power System', 'Electric Tricycle', 'Power Battery', 'Battery Swap Cabinet']
const categories = [
  { name: 'Electric 2-Wheelers', text: 'High-performance electric motorcycles engineered for urban efficiency.', specs: [['Max Speed', '70km/h'], ['Range', '70km'], ['Power', '2000W']] },
  { name: 'Electric 3-Wheelers', text: 'Versatile electric trikes for passenger and logistics transport.', specs: [['Capacity', '7 People'], ['Max Speed', '45km/h'], ['Motor', '1800W']] },
]
const stats = [
  ['Battery', 5000, 'battery'],
  ['Tricycle', 1200, 'rickshaw'],
  ['Retail Stores', 40, 'store'],
  ['Battery Swap Cabinets', 150, 'swap'],
]
const awards = [
  ['Excellence Award', '1st Position · FY 2025-26'],
  ['Certificate of Appreciation', 'Partner Recognition · 2025'],
  ['Dealer of the Year', 'Territory Winner · 2025'],
]

function Tag({ children }) {
  return <span className={styles.eyebrow}>{children}</span>
}

// Content comes from the CMS (page 12) and is refreshed at most once a minute.
// If the CMS is unreachable the built-in defaults below are used instead.
export async function getStaticProps() {
  const [page, footer, navbar] = await Promise.all([fetchPage(), fetchFooter(), fetchNavbar()])
  return { props: { cms: pickHome(page), footer, navbar }, revalidate: 60 }
}

export default function Home({ cms = {}, footer = {}, navbar = {} }) {
  const [splash, setSplash] = useState(true)
  const [award, setAward] = useState(0)
  const [mode, setMode] = useState('whatsapp')
  const heroRefs = { section: useRef(null), bg: useRef(null), glow: useRef(null), blob1: useRef(null), blob2: useRef(null), content: useRef(null), tilt: useRef(null) }
  useHeroEffects(heroRefs)
  const [td, setTd] = useState({ name: '', phone: '', vehicle: 'Electric 2-Wheeler', date: '', time: 'Morning', msg: '', website: '' })
  const [tdState, setTdState] = useState('idle') // idle | sending | sent | error
  const [tdError, setTdError] = useState('')
  const [minDate, setMinDate] = useState('')
  useEffect(() => { setMinDate(new Date().toISOString().slice(0, 10)) }, [])
  const tdReady = td.name.trim() && td.phone.trim()
  const submitTd = async (e) => {
    e.preventDefault()
    if (!tdReady || tdState === 'sending') return
    setTdState('sending'); setTdError('')
    try {
      const r = await fetch('/api/test-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(td),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      setTdState('sent')
    } catch (err) {
      setTdError(err.message); setTdState('error')
    }
  }
  const [form, setForm] = useState({ name: '', phone: '', email: '', msg: '', website: '' })
  // one slider: every distinct gallery image from the CMS (the CMS repeats the same set in each slider)
  const galleryImages = cms.gallery ? [...new Set(cms.gallery.flat())] : Array.from({ length: 6 })
  const productList = cms.products || products.map(([name, count]) => ({ name, images: Array.from({ length: count }) }))
  const awardList = cms.awardImages
    ? cms.awardImages.map((src, i) => [awards[i]?.[0] || 'Award', awards[i]?.[1] || '', src])
    : awards
  const awardNow = awardList[award % awardList.length]
  const heroFull = cms.heroTitle || 'Your tagline in Bangla or English'
  const brandUp = COMPANY.toUpperCase()
  const heroHasBrand = !cms.heroTitle || heroFull.toUpperCase().endsWith(brandUp)
  const heroBrand = heroHasBrand ? (cms.heroTitle ? heroFull.slice(-brandUp.length).toUpperCase() : brandUp) : ''
  const heroLead = cms.heroTitle && heroHasBrand ? heroFull.slice(0, -brandUp.length).trim() : heroFull

  // Splash: show once per session, auto close.
  useEffect(() => {
    if (sessionStorage.getItem('splash')) { setSplash(false); return }
    const t = setTimeout(closeSplash, 3500)
    return () => clearTimeout(t)
  }, [])
  const closeSplash = () => { sessionStorage.setItem('splash', '1'); setSplash(false) }


  const [cState, setCState] = useState('idle') // idle | sending | sent | error
  const [cError, setCError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (cState === 'sending') return
    setCState('sending'); setCError('')
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: mode === 'whatsapp' ? form.phone : '',
          email: mode === 'email' ? form.email : '',
          subject: 'Website enquiry',
          message: form.msg,
          website: form.website,
        }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      setCState('sent')
    } catch (err) {
      setCError(err.message); setCState('error')
    }
  }

  return (
    <div className={styles.page}>
      <Head>
        <title>{`${COMPANY} – Where Green Energy Meets the Road`}</title>
        <meta name="description" content={cms.metaDescription || `${COMPANY} – electric mobility solutions`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {splash && (
        <div className={styles.splash}>
          <ParticleCanvas quantity={100} />
          <div className={styles.splashInner}>
            <img src="/logo.png" alt={COMPANY} className={styles.splashLogoImg} />
            <p>Your tagline goes here</p>
            <button onClick={closeSplash}>Tap Here to Learn more</button>
          </div>
        </div>
      )}

      <Header data={navbar} />

      <main>
        {/* HERO: single zoomed background image + overlays (not a slider) */}
        <section id="home" ref={heroRefs.section} className={styles.hero}>
          <div ref={heroRefs.bg} className={styles.heroBg}>
            {cms.heroImage
              ? <img src={cms.heroImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              : <Placeholder label="Hero background image" className={styles.heroPh} />}
            <div className={styles.heroShade} />
          </div>
          <div ref={heroRefs.glow} className={styles.heroGlow} />
          <div ref={heroRefs.blob1} className={styles.blob1} />
          <div ref={heroRefs.blob2} className={styles.blob2} />
          <div className={styles.heroGrid} />
          <div ref={heroRefs.content} className={styles.heroInner}>
            <div ref={heroRefs.tilt} className={styles.heroTilt}>
              <span className={`${styles.eyebrow} ${styles.blurIn}`} style={{ animationDelay: '.1s' }}>{cms.eyebrow || 'Green Mobility for Bangladesh'}</span>
              <h1 className={`${styles.blurIn} ${styles.z60}`} style={{ animationDelay: '.3s' }}>
                {heroLead}<br />
                <span className={styles.gradText}>{heroBrand}</span>
              </h1>
              <p className={`${styles.heroSub} ${styles.blurIn}`} style={{ animationDelay: '.5s' }}>{cms.heroSub || 'Working for Green Mobility in Bangladesh'}</p>
              <div className={`${styles.buttons} ${styles.blurIn}`} style={{ animationDelay: '.7s' }}>
                <a className={`${styles.btn} ${styles.btnLg}`} href="#products"><i className={styles.shine} />Explore Solutions</a>
                <a className={styles.ghost} href="#about">Learn More</a>
              </div>
            </div>
          </div>
          <div className={styles.mouse}><span /></div>
        </section>

        {/* ABOUT */}
        <section id="about" className={styles.section}>
          <div className={`${styles.container} ${styles.aboutGrid}`}>
            <Reveal>
              <div className={styles.frame}>
                <div className={styles.frameBack} />
                <Placeholder label="About image" src={cms.aboutImage} className={styles.frameImg} />
              </div>
            </Reveal>
            <Reveal delay={120}>
              <h2 className={styles.kicker}>{cms.aboutKicker || 'About Us'}</h2>
              <h3 className={styles.bigTitle}>{cms.aboutHeading || 'Quality Builds Value, Value Creates Brand'}</h3>
              {(cms.aboutParas || [
                'Write your company introduction here. Describe the local market you serve, the products you offer, and the partners behind them. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
                'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
              ]).map((t, i) => <p key={i} className={styles.justify}>{t}</p>)}
            </Reveal>
          </div>
        </section>

        <Features />

        {/* Sections kept in the code but hidden to match the approved design */}
        {SHOW.extras && (
        <>
        {/* DISTRIBUTOR */}
        <section id="distributor" className={styles.section}>
          <div className={styles.container}>
            <Reveal>
              <div className={styles.distBox}>
                <h3 className={styles.h3c}>{cms.distTitle || 'Authorized Distributor Of'}</h3>
                <div className={styles.grid2}>
                  {[['🤝', cms.distCaps?.[0] || 'Quality | Commitment | Partnership'], ['⚙️', cms.distCaps?.[1] || 'Pioneer in Electric 3w | 2w | Battery Swapping']].map(([ic, t], i) => (
                    <div key={i} className={styles.distCol}>
                      <div className={styles.distCard}><Placeholder label={`Brand logo ${i + 1}`} src={cms.distImages?.[i]} fit="contain" className={styles.phFlat} /></div>
                      <div className={styles.distCap}><span>{ic}</span><p>{t}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA + STATS */}
        <section className={styles.cta}>
          <div className={styles.statsBand}>
            <div className={styles.container}>
              <div className={styles.center}>
                <h2 className={styles.statsTitle}>{cms.statsTitle || 'Our Market Presence'}</h2>
                <div className={styles.statsLine} />
              </div>
              <div className={styles.grid4s}>
                {stats.map(([label, n, ic]) => (
                  <div key={label} className={styles.stat}>
                    <div className={styles.statIcon}><span><Icon name={ic} size="24px" /></span></div>
                    <div><p className={styles.statNum}><Counter to={n} /></p><p>{label}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AWARDS */}
        <section id="awards" className={styles.awards}>
          <div className={styles.awardGlow} />
          <div className={`${styles.center} ${styles.z30}`}>
            <span className={`${styles.eyebrow} ${styles.eyebrowTight}`}>Recognition</span>
            <h2 className={styles.awardsTitle}>Awards &amp; <span className={styles.gradText}>Recognition</span></h2>
          </div>
          <div className={styles.stageWrap}>
            <div className={styles.beam} />
            <div className={styles.stage}>
              <div className={styles.stageGlow} />
              <Tilt key={award} listen="parent" max={6} perspective={1200} stiffness={120} damping={16} className={styles.awardImg}>
                <div className={styles.z50}><Placeholder label={awardNow[0]} src={awardNow[2]} fit="contain" className={styles.awardPh} /></div>
                <Placeholder label="" src={awardNow[2]} fit="contain" className={`${styles.awardPh} ${styles.reflect}`} />
              </Tilt>
              <button className={`${styles.arrowDark} ${styles.arrowL}`} aria-label="Previous award" onClick={() => setAward((award + awardList.length - 1) % awardList.length)}><Icon name="chevronLeft" size="16px" /></button>
              <button className={`${styles.arrowDark} ${styles.arrowR}`} aria-label="Next award" onClick={() => setAward((award + 1) % awardList.length)}><Icon name="chevronRight" size="16px" /></button>
            </div>
            <div className={styles.awardCap} key={'c' + award}>
              <div className={styles.trophy}><Icon name="award" size="20px" /></div>
              <h3>{awardNow[0]}</h3>
              <p>{awardNow[1]}</p>
            </div>
            <div className={styles.thumbs}>
              {awardList.map(([t, , src], i) => (
                <button key={t} aria-label={`Show ${t}`} className={i === award ? styles.thumbOn : ''} onClick={() => setAward(i)}>
                  <Placeholder label="" src={src} fit="contain" className={styles.thumbPh} />
                </button>
              ))}
            </div>
          </div>
        </section>

        </>
        )}

        {/* PRODUCTS */}
        <section id="products" className={`${styles.section} ${styles.gray}`}>
          <div className={styles.container6}>
            <Reveal><h1 className={styles.pageTitle}>{cms.solutionsTitle || 'Our Solutions'}</h1></Reveal>
            {productList.filter((p) => !HIDDEN_PRODUCTS.includes(p.name)).map(({ name, images }) => (
              <Reveal key={name}>
                <div className={styles.prodBlock}>
                  <h2 className={styles.prodTitle}>{name}</h2>
                  <Slider className={styles.prodSlider} autoplay={5000}>
                    {images.map((src, i) => (
                      <div key={i} className={styles.prodSlide}><Placeholder label={`${name} ${i + 1}`} src={src} fit="contain" className={styles.phFlat} /></div>
                    ))}
                  </Slider>
                </div>
              </Reveal>
            ))}
            {SHOW.energy && (
            <>
            <Reveal>
              <div className={styles.prodBlock}>
                <h2 className={`${styles.prodTitle} ${styles.center}`}>{cms.energyTitle || 'Smart Energy Stations'}</h2>
                <div className={`${styles.prodSlider} ${styles.prodSlide} ${styles.energyBox}`}><Placeholder label="Smart Energy Station" src={cms.energyImage} fit="contain" className={styles.phFlat} /></div>
              </div>
            </Reveal>
            <Reveal>
              <div className={styles.energyCard}>
                <h2>Independent Energy Station</h2>
                <p>
                  Describe your energy station here: how it combines solar generation, battery swap cabinets and a
                  seamless swap system so riders can keep moving without depending on the national grid. Lorem ipsum dolor
                  sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                </p>
                <div className={styles.tagGrid}>
                  {energyTags.map((t) => <div key={t}>{t}</div>)}
                </div>
              </div>
            </Reveal>
            </>
            )}
          </div>
        </section>

        <AfterSalesBanner data={cms.service} />

        {/* CLIENTS */}
        <section id="clients" className={`${styles.section} ${styles.gray}`}>
          <div className={`${styles.container} ${styles.center}`}>
            <Reveal><h3 className={styles.h3c}>{cms.clientsTitle || 'Clients & Partners'}</h3></Reveal>
            <div className={`${styles.clientGrid} ${cms.clientImages ? styles.clientGridFlex : ''}`}>
              {cms.clientImages
                ? cms.clientImages.map((src, i) => (
                  <Reveal key={src} delay={i * 80}>
                    <div className={styles.clientDot}><img src={src} alt={`Client ${i + 1}`} loading="lazy" className={styles.clientImg} /></div>
                  </Reveal>
                ))
                : Array.from({ length: 18 }).map((_, i) => (
                  <Reveal key={i} delay={(i % 6) * 60}>
                    <div className={styles.clientDot}>Logo {i + 1}</div>
                  </Reveal>
                ))}
            </div>
          </div>
        </section>

        {/* TEST DRIVE */}
        <section className={`${styles.section} ${styles.tdSection}`}>
          <div className={styles.container6}>
            <Reveal>
              <form id="test-drive" className={styles.tdCard} onSubmit={submitTd}>
                <div className={styles.tdLeft}>
                  <span className={styles.tdTag}>Test Drive</span>
                  <h2>Book a Test Drive</h2>
                  <p>Feel the ride before you decide. Pick a vehicle and a time that suits you, and our team will confirm your slot.</p>
                  <ul className={styles.tdPerks}>
                    <li><span className={styles.tdIc}><Icon name="stepClock" size="18px" /></span>Takes less than a minute</li>
                    <li><span className={styles.tdIc}><Icon name="stepPhone" size="18px" /></span>We call to confirm your slot</li>
                    <li><span className={styles.tdIc}><Icon name="pinLine" size="18px" /></span>Visit our exhibition center</li>
                  </ul>
                </div>
                {tdState === 'sent' ? (
                  <div className={styles.tdDone}>
                    <div className={styles.tdDoneIcon}><Icon name="stepPhone" size="30px" /></div>
                    <h3>Booking received!</h3>
                    <p>Thank you, {td.name.split(' ')[0]}. Our team will call you on {td.phone} to confirm your test drive.</p>
                    <button type="button" className={styles.tdAgain} onClick={() => { setTd({ name: '', phone: '', vehicle: 'Electric 2-Wheeler', date: '', time: 'Morning', msg: '', website: '' }); setTdState('idle') }}>Book another</button>
                  </div>
                ) : (
                <div className={styles.tdFields}>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.hp} value={td.website} onChange={(e) => setTd({ ...td, website: e.target.value })} />
                  <label className={styles.tdField}>
                    <span>Full name *</span>
                    <input type="text" required placeholder="Your name" value={td.name} onChange={(e) => setTd({ ...td, name: e.target.value })} />
                  </label>
                  <label className={styles.tdField}>
                    <span>Phone / WhatsApp *</span>
                    <input type="tel" required placeholder="01XXXXXXXXX" value={td.phone} onChange={(e) => setTd({ ...td, phone: e.target.value })} />
                  </label>
                  <label className={`${styles.tdField} ${styles.tdFull}`}>
                    <span>Vehicle</span>
                    <select value={td.vehicle} onChange={(e) => setTd({ ...td, vehicle: e.target.value })}>
                      <option>Electric 2-Wheeler</option>
                      <option>Electric 3-Wheeler</option>
                      <option>Electric Golf Cart</option>
                    </select>
                  </label>
                  <label className={styles.tdField}>
                    <span>Preferred date</span>
                    <input type="date" min={minDate} value={td.date} onChange={(e) => setTd({ ...td, date: e.target.value })} />
                  </label>
                  <label className={styles.tdField}>
                    <span>Preferred time</span>
                    <select value={td.time} onChange={(e) => setTd({ ...td, time: e.target.value })}>
                      <option>Morning</option>
                      <option>Afternoon</option>
                      <option>Evening</option>
                    </select>
                  </label>
                  <label className={`${styles.tdField} ${styles.tdFull}`}>
                    <span>Anything we should know? (optional)</span>
                    <textarea placeholder="Tell us more" value={td.msg} onChange={(e) => setTd({ ...td, msg: e.target.value })} />
                  </label>
                  <button type="submit" className={`${styles.submit} ${styles.tdFull}`} disabled={!tdReady || tdState === 'sending'}>
                    <i className={styles.shine} />
                    <span className={styles.submitIn}>{tdState === 'sending' ? 'Sending…' : <>Book Test Drive <Icon name="arrowRight" size="16px" /></>}</span>
                  </button>
                  {tdState === 'error' && <p className={`${styles.tdErr} ${styles.tdFull}`}>{tdError}</p>}
                </div>
                )}
              </form>
            </Reveal>
          </div>
        </section>

        <Pricing data={cms.pricing} />
        <Dealership />

        {SHOW.extras && (
        <>

        <section id="category" className={`${styles.section} ${styles.tight}`}>
          <div className={styles.container}>
            <Reveal><h2 className={styles.catTitle}>{cms.categoriesTitle || 'Explore Our Categories'}</h2></Reveal>
            <Slider className={styles.catSlider} autoplay={6000}>
              {(cms.categoryImages ? cms.categoryImages.map((src, i) => (
                <div key={src} className={styles.catSlide}>
                  <div className={`${styles.catImg} ${styles.catImgFull}`}><Placeholder label={`Category ${i + 1}`} src={src} fit="contain" className={styles.phFlat} /></div>
                </div>
              )) : categories.map((c) => (
                <div key={c.name} className={styles.catSlide}>
                  <div className={styles.catImg}><Placeholder label={c.name} className={styles.phFlat} /></div>
                  <div className={styles.catInfo}>
                    <h3>{c.name}</h3>
                    <p>{c.text}</p>
                    <div className={styles.specs}>
                      {c.specs.map(([k, v]) => (<div key={k}><span>{k}</span><b>{v}</b></div>))}
                    </div>
                    <a className={styles.btnGreen} href="#contact">Learn More</a>
                  </div>
                </div>
              )))}
            </Slider>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <HowItWorks />

        </>
        )}
        {/* GALLERY */}
        <section id="gallery" className={`${styles.section} ${styles.gray}`}>
          <div className={styles.container}>
            <Reveal><h2 className={styles.galTitle}>{cms.galleryTitle || 'Gallery'}</h2></Reveal>
            <GallerySlider images={galleryImages} />
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className={styles.contactSec}>
          <Reveal>
            <div className={styles.contactCard}>
              <div className={styles.cBg} />
              <div className={styles.cb1} /><div className={styles.cb2} /><div className={styles.cb3} />
              <div className={styles.contactGrid}>
                <div className={styles.contactLeft}>
                  <Tag>{cms.contactTag || 'Get in touch'}</Tag>
                  {cms.contactHeading
                    ? <h2>{cms.contactHeading.replace(/\s*\S+$/, '')} <span className={styles.gradText}>{cms.contactHeading.split(/\s+/).pop()}</span></h2>
                    : <h2>Let’s talk about <span className={styles.gradText}>Energy</span></h2>}
                  <p>{cms.contactText || 'Ready to electrify your fleet? Reach out and our team will help you find the right clean-mobility solution.'}</p>
                  <div className={styles.cLinks}>
                    <a href={`tel:${cms.contactPhone ? cms.contactPhone.replace(/[^\d+]/g, '') : PHONE_RAW}`}><span><Icon name="phone" size="18px" /></span>{cms.contactPhone || PHONE}</a>
                    <a href={`mailto:${cms.contactEmail || EMAIL}`}><span><Icon name="mail" size="18px" /></span>{cms.contactEmail || EMAIL}</a>
                  </div>
                </div>
                <div className={styles.formCard}>
                  <div className={styles.toggle}>
                    <span className={styles.togglePill} style={{ transform: mode === 'whatsapp' ? 'translateX(0)' : 'translateX(100%)' }} />
                    <button type="button" className={mode === 'whatsapp' ? styles.tOn : ''} onClick={() => setMode('whatsapp')}><Icon name="whatsapp" size="16px" /> WhatsApp</button>
                    <button type="button" className={mode === 'email' ? styles.tOn : ''} onClick={() => setMode('email')}><Icon name="mail" size="16px" /> Email</button>
                  </div>
                  {cState === 'sent' ? (
                    <div className={styles.tdDone}>
                      <div className={styles.tdDoneIcon}><Icon name={mode === 'whatsapp' ? 'whatsapp' : 'mail'} size="30px" /></div>
                      <h3>Message sent!</h3>
                      <p>Thank you{form.name ? `, ${form.name.split(' ')[0]}` : ''}. Our team will get back to you soon.</p>
                      <button type="button" className={styles.tdAgain} onClick={() => { setForm({ name: '', phone: '', email: '', msg: '', website: '' }); setCState('idle') }}>Send another</button>
                    </div>
                  ) : (
                  <form className={styles.fields} onSubmit={submit}>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.hp} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                    <input type="text" required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    {mode === 'whatsapp'
                      ? <input type="tel" required placeholder="Your WhatsApp Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      : <input type="email" required placeholder="Your Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
                    <textarea required placeholder="How can we help?" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />
                    <button type="submit" className={styles.submit} disabled={cState === 'sending'}>
                      <i className={styles.shine} /><span className={styles.submitIn}>{cState === 'sending' ? 'Sending…' : <><Icon name="arrowRight" size="16px" /> Send Message</>}</span>
                    </button>
                    {cState === 'error' && <p className={styles.tdErr}>{cError}</p>}
                  </form>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer data={footer} />
    </div>
  )
}
