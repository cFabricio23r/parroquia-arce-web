// Builds the social pieces (web reel, stories, Facebook 4:5) as HyperFrames projects.
// Usage: node build.cjs <voice-dir>   (voice-dir holds the w*/ws*/as* wav clips)
const sharp = require('C:/Parroquia Ciudad Arce/parroquia-arce-web/node_modules/sharp')
const { cpSync, mkdirSync, readdirSync, writeFileSync, existsSync } = require('node:fs')
const { join, resolve } = require('node:path')

const MK = resolve(__dirname, '..')
const REEL = join(MK, 'video-comunidad')
const VOICE = resolve(process.argv[2])

const LAYOUTS = {
  story: {
    W: 1080, H: 1920, tag: 'portrait',
    labelTop: 262, lineTop: 306, lineSize: 72, lineWidth: 880, lineLeft: 100,
    capTop: 1440, statementSize: 104,
    browser: { left: 60, top: 490, w: 960, h: 1000 }, phone: { left: 276, top: 490, w: 528, h: 1041 },
    clipTop: 470, punch: true,
    end: { markTop: 300, nameTop: 572, nameSize: 88, parishTop: 690, qrTop: 820, urlTop: 1196, plainUrlTop: 800, plainShift: 220, hintTop: 790, stickerUrlTop: 1290 },
  },
  feed: {
    W: 1080, H: 1350, tag: 'custom',
    labelTop: 52, lineTop: 94, lineSize: 62, lineWidth: 980, lineLeft: 50,
    capTop: 1010, statementSize: 88,
    browser: { left: 40, top: 240, w: 1000, h: 830 }, phone: { left: 516, top: 40, w: 528, h: 1041 },
    phoneText: { labelTop: 330, lineTop: 372, lineLeft: 50, lineWidth: 440, lineSize: 62 },
    clipTop: 0, punch: false,
    end: { markTop: 70, nameTop: 280, nameSize: 76, parishTop: 384, qrTop: 462, urlTop: 824, plainUrlTop: 500, plainShift: 170 },
  },
}

const CHROME = 76 // address bar height
const SITE_WIDTH = 1280 // desktop captures, CSS px
const FOCUS = { // part of the page the browser zooms to, in CSS px: x, y, visible width
  horarios: [70, 450, 1140], sectores: [84, 470, 740], eventos: [76, 500, 1128], actividad: [76, 440, 850], radio: [76, 100, 1128],
}
const PUNCH = { // scale/y of the reel's punch-in and zoom-through for each app screen
  sectores: [1.5, -79.8, 3.9, -863.4], agenda: [1.6, -434.6, 4.16, -1786], rezar: [1.4, -154, 3.64, -1056.5], radio: [1.55, -300.6, 4.03, -1437.5],
}


// ---- piece definitions ------------------------------------------------------

const WEB_TEXT = {
  w0: '¿Buscás horarios de misa, tu ermita o las próximas actividades?',
  w1: 'Nuestra parroquia vive en veintidós sectores y veinticuatro grupos y ministerios.',
  w2: 'Ahora está en un solo lugar.',
  w3: 'Consultá los horarios de misa y cómo pedir los sacramentos.',
  w4: 'Encontrá tu sector, tu ermita y sus horarios.',
  w5: 'Mirá la agenda de celebraciones y actividades.',
  w6: 'Seguí las noticias, fotos y transmisiones en vivo.',
  w7: 'Y escuchá la radio de la parroquia.',
  w8: 'Visitá parroquiaciudadarce.org.',
}
const APP_TEXT = {
  v0: 'En Ciudad Arce, la fe se vive en comunidad.',
  v1: 'Veintidós sectores y veinticuatro grupos que celebran, rezan y sirven juntos.',
  v2: 'Pero, ¿cómo enterarse de lo que pasa?',
  v3: 'Ahora, toda la parroquia cabe en tu teléfono.',
  v4: 'Conocé tu sector, tu ermita y sus grupos.',
  v5: 'Mirá las misas y actividades de cada mes.',
  v6: 'Rezá con el Evangelio del día y el Santo Rosario.',
  v7: 'Y escuchá la radio de la parroquia, en vivo.',
  v8: 'La parroquia vive en sus comunidades. Y ahora, también en tu bolsillo.',
  v9: 'Escaneá el código, o entrá a parroquiaciudadarce.org/app.',
}

const WEB_END = { name: 'Visitanos en', url: 'parroquiaciudadarce.org', parish: 'Inmaculada Concepción de María · Ciudad Arce' }
const APP_END = { name: 'App de la parroquia', url: 'parroquiaciudadarce.org/app', parish: 'Inmaculada Concepción de María · Ciudad Arce' }

const WEB_PAGES = {
  horarios: { photo: 'm69-22', cap: 'Templo parroquial', label: 'Horarios', line: 'Horarios de misa y sacramentos.', url: 'parroquiaciudadarce.org/horarios', alt: 'Página de horarios del sitio' },
  sectores: { photo: 'm7-26', cap: 'Sector 15 · Flor Amarilla', label: 'Sectores', line: 'Tu sector y su ermita.', url: 'parroquiaciudadarce.org/sectores', alt: 'Página de sectores del sitio' },
  eventos: { photo: 'm83-27', pos: '78% 50%', cap: 'Misa dominical', label: 'Agenda', line: 'Agenda parroquial.', url: 'parroquiaciudadarce.org/eventos', alt: 'Página de agenda del sitio' },
  actividad: { photo: 'm41-1', cap: 'Domingo Mundial de las Misiones', label: 'Actividad', line: 'Noticias y transmisiones.', url: 'parroquiaciudadarce.org/actividad', alt: 'Página de actividad del sitio' },
  radio: { photo: 'r14-1', cap: 'Misa patronal · Renovación Carismática', label: 'Radio', line: 'Radio parroquial en vivo.', url: 'parroquiaciudadarce.org/radio', alt: 'Página de la radio del sitio' },
}
const WEB_MONTAGE = [
  { photo: 'm110-39', pos: '30% 50%', cap: 'Sector 10 · San Miguel Arcángel' },
  { photo: 'r6-4', pos: '55% 50%', cap: 'Renovación Carismática Católica' },
  { photo: 'm48-24', cap: 'Sector 8 · Ermita Las Cruces' },
  { photo: 'm130-14', pos: '35% 50%', cap: 'Pastoral Juvenil · 44 aniversario' },
  { photo: 'm8-4', cap: 'Sector 6 · La Gruta del Tepeyac' },
]
const APP_MONTAGE = [
  { photo: 'm7-25', cap: 'Sector 15 · Flor Amarilla' },
  { photo: 'm48-1', cap: 'Sector 8 · Las Cruces' },
  { photo: 'r13-4', cap: 'Renovación Carismática Católica' },
  { photo: 'm110-36', cap: 'Sector 10' },
]
const APP_SCREENS = {
  sectores: { photo: 'm40-5', cap: 'Sector 14 · Divina Providencia', label: 'Sectores y ermitas', line: 'Conocé tu sector y su ermita.', alt: 'Pantalla Sectores y ermitas de la app' },
  agenda: { photo: 'm83-19', cap: 'Misa dominical', label: 'Agenda', line: 'Misas y actividades del mes.', alt: 'Pantalla Agenda de la app' },
  rezar: { photo: 'm61-1', cap: 'Templo parroquial', label: 'Rezar', line: 'Evangelio del día y Rosario.', alt: 'Pantalla Rezar de la app' },
  radio: { photo: 'o82-3', cap: 'Ministerio de Alabanza Shalom', label: 'Radio', line: 'La radio parroquial, en vivo.', alt: 'Pantalla Radio de la app' },
}

const STATS_WEB = [['22', 'sectores'], ['24', 'grupos y ministerios']]
const STATS_APP = STATS_WEB

const PIECES = {
  'web-reel': {
    dir: join(MK, 'video-web'), layout: 'story', duration: 45,
    beats: [
      { type: 'photo', start: 0, dur: 6, photo: 'm101-51', pos: '40% 50%', cap: 'Misa dominical · Templo parroquial', line: '¿Buscás información de tu parroquia?', big: true },
      { type: 'montage', start: 6, dur: 7, items: WEB_MONTAGE, stats: STATS_WEB },
      { type: 'statement', start: 13, dur: 3.2, photo: 'm69-2', line: 'Todo en un solo lugar.' },
      { type: 'browser', start: 16.2, dur: 5, page: 'horarios', hold: 1.2 },
      { type: 'browser', start: 21.2, dur: 4.8, page: 'sectores', hold: 1.2 },
      { type: 'browser', start: 26, dur: 4.6, page: 'eventos', hold: 1.2 },
      { type: 'browser', start: 30.6, dur: 4.8, page: 'actividad', hold: 1.2 },
      { type: 'browser', start: 35.4, dur: 3.2, page: 'radio', hold: 0.7 },
      { type: 'end', start: 38.6, dur: 6.4, ...WEB_END },
    ],
    voice: { w0: 0.3, w1: 6.3, w2: 13.3, w3: 16.5, w4: 21.5, w5: 26.3, w6: 30.9, w7: 35.7, w8: 39 },
  },
  'web-historia': {
    layout: 'story', duration: 15,
    beats: [
      { type: 'photo', start: 0, dur: 3, photo: 'm101-51', pos: '40% 50%', cap: 'Misa dominical · Templo parroquial', line: '¿Buscás información de tu parroquia?', big: true },
      { type: 'browser', start: 3, dur: 4, page: 'horarios', hold: 0.8 },
      { type: 'browser', start: 7, dur: 3.5, page: 'sectores', hold: 0.8 },
      { type: 'end', start: 10.5, dur: 4.5, ...WEB_END, name: 'Todo en un solo lugar', sticker: true },
    ],
    voice: { ws0: 0.25, ws1: 3.3, ws2: 7.2, ws3: 10.65 },
  },
  'app-historia': {
    layout: 'story', duration: 15,
    beats: [
      { type: 'photo', start: 0, dur: 3, photo: 'm83-26', cap: 'Misa dominical · Templo parroquial', line: 'Tu parroquia, también en tu bolsillo.', big: true },
      { type: 'phone', start: 3, dur: 4, screen: 'sectores', hold: 0.8 },
      { type: 'phone', start: 7, dur: 4, screen: 'radio', hold: 0.8 },
      { type: 'end', start: 11, dur: 4, ...APP_END, sticker: true },
    ],
    voice: { as0: 0.3, as1: 3.3, as2: 7.3, as3: 11.5 },
  },
  'web-feed': {
    layout: 'feed', duration: 53.5, subs: WEB_TEXT,
    beats: [
      { type: 'photo', start: 0, dur: 6.2, photo: 'm101-51', pos: '40% 50%', cap: 'Misa dominical · Templo parroquial', line: '¿Buscás información de tu parroquia?', big: true },
      { type: 'montage', start: 6.2, dur: 7.5, items: WEB_MONTAGE.slice(0, 4), stats: STATS_WEB },
      { type: 'statement', start: 13.7, dur: 3.3, photo: 'm69-2', line: 'Todo en un solo lugar.' },
      { type: 'browser', start: 17, dur: 6.5, page: 'horarios', hold: 1.8 },
      { type: 'browser', start: 23.5, dur: 6, page: 'sectores', hold: 1.8 },
      { type: 'browser', start: 29.5, dur: 6, page: 'eventos', hold: 1.8 },
      { type: 'browser', start: 35.5, dur: 6, page: 'actividad', hold: 1.8 },
      { type: 'browser', start: 41.5, dur: 5.5, page: 'radio', hold: 1.6 },
      { type: 'end', start: 47, dur: 6.5, ...WEB_END },
    ],
    voice: { w0: 0.5, w1: 6.5, w2: 14, w3: 17.6, w4: 24, w5: 30, w6: 36, w7: 42, w8: 47.5 },
  },
  'app-feed': {
    layout: 'feed', duration: 63.5, subs: APP_TEXT,
    beats: [
      { type: 'photo', start: 0, dur: 5, photo: 'm83-26', cap: 'Misa dominical · Templo parroquial', line: 'Así se vive la fe en Ciudad Arce.', big: true },
      { type: 'montage', start: 5, dur: 9, items: APP_MONTAGE, stats: STATS_APP },
      { type: 'statement', start: 14, dur: 3, photo: 'o172-13', line: '¿Cómo enterarte de todo lo que pasa?' },
      { type: 'statement', start: 17, dur: 3.5, photo: 'm69-2', line: 'Toda la parroquia cabe en tu teléfono.' },
      { type: 'phone', start: 20.5, dur: 7, screen: 'sectores', hold: 1.8 },
      { type: 'phone', start: 27.5, dur: 7, screen: 'agenda', hold: 1.8 },
      { type: 'phone', start: 34.5, dur: 6.5, screen: 'rezar', hold: 1.8 },
      { type: 'phone', start: 41, dur: 6.5, screen: 'radio', hold: 1.8 },
      { type: 'statement', start: 47.5, dur: 6.6, photo: 'm69-1', line: 'La parroquia vive en sus comunidades. Y ahora, también en tu bolsillo.', small: true },
      { type: 'end', start: 54.1, dur: 9.4, ...APP_END, qr: true },
    ],
    voice: { v0: 0.5, v1: 5.4, v2: 14.3, v3: 17.3, v4: 21.1, v5: 28, v6: 35, v7: 41.5, v8: 47.8, v9: 54.5 },
  },
}

// ---- assets -------------------------------------------------------------------

function findPhoto(code) {
  const [album, n] = code.split('-')
  const dir = join(MK, 'fotos-facebook/albumes', album)
  const f = readdirSync(dir).find((x) => x.startsWith(String(n).padStart(2, '0') + '_'))
  const reel = join(REEL, 'assets/photos', `${code}.jpg`)
  if (existsSync(reel)) return reel
  if (!f) throw new Error(`photo not found: ${code}`)
  return join(dir, f)
}

async function pageImage(slug, out) {
  const src = join(MK, 'capturas-web/escritorio-video', `${slug}.png`)
  const meta = await sharp(src).metadata()
  await sharp(src)
    .extract({ left: 0, top: 0, width: meta.width, height: Math.min(meta.height, 5200) })
    .resize({ width: 1920 })
    .jpeg({ quality: 90 })
    .toFile(out)
}

// ---- html ---------------------------------------------------------------------

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const words = (s, cls) => esc(s).split(' ').map((w) => `<span class="w ${cls}">${w}</span>`).join(' ')
const fmt = (n) => +n.toFixed(3)

function build(piece) {
  const L = LAYOUTS[piece.layout]
  const html = []
  const js = []
  const audio = []
  const photos = new Set()
  const pages = new Set()
  const shots = new Set()

  const photoEl = (id, code, pos, t, d, alt) => {
    photos.add(code)
    const style = pos ? ` style="object-position:${pos}"` : ''
    return `<div id="${id}" class="clip ph" data-start="${t}" data-duration="${d}" style="z-index:5"><img id="${id}-img" src="assets/photos/${code}.jpg" alt="${esc(alt)}"${style} /></div>`
  }
  const fadeIn = (sel, at, blur = 8) => js.push(`tl.fromTo(${JSON.stringify(sel)}, { opacity: 0, filter: "blur(${blur}px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out" }, ${fmt(at)});`)
  const textIn = (cls, at) => js.push(`tl.fromTo(".${cls}", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.13, ease: "power3.out", stagger: 0.067 }, ${fmt(at)});`)
  const kenBurns = (id, t, d) => js.push(`tl.fromTo("#${id}-img", { scale: 1.12 }, { scale: 1.02, duration: ${fmt(d)}, ease: "none" }, ${fmt(t)});`)
  const sfx = (file, t, dur) => audio.push(['sfx', file, t, dur])

  piece.beats.forEach((b, i) => {
    const id = `b${i}`
    const t = b.start
    if (b.type === 'photo') {
      html.push(photoEl(`${id}-ph`, b.photo, b.pos, t, b.dur, b.cap))
      html.push(`<div id="${id}-st" class="clip scrim-top" data-start="${t}" data-duration="${b.dur}" style="z-index:6"></div>`)
      html.push(`<div id="${id}-sb" class="clip scrim-bot" data-start="${t}" data-duration="${b.dur}" style="z-index:6"></div>`)
      html.push(`<div id="${id}-cap" class="clip cap" data-start="${t}" data-duration="${b.dur}" style="z-index:7">${esc(b.cap)}</div>`)
      html.push(`<h2 id="${id}-line" class="clip line big" data-start="${t}" data-duration="${b.dur}" style="z-index:8">${words(b.line, `${id}-w`)}</h2>`)
      kenBurns(`${id}-ph`, t, b.dur)
      fadeIn(`#${id}-cap`, t + 0.3, 6)
      textIn(`${id}-w`, t + 0.25)
    }
    if (b.type === 'montage') {
      const each = b.dur / b.items.length
      b.items.forEach((it, k) => {
        const at = fmt(t + k * each)
        const pid = `${id}-${k}`
        html.push(photoEl(`${pid}-ph`, it.photo, it.pos, at, k < b.items.length - 1 ? fmt(each + 0.4) : fmt(each), it.cap))
        html.push(`<div id="${pid}-sb" class="clip scrim-bot" data-start="${at}" data-duration="${fmt(each)}" style="z-index:6"></div>`)
        html.push(`<div id="${pid}-cap" class="clip cap" data-start="${at}" data-duration="${fmt(each)}" style="z-index:7">${esc(it.cap)}</div>`)
        kenBurns(`${pid}-ph`, at, each)
        if (k > 0) {
          js.push(`tl.fromTo("#${pid}-ph", { clipPath: "inset(0px 0px 0px 100%)" }, { clipPath: "inset(0px 0px 0px 0%)", duration: 0.32, ease: "power3.inOut" }, ${at});`)
          sfx(k % 2 ? 'whoosh-short.mp3' : 'whoosh.mp3', fmt(at - 0.1), 0.57)
        }
        fadeIn(`#${pid}-cap`, at + 0.34, 6)
      })
      html.push(`<div id="${id}-st" class="clip scrim-top" data-start="${t}" data-duration="${b.dur}" style="z-index:6"></div>`)
      b.stats.forEach(([num, txt], k) => {
        const at = fmt(t + 0.5 + k * 1.5)
        html.push(`<div id="${id}-stat${k}" class="clip stat stat${k}" data-start="${at}" data-duration="${fmt(b.dur - 0.5 - k * 1.5)}" style="z-index:8"><b>${num}</b> ${esc(txt)}</div>`)
        js.push(`tl.fromTo("#${id}-stat${k}", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.6)" }, ${at});`)
        sfx('pop.mp3', at, 0.72)
      })
    }
    if (b.type === 'statement') {
      html.push(photoEl(`${id}-ph`, b.photo, b.pos, t, b.dur, b.line))
      html.push(`<div id="${id}-dark" class="clip dark" data-start="${t}" data-duration="${b.dur}" style="z-index:6"></div>`)
      html.push(`<h2 id="${id}-line" class="clip statement${b.small ? ' small' : ''}" data-start="${t}" data-duration="${b.dur}" style="z-index:8">${words(b.line, `${id}-w`)}</h2>`)
      kenBurns(`${id}-ph`, t, b.dur)
      js.push(`tl.fromTo("#${id}-dark", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, ${fmt(t)});`)
      textIn(`${id}-w`, t + 0.12)
    }
    if (b.type === 'browser' || b.type === 'phone') {
      const isB = b.type === 'browser'
      const key = isB ? b.page : b.screen
      const d = isB ? WEB_PAGES[key] : APP_SCREENS[key]
      const R = isB ? L.browser : L.phone
      const hold = b.hold ?? 1.5
      const shrink = 0.55
      const end = t + b.dur
      const out = end - 0.42
      const side = !isB && L.phoneText
      const labelStyle = side ? ` top:${side.labelTop}px; left:${side.lineLeft}px;` : isB ? ` left:${R.left}px;` : ''
      const lineStyle = side ? ` top:${side.lineTop}px; left:${side.lineLeft}px; width:${side.lineWidth}px;` : isB ? ` left:${R.left}px; width:${R.w}px;` : ''
      const vpTop = L.clipTop
      let device
      if (isB) {
        pages.add(key)
        device = `<div id="${id}-dev" class="browser" style="left:${R.left}px; top:${R.top - vpTop}px; width:${R.w}px; height:${R.h}px"><div class="bar"><i></i><i></i><i></i><span class="addr"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#5d7088" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>${esc(d.url)}</span></div><div class="page"><img id="${id}-page" src="assets/pages/${key}.jpg" alt="${esc(d.alt)}" /></div></div>`
      } else {
        shots.add(key)
        device = `<div id="${id}-dev" class="phone" style="left:${R.left}px; top:${R.top - vpTop}px"><div class="screen"><img src="assets/app/${key}.jpg" alt="${esc(d.alt)}" /></div></div>`
      }
      html.push(`<div id="${id}-vp" class="clip vp" data-start="${t}" data-duration="${b.dur}" data-layout-allow-overflow data-layout-allow-overlap style="top:${vpTop}px; z-index:4">${device}</div>`)
      html.push(photoEl(`${id}-ph`, d.photo, d.pos, t, fmt(hold + shrink + 0.3), d.cap))
      html.push(`<div id="${id}-st" class="clip ${side ? 'dark' : 'scrim-top'}" data-start="${t}" data-duration="${fmt(hold + 0.1)}" style="z-index:6"></div>`)
      if (hold >= 1.2) html.push(`<div id="${id}-cap" class="clip cap" data-start="${t}" data-duration="${fmt(hold)}" style="z-index:7">${esc(d.cap)}</div>`)
      html.push(`<div id="${id}-label" class="clip label" data-start="${t}" data-duration="${b.dur}" style="z-index:8;${labelStyle}">${esc(d.label)}</div>`)
      html.push(`<h2 id="${id}-line" class="clip line" data-start="${t}" data-duration="${b.dur}" style="z-index:8;${lineStyle}">${words(d.line, `${id}-w`)}</h2>`)

      kenBurns(`${id}-ph`, t, hold + shrink)
      if (hold >= 1.2) fadeIn(`#${id}-cap`, t + 0.15, 6)
      fadeIn(`#${id}-label`, t + 0.2)
      textIn(`${id}-w`, t + 0.3)
      if (hold >= 1.2) js.push(`tl.to("#${id}-cap", { opacity: 0, duration: 0.15, ease: "power2.in" }, ${fmt(t + hold - 0.15)});`)
      // the photo shrinks into the device
      const inset = `inset(${R.top}px ${L.W - R.left - R.w}px ${L.H - R.top - R.h}px ${R.left}px round ${isB ? 28 : 46}px)`
      js.push(`tl.set("#${id}-ph", { clipPath: "inset(0px 0px 0px 0px round 0px)" }, ${fmt(t)});`)
      js.push(`tl.to("#${id}-ph", { clipPath: "${inset}", duration: ${shrink}, ease: "power3.inOut" }, ${fmt(t + hold)});`)
      js.push(`tl.fromTo("#${id}-dev", { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: ${shrink}, ease: "power3.inOut" }, ${fmt(t + hold)});`)
      js.push(`tl.to("#${id}-ph", { opacity: 0, duration: 0.25, ease: "power1.inOut" }, ${fmt(t + hold + shrink)});`)
      if (isB) {
        // first the whole desktop page with its menu, then the browser zooms to the useful part
        const [fx, fy, fw] = FOCUS[key]
        const zoom = SITE_WIDTH / fw
        const k = (R.w / SITE_WIDTH) * zoom
        const from = t + hold + shrink + 0.55
        const dur = Math.max(0.5, out - from - 0.25)
        js.push(`gsap.set("#${id}-page", { transformOrigin: "0% 0%" });`)
        js.push(`tl.to("#${id}-page", { x: ${-Math.round(fx * k)}, y: ${-Math.round(fy * k)}, scale: ${fmt(zoom)}, duration: ${fmt(dur)}, ease: "power2.inOut" }, ${fmt(from)});`)
        js.push(`tl.to("#${id}-dev", { scale: 3.4, duration: 0.42, ease: "power3.in" }, ${fmt(out)});`)
      } else if (L.punch) {
        const [s, y, es, ey] = PUNCH[key]
        js.push(`gsap.set("#${id}-dev", { transformOrigin: "50% 0%" });`)
        js.push(`tl.to("#${id}-dev", { scale: ${s}, y: ${y}, duration: 0.55, ease: "power2.inOut" }, ${fmt(t + hold + shrink + 0.25)});`)
        js.push(`tl.to("#${id}-dev", { scale: ${es}, y: ${ey}, duration: 0.42, ease: "power3.in" }, ${fmt(out)});`)
      } else {
        js.push(`tl.to("#${id}-dev", { scale: 3.4, duration: 0.42, ease: "power3.in" }, ${fmt(out)});`)
      }
      js.push(`tl.to(["#${id}-label", ".${id}-w"], { opacity: 0, filter: "blur(8px)", duration: 0.18, ease: "power2.in", stagger: 0.02 }, ${fmt(out - 0.03)});`)
      sfx(i % 2 ? 'whoosh-short.mp3' : 'whoosh.mp3', fmt(end - 0.4), 0.57)
    }
    if (b.type === 'end') {
      const E = L.end
      const urlTop = b.sticker ? E.stickerUrlTop : b.qr ? E.urlTop : E.plainUrlTop
      const urlClass = b.qr || b.sticker ? 'end-url' : 'end-url big'
      const shift = b.qr || b.sticker ? 0 : E.plainShift
      html.push(`<div id="${id}-bg" class="clip endbg" data-start="${t}" data-duration="${b.dur}" style="z-index:3"></div>`)
      html.push(`<img id="${id}-mark" class="clip end-mark" data-start="${fmt(t + 0.2)}" data-duration="${fmt(b.dur - 0.2)}" src="assets/app/parroquia-isotipo.svg" alt="Logo de la parroquia" style="top:${E.markTop + shift}px; z-index:8" />`)
      html.push(`<h2 id="${id}-name" class="clip end-name" data-start="${t}" data-duration="${b.dur}" style="top:${E.nameTop + shift}px; font-size:${E.nameSize}px; z-index:8">${esc(b.name)}</h2>`)
      html.push(`<p id="${id}-parish" class="clip end-parish" data-start="${t}" data-duration="${b.dur}" style="top:${E.parishTop + shift}px; z-index:8">${esc(b.parish)}</p>`)
      if (b.qr) {
        html.push(`<div id="${id}-qr" class="clip end-qr" data-start="${t}" data-duration="${b.dur}" style="top:${E.qrTop}px; z-index:8"><img src="assets/app/qr-app.png" alt="Código QR a parroquiaciudadarce.org/app" /></div>`)
        js.push(`tl.fromTo("#${id}-qr", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.4)" }, ${fmt(t + 1.0)});`)
      }
      if (b.sticker) {
        html.push(`<p id="${id}-hint" class="clip end-hint" data-start="${t}" data-duration="${b.dur}" style="top:${E.hintTop}px; z-index:8">Tocá el enlace</p>`)
        fadeIn(`#${id}-hint`, t + 1.0)
      }
      html.push(`<p id="${id}-url" class="clip ${urlClass}" data-start="${t}" data-duration="${b.dur}" style="top:${urlTop + shift}px; z-index:8">${esc(b.url)}</p>`)
      js.push(`tl.fromTo("#${id}-mark", { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "expo.out" }, ${fmt(t + 0.2)});`)
      fadeIn(`#${id}-name`, t + 0.45)
      fadeIn(`#${id}-parish`, t + 0.7)
      fadeIn(`#${id}-url`, t + 1.2)
      sfx('chime.mp3', fmt(t + 0.2), 2.5)
      sfx('pop.mp3', fmt(t + 1.2), 0.72)
    }
  })

  // burned-in subtitles follow the voice clips, so the "sin voz" cut keeps the script timing
  if (piece.subs) {
    for (const [v, at] of Object.entries(piece.voice)) {
      const dur = voiceDur[v]
      const sid = `sub-${v}`
      html.push(`<div id="${sid}" class="clip sub" data-start="${at}" data-duration="${fmt(dur + 0.25)}" style="z-index:20"><span>${esc(piece.subs[v])}</span></div>`)
    }
  }

  const audioTags = []
  Object.entries(piece.voice).forEach(([v, at]) => {
    audioTags.push(`<audio id="vo-${v}" class="clip" src="assets/voice/${v}.${v.startsWith('v') ? 'm4a' : 'wav'}" data-start="${at}" data-duration="${voiceDur[v]}" data-track-index="3" data-volume="1"></audio>`)
  })
  audio.forEach(([, file, at, dur], k) => {
    audioTags.push(`<audio id="sfx-${k}" class="clip" src="assets/sfx/${file}" data-start="${at}" data-duration="${dur}" data-track-index="${4 + (k % 2)}" data-volume="0.25"></audio>`)
  })

  const page = `<!doctype html>
<html lang="es" data-resolution="${L.tag}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${L.W}, height=${L.H}" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
${css(L)}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${piece.duration}" data-width="${L.W}" data-height="${L.H}">
      ${html.join('\n      ')}

      ${audioTags.join('\n      ')}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      ${js.join('\n      ')}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`
  return { page, photos, pages, shots }
}

function css(L) {
  const E = L.end
  return `      @font-face { font-family: "Newsreader"; font-weight: 600; font-style: normal; src: url("assets/fonts/newsreader-latin-600-normal.woff2") format("woff2"); }
      @font-face { font-family: "Hanken Grotesk"; font-weight: 500; font-style: normal; src: url("assets/fonts/hanken-grotesk-latin-500-normal.woff2") format("woff2"); }
      @font-face { font-family: "Hanken Grotesk"; font-weight: 700; font-style: normal; src: url("assets/fonts/hanken-grotesk-latin-700-normal.woff2") format("woff2"); }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${L.W}px; height: ${L.H}px; overflow: hidden; background: #09203e; }
      #root { position: relative; width: ${L.W}px; height: ${L.H}px; overflow: hidden; background: #09203e; }
      .ph { position: absolute; left: 0; top: 0; width: ${L.W}px; height: ${L.H}px; overflow: hidden; }
      .ph img { position: absolute; left: 0; top: 0; width: ${L.W}px; height: ${L.H}px; object-fit: cover; }
      .scrim-top { position: absolute; left: 0; top: 0; width: ${L.W}px; height: ${Math.round(L.H * 0.42)}px; background: linear-gradient(rgba(5,23,51,0.82), rgba(5,23,51,0)); }
      .scrim-bot { position: absolute; left: 0; top: ${Math.round(L.H * 0.5)}px; width: ${L.W}px; height: ${Math.round(L.H * 0.5)}px; background: linear-gradient(rgba(5,23,51,0), rgba(5,23,51,0.85)); }
      .dark { position: absolute; inset: 0; width: ${L.W}px; height: ${L.H}px; background: rgba(5,23,51,0.72); }
      .endbg { position: absolute; inset: 0; width: ${L.W}px; height: ${L.H}px; background: #09203e; }
      .cap { position: absolute; left: 64px; top: ${L.capTop}px; padding-left: 22px; border-left: 6px solid #e88f21; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 34px; color: #fff; }
      .label { position: absolute; left: ${L.lineLeft}px; top: ${L.labelTop}px; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 30px; letter-spacing: 0.12em; text-transform: uppercase; color: #e88f21; }
      .line { position: absolute; left: ${L.lineLeft}px; top: ${L.lineTop}px; width: ${L.lineWidth}px; font-family: "Newsreader", serif; font-weight: 600; font-size: ${L.lineSize}px; line-height: 1.06; letter-spacing: -0.01em; color: #fff; text-shadow: 0 2px 18px rgba(5,23,51,0.75); }
      .line.big { font-size: ${Math.round(L.lineSize * 1.3)}px; }
      .w { display: inline-block; }
      .stat { position: absolute; left: ${L.lineLeft}px; width: ${L.lineWidth}px; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: ${Math.round(L.lineSize * 0.72)}px; color: #fff; transform-origin: 0% 50%; text-shadow: 0 2px 14px rgba(5,23,51,0.9); }
      .stat b { font-family: "Newsreader", serif; font-weight: 600; font-size: ${Math.round(L.lineSize * 1.7)}px; color: #e88f21; }
      .stat0 { top: ${L.labelTop}px; }
      .stat1 { top: ${L.labelTop + Math.round(L.lineSize * 1.9)}px; }
      .statement { position: absolute; left: 90px; width: ${L.W - 180}px; top: ${Math.round(L.H * 0.36)}px; text-align: center; font-family: "Newsreader", serif; font-weight: 600; font-size: ${L.statementSize}px; line-height: 1.08; letter-spacing: -0.01em; color: #fff; }
      .statement.small { font-size: ${Math.round(L.statementSize * 0.78)}px; top: ${Math.round(L.H * 0.3)}px; }
      .vp { position: absolute; left: 0; right: 0; bottom: 0; width: ${L.W}px; overflow: hidden; }
      .browser { position: absolute; border-radius: 28px; overflow: hidden; background: #fff; box-shadow: 0 0 0 2px rgba(97,194,230,0.35), 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }
      .bar { position: relative; height: ${CHROME}px; background: #e7eef5; display: flex; align-items: center; padding: 0 22px; gap: 10px; }
      .bar i { display: block; width: 16px; height: 16px; border-radius: 50%; background: #b6c4d3; }
      .addr { flex: 1; margin-left: 14px; height: 50px; border-radius: 25px; background: #fff; display: flex; align-items: center; gap: 10px; padding: 0 20px; font-family: "Hanken Grotesk", sans-serif; font-weight: 500; font-size: 28px; color: #09203e; white-space: nowrap; overflow: hidden; }
      .page { position: relative; height: calc(100% - ${CHROME}px); overflow: hidden; background: #fff; }
      .page img { display: block; width: 100%; }
      .phone { position: absolute; width: 528px; height: 1041px; padding: 14px; border-radius: 60px; background: #051733; box-shadow: 0 0 0 2px rgba(97,194,230,0.35), 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }
      .screen { position: relative; width: 500px; height: 1013px; border-radius: 46px; overflow: hidden; background: #f4fbff; }
      .screen img { width: 500px; height: 1013px; object-fit: cover; display: block; }
      .end-mark { position: absolute; left: ${(L.W - 300) / 2}px; width: 300px; height: 205px; }
      .end-name { position: absolute; left: 40px; width: ${L.W - 80}px; text-align: center; font-family: "Newsreader", serif; font-weight: 600; letter-spacing: -0.01em; color: #fff; }
      .end-parish { position: absolute; left: 90px; width: ${L.W - 180}px; text-align: center; font-family: "Hanken Grotesk", sans-serif; font-weight: 500; font-size: 36px; line-height: 1.3; color: #61c2e6; }
      .end-qr { position: absolute; left: ${(L.W - 340) / 2}px; width: 340px; height: 340px; padding: 20px; border-radius: 28px; background: #fff; transform-origin: 50% 50%; }
      .end-qr img { width: 300px; height: 300px; display: block; }
      .end-url { position: absolute; left: 0; width: ${L.W}px; text-align: center; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 44px; color: #e88f21; }
      .end-url.big { font-size: 72px; }
      .end-hint { position: absolute; left: 0; width: ${L.W}px; text-align: center; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 46px; color: #fff; }
      .sub { position: absolute; left: 50px; width: 980px; top: ${E && L.H > 1400 ? 1500 : 1096}px; height: 220px; display: flex; align-items: center; justify-content: center; text-align: center; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 46px; line-height: 1.22; color: #fff; }
      .sub span { background: rgba(5,23,51,0.88); border-radius: 18px; padding: 14px 26px; }`
}

// ---- output -------------------------------------------------------------------

const voiceDur = {}

async function main() {
  const { execFileSync } = require('node:child_process')
  const probe = (f) => {
    try { execFileSync('ffmpeg', ['-hide_banner', '-i', f], { stdio: 'pipe' }) } catch (e) {
      const m = String(e.stderr).match(/Duration: (\d+):(\d+):([\d.]+)/)
      return +(+m[1] * 3600 + +m[2] * 60 + +m[3]).toFixed(3)
    }
  }
  const only = process.argv[3]
  for (const [name, piece] of Object.entries(PIECES)) {
    if (only && only !== name) continue
    const dir = piece.dir || join(MK, 'piezas-redes', name)
    mkdirSync(join(dir, 'assets/photos'), { recursive: true })
    mkdirSync(join(dir, 'assets/pages'), { recursive: true })
    mkdirSync(join(dir, 'assets/app'), { recursive: true })
    mkdirSync(join(dir, 'assets/voice'), { recursive: true })
    for (const sub of ['fonts', 'vendor', 'sfx']) cpSync(join(REEL, 'assets', sub), join(dir, 'assets', sub), { recursive: true })
    cpSync(join(REEL, 'assets/app/parroquia-isotipo.svg'), join(dir, 'assets/app/parroquia-isotipo.svg'))
    for (const v of Object.keys(piece.voice)) {
      const app = v.startsWith('v')
      const src = app ? join(REEL, 'assets/voice', `${v}.m4a`) : join(VOICE, `${v}.wav`)
      cpSync(src, join(dir, 'assets/voice', `${v}.${app ? 'm4a' : 'wav'}`))
      voiceDur[v] = probe(src)
    }
    const { page, photos, pages, shots } = build(piece)
    writeFileSync(join(dir, 'index.html'), page)
    for (const c of photos) await sharp(findPhoto(c)).rotate().jpeg({ quality: 90 }).toFile(join(dir, 'assets/photos', `${c}.jpg`))
    for (const p of pages) await pageImage(p, join(dir, 'assets/pages', `${p}.jpg`))
    for (const s of shots) cpSync(join(REEL, 'assets/app', `${s}.jpg`), join(dir, 'assets/app', `${s}.jpg`))
    if (piece.beats.some((b) => b.qr)) cpSync(join(REEL, 'assets/app/qr-app.png'), join(dir, 'assets/app/qr-app.png'))
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, private: true, type: 'module', scripts: { check: 'npx --yes hyperframes@0.8.225 check', render: 'npx --yes hyperframes@0.8.225 render' } }, null, 2) + '\n')
    cpSync(join(REEL, 'hyperframes.json'), join(dir, 'hyperframes.json'))
    writeFileSync(join(dir, 'meta.json'), JSON.stringify({ id: name, name }, null, 2) + '\n')
    console.log('built', name, piece.duration, 's')
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
