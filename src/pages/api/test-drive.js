import { submitToCms, saveLocal, FORM_IDS } from '@/lib/cmsSubmit'

// Bookings go into the CMS form "Test Drive Form" (form 2). If the CMS cannot be reached they are
// saved to data/test-drives.jsonl on this server instead, so a booking is never lost.
const VEHICLES = ['Electric 2-Wheeler', 'Electric 3-Wheeler', 'Electric Golf Cart']
const TIMES = ['Morning', 'Afternoon', 'Evening']

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)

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

  // keys = each CMS field's label in snake_case (the CMS form has no stored options, so we send the readable text)
  const sent = await submitToCms(FORM_IDS.testDrive, {
    full_name: booking.name,
    phone_whatsapp: booking.phone,
    vehicle: booking.vehicle,
    preferred_date: booking.date,
    preferred_time: booking.time,
    anything_we_should_know_optional: booking.msg,
  })
  if (sent) return res.status(200).json({ ok: true, saved: 'cms' })

  try {
    await saveLocal('test-drives.jsonl', booking)
    return res.status(200).json({ ok: true, saved: 'local' })
  } catch (e) {
    console.error('test-drive save failed:', e)
    return res.status(500).json({ ok: false, error: 'Could not save your booking. Please call us instead.' })
  }
}
