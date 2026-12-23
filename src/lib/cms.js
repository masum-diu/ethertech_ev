// Mave CMS integration. The page is fetched on the server (getStaticProps), so the
// browser never calls the CMS directly and the site still renders if the CMS is down.
export const CMS_ORIGIN = process.env.CMS_ORIGIN || 'https://ethermave.etherstaging.xyz'
export const CMS_PAGE_URL = process.env.CMS_PAGE_URL || `${CMS_ORIGIN}/ether_ev/api/pages/12`
export const CMS_FOOTER_URL = process.env.CMS_FOOTER_URL || `${CMS_ORIGIN}/ether_ev/api/pages/6`

export const mediaUrl = (m) => (m && m.file_path ? `${CMS_ORIGIN}/${String(m.file_path).replace(/^\/+/, '')}` : null)

const stripHtml = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

export async function fetchPage(url = CMS_PAGE_URL) {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 8000)
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
    clearTimeout(t)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// Reduce the raw CMS page to the small, serialisable shape the home page needs.
// Any value the CMS does not provide is left out so the page keeps its built-in default.
export function pickHome(page) {
  const sections = page?.body?.data
  if (!sections) return {}
  const list = Object.keys(sections)
    .sort((a, b) => parseInt(a.split('_')[1], 10) - parseInt(b.split('_')[1], 10))
    .map((k) => sections[k].data || [])
  const find = (sec, type, n = 0) => (list[sec] || []).filter((c) => c.type === type)[n]
  const titleOf = (sec, n = 0) => find(sec, 'title', n)?.value || undefined
  const infoItems = (sec) => (find(sec, 'infobox')?._mave?.infoItems || []).map((i) => i.title).filter(Boolean)

  const out = {}
  const heroImg = mediaUrl(find(0, 'media')?._mave)
  if (heroImg) out.heroImage = heroImg
  const eyebrow = titleOf(0)
  if (eyebrow) out.eyebrow = eyebrow
  const td = find(0, 'titledescription')?._mave
  if (td?.title) {
    let h = td.title.trim()
    if (eyebrow && h.toLowerCase().startsWith(eyebrow.toLowerCase())) h = h.slice(eyebrow.length).trim()
    if (h) out.heroTitle = h
  }
  const sub = stripHtml(td?.description)
  if (sub) out.heroSub = sub

  const clients = titleOf(2); if (clients) out.clientsTitle = clients
  const dist = find(3, 'infobox')?._mave
  if (dist?.title) out.distTitle = dist.title
  const caps = infoItems(3); if (caps.length) out.distCaps = caps
  const distImgs = (dist?.infoItems || []).map((i) => mediaUrl(i.media?.[0])); if (distImgs.some(Boolean)) out.distImages = distImgs
  const stats = titleOf(4); if (stats) out.statsTitle = stats
  const awards = stripHtml(find(5, 'titledescription')?._mave?.description); if (awards) out.awardsTitle = awards
  const sol = titleOf(6, 0); if (sol) out.solutionsTitle = sol
  const energy = titleOf(6, 1); if (energy) out.energyTitle = energy
  const cats = titleOf(7); if (cats) out.categoriesTitle = cats
  const gal = titleOf(8); if (gal) out.galleryTitle = gal

  // Our Solutions (section 7): one product block per image slider, plus the energy-station image
  const sol7 = list[6] || []
  const products = sol7
    .filter((c) => c.type === 'slider' && c._mave?.medias?.length)
    .map((c) => ({ name: c._mave.title_en || c._mave.title_bn || 'Products', images: c._mave.medias.map(mediaUrl).filter(Boolean) }))
    .filter((p) => p.images.length)
  if (products.length) out.products = products
  const energyImg = mediaUrl(sol7.find((c) => c.type === 'media' && c._mave?.file_path)?._mave); if (energyImg) out.energyImage = energyImg

  // Explore Our Categories (section 8): image slider
  const catImgs = (find(7, 'slider')?._mave?.medias || []).map(mediaUrl).filter(Boolean)
  if (catImgs.length) out.categoryImages = catImgs

  // Gallery (section 9): every image slider becomes one gallery slider
  const gallery = (list[8] || [])
    .filter((c) => c.type === 'slider' && c._mave?.medias?.length)
    .map((c) => c._mave.medias.map(mediaUrl).filter(Boolean))
    .filter((g) => g.length)
  if (gallery.length) out.gallery = gallery

  // Clients & Partners: image slider in section 3
  const clientImgs = (find(2, 'slider')?._mave?.medias || []).map(mediaUrl).filter(Boolean)
  if (clientImgs.length) out.clientImages = clientImgs

  // Awards: the image slider placed in the Awards section (section 6)
  const awardImgs = (find(5, 'slider')?._mave?.medias || []).map(mediaUrl).filter(Boolean)
  if (awardImgs.length) out.awardImages = awardImgs

  // About: card with image, small title, heading and paragraphs
  const about = find(1, 'card')?._mave
  if (about) {
    const img = mediaUrl(about.media_files); if (img) out.aboutImage = img
    const items = about.additional?.content_items || []
    if (items[0]?.title_en) out.aboutKicker = items[0].title_en
    if (items[1]?.title_en) out.aboutHeading = items[1].title_en
    const paras = [...String(items[1]?.description_en || '').matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => stripHtml(m[1])).filter(Boolean)
    if (paras.length) out.aboutParas = paras
  }

  // Contact (section 10): "Get in touch" box with heading, text, phone and email
  const ct = list[9]?.find((c) => c.type === 'infobox')?._mave
  if (ct) {
    if (ct.title) out.contactTag = ct.title
    if (ct.secondTitle) out.contactHeading = ct.secondTitle
    const txt = stripHtml(ct.secondDescription); if (txt) out.contactText = txt
    const its = (ct.infoItems || []).map((i) => i.title).filter(Boolean)
    const ph = its.find((t) => /^\+?\d[\d\s-]{6,}$/.test(t)); if (ph) out.contactPhone = ph
    const em = its.find((t) => /^\S+@\S+\.\S+$/.test(t)); if (em) out.contactEmail = em
  }

  // After-sales banner (section 11): card with image + 4 content items (eyebrow, heading, text, phone, email)
  const sv = list[10]?.find((c) => c.type === 'card')?._mave
  if (sv) {
    const it = sv.additional?.content_items || []
    const txt = (i) => stripHtml(i?.description_en)
    const svc = {}
    if (it[0]?.title_en) svc.eyebrow = it[0].title_en
    if (it[1]?.title_en) svc.title = it[1].title_en
    if (txt(it[1])) svc.text = txt(it[1])
    if (it[2]?.title_en) svc.phoneLabel = it[2].title_en
    if (txt(it[2])) svc.phone = txt(it[2])
    if (it[3]?.title_en) svc.emailLabel = it[3].title_en
    if (txt(it[3])) svc.email = txt(it[3])
    const img = mediaUrl(sv.media_files); if (img) svc.image = img
    if (Object.keys(svc).length) out.service = svc
  }

  // Pricing (section 12): eyebrow, title, subtitle, vehicle image and the price breakdown rows
  const pr = list[11] || []
  const prc = {}
  const prEyebrow = pr.find((c) => c.type === 'title')?.value; if (prEyebrow) prc.eyebrow = String(prEyebrow).replace(/^[\s-]+/, '')
  const prTd = pr.find((c) => c.type === 'titledescription')?._mave
  if (prTd?.title) prc.title = prTd.title
  const prSub = stripHtml(prTd?.description); if (prSub) prc.sub = prSub
  const prImg = mediaUrl(pr.find((c) => c.type === 'media')?._mave); if (prImg) prc.image = prImg
  const prBox = pr.find((c) => c.type === 'infobox')?._mave
  if (prBox?.title) prc.boxTitle = prBox.title
  // Amount can sit in "secondDescription" ("BDT - 372000") or in the older "secondTitle"; the note is "altDescription".
  const money = (t) => { const m = String(t || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/); return m ? Number(m[0]).toLocaleString('en-IN') : null }
  const prRows = (prBox?.infoItems || []).filter((i) => i.title).map((i) => {
    const price = money(stripHtml(i.secondDescription)) || money(stripHtml(i.secondTitle))
    const rawNote = stripHtml(i.altDescription) || (!money(stripHtml(i.secondDescription)) ? stripHtml(i.secondDescription) : '')
    return { tag: i.title, title: stripHtml(i.description), price, note: price ? rawNote.replace(/\s*·\s*Amount pending/i, '') : rawNote }
  })
  if (prRows.length) prc.rows = prRows
  if (Object.keys(prc).length) out.pricing = prc

  const meta = page.head || {}
  if (meta.description) out.metaDescription = meta.description
  return out
}

// Footer (CMS page 6). Anything missing is left out so the footer keeps its built-in default.
export async function fetchFooter() {
  return pickFooter(await fetchPage(CMS_FOOTER_URL))
}

export function pickFooter(page) {
  const sections = page?.body?.data
  if (!sections) return {}
  const list = Object.keys(sections)
    .sort((a, b) => parseInt(a.split('_')[1], 10) - parseInt(b.split('_')[1], 10))
    .map((k) => sections[k].data || [])
  const all = list.flat()
  const out = {}
  const logo = mediaUrl(all.find((c) => c.type === 'media')?._mave); if (logo) out.logo = logo
  const about = all.find((c) => c.type === 'title' && c.value)?.value; if (about) out.about = about
  const boxes = all.filter((c) => c.type === 'infobox').map((c) => c._mave)
  const explore = boxes[0]
  if (explore) {
    if (explore.title) out.exploreTitle = explore.title
    const items = (explore.infoItems || []).map((i) => i.title).filter(Boolean)
    if (items.length) out.exploreItems = items
  }
  const visit = boxes[1]
  const touch = boxes[2]
  const isMail = (t) => /^\S+@\S+\.\S+$/.test(t || '')
  const isPhone = (t) => /^\+?[0-9][0-9\s-]{6,}$/.test(t || '') || /^\+?\d[\dX\s-]{6,}$/i.test(t || '')
  if (visit) {
    if (visit.title) out.visitTitle = visit.title
    const places = (visit.infoItems || []).filter((i) => !isPhone(i.title) && !isMail(i.title)).map((i) => ({ title: i.title, text: stripHtml(i.description) })).filter((i) => i.title)
    if (places.length) out.places = places
  }
  // "Get in touch": phone + email (also accepted inside the Visit Us box, as before)
  if (touch?.title) out.contactTitle = touch.title
  const contactItems = [...(touch?.infoItems || []), ...(visit?.infoItems || [])]
  const phone = contactItems.find((i) => isPhone(i.title))?.title
  const email = contactItems.find((i) => isMail(i.title))?.title
  if (phone) out.phone = phone
  if (email) out.email = email
  return out
}

// Navbar (CMS navbars/1): logo + menu items. Absolute links to the site itself become
// relative so they work on any domain. Anything missing keeps the built-in navbar.
export const CMS_NAVBAR_URL = process.env.CMS_NAVBAR_URL || `${CMS_ORIGIN}/ether_ev/api/navbars/1`

export async function fetchNavbar() {
  const n = await fetchPage(CMS_NAVBAR_URL)
  if (!n) return {}
  const out = {}
  const logo = mediaUrl(n.logo); if (logo) out.logo = logo
  const rel = (l) => {
    if (!l) return '/'
    if (l.startsWith('#')) return '/' + l // "#about" must always mean the home page section
    try { const u = new URL(l); return (u.pathname || '/') + u.hash } catch { return l.startsWith('/') ? l : '/' + l }
  }
  const items = (n.menu?.menu_items || [])
    .filter((i) => i && i.title)
    .map((i) => [i.title, rel(i.link), (rel(i.link).split('#')[1] || (rel(i.link) === '/' ? 'home' : null))])
  if (items.length) out.items = items
  return out
}

// After-sales page (CMS page 13): hero (eyebrow, title, subtitle, background) + service-centre photo.
// The service cards and FAQ are not in the CMS yet, so they keep their built-in text.
export const CMS_SERVICE_URL = process.env.CMS_SERVICE_URL || `${CMS_ORIGIN}/ether_ev/api/pages/13`

export async function fetchService() {
  const page = await fetchPage(CMS_SERVICE_URL)
  const sections = page?.body?.data
  if (!sections) return {}
  const list = Object.keys(sections)
    .sort((a, b) => parseInt(a.split('_')[1], 10) - parseInt(b.split('_')[1], 10))
    .map((k) => sections[k].data || [])
  const out = {}
  const s1 = list[0] || []
  const eyebrow = s1.find((c) => c.type === 'title')?.value; if (eyebrow) out.eyebrow = eyebrow
  const td = s1.find((c) => c.type === 'titledescription')?._mave
  if (td?.title) out.title = td.title.trim()
  const sub = stripHtml(td?.description); if (sub) out.sub = sub
  const hero = mediaUrl(s1.find((c) => c.type === 'media')?._mave); if (hero) out.heroImage = hero
  const photo = mediaUrl((list[1] || []).find((c) => c.type === 'media')?._mave); if (photo) out.photo = photo
  return out
}
