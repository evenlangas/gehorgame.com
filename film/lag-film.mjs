// Lager filmen på sida: tegner film.html bilde for bilde og setter bildene sammen.
// Krever Playwright med Chromium, og ffmpeg.
//
//   node film/lag-film.mjs
//
// Skriver bilder/film.mp4 og bilder/film-plakat.webp.
//
// Klippene i filmen er laget med KI og ligger i Gehør-repoet, i film/. Slutten er den
// enkle logofilmen, som tegnes fra logo/gehor-logofilm.html samme sted. Skriptet venter
// å finne det repoet ved siden av dette. Ligger det et annet sted, si hvor:
//
//   GEHOR=/sti/til/gehor node film/lag-film.mjs
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const rot = dirname(dirname(fileURLToPath(import.meta.url)))
const FPS = 30
const CRF = 29 // 4,2 MB. Lavere tall gir skarpere bilde og større fil.
const PLAKAT = 21.25 // tida plakaten tas fra: brikken ligger på ruta, og hånda er på vei bort

// Klippene: kilden i Gehør-repoet, og hvordan den klippes til 1080 × 1350 uten lyd.
// «hor» er de første 3,6 sekundene, med et utsnitt som flytter seg litt mot venstre.
// «legg» er fra 0,3 til 7,4 sekunder, før hånda går tilbake til haugen.
const gehor = resolve(process.env.GEHOR || join(rot, '../gehor'))
const KLIPP = {
  hor: { kilde: 'vennegjengen.mp4', inn: ['-t', '3.6'], crf: '19',
    vf: "crop=576:720:'150-60*clip((t-1.2)/0.8,0,1)':0,scale=1080:1350:flags=lanczos,unsharp=5:5:0.5" },
  legg: { kilde: 'handa-legger-brikken.mp4', inn: ['-ss', '0.3', '-t', '7.1'], crf: '20',
    vf: 'scale=1080:1920:flags=lanczos,crop=1080:1350:0:420,unsharp=5:5:0.5' },
}
// Logofilmen: sida den tegnes fra, formatet (1080 × 1350) og varianten. Den enkle uten
// lysring tegner bare G-nøkkelen og ordmerket. Hele den brukes.
const LOGO = { side: join(gehor, 'logo/gehor-logofilm.html'), format: 'nett', variant: 'enkel-utenring' }
if (!existsSync(LOGO.side)) {
  console.error(`Finner ikke ${LOGO.side}. Logofilmen ligger i Gehør-repoet: hent siste versjon av det, eller sett GEHOR til mappa det ligger i.`)
  process.exit(1)
}
// Fargene regnes om etter BT.709 og merkes slik, som spillere venter av film i HD.
const FARGER = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
mkdirSync(join(rot, 'film/klipp'), { recursive: true })
for (const [navn, k] of Object.entries(KLIPP)) {
  const kilde = join(gehor, 'film', k.kilde)
  if (!existsSync(kilde)) {
    console.error(`Finner ikke ${kilde}. Klippene ligger i Gehør-repoet. Sett GEHOR til mappa det ligger i.`)
    process.exit(1)
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...k.inn, '-i', kilde, '-an', '-vf', k.vf, '-c:v', 'libx264', '-preset', 'slow',
    '-crf', k.crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(rot, `film/klipp/${navn}.mp4`)])
}

const tjener = spawn('python3', ['-m', 'http.server', '8177', '--bind', '127.0.0.1'], { cwd: rot, stdio: 'ignore' })
const ut = mkdtempSync(join(tmpdir(), 'gehor-film-'))
try {
  await new Promise((r) => setTimeout(r, 800))
  const nettleser = await chromium.launch()
  const side = await nettleser.newPage({ viewport: { width: 1080, height: 1350 } })
  // Logofilmen tegnes bilde for bilde fra sida i Gehør-repoet. Bildene brukes urørt i
  // filmen, og settes også sammen til film/klipp/logo.mp4, som film.html viser i nettleseren.
  mkdirSync(join(ut, 'klipp/logo'), { recursive: true })
  await side.goto(`${pathToFileURL(LOGO.side)}#${LOGO.format}-${LOGO.variant}`)
  await side.evaluate(() => window.klar)
  // Sida sier selv hva den tegner. En eldre utgave kjenner ikke varianten og tegner hele logofilmen.
  const tegner = await side.evaluate(() => ({ ...document.getElementById('film').dataset }))
  if (tegner.format !== LOGO.format || tegner.variant !== LOGO.variant) {
    throw new Error(`Logofilmen i ${gehor} har ikke formatet «${LOGO.format}» i varianten «${LOGO.variant}». Hent siste versjon av Gehør-repoet.`)
  }
  // film.html setter av plass til logofilmen. Er den blitt lengre eller kortere, må LOGO
  // der rettes, ellers blir slutten kuttet eller stående svart.
  const logoLengde = await side.evaluate(() => window.LENGDE)
  const plan = await nettleser.newPage()
  await plan.goto('http://127.0.0.1:8177/film/film.html')
  const logoPlass = await plan.evaluate(() => LOGO[1] - LOGO[0])
  await plan.close()
  if (Math.abs(logoPlass - logoLengde) > 1e-6) {
    throw new Error(`Logofilmen er ${logoLengde} sekunder, men film/film.html setter av ${logoPlass}. Rett LOGO der.`)
  }
  const lerret = side.locator('#film')
  for (let i = 0; i < Math.round(logoLengde * FPS); i++) {
    await side.evaluate((t) => window.sett(t), i / FPS)
    await lerret.screenshot({ path: join(ut, 'klipp/logo', String(i).padStart(4, '0') + '.png') })
  }
  // Et nøkkelbilde hvert halve sekund, så film.html kan hoppe i klippet uten å hakke.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(ut, 'klipp/logo/%04d.png'), ...FARGER,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-g', '15', '-movflags', '+faststart', '-an', join(rot, 'film/klipp/logo.mp4')])
  // De andre klippene gis også til sida som stillbilder, så hvert bilde i filmen blir riktig.
  for (const navn of Object.keys(KLIPP)) {
    mkdirSync(join(ut, 'klipp', navn), { recursive: true })
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(rot, `film/klipp/${navn}.mp4`), '-vf', `fps=${FPS}`, '-start_number', '0',
      '-q:v', '2', join(ut, 'klipp', navn, '%04d.jpg')])
  }
  await side.route('**/film/klipp/**/*.{jpg,png}', (r) => r.fulfill({ path: join(ut, 'klipp', ...r.request().url().split('/').slice(-2)) }))
  await side.addInitScript(() => { window.BILDER = true })
  await side.goto('http://127.0.0.1:8177/film/film.html')
  await side.evaluate(() => document.fonts.ready)
  await side.waitForLoadState('networkidle')
  await side.evaluate(() => window.maalt) // sida måler oppsettet på nytt når skriftene er lastet
  const lengde = await side.evaluate(() => LENGDE)
  const scene = side.locator('#scene')
  for (let i = 0; i < lengde * FPS; i++) {
    await side.evaluate(async (t) => { sett(t); await window.klar }, i / FPS)
    await scene.screenshot({ path: join(ut, String(i).padStart(4, '0') + '.png') })
  }
  await side.evaluate(async (t) => { sett(t); await window.klar }, PLAKAT)
  await scene.screenshot({ path: join(ut, 'plakat.png') })
  await nettleser.close()

  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(ut, '%04d.png'), ...FARGER,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRF), '-movflags', '+faststart', '-an',
    join(rot, 'bilder/film.mp4')])
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(ut, 'plakat.png'), '-vf', 'scale=864:-2', '-quality', '80',
    join(rot, 'bilder/film-plakat.webp')])
} finally {
  tjener.kill()
  rmSync(ut, { recursive: true, force: true })
}
