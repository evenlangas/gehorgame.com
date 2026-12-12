// Det som endrer seg uten at sida gjør det. Lastes først, før noe av sida vises.

// Adressen til appen, med skråstrek til slutt.
const APP = 'https://gehor-phi.vercel.app/'

// QR-kodene i boksen peker til gehorgame.com med koden etter # (…/#boks=… og
// …/#brett=…). De sendes rett videre til appen. Koden står etter #, så den sendes
// aldri til serveren, verken her eller der.
if (/^#(boks|brett)=/.test(location.hash)) location.replace(APP + location.hash)

// Appen i butikkene. Merkene under overskrifta og navnene i bunnteksten er bare
// tekst til adressene er satt. Da blir de lenker.
//
//   googlePlay: 'https://play.google.com/store/apps/details?id=…'
//   appStore:   'https://apps.apple.com/app/…'
const BUTIKKER = {
  googlePlay: null,
  appStore: null,
}

// Salget. Kjøpsknappen vises først når både pris og kjopUrl er satt. Fram til da
// kan folk melde interesse på e-post (adressen står i index.html). Før salget åpner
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
