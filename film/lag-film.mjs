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
//
// Bildene tegnes i flere faner samtidig, én per kjerne og høyst fire. ARBEIDERE=1 tegner
// i én fane. Logofilmen tegnes bare når sida den tegnes fra er endret: bildene av den
// ligger i film/klipp/logo-bilder/, sammen med et fingeravtrykk av sida.
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const rot = dirname(dirname(fileURLToPath(import.meta.url)))
const FPS = 30
const CRF = 29 // 3,4 MB. Lavere tall gir skarpere bilde og større fil.
const PLAKAT = 20.75 // tida plakaten tas fra: brikken ligger på ruta, og hånda er på vei bort
const ARBEIDERE = Math.max(1, Number(process.env.ARBEIDERE) || Math.min(4, availableParallelism()))

// Tegner bildene fra og med 0 til antall i ARBEIDERE faner samtidig. Hver fane får sin
// sammenhengende bit og gjøres klar av lagSide. tegn(side, i) tegner bilde i.
async function tegnAlle(antall, lagSide, tegn) {
  const bit = Math.ceil(antall / ARBEIDERE)
  await Promise.all(Array.from({ length: ARBEIDERE }, async (_, n) => {
    const fra = n * bit, til = Math.min(antall, fra + bit)
    if (fra >= til) return
    const side = await lagSide()
    for (let i = fra; i < til; i++) await tegn(side, i)
    await side.close()
  }))
}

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
  const args = ['-y', '-loglevel', 'error', ...k.inn, '-i', kilde, '-an', '-vf', k.vf, '-c:v', 'libx264', '-preset', 'slow',
    '-crf', k.crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(rot, `film/klipp/${navn}.mp4`)]
  // Klippet klippes bare på nytt når kilden eller oppskriften er endret.
  const merke = join(rot, `film/klipp/${navn}.avtrykk`)
  const avtrykk = createHash('sha256').update(readFileSync(kilde)).update(JSON.stringify(args)).digest('hex')
  if (existsSync(join(rot, `film/klipp/${navn}.mp4`)) && existsSync(merke) && readFileSync(merke, 'utf8') === avtrykk) continue
  execFileSync('ffmpeg', args)
  writeFileSync(merke, avtrykk)
}

const tjener = spawn('python3', ['-m', 'http.server', '8177', '--bind', '127.0.0.1'], { cwd: rot, stdio: 'ignore' })
const ut = mkdtempSync(join(tmpdir(), 'gehor-film-'))
try {
  await new Promise((r) => setTimeout(r, 800))
  const nettleser = await chromium.launch()
  const side = await nettleser.newPage({ viewport: { width: 1080, height: 1350 } })
  // Logofilmen tegnes bilde for bilde fra sida i Gehør-repoet. Bildene brukes urørt i
  // filmen, og settes også sammen til film/klipp/logo.mp4, som film.html viser i nettleseren.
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
  // Bildene av logofilmen tegnes bare på nytt når sida, formatet eller farten er endret.
  const logoBilder = join(rot, 'film/klipp/logo-bilder')
  const logoMerke = join(logoBilder, 'avtrykk')
  const logoAvtrykk = createHash('sha256').update(readFileSync(LOGO.side)).update(`${LOGO.format}-${LOGO.variant}-${FPS}`).digest('hex')
  const logoAntall = Math.round(logoLengde * FPS)
  await side.close()
  if (!(existsSync(logoMerke) && readFileSync(logoMerke, 'utf8') === logoAvtrykk && existsSync(join(rot, 'film/klipp/logo.mp4')))) {
    rmSync(logoBilder, { recursive: true, force: true })
    mkdirSync(logoBilder, { recursive: true })
    await tegnAlle(logoAntall, async () => {
      const s = await nettleser.newPage({ viewport: { width: 1080, height: 1350 } })
      await s.goto(`${pathToFileURL(LOGO.side)}#${LOGO.format}-${LOGO.variant}`)
      await s.evaluate(() => window.klar)
      return s
    }, async (s, i) => {
      await s.evaluate((t) => window.sett(t), i / FPS)
      await s.locator('#film').screenshot({ path: join(logoBilder, String(i).padStart(4, '0') + '.png') })
    })
    // Et nøkkelbilde hvert halve sekund, så film.html kan hoppe i klippet uten å hakke.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(logoBilder, '%04d.png'), ...FARGER,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-g', '15', '-movflags', '+faststart', '-an', join(rot, 'film/klipp/logo.mp4')])
    writeFileSync(logoMerke, logoAvtrykk)
  }
  // De andre klippene gis også til sida som stillbilder, så hvert bilde i filmen blir riktig.
  for (const navn of Object.keys(KLIPP)) {
    mkdirSync(join(ut, 'klipp', navn), { recursive: true })
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(rot, `film/klipp/${navn}.mp4`), '-vf', `fps=${FPS}`, '-start_number', '0',
      '-q:v', '2', join(ut, 'klipp', navn, '%04d.jpg')])
  }
  // Klippbildene: logofilmen fra mellomlageret, de andre fra mappa over.
  const klippBilde = (url) => {
    const [navn, fil] = url.split('/').slice(-2)
    return navn === 'logo' ? join(logoBilder, fil) : join(ut, 'klipp', navn, fil)
  }
  const filmSide = async () => {
    const s = await nettleser.newPage({ viewport: { width: 1080, height: 1350 } })
    await s.route('**/film/klipp/**/*.{jpg,png}', (r) => r.fulfill({ path: klippBilde(r.request().url()) }))
    await s.addInitScript(() => { window.BILDER = true })
    await s.goto('http://127.0.0.1:8177/film/film.html')
    await s.evaluate(() => document.fonts.ready)
    await s.waitForLoadState('networkidle')
    await s.evaluate(() => window.maalt) // sida måler oppsettet på nytt når skriftene er lastet
    return s
  }
  const bilde = async (s, t, fil) => {
    await s.evaluate(async (t) => { sett(t); await window.klar }, t)
    await s.locator('#scene').screenshot({ path: join(ut, fil) })
  }
  const forste = await filmSide()
  const lengde = await forste.evaluate(() => LENGDE)
  await bilde(forste, PLAKAT, 'plakat.png')
  await forste.close()
  await tegnAlle(Math.round(lengde * FPS), filmSide, (s, i) => bilde(s, i / FPS, String(i).padStart(4, '0') + '.png'))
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
