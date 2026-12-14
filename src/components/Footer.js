import styles from '@/styles/Home.module.css'
import Icon from './Icon'
import BackToTop from './BackToTop'
import { COMPANY, PHONE, PHONE_RAW, EMAIL, WHATSAPP, FACEBOOK } from './config'

export default function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.footerBar} />
        <div className={styles.blobA} /><div className={styles.blobB} />
        <div className={styles.footerInner}>
          <div className={styles.footerCol5}>
            <a href="/" className={styles.logo}><img src="/logo.png" alt={COMPANY} className={`${styles.logoImg} ${styles.logoImgLight}`} /></a>
            <div className={styles.quote}>
              <span className={styles.quoteBar} />
              <span className={styles.quoteMark}>”</span>
              <p>
                {COMPANY} is dedicated to exploring, applying and promoting <b>innovative green energy models</b>.
                Through reliable global sourcing, local dealer networking, on-call technical support, ready
                spare parts and top-class <b>QUALITY</b> assurance, we drive the <b>organic expansion of green energy networks</b>.
              </p>
            </div>
            <div className={styles.socials}>
              <a href={FACEBOOK} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Icon name="facebook" size="20px" /></a>
              <a href={WHATSAPP} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer" className={styles.sWa}><Icon name="whatsapp" size="20px" /></a>
              <a href={`mailto:${EMAIL}`} aria-label="Email" className={styles.sMail}><Icon name="mail" size="20px" /></a>
            </div>
          </div>

          <div className={styles.footerCol3}>
            <h4>Explore</h4>
            <ul>
              {[['About Us', '/#about'], ['Our Products', '/#products'], ['Gallery', '/#gallery'], ['After-sales Service', '/after-sales']].map(([l, h]) => (
                <li key={l}><a className={styles.flink} href={h}><Icon name="arrowRight" size="14px" /><span>{l}</span></a></li>
              ))}
            </ul>
          </div>

          <div className={styles.footerCol4}>
            <h4>Visit Us</h4>
            <div className={styles.addr}><Icon name="pin" size="16px" className={styles.addrPin} /><div><b>Head Office</b><p>Your head office address, city, postcode</p></div></div>
            <div className={styles.addr}><Icon name="pin" size="16px" className={styles.addrPin} /><div><b>Exhibition Center</b><p>Your exhibition center address, city</p></div></div>
            <a className={styles.fcontact} href={`tel:${PHONE_RAW}`}><Icon name="phone" size="14px" />{PHONE}</a>
            <a className={styles.fcontact} href={`mailto:${EMAIL}`}><Icon name="mail" size="14px" />{EMAIL}</a>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} {COMPANY}. All rights reserved.</p>
        </div>
      </footer>
      <BackToTop />
      <div className={styles.floatStack}>
        <a className={`${styles.float} ${styles.floatTd}`} href="/#test-drive" aria-label="Book a Test Drive">
          <span className={`${styles.floatPulse} ${styles.floatPulseTd}`} /><Icon name="rickshaw" size="30px" />Book a Test Drive
        </a>
        <a className={styles.float} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          <span className={styles.floatPulse} /><Icon name="whatsapp" size="30px" />Need Help? Chat with us
        </a>
      </div>
    </>
  )
}
