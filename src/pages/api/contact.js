import { submitToCms, saveLocal, FORM_IDS } from '@/lib/cmsSubmit'

// Contact enquiries go to the CMS form "Contact Form Ether Ev" (form 1), with a local-file fallback.
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }
  const body = req.body || {}
  if (clean(body.website, 50)) return res.status(200).json({ ok: true }) // honeypot

  const m = {
    name: clean(body.name, 80),
    email: clean(body.email, 120),
    phone: clean(body.phone, 20),
    subject: clean(body.subject, 120),
    message: clean(body.message, 1000),
  }
  if (m.name.length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name.' })
  if (!m.email && !m.phone) return res.status(400).json({ ok: false, error: 'Please enter a phone number or email so we can reply.' })
  if (m.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' })
  if (m.phone && !/^\+?[0-9\s-]{7,15}$/.test(m.phone)) return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' })
  if (m.message.length < 2) return res.status(400).json({ ok: false, error: 'Please write a short message.' })

  const sent = await submitToCms(FORM_IDS.contact, {
    full_name: m.name,
    email: m.email,
    phone_number: m.phone,
    subject: m.subject,
    message: m.message,
  })
  if (sent) return res.status(200).json({ ok: true, saved: 'cms' })

  try {
    await saveLocal('contacts.jsonl', m)
    return res.status(200).json({ ok: true, saved: 'local' })
  } catch (e) {
    console.error('contact save failed:', e)
    return res.status(500).json({ ok: false, error: 'Could not send your message. Please call us instead.' })
  }
}
