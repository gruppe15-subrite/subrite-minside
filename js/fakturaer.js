/* ============================================================
   fakturaer.js — Betaling og fakturaer
   Viser alle fakturaene, nyeste først. Ubetalte kan betales
   herfra (i prototypen settes de bare til «betalt»).
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { bekreft, beskjed } from "./ui.js";
import { fakturaer, betal, betaltIÅr, kr } from "./state.js";

/* ---- Små hjelpere -------------------------------------------- */

/** "2026-12-01" → "1. desember 2026" */
function fakturaDato(dato) {
  return new Date(dato).toLocaleDateString("no-NO", {
    day: "numeric", month: "long", year: "numeric",
  });
}

/** Grønn «Betalt» eller rød «Ikke betalt» */
function statusMerke(status) {
  return status === "betalt"
    ? `<span class="lapp aktiv">Betalt</span>`
    : `<span class="lapp utløpt">Ikke betalt</span>`;
}

/** Betal-knapp, bare for ubetalte fakturaer */
function betalKnapp(faktura) {
  if (faktura.status === "betalt") return "";
  return `
    <div class="knapperad">
      <button class="knapp" data-betal="${faktura.id}">Betal ${kr(faktura.beløp)}</button>
    </div>`;
}

/** Ett kort i lista: beløp, dato, status og eventuelt betal-knapp */
function fakturaKort(faktura) {
  return `
    <article class="kort">
      <div class="rad">
        <span class="vokse">
          <strong class="navn">${kr(faktura.beløp)}</strong>
          <span class="pris">Faktura ${fakturaDato(faktura.dato)}</span>
        </span>
        ${statusMerke(faktura.status)}
      </div>
      ${betalKnapp(faktura)}
    </article>`;
}

const INGEN_FAKTURAER = `
  <div class="kort">
    <h3>Ingen fakturaer ennå</h3>
    <p class="liten">Fakturaene dine dukker opp her når det første trekket er gjort.</p>
  </div>`;

/* ---- Hele sida ----------------------------------------------- */

function visFakturaer() {
  const liste = fakturaer();

  document.getElementById("betalt-i-år").textContent =
    `Du har betalt ${kr(betaltIÅr())} så langt i år.`;

  document.getElementById("fakturaliste").innerHTML = liste.length
    ? liste.map(fakturaKort).join("")
    : INGEN_FAKTURAER;
}

/* ---- Handlinger ---------------------------------------------- */

/** Spør først, betaler, og oppdaterer lista og telleren i menyen */
async function betalFaktura(id) {
  const faktura = fakturaer().find((faktura) => faktura.id === id);

  const ja = await bekreft({
    tittel: `Betale ${kr(faktura.beløp)}?`,
    tekst: `Fakturaen fra ${fakturaDato(faktura.dato)} trekkes fra kortet ditt.`,
    bekreftTekst: "Ja, betal",
    avbrytTekst: "Avbryt",
  });
  if (!ja) return;

  betal(faktura.id);
  visFakturaer();
  visMeny("fakturaer");
  beskjed("Fakturaen er betalt.");
}

document.getElementById("fakturaliste").addEventListener("click", (hendelse) => {
  const knapp = hendelse.target.closest("[data-betal]");
  if (knapp) betalFaktura(knapp.dataset.betal);
});

/* ---- Start --------------------------------------------------- */

visMeny("fakturaer");
visFooter();
visFakturaer();
