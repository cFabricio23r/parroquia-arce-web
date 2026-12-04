// Renders the reel covers (1080x1920; everything important inside the central 3:4, y 240-1680).
const { chromium } = require('C:/Parroquia Ciudad Arce/parroquia-arce-web/node_modules/playwright')
const { resolve, join } = require('node:path')
const { pathToFileURL } = require('node:url')

const MK = resolve(__dirname, '..')
const url = (p) => pathToFileURL(join(MK, p)).href
const COVERS = [
  { out: 'entregables/app/app-portada.jpg', photo: 'piezas-redes/app-feed/assets/photos/m61-1.jpg', pos: '50% 50%', title: 'La parroquia, también en tu bolsillo.', foot: 'App · parroquiaciudadarce.org/app' },
  { out: 'entregables/web/web-portada.jpg', photo: 'video-web/assets/photos/m101-51.jpg', pos: '40% 50%', title: 'Toda la parroquia, en un solo lugar.', foot: 'parroquiaciudadarce.org' },
]

const page = (c) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face { font-family: "Newsreader"; font-weight: 600; src: url("${url('video-web/assets/fonts/newsreader-latin-600-normal.woff2')}") format("woff2"); }
@font-face { font-family: "Hanken Grotesk"; font-weight: 700; src: url("${url('video-web/assets/fonts/hanken-grotesk-latin-700-normal.woff2')}") format("woff2"); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { width: 1080px; height: 1920px; overflow: hidden; background: #09203e; position: relative; }
.bg { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; object-position: ${c.pos}; }
.sc { position: absolute; inset: 0; background: linear-gradient(rgba(5,23,51,0.9) 0%, rgba(5,23,51,0.8) 42%, rgba(5,23,51,0.05) 62%, rgba(5,23,51,0.05) 68%, rgba(5,23,51,0.92) 81%); }
.mark { position: absolute; left: 400px; top: 280px; width: 280px; height: 191px; }
h1 { position: absolute; left: 90px; width: 900px; top: 520px; text-align: center; font-family: "Newsreader", serif; font-weight: 600; font-size: 118px; line-height: 1.05; letter-spacing: -0.01em; color: #fff; }
p { position: absolute; left: 40px; width: 1000px; top: 1540px; text-align: center; font-family: "Hanken Grotesk", sans-serif; font-weight: 700; font-size: 46px; color: #e88f21; }
</style></head><body><img class="bg" src="${url(c.photo)}" alt=""><div class="sc"></div>
<img class="mark" src="${url('video-web/assets/app/parroquia-isotipo.svg')}" alt=""><h1>${c.title}</h1><p>${c.foot}</p></body></html>`

;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 } })
  const p = await ctx.newPage()
  for (const c of COVERS) {
    const tmp = join(__dirname, '.portada.html')
    require('node:fs').writeFileSync(tmp, page(c))
    await p.goto(pathToFileURL(tmp).href)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForLoadState('networkidle')
    await p.screenshot({ path: join(MK, c.out), type: 'jpeg', quality: 92 })
    require('node:fs').rmSync(tmp)
    console.log('ok', c.out)
  }
  await browser.close()
})()
