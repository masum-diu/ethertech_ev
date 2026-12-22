import styles from '@/styles/Home.module.css'
import Icon from './Icon'
import BackToTop from './BackToTop'
import { COMPANY, PHONE, PHONE_RAW, EMAIL, WHATSAPP, FACEBOOK } from './config'

// Floating "Book a Test Drive" / WhatsApp buttons are hidden; set to true to show them again.
const SHOW_FLOATS = false

const EXPLORE_LINKS = ['/#about', '/#products', '/#gallery', '/after-sales']
const EXPLORE_DEFAULT = ['About Us', 'Our Products', 'Gallery', 'After-sales Service']
const PLACES_DEFAULT = [
  { title: 'Head Office', text: 'Your head office address, city, postcode' },
  { title: 'Exhibition Center', text: 'Your exhibition center address, city' },
]
const HIGHLIGHT = /(innovative green energy models|organic expansion of green energy networks|QUALITY)/g

// `data` comes from the CMS footer page (see lib/cms.js); every field is optional.
export default function Footer({ data = {} }) {
  const phone = data.phone || PHONE
  const phoneRaw = data.phone ? data.phone.replace(/[^\d+]/g, '') : PHONE_RAW
  const email = data.email || EMAIL
  const explore = data.exploreItems || EXPLORE_DEFAULT
  const places = data.places || PLACES_DEFAULT
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.footerBar} />
        
        <div className={styles.footerInner}>
          <div className={styles.footerCol5}>
            <a href="/" className={styles.logo}><img src={data.logo || '/logo.png'} alt={COMPANY} className={`${styles.logoImg} ${styles.logoImgLight}`} /></a>
            <div className={styles.fAbout}>
                <p>
                {data.about
                  ? data.about.split(HIGHLIGHT).map((t, k) => (k % 2 ? <b key={k}>{t}</b> : t))
                  : <>
                    {COMPANY} is dedicated to exploring, applying and promoting <b>innovative green energy models</b>.
                    Through reliable global sourcing, local dealer networking, on-call technical support, ready
                    spare parts and top-class <b>QUALITY</b> assurance, we drive the <b>organic expansion of green energy networks</b>.
                  </>}
              </p>
            </div>
          </div>

          <div className={styles.footerCol3}>
            <h4>{data.exploreTitle || 'Explore'}</h4>
            <ul>
              {explore.map((l, i) => [l, EXPLORE_LINKS[i] || '/#home']).map(([l, h]) => (
                <li key={l}><a className={styles.flink} href={h}>{l}</a></li>
              ))}
            </ul>
          </div>

          <div className={styles.footerCol4}>
            <h4>{data.visitTitle || 'Visit Us'}</h4>
            {places.map((pl) => (
              <div key={pl.title} className={styles.addr}><Icon name="pin" size="16px" className={styles.addrPin} /><div><b>{pl.title}</b>{pl.text && <p>{pl.text}</p>}</div></div>
            ))}
          </div>

          <div className={styles.footerCol4}>
            <h4>{data.contactTitle || 'Get in touch'}</h4>
            <a className={styles.fcontact} href={`tel:${phoneRaw}`}><Icon name="phone" size="14px" />{phone}</a>
            <a className={styles.fcontact} href={`mailto:${email}`}><Icon name="mail" size="14px" />{email}</a>
            <div className={styles.socials}>
              <a href={FACEBOOK} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Icon name="facebook" size="20px" /></a>
              <a href={WHATSAPP} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer" className={styles.sWa}><Icon name="whatsapp" size="20px" /></a>
              <a href={`mailto:${email}`} aria-label="Email" className={styles.sMail}><Icon name="mail" size="20px" /></a>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} {COMPANY}. All rights reserved.</p>
        </div>
      </footer>
      <BackToTop />
      {SHOW_FLOATS && (
      <div className={styles.floatStack}>
        <a className={`${styles.fab} ${styles.fabTd}`} href="/#test-drive" aria-label="Book a Test Drive">
          <span className={styles.fabIc}><i className={styles.fabRing} /><Icon name="rickshaw" size="24px" /></span>
          <span className={styles.fabTx}><small>Feel the ride</small><b>Book a Test Drive</b></span>
          <span className={styles.fabGo}><Icon name="arrowRight" size="12px" /></span>
        </a>
        <a className={`${styles.fab} ${styles.fabWa}`} href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
          <span className={styles.fabIc}><i className={styles.fabRing} /><Icon name="whatsapp" size="24px" /></span>
          <span className={styles.fabTx}><small>Need help?</small><b>Chat with us</b></span>
          <span className={styles.fabGo}><Icon name="arrowRight" size="12px" /></span>
        </a>
      </div>
      )}
    </>
  )
}
