import { saveLocal } from '@/lib/cmsSubmit'

// Dealership applications have no CMS form yet, so they are stored in data/dealers.jsonl.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }
  const b = req.body || {}
  if (clean(b.website, 50)) return res.status(200).json({ ok: true }) // honeypot
  const d = {
    name: clean(b.name, 80), phone: clean(b.phone, 20), email: clean(b.email, 120),
    business: clean(b.business, 120), city: clean(b.city, 80), experience: clean(b.experience, 60), message: clean(b.msg, 1000),
  }
  if (d.name.length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name.' })
  if (!/^\+?[0-9\s-]{7,15}$/.test(d.phone)) return res.status(400).json({ ok: false, error: 'Please enter a valid mobile number.' })
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' })
  if (d.city.length < 2) return res.status(400).json({ ok: false, error: 'Please tell us where you would like to operate.' })
  try {
    await saveLocal('dealers.jsonl', d)
    return res.status(200).json({ ok: true, saved: 'local' })
  } catch {
    return res.status(500).json({ ok: false, error: 'Could not save your application. Please try again.' })
  }
}
