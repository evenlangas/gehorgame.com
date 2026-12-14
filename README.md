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
| `oppsett.js` | Adressen til appen, skjemaet for interesse, og alt om salget |
| `script.js` | Fyller inn interessen, kjøpet og selgeren fra `oppsett.js` |
| `404.html` | Vises når adressen ikke finnes |
| `bilder/` | Bildene og filmen på sida, og `og.jpg` som vises når sida deles |
| `film/` | Kilden til filmen, og skriptet som lager den |
| `fonts/` | Skriftene, med lisens i `fonts/LISENS.txt` |
| `CNAME` | Domenet GitHub Pages skal svare på |
| `.nojekyll` | Sier til GitHub Pages at filene skal ut som de er |

## Før salget åpner: meld interesse

Knappen «Få 30 % rabatt» står i toppen, nederst på sida og fast nederst på
skjermen på mobil. Den åpner skjemaet hos Tally i et vindu over sida når ID-en til
skjemaet står i `INTERESSE` i `oppsett.js`:

```js
const INTERESSE = {
  tally: 'wABC12', // det som står etter tally.so/r/ i adressen til skjemaet
}
```

Uten ID-en åpner knappen en ferdig utfylt e-post. Adressen og teksten i e-posten står
i `index.html`. Ingenting lastes fra Tally før noen trykker på knappen.

## Åpne salget

Resten står også i `oppsett.js`. Kjøpsknappen vises først når både `pris` og `kjopUrl`
er satt, og tar da plassen til «Få 30 % rabatt» alle tre stedene.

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

Den som skriver inn adressen for hånd, finner «Har du boksen? Last ned appen» i
bunnteksten. Navnene på butikkene er bare tekst til adressene står i `BUTIKKER` i
`oppsett.js`. Da blir de lenker.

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

GitHub Pages lar nettlesere gjemme filene i ti minutter. For at ingen skal få ny
`index.html` med gammel stil eller gammelt skript, har lenkene til `style.css`,
`oppsett.js` og `script.js` et versjonsnummer (`?v=…`) i `index.html` og `404.html`.
Endres noen av de filene, må nummeret endres i samme commit, for eksempel til dato og
klokkeslett.

## Filmen

Den lydløse filmen under toppen viser en runde med «Down Under» fra planken «To
generasjoner», én ting om gangen: ruta velges i appen, sangen spilles, koblingen
finnes, laget roper fargen, svaret kommer og brikken legges. Når ruta er valgt,
dempes bordet rundt den, og «LAND, 3 POENG» spretter inn under ruta med samme gule
ekko som ropet og svaret. Så kommer «Snu telefonen.», og telefonen snus med
skjermen ned, for det er det som starter sangen. Mens sangen spilles, er tittelen
uskarp til laget kjenner den igjen, for ingen vet hva som spilles. Så kommer fem linjer om
spillet, og til slutt logofilmen. Hver tekst i runden står i minst 2,5 sekunder, og
det teksten handler om, kommer ett sekund etter teksten, så øynene rekker å flytte
seg. Unntaket er «Sangen spilles.», som går rett før sangen kommer, så det er én ting
å se på om gangen. Filmen går i takt, 120 slag i minuttet: delene klippes rett over i hverandre på
et slag, og tekstene spretter inn på et slag.

Filmen ser ut som logofilmen den slutter med. Kantene er mørkere, hvert klipp lander
med et lysglimt og et lite dytt, og overskriftene kommer inn ord for ord. Der noe
skjer, brer det seg ringer ut der ruta trykkes. Rundt ropet «GUL!» og svaret «AUSTRALIA!» brer det
seg gule konturer ut, som rundt G-nøkkelen i logofilmen. Sangen som spilles,
står som sangen i eksempelet på sida: tittelen, artisten under og G-nøkkelen som slår
hvert sekund med et gult ekko, samme puls som `logo/gehor-g-nokkel-puls.svg` i
Gehør-repoet.

Kornet ligger bare i bakgrunnen, som i designet: over blekket og lysbåndene bak «Finn
koblingen» og bak linjene om spillet, og i logofilmen. Tekst og klipp
står rene over det. Kornet står stille. Korn som skifter fra bilde til bilde, blir
glattet bort når filmen pakkes, og gjør bare fila større.

Filmen er satt sammen i `film/film.html`. Der ruta velges, er brettet fra designet
og en planke tegnet etter designet lagt på et bord med brikkene og en mobil med
appen. To klipp er laget med KI: vennegjengen i «Sangen spilles», og hånda som legger
den røde brikken på Land 3. Klippene ligger ikke her, men i Gehør-repoet
(`evenlangas/gehor`, mappa `film/`). «Legg brikken» klippes rett
inn der hånda holder brikken over brettet, og brikken lander halvannet sekund etter,
på et slag. Et sekund senere går filmen videre. Etter brikken spretter fem linjer om
spillet inn, én hvert sekund, og et sekund etter den siste går filmen videre. Bak dem, og bak
«Finn koblingen», ligger to brede, mørke lysbånd som går fra kant til kant og bølger
tydelig, uten takt. De er tegnet som lysbåndene i designet. «Finn koblingen» har ingen
overskrift: sangen fra «Sangen spilles» flytter seg opp øverst på ett slag, og under den
kommer én melding om gangen: «Hvilket land skal vi frem til?», «Kan du svaret?» og
«Rop lagfargen!». Hver melding går et kvart sekund før den neste kommer, så det synes
at den bytter. Så roper laget «GUL!» over hele bildet, og så kommer svaret,
«AUSTRALIA!», like stort. Teksten står rett på lysbåndene, uten kort. Brikken i
klippet er rød, selv om laget roper gul.

De siste ni og et halvt sekundene er den enkle logofilmen, hel: G-nøkkelen tegnes i
én strek og blir til logoen, med slagordet under, uten «Musikkquiz i en boks». Den fulle logofilmen har også
lysbånd, plater og plakater imellom, og en lysring rundt logoen. De er ikke med her.
Linjene om spillet går ut og bildet toner til svart før den, og den starter på et
slag. Den har sine egne tider, og tekstene i den står kortere enn tekstene i runden.
Logofilmen ligger heller ikke her. Skriptet tegner den bilde for bilde fra
`logo/gehor-logofilm.html` i Gehør-repoet, i formatet `#nett` (1080 × 1350) og
varianten `enkel-utenring`. Endres logofilmen der, må filmen lages på nytt her. Har
den fått en annen lengde, stopper skriptet og ber deg rette `LOGO` i `film/film.html`.

Filmen hentes først når den er på skjermen.
Åpne `film/film.html` via den lokale tjeneren for å se den (klippene vises først
når skriptet har kjørt én gang), og lag fila på nytt
slik (krever Playwright med Chromium, og ffmpeg). Skriptet henter klippene og
logofilmen fra Gehør-repoet, som det venter å finne ved siden av dette, og legger
dem i `film/klipp/`. Den mappa sjekkes ikke inn.

```bash
node film/lag-film.mjs
GEHOR=/sti/til/gehor node film/lag-film.mjs   # hvis Gehør-repoet ligger et annet sted
ARBEIDERE=2 node film/lag-film.mjs             # færre faner, hvis maskina har lite minne
```

Skriptet tegner bildene i flere faner samtidig, opptil fire. Klippene og bildene av
logofilmen gjemmes i `film/klipp/` sammen med et fingeravtrykk av kilden, og lages
bare på nytt når kilden er endret.

## Bildene

Bildene av folk som spiller, er laget med KI. Det står nederst på sida.

## Rettigheter

Skriftene er utgitt under SIL Open Font License 1.1, se `fonts/LISENS.txt`. Resten av
innholdet, også logoen, tekstene og bildene, er ikke lisensiert for gjenbruk.
