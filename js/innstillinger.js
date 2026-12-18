/* ============================================================
   innstillinger.js — Innstillinger
   Dekker US-4, US-17 og forbedringspunkt 3.

   SIKKERHET: kortnummer og CVC leses fra skjemaet, valideres,
   og forlater aldri denne fila. Bare korttype, fire siste og
   utløpsdato sendes videre til state.js.

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo valideringen av kortskjemaet, blant annet
   Luhn-algoritmen, for å fange tastefeil før skjemaet godtas.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { bekreft, beskjed, tryggTekst } from "./ui.js";
import {
  hent, oppdaterKort, settNavn, nullstill, kortetUtløperSnart, datoMedOrd,
} from "./state.js";

/* ---- Validering --------------------------------------------- */

/* KI genererte Luhn-algoritmen under, fordi ingen av oss kunne den fra før.
   Jeg ba om en forklaring linje for linje før jeg skrev den inn. */
/**
 * Sjekker at det siste sifferet (kontrollsifferet) stemmer med resten.
 * Bruker Luhn-algoritmen, som alle betalingskort følger. Fanger de fleste
 * skrivefeil, men sier ikke om kortet faktisk finnes.
 */
function harGyldigKontrollsiffer(nummer) {
  let sum = 0;
  let annenhver = false;

  for (let posisjon = nummer.length - 1; posisjon >= 0; posisjon--) {
    let siffer = Number(nummer[posisjon]);
    if (annenhver) {
      siffer *= 2;
      if (siffer > 9) siffer -= 9;
    }
    sum += siffer;
    annenhver = !annenhver;
  }
  return sum % 10 === 0;
}

/**
 * Finner kortselskapet ut fra de første sifrene i kortnummeret.
 * ^ betyr «begynner med», [1-5] betyr «ett siffer fra 1 til 5».
 */

// Begynner med 4
const VISA = /^4/;

// Begynner med 51–55 eller 22–27
const MASTERCARD = /^(5[1-5]|2[2-7])/;

// Begynner med 34 eller 37
const AMERICAN_EXPRESS = /^3[47]/;

function korttype(nummer) {
  if (VISA.test(nummer)) {
    return "Visa";
  }
  if (MASTERCARD.test(nummer)) {
    return "Mastercard";
  }
  if (AMERICAN_EXPRESS.test(nummer)) {
    return "American Express";
  }
  return "Betalingskort";
}

/* ---- Vise innhold --------------------------------------------- */

function visBetalingskort() {
  const kort = hent().kort;
  const utløper = kortetUtløperSnart();
  const nå = new Date();
  const år = nå.getFullYear();

  document.getElementById("kort").innerHTML = `
    <div class="kort">
      <h3>Betalingskort</h3>

      <div class="kortvisning ${utløper ? "utgår" : ""}">
        <span class="korttype">${tryggTekst(kort.type)}</span>
        <span class="kortnummer">•••• •••• •••• ${tryggTekst(kort.sisteFire)}</span>
        <span class="kortdato">Utløper ${String(kort.utløperMåned).padStart(2, "0")}/${String(kort.utløperÅr).slice(-2)}</span>
      </div>

      ${utløper
        ? `<p class="liten advarsel">Kortet utløper før neste trekk. Oppdater det nå,
             ellers mislykkes trekket og abonnementene stopper.</p>`
        : `<p class="liten">Kortet er gyldig fram til neste trekk.</p>`}

        <h3 class="innst-skille">Bytt kort</h3>

      <div class="felt">
        <label for="nummer">Kortnummer</label>
        <input id="nummer" type="text" inputmode="numeric" autocomplete="cc-number"
               placeholder="0000 0000 0000 0000">
        <span class="feil" id="nummer-feil"></span>
      </div>

      <div class="feltrad">
        <div class="felt">
          <label for="måned">Måned</label>
          <select id="måned">
            ${Array.from({ length: 12 }, (_, indeks) =>
              `<option value="${indeks + 1}">${String(indeks + 1).padStart(2, "0")}</option>`).join("")}
          </select>
        </div>
        <div class="felt">
          <label for="år">År</label>
          <select id="år">
            ${Array.from({ length: 11 }, (_, indeks) =>
              `<option value="${år + indeks}">${år + indeks}</option>`).join("")}
          </select>
        </div>
        <div class="felt">
          <label for="cvc">CVC</label>
          <input id="cvc" type="text" inputmode="numeric" autocomplete="cc-csc"
                 maxlength="4" placeholder="123">
        </div>
      </div>
      <span class="feil" id="dato-feil"></span>

      <div class="knapperad">
        <button class="knapp" data-handling="lagre-kort">Lagre kortet</button>
      </div>

      <p class="mikro">Vi lagrer aldri hele kortnummeret eller CVC. Kun korttype,
        de fire siste sifrene og utløpsdatoen.</p>
    </div>`;
}

function visProfil() {
  document.getElementById("profil").innerHTML = `
    <div class="kort">
      <h3>Navnet ditt</h3>
      <p class="liten">Dette vises i hilsenen og i familieoversikten.</p>
      <div class="felt">
        <label for="navn">Navn</label>
        <input id="navn" type="text" value="${tryggTekst(hent().bruker.navn)}">
        <span class="feil" id="navn-feil"></span>
      </div>
      <div class="knapperad">
        <button class="knapp-sekundar" data-handling="lagre-navn">Lagre navnet</button>
      </div>
    </div>`;
}

function visNullstilling() {
  document.getElementById("prototype").innerHTML = `
    <div class="kort">
      <h3>Nullstill prototypen</h3>
      <p class="liten">Setter alle data tilbake til utgangspunktet. Nyttig mellom
        brukertester, så neste person starter likt.</p>
      <div class="knapperad">
        <button class="knapp-fare" data-handling="nullstill">Nullstill alt</button>
      </div>
    </div>`;
}

function visInnstillinger() {
  visBetalingskort();
  visProfil();
  visNullstilling();
}

/* ---- Handlinger ---------------------------------------------- */

document.addEventListener("click", async (hendelse) => {
  const knapp = hendelse.target.closest("[data-handling]");
  if (!knapp) return;
  const handling = knapp.dataset.handling;

  if (handling === "lagre-kort") {
    const kortnummer = document.getElementById("nummer").value.replace(/\s/g, "");
    const cvc = document.getElementById("cvc").value.trim();
    const måned = Number(document.getElementById("måned").value);
    const år = Number(document.getElementById("år").value);

    const nummerFeil = document.getElementById("nummer-feil");
    const datoFeil = document.getElementById("dato-feil");
    nummerFeil.textContent = "";
    datoFeil.textContent = "";

    if (!/^\d{13,19}$/.test(kortnummer)) {
      nummerFeil.textContent = "Kortnummer er mellom 13 og 19 siffer.";
      return;
    }
    if (!harGyldigKontrollsiffer(kortnummer)) {
      nummerFeil.textContent = "Nummeret ser ikke riktig ut. Sjekk sifrene en gang til.";
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      datoFeil.textContent = "CVC er de tre sifrene på baksiden av kortet.";
      return;
    }
    /* KI foreslo new Date(år, måned, 0) for å få siste dag i utløpsmåneden:
       måneden er 1-indeksert her, og dag 0 gir siste dag i måneden før. */
    if (new Date(år, måned, 0) < new Date()) {
      datoFeil.textContent = "Utløpsdatoen har allerede passert.";
      return;
    }

    // Her stopper kortnummeret og CVC. Bare de fire linjene under lagres.
    oppdaterKort({
      type: korttype(kortnummer),
      sisteFire: kortnummer.slice(-4),
      utløperMåned: måned,
      utløperÅr: år,
    });
    beskjed("Kortet er oppdatert.");
    visInnstillinger();
  }

  if (handling === "lagre-navn") {
    const felt = document.getElementById("navn");
    const feil = document.getElementById("navn-feil");
    const navn = felt.value.trim();

    if (!navn) {
      feil.textContent = "Navnet kan ikke være tomt.";
      felt.focus();
      return;
    }
    settNavn(navn);
    beskjed("Navnet er lagret.");
    visMeny("innstillinger");
    visInnstillinger();
  }

  if (handling === "nullstill") {
    const ja = await bekreft({
      tittel: "Nullstille prototypen?",
      tekst: "Alle endringer forsvinner, og dataene settes tilbake til utgangspunktet.",
      bekreftTekst: "Ja, nullstill",
      fare: true,
    });
    if (!ja) return;

    nullstill();
    beskjed("Prototypen er nullstilt.");
    visMeny("innstillinger");
    visInnstillinger();
  }
});

visMeny("innstillinger");
visFooter();
visInnstillinger();