import fs from 'node:fs/promises'
import path from 'node:path'
import { CMS_ORIGIN } from './cms'

// Submits a form to the Mave CMS the same way the CMS's own form renderer does:
//   POST {origin}/ether_ev/api/form-submission   { form_id, form_data: { <label_as_snake_case>: value } }   -> 201
// form_data keys are each field's label lower-cased with non-alphanumerics turned into "_".
const SUBMIT_URL = process.env.CMS_SUBMIT_URL || `${CMS_ORIGIN}/ether_ev/api/form-submission`

export async function submitToCms(formId, formData) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 10000)
  try {
    const r = await fetch(SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ form_id: formId, form_data: formData }),
      signal: ctrl.signal,
    })
    const text = await r.text().catch(() => '')
    if (r.status === 200 || r.status === 201) {
      let id = ''
      try { id = JSON.parse(text)?.data?.id ?? '' } catch {}
      console.log(`[cms] form ${formId} submission saved in CMS (id ${id})`)
      return true
    }
    console.error(`[cms] form ${formId} submission REJECTED by CMS: HTTP ${r.status}`, text.slice(0, 300))
    return false
  } catch (e) {
    console.error(`[cms] form ${formId} submission FAILED, could not reach CMS:`, e.message)
    return false
  } finally {
    clearTimeout(t)
  }
}

// Last-resort copy on this server's disk, used only when the CMS cannot be reached
// (works on your own server / VPS; read-only serverless disks will throw).
export async function saveLocal(file, record) {
  const p = path.join(process.cwd(), 'data', file)
  await fs.mkdir(path.dirname(p), { recursive: true })
  await fs.appendFile(p, JSON.stringify({ ...record, createdAt: new Date().toISOString() }) + '\n', 'utf8')
  console.warn(`[cms] CMS unavailable: saved to data/${file} on this server instead (NOT in the CMS)`)
}

// Contact enquiries -> CMS form 1 "Contact Form Ether Ev"; test-drive bookings -> CMS form 2 "Test Drive Form".
export const FORM_IDS = {
  contact: Number(process.env.CMS_CONTACT_FORM_ID || 1),
  testDrive: Number(process.env.CMS_TESTDRIVE_FORM_ID || 2),
}
