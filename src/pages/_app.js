import { Inter } from 'next/font/google'
import '@/styles/globals.css'
import SnowFall from '@/components/SnowFall'

const WINTER_SNOW = true // set to false to remove the snowfall

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

export default function App({ Component, pageProps }) {
  return (
    <div className={inter.className}>
      {WINTER_SNOW && <SnowFall />}
      <Component {...pageProps} />
    </div>
  )
}
