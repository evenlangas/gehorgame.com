// Lager filmen på sida: tegner film.html bilde for bilde og setter bildene sammen.
// Krever Playwright med Chromium, og ffmpeg.
//
//   node film/lag-film.mjs
//
// Skriver bilder/film.mp4 og bilder/film-plakat.webp.
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const rot = dirname(dirname(fileURLToPath(import.meta.url)))
const FPS = 30
const PLAKAT = 26.5 // tida plakaten tas fra: brikken ligger på ruta, og hånda er på vei bort

const tjener = spawn('python3', ['-m', 'http.server', '8177', '--bind', '127.0.0.1'], { cwd: rot, stdio: 'ignore' })
const ut = mkdtempSync(join(tmpdir(), 'gehor-film-'))
try {
  await new Promise((r) => setTimeout(r, 800))
  const nettleser = await chromium.launch()
  const side = await nettleser.newPage({ viewport: { width: 1080, height: 1350 } })
  // Klippene i filmen gis til sida som stillbilder, så hvert bilde i filmen blir riktig.
  for (const navn of ['hor', 'legg']) {
    mkdirSync(join(ut, 'klipp', navn), { recursive: true })
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(rot, `film/${navn}.mp4`), '-vf', `fps=${FPS}`, '-start_number', '0',
      '-q:v', '2', join(ut, 'klipp', navn, '%04d.jpg')])
  }
  await side.route('**/film/klipp/**/*.jpg', (r) => r.fulfill({ path: join(ut, 'klipp', ...r.request().url().split('/').slice(-2)) }))
  await side.addInitScript(() => { window.BILDER = true })
  await side.goto('http://127.0.0.1:8177/film/film.html')
  await side.evaluate(() => document.fonts.ready)
  await side.waitForLoadState('networkidle')
  const lengde = await side.evaluate(() => LENGDE)
  const scene = side.locator('#scene')
  for (let i = 0; i < lengde * FPS; i++) {
    await side.evaluate(async (t) => { sett(t); await window.klar }, i / FPS)
    await scene.screenshot({ path: join(ut, String(i).padStart(4, '0') + '.png') })
  }
  await side.evaluate(async (t) => { sett(t); await window.klar }, PLAKAT)
  await scene.screenshot({ path: join(ut, 'plakat.png') })
  await nettleser.close()

  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(ut, '%04d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    join(rot, 'bilder/film.mp4')])
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(ut, 'plakat.png'), '-vf', 'scale=864:-2', '-quality', '80',
    join(rot, 'bilder/film-plakat.webp')])
} finally {
  tjener.kill()
  rmSync(ut, { recursive: true, force: true })
}
