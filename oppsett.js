// Det som endrer seg uten at sida gjør det. Lastes først, før noe av sida vises.

// Adressen til appen, med skråstrek til slutt.
const APP = 'https://gehor-phi.vercel.app/'

// QR-kodene i boksen peker til gehorgame.com med koden etter # (…/#boks=… og
// …/#brett=…). De sendes rett videre til appen. Koden står etter #, så den sendes
// aldri til serveren, verken her eller der.
if (/^#(boks|brett)=/.test(location.hash)) location.replace(APP + location.hash)

// Appen i butikkene. Navnene i bunnteksten er bare tekst til adressene er satt. Da
// blir de lenker.
//
//   googlePlay: 'https://play.google.com/store/apps/details?id=…'
//   appStore:   'https://apps.apple.com/app/…'
const BUTIKKER = {
  googlePlay: null,
  appStore: null,
}

// Interessen før salget åpner. Knappen «Få earlybird-rabatt» åpner skjemaet hos
// Tally i et vindu over sida. tally er ID-en til skjemaet: det som står etter
// tally.so/r/ i adressen til skjemaet. Uten den åpner knappen en ferdig utfylt
// e-post (adressen står i index.html). Ingenting lastes fra Tally før noen trykker.
//
//   tally: 'wABC12'
const INTERESSE = {
  tally: null,
}

// Salget. Kjøpsknappen vises først når både pris og kjopUrl er satt. Fram til da
// kan folk melde interesse. Før salget åpner
// skal også selger og vilkarUrl fylles ut: en nettbutikk må si hvem som selger og
// hvilke vilkår som gjelder.
//
//   pris:      'kr 499'
//   frakt:     'Fri frakt i Norge. Sendes innen 2–4 virkedager.'
//   kjopUrl:   lenken til betalingen
//   vilkarUrl: lenken til kjøpsvilkårene
//   selger:    { navn: '…', orgnr: '…', adresse: '…', epost: '…' }
const SALG = {
  pris: null,
  frakt: null,
  kjopUrl: null,
  vilkarUrl: null,
  selger: null,
}
