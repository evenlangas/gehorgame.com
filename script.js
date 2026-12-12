// Fyller inn kjøpet, selgeren og lenkene til appbutikkene fra oppsett.js. Uten
// JavaScript står sida som den er, med «Send oss en e-post».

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
// «Appen kommer snart» står til begge butikkene har fått adresse.
if (BUTIKKER.googlePlay && BUTIKKER.appStore) document.querySelector('[data-butikk-snart]').remove()

const kjop = [...document.querySelectorAll('[data-kjop]')]
if (aapent) {
  for (const k of kjop) {
    k.replaceChildren(lag('p', 'kjop-pris', SALG.pris), knapp())
    if (SALG.frakt) k.append(lag('p', 'kjop-frakt', SALG.frakt))
  }

  // På mobil står pris og knapp fast nederst når ingen av kjøpene er på skjermen.
  const fast = document.querySelector('[data-kjop-fast]')
  fast.replaceChildren(lag('span', 'kjop-fast-pris', SALG.pris), knapp())
  fast.hidden = false
  const synlig = new Map()
  const io = new IntersectionObserver((es) => {
    for (const e of es) synlig.set(e.target, e.isIntersecting)
    const vis = ![...synlig.values()].some(Boolean)
    fast.classList.toggle('vis', vis)
    fast.inert = !vis
  })
  for (const k of kjop) io.observe(k)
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
