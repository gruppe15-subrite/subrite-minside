# Min side — Subrite

Gruppe 15, PRO203. Nettversjon av Min side, bygget i ren HTML, CSS og JavaScript.
Ingen rammeverk og ingen byggesteg — det kjører rett i nettleseren.

`index.html` (Min side) er ferdig og er ment som mønster. De fire andre sidene
skriver vi selv.

---

## Kom i gang

1. Åpne mappa i VS Code
2. Installer utvidelsen **Live Server**
3. Høyreklikk `index.html` → **Open with Live Server**

**Ikke dobbeltklikk HTML-filene.** Da kjører de på `file://`, og nettleseren nekter
å laste JS-moduler. Du får blank side og en CORS-feil i konsollen.

Sitter du fast med rare data, kjør dette i konsollen (F12) og last på nytt:

```js
localStorage.clear()
```

---

## Struktur

```
index.html            Min side          ← ferdig, bruk den som mønster
familie.html          Familien
fakturaer.html        Fakturaer
innstillinger.html    Innstillinger + bytte kort
hjelp.html            Hjelp

css/base.css          Designsystemet: farger, tekstskala, luft, knapper, kort
js/data.js            Testdata
js/state.js           Leser og skriver tilstanden. Ingen side rører data direkte.
js/ui.js              bekreft(), esc()
js/nav.js             Menyen i toppen og bunnteksten
js/<side>.js          Én fil per side
```

---

## Mønsteret

Se `js/minside.js`. Alle sidene følger samme oppskrift:

1. Importer fra `state.js` og `ui.js`
2. Skriv én `tegn()` som bygger hele sida ut fra tilstanden
3. La klikk endre tilstanden og kalle `tegn()` på nytt

Ikke flikk på enkeltelementer etter en handling. Tegn alt om. Da kan ikke skjermen
komme i utakt med dataene — og ting som «pauset abonnement forsvinner fra tidslinja»
skjer av seg selv, uten egen kode.

**Klikklytteren står på `document`, ikke på knappene.** `tegn()` sletter og bygger
knappene på nytt hver gang, så en lytter festet til en knapp forsvinner ved første
klikk. Lytt på `document` og spør `closest("[data-handling]")` hva som ble truffet.

---

## Regler

**1. Hver side starter med menyen.** De to første linjene i hver sidefil:

```js
import { tegnNav, tegnFot } from "./nav.js";

tegnNav("familie");   // eller fakturaer / innstillinger / hjelp
tegnFot();
```

HTML-en har en tom `<header class="topp">` som `nav.js` fyller. Uten kallet får du
en blank hvit stripe.

**2. `tegnX()` skriver til skjermen. `lagX()` returnerer HTML.**
En `tegn*`-funksjon finner et element og setter `innerHTML`, og returnerer ingenting.
En `lag*`-funksjon returnerer en streng som noen andre limer inn. Bare `tegn*`-funksjoner
skal stå i `tegn()`.

**3. Bruk variablene i `base.css`.** Ingen løse px-verdier eller hex-koder i sidefilene.
Tekststørrelser er `--t-h1` til `--t-mikro`, luft er `--luft-1` til `--luft-5`.
Skriver du `.85rem` i din fil, sklir systemet ut igjen.

**4. Knapper har `--radius-knapp`. Kort har `--radius`.**
Ulik form er det som skiller en knapp fra et kort. Brukertesten vår fant at det var
umulig å se forskjell — det er derfor regelen finnes.

**5. Nye farger skal sjekkes mot WCAG AA.** Minst 4.5:1 mot teksten som ligger oppå.
Bruk webaim.org/resources/contrastchecker, og skriv forholdet i en kommentar slik de
andre fargene i `base.css` har. Dette skal dokumenteres i rapporten.

**6. All brukertekst gjennom `esc()`.**

```js
import { esc } from "./ui.js";
...
<strong>${esc(medlem.navn)}</strong>
```

Så lenge dataene kommer fra `data.js` er det trygt. I det øyeblikket noen skriver
inn et navn selv — «legg til familiemedlem», «endre navn» — går teksten rett inn i
`innerHTML`. Da kan et familiemedlem hete `<img onerror=...>` og kjøre kode hos alle
andre i husstanden. Det er lagret XSS, og det er en linje å unngå.

**7. Endrer du formen på `data.js`, bump versjonen i `NOKKEL`.**

```js
const NOKKEL = "subrite-minside-v2";   // → v3
```

Lagret data i nettleseren følger ikke med når koden endrer seg. Uten bumpen sitter de
fem andre med gamle data og feil som ikke er deres.

**8. Ser det trykkbart ut, skal det være trykkbart.** Brukertesten fant et profilikon
som så ut som en knapp og ikke var det. Da slutter folk å stole på resten av siden.

---

## Hvem eier hva

Én person per fil, så slipper vi merge-konflikter.

| Fil | Ansvarlig |
|---|---|
| `css/base.css` | frontend-ansvarlig — si fra i gruppa før andre endrer her |
| `js/data.js`, `js/state.js`, `js/ui.js`, `js/nav.js` | |
| `index.html` + `js/minside.js` | Ole |
| `familie.html` + `js/familie.js` + `css/familie.css` | |
| `fakturaer.html` + `js/fakturaer.js` + `css/fakturaer.css` | |
| `innstillinger.html` + `js/innstillinger.js` + `css/innstillinger.css` | |
| `hjelp.html` + `js/hjelp.js` + `css/hjelp.css` | |

Sidespesifikk CSS skal i din egen fil, ikke i `base.css`. Lenk begge:

```html
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/familie.css">
```

Legger alle sine regler nederst i `base.css`, treffer vi samme linjer og får konflikt
nesten hver push.

---

## Git

- Én branch per brukerhistorie: `us-13-hjem-tilbakeknapp`
- Commit-meldinger starter med US-nummeret: `US-13: hjem- og tilbakeknapp i navbar`
- `git pull` før du begynner å jobbe, og én gang til før du pusher
- Lag pull request og få én i gruppa til å se over

Branch-reglene håndheves ikke, siden rulesets krever GitHub Team på private repo.
Vi følger dem likevel — git-historikken er dokumentasjon i rapporten, og den skal
vise at koden kan spores tilbake til backloggen.

Får du **«Your push would publish a private email address»**: hent noreply-adressen
din på github.com/settings/emails og kjør

```bash
git config --global user.email "DIN-ID+brukernavn@users.noreply.github.com"
```

---

## Hva som gjenstår

Fra forbedringspunktene etter ekspert-testen (Dokumentasjon 2):

| # | Punkt | Hvor | Status |
|---|---|---|---|
| 1 | Bekreftelse på destruktive handlinger | `ui.js` + hver side | ferdig på Min side |
| 2 | Visuell tilstandsendring etter pause/oppsigelse | hver side | ferdig på Min side |
| 3 | Tilstand for utløpt betalingskort | `minside.js`, `innstillinger.js` | varselet står, skjemaet mangler |
| 4 | Tekst i navigasjonen, ikke bare ikoner | `nav.js` | ferdig |
| 5 | Klikkbare podkast-kort, FAQ og innstillingskort | `hjelp.js`, `innstillinger.js` | ikke påbegynt |
| 6 | Legg til og fjern familiemedlemmer | `familie.js` | ikke påbegynt |

### Fra brukertilbakemeldingen (des. 2026)

Tilbakemeldingen handlet om Figma-prototypen, og nesten alt i den koker ned til fire
systemfeil:

1. **Ingen designsystem** — tekststørrelser og knappeformer om hverandre. *Løst i `base.css`.*
2. **Ingenting har vekt** — advarsler som ikke advarer, like store kort til ulikt viktige ting, mye dødplass. *Delvis løst: luftskalaen finnes, men hver side må bruke den.*
3. **Navigasjonen har ingen modell** — hamburger med ikoner uten tekst, meny som forsvinner på undersider, ingen footer. *Løst i `nav.js`.*
4. **Tekstene er skrevet fra systemets side** — «Delt med» når det er du som betaler, «Betalingsoversikt» om noe som er betalt, invitasjonstekst som leses som phishing. *Løst på Min side. Gjenstår på de andre.*

Egne saker i backloggen, ikke designspørsmål:

- «Inviter på nytt» til Nora fyller inn Idas informasjon
- Antall plasser i bruk stemmer ikke med antall navn
- Hover på tidslinja viser beløp som ikke finnes andre steder
- «Inviter»-knappen er bare trykkbar på plussikonet
- Ingen vei tilbake etter sendt invitasjon
- Nora er 17 og merket «Voksen»
- «Betalingsoversikt» bør hete «Betalingshistorikk»
- FAQ-spørsmålene står åpne, bør kunne åpnes og lukkes

### Kjente svakheter

- Ligger to trekk svært tett i tid *og* på samme side av tidsaksen, kan kortene
  overlappe på smal skjerm. Gjelder ikke med dagens testdata.
- Ingen innlogging. «Logg ut» hører hjemme på Innstillinger når den finnes.