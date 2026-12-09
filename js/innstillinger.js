/* ============================================================
   innstillinger.js — Innstillinger
   Dekker US-4, US-17 og forbedringspunkt 3.

   SIKKERHET: kortnummer og CVC leses fra skjemaet, valideres,
   og forlater aldri denne fila. Bare korttype, fire siste og
   utløpsdato sendes videre til state.js.
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { bekreft, beskjed, esc } from "./ui.js";
import {
  hent, oppdaterKort, settNavn, nullstill, kortetUtloperSnart, datoTekst,
} from "./state.js";

/* ---- Validering --------------------------------------------- */

/** Luhn-sjekk: fanger de fleste skrivefeil, ikke om kortet finnes. */
function luhn(nummer) {
  let sum = 0;
  let annenhver = false;

  for (let i = nummer.length - 1; i >= 0; i--) {
    let siffer = Number(nummer[i]);
    if (annenhver) {
      siffer *= 2;
      if (siffer > 9) siffer -= 9;
    }
    sum += siffer;
    annenhver = !annenhver;
  }
  return sum % 10 === 0;
}

function korttype(nummer) {
  if (/^4/.test(nummer))            return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(nummer)) return "Mastercard";
  if (/^3[47]/.test(nummer))        return "American Express";
  return "Betalingskort";
}

/* ---- Tegning ------------------------------------------------- */

function tegnKort() {
  const k = hent().kort;
  const utloper = kortetUtloperSnart();
  const naa = new Date();
  const aar = naa.getFullYear();

  document.getElementById("kort").innerHTML = `
    <div class="kort">
      <h3>Betalingskort</h3>

      <div class="kortvisning ${utloper ? "utgaar" : ""}">
        <span class="korttype">${esc(k.type)}</span>
        <span class="kortnummer">•••• •••• •••• ${esc(k.sisteFire)}</span>
        <span class="kortdato">Utløper ${String(k.utloperManed).padStart(2, "0")}/${String(k.utloperAar).slice(-2)}</span>
      </div>

      ${utloper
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
          <label for="maaned">Måned</label>
          <select id="maaned">
            ${Array.from({ length: 12 }, (_, i) =>
              `<option value="${i + 1}">${String(i + 1).padStart(2, "0")}</option>`).join("")}
          </select>
        </div>
        <div class="felt">
          <label for="aar">År</label>
          <select id="aar">
            ${Array.from({ length: 11 }, (_, i) =>
              `<option value="${aar + i}">${aar + i}</option>`).join("")}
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

      <p class="mikro">Vi lagrer aldri hele kortnummeret eller CVC — bare korttype,
        de fire siste sifrene og utløpsdatoen.</p>
    </div>`;
}

function tegnProfil() {
  document.getElementById("profil").innerHTML = `
    <div class="kort">
      <h3>Navnet ditt</h3>
      <p class="liten">Dette vises i hilsenen og i familieoversikten.</p>
      <div class="felt">
        <label for="navn">Navn</label>
        <input id="navn" type="text" value="${esc(hent().bruker.navn)}">
        <span class="feil" id="navn-feil"></span>
      </div>
      <div class="knapperad">
        <button class="knapp-sekundar" data-handling="lagre-navn">Lagre navnet</button>
      </div>
    </div>`;
}

function tegnPrototype() {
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

function tegn() {
  tegnKort();
  tegnProfil();
  tegnPrototype();
}

/* ---- Handlinger ---------------------------------------------- */

document.addEventListener("click", async (e) => {
  const knapp = e.target.closest("[data-handling]");
  if (!knapp) return;
  const handling = knapp.dataset.handling;

  if (handling === "lagre-kort") {
    const rent = document.getElementById("nummer").value.replace(/\s/g, "");
    const cvc = document.getElementById("cvc").value.trim();
    const maaned = Number(document.getElementById("maaned").value);
    const aar = Number(document.getElementById("aar").value);

    const nummerFeil = document.getElementById("nummer-feil");
    const datoFeil = document.getElementById("dato-feil");
    nummerFeil.textContent = "";
    datoFeil.textContent = "";

    if (!/^\d{13,19}$/.test(rent)) {
      nummerFeil.textContent = "Kortnummer er mellom 13 og 19 siffer.";
      return;
    }
    if (!luhn(rent)) {
      nummerFeil.textContent = "Nummeret ser ikke riktig ut. Sjekk sifrene en gang til.";
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      datoFeil.textContent = "CVC er de tre sifrene på baksiden av kortet.";
      return;
    }
    if (new Date(aar, maaned, 0) < new Date()) {
      datoFeil.textContent = "Utløpsdatoen har allerede passert.";
      return;
    }

    // Her stopper kortnummeret og CVC. Bare de fire linjene under lagres.
    oppdaterKort({
      type: korttype(rent),
      sisteFire: rent.slice(-4),
      utloperManed: maaned,
      utloperAar: aar,
    });

    beskjed("Kortet er oppdatert.");
    tegn();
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
    tegnNav("innstillinger");
    tegn();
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
    tegnNav("innstillinger");
    tegn();
  }
});

tegnNav("innstillinger");
tegnFot();
tegn();