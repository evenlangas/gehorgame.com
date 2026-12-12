// Fyller inn interessen, kjøpet, selgeren og lenkene til appbutikkene fra oppsett.js.
// Uten JavaScript står sida som den er, med en knapp som åpner en ferdig utfylt e-post.

const aapent = Boolean(SALG.pris && SALG.kjopUrl)

function lag(tag, klasse, tekst) {
  const el = document.createElement(tag)
  if (klasse) el.className = klasse
  if (tekst) el.textContent = tekst
  return el
}

function knapp() {
  const a = lag('a', 'kjop-knapp', 'Kjøp Gehør')
  a.href = SALG.kjopUrl
  return a
}

for (const el of document.querySelectorAll('[data-butikk]')) {
  const url = BUTIKKER[el.dataset.butikk]
  if (!url) continue
  const a = lag('a', el.className)
  a.href = url
  a.append(...el.childNodes)
  el.replaceWith(a)
}

// Filmen starter når den er på skjermen og stopper når den ikke er det. Den som har
// bedt om mindre bevegelse, eller en mobil som ikke vil spille av selv, får knappene.
const film = document.querySelector('[data-film]')
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  film.controls = false
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) film.play().catch(() => (film.controls = true))
      else film.pause()
    },
    { threshold: 0.35 },
  ).observe(film)
}

const kjop = [...document.querySelectorAll('[data-kjop]')]
const fast = document.querySelector('[data-kjop-fast]')

if (aapent) {
  for (const k of kjop) {
    k.replaceChildren(lag('p', 'kjop-pris', SALG.pris), knapp())
    if (SALG.frakt) k.append(lag('p', 'kjop-frakt', SALG.frakt))
  }
  fast.replaceChildren(lag('span', 'kjop-fast-pris', SALG.pris), knapp())
} else {
  // Før salget åpner: den samme knappen som i toppen og nederst på sida.
  fast.replaceChildren(document.querySelector('[data-interesse]').cloneNode(true))
  if (INTERESSE.tally) tally(INTERESSE.tally)
}

// På mobil står knappen fast nederst når ingen av de andre er på skjermen.
fast.hidden = false
const synlig = new Map()
const io = new IntersectionObserver((es) => {
  for (const e of es) synlig.set(e.target, e.isIntersecting)
  const vis = ![...synlig.values()].some(Boolean)
  fast.classList.toggle('vis', vis)
  fast.inert = !vis
})
for (const k of kjop) io.observe(k)

// Knappene åpner skjemaet hos Tally i et vindu over sida. Skriptet til Tally hentes
// først når noen trykker. Går det ikke, åpnes skjemaet som en vanlig side.
function tally(id) {
  const url = 'https://tally.so/r/' + id
  let hentet
  function aapne(e) {
    e.preventDefault()
    hentet ??= new Promise((ok, feil) => {
      const s = lag('script')
      s.src = 'https://tally.so/widgets/embed.js'
      s.onload = ok
      s.onerror = feil
      document.head.append(s)
    })
    hentet
      .then(() => window.Tally.openPopup(id, { layout: 'modal', width: 480, overlay: true, autoClose: 5000 }))
      .catch(() => location.assign(url))
  }
  for (const a of document.querySelectorAll('[data-interesse]')) {
    a.href = url
    a.addEventListener('click', aapne)
  }
}

if (SALG.selger) {
  const s = SALG.selger
  const p = document.querySelector('[data-selger]')
  const epost = lag('a', '', s.epost)
  epost.href = 'mailto:' + s.epost
  p.replaceChildren(`${s.navn} · org.nr. ${s.orgnr} · ${s.adresse} · `, epost)
  p.hidden = false
}

if (SALG.vilkarUrl) {
  const v = document.querySelector('[data-vilkar]')
  v.querySelector('a').href = SALG.vilkarUrl
  v.hidden = false
}
