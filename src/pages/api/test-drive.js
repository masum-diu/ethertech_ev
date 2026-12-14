import fs from 'node:fs/promises'
import path from 'node:path'

// Saves each test-drive booking as one JSON line in data/test-drives.jsonl.
// NOTE: this writes to the server's disk, so it works on your own server / VPS / `next start`.
// On serverless hosts (e.g. Vercel) the disk is read-only: swap saveBooking() for an email/DB call.
const FILE = path.join(process.cwd(), 'data', 'test-drives.jsonl')
const VEHICLES = ['Electric 2-Wheeler', 'Electric 3-Wheeler', 'Electric Golf Cart']
const TIMES = ['Morning', 'Afternoon', 'Evening']

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)

async function saveBooking(b) {
  await fs.mkdir(path.dirname(FILE), { recursive: true })
  await fs.appendFile(FILE, JSON.stringify(b) + '\n', 'utf8')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }
  const body = req.body || {}

  // honeypot: real users never fill this hidden field
  if (clean(body.website, 50)) return res.status(200).json({ ok: true })

  const booking = {
    name: clean(body.name, 80),
    phone: clean(body.phone, 20),
    vehicle: clean(body.vehicle, 40),
    date: clean(body.date, 10),
    time: clean(body.time, 20),
    msg: clean(body.msg, 500),
  }

  if (booking.name.length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name.' })
  if (!/^\+?[0-9\s-]{7,15}$/.test(booking.phone)) return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' })
  if (!VEHICLES.includes(booking.vehicle)) return res.status(400).json({ ok: false, error: 'Please choose a vehicle.' })
  if (!TIMES.includes(booking.time)) booking.time = 'Morning'
  if (booking.date && !/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) booking.date = ''

  try {
    await saveBooking({ ...booking, createdAt: new Date().toISOString() })
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error('test-drive save failed:', e)
    return res.status(500).json({ ok: false, error: 'Could not save your booking. Please call us instead.' })
  }
}
