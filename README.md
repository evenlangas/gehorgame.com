# gehorgame.com

Nettsida til Gehør, musikkquizen i en boks. Her kan du se hva spillet er, og kjøpe det
når salget åpner. Sida ligger på https://gehorgame.com.

Sida er ren HTML, CSS og litt JavaScript. Det er ingen byggesteg: det som ligger i
`main`, er det som vises.

## Filene

| Fil | Hva |
| --- | --- |
| `index.html` | Hele sida |
| `style.css` | Utseendet: farger, skrifter og oppsett |
| `oppsett.js` | Adressen til appen, og alt om salget |
| `script.js` | Fyller inn kjøpet og selgeren fra `oppsett.js` |
| `404.html` | Vises når adressen ikke finnes |
| `bilder/` | Bildene på sida, og `og.jpg` som vises når sida deles |
| `fonts/` | Skriftene, med lisens i `fonts/LISENS.txt` |
| `CNAME` | Domenet GitHub Pages skal svare på |
| `.nojekyll` | Sier til GitHub Pages at filene skal ut som de er |

## Åpne salget

Alt står i `oppsett.js`. Kjøpsknappen vises først når både `pris` og `kjopUrl` er
satt. Fram til da står det «Vær blant de første» nederst på sida, med en knapp som
åpner en ferdig utfylt e-post. Adressen og teksten i e-posten står i `index.html`.

```js
const SALG = {
  pris: 'kr 499',
  frakt: 'Fri frakt i Norge. Sendes innen 2–4 virkedager.',
  kjopUrl: 'https://…', // lenken til betalingen
  vilkarUrl: 'https://…', // kjøpsvilkårene
  selger: { navn: '…', orgnr: '…', adresse: '…', epost: '…' },
}
```

Fyll ut `selger` og `vilkarUrl` før salget åpner. En nettbutikk må si hvem som selger
og hvilke vilkår som gjelder.

## Boksen peker hit

Adressen gehorgame.com står på boksen, og QR-kodene i boksen er lenker hit med koden
etter `#` (`…/#boks=…` og `…/#brett=…`). `oppsett.js` sender dem rett videre til
appen. Koden står etter `#`, så den sendes aldri til noen server.

Den som skriver inn adressen for hånd, finner merkene for App Store og Google Play
under overskrifta, og «Har du boksen? Last ned appen» i bunnteksten. De er bare
tekst til adressene står i `BUTIKKER` i `oppsett.js`. Da blir de lenker.

Flytter appen, endres `APP` i `oppsett.js`.

## Se sida lokalt

```bash
python3 -m http.server 8000
```

Åpne http://localhost:8000.

## Publisering

GitHub Pages publiserer `main` hver gang noe endres. Oppsettet står under
**Settings → Pages**: «Deploy from a branch», `main` og `/ (root)`, med
`gehorgame.com` som eget domene.

Hos domeneleverandøren peker `gehorgame.com` til GitHub Pages med A-oppføringer, og
`www` med en CNAME til `evenlangas.github.io`.

## Bildene

Bildene av folk som spiller, er laget med KI. Det står nederst på sida.

## Rettigheter

Skriftene er utgitt under SIL Open Font License 1.1, se `fonts/LISENS.txt`. Resten av
innholdet, også logoen, tekstene og bildene, er ikke lisensiert for gjenbruk.
