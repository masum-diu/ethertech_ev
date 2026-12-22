import Head from 'next/head'
import { useState } from 'react'
import styles from '@/styles/Home.module.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Reveal from '@/components/Reveal'
import Placeholder from '@/components/Placeholder'
import Icon from '@/components/Icon'
import { COMPANY } from '@/components/config'
import { fetchFooter, fetchNavbar, fetchService } from '@/lib/cms'

const services = [
  ['stepDoc', 'Repair & Maintenance', 'Describe your repair and maintenance service here.'],
  ['stepTruck', 'Spare Parts', 'Describe spare part availability and delivery here.'],
  ['phone', 'Technical Support', 'Describe on-call and on-site technical support here.'],
  ['award', 'Warranty', 'Describe warranty terms here.'],
]
const faqs = [
  ['What does the warranty cover?', 'Replace with your own answer.'],
  ['How do I book a service visit?', 'Replace with your own answer.'],
  ['Where can I buy spare parts?', 'Replace with your own answer.'],
  ['How long does a battery last?', 'Replace with your own answer.'],
]

export async function getStaticProps() {
  const [footer, navbar, cms] = await Promise.all([fetchFooter(), fetchNavbar(), fetchService()])
  return { props: { footer, navbar, cms }, revalidate: 60 }
}

export default function AfterSales({ footer = {}, navbar = {}, cms = {} }) {
  const [open, setOpen] = useState(0)
  return (
    <div className={styles.page}>
      <Head>
        <title>After-sales Service – {COMPANY}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Header data={navbar} />
      <main>
        <section className={`${styles.hero} ${styles.heroShort}`}>
          {cms.heroImage && <div className={styles.heroBg}><img src={cms.heroImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
          <div className={styles.heroShade} /><div className={styles.blob1} /><div className={styles.blob2} />
          <div className={styles.heroInner}>
            <span className={styles.eyebrow}>{cms.eyebrow || 'Service'}</span>
            <h1>{(() => {
              const t = cms.title || 'After-sales Service'
              const w = t.split(/\s+/)
              return w.length > 1 ? <>{w.slice(0, -1).join(' ')} <span className={styles.gradText}>{w[w.length - 1]}</span></> : t
            })()}</h1>
            <p className={styles.heroSub}>{cms.sub || 'We keep you on the road long after delivery.'}</p>
          </div>
        </section>
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.grid4s2}>
              {services.map(([ic, t, d], i) => (
                <Reveal key={t} delay={i * 80}>
                  <div className={styles.stepCard}><div className={styles.stepIcon}><Icon name={ic} size="40px" /></div><h3>{t}</h3><p className={styles.cardP}>{d}</p></div>
                </Reveal>
              ))}
            </div>
            <div style={{ marginTop: 48 }}>
              {cms.photo
                ? <div className={styles.svcStage}><div className={styles.svcFloor} /><img src={cms.photo} alt="Service vehicle" loading="lazy" className={styles.svcImg} /></div>
                : <Placeholder label="Service center photo" style={{ aspectRatio: '16/6', borderRadius: 32 }} />}
            </div>
          </div>
        </section>
        <section id="faq" className={`${styles.section} ${styles.gray}`}>
          <div className={styles.container6}>
            <h2 className={styles.pageTitle2}>FAQ</h2>
            {faqs.map(([q, a], i) => (
              <div key={q} className={styles.faq}>
                <button onClick={() => setOpen(open === i ? -1 : i)}>{q}<span>{open === i ? '−' : '+'}</span></button>
                {open === i && <p>{a}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer data={footer} />
    </div>
  )
}
