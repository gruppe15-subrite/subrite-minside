/* ============================================================
   state.js — eneste sted som endrer data
   Ingen side skal røre dataene direkte. Bruk funksjonene her.

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo å samle all endring av data ett sted, slik at
   sidene ikke skriver til dataene hver for seg.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

import { START } from "./data.js";

const NØKKEL = "subrite-minside-v6";
const FARGER = ["#a8174b", "#5b3fa8", "#9c5410", "#2f7d4f", "#9c2a8c"];

function les() {
  try {
    return JSON.parse(localStorage.getItem(NØKKEL)) ?? structuredClone(START);
  } catch {
    return structuredClone(START);     // privat nettlesing nekter localStorage
  }
}

function skriv(data) {
  try {
    localStorage.setItem(NØKKEL, JSON.stringify(data));
  } catch { /* ingen lagring, men sida virker */ }
}

let data = les();

export function hent() {
  return data;
}

export function nullstill() {
  data = structuredClone(START);
  skriv(data);
}

/* ---- Formatering --------------------------------------------- */

export function kr(tall) {
  return tall.toLocaleString("no-NO") + " kr";
}

export function datoMedOrd(dato) {
  return dato.toLocaleDateString("no-NO", { day: "numeric", month: "long" });
}

export function datoMedTall(dato) {
  return dato.toLocaleDateString("no-NO", { day: "2-digit", month: "2-digit" });
}

/* ---- Medlemskapet --------------------------------------------- */

export function nesteTrekk() {
  const nå = new Date();
  const trekk = new Date(nå.getFullYear(), nå.getMonth(), data.medlemskap.trekkdag);
  if (trekk <= nå) trekk.setMonth(trekk.getMonth() + 1);   // allerede passert: neste måned
  return trekk;
}

export function aktivTil() {
  return new Date(data.medlemskap.aktivTil);
}

export function settMedlemskap(status) {
  data.medlemskap.status = status;
  skriv(data);
}

/* ---- Kortet ---------------------------------------------------- */

/** Siste dag kortet er gyldig. 11/2026 betyr ut november. */
export function kortGyldigTil() {
  const kort = data.kort;
  return new Date(kort.utløperÅr, kort.utløperMåned, 0);
}

export function kortetUtløperSnart() {
  return kortGyldigTil() < nesteTrekk();
}

/**
 * Lagrer kortet. Legg merke til hva som IKKE kommer inn hit:
 * kortnummeret og CVC. Bare type, fire siste og utløpsdato.
 */
export function oppdaterKort({ type, sisteFire, utløperMåned, utløperÅr }) {
  data.kort = { type, sisteFire, utløperMåned, utløperÅr };
  skriv(data);
}

/* ---- Spørsmål og svar ------------------------------------------ */

/**
 * Spørsmålene endres aldri av brukeren. Mangler de i lagrede data
 * (lagret før de ble lagt til), brukes startdataene.
 */
export function spørsmål() {
  return data.spørsmål ?? START.spørsmål;
}

/* ---- Fakturaer -------------------------------------------------- */

/** Alle fakturaene, nyeste først */
export function fakturaer() {
  const kopi = [...data.fakturaer];   // sort() endrer lista, så vi sorterer en kopi
  return kopi.sort((faktura1, faktura2) => faktura2.dato.localeCompare(faktura1.dato));
}

export function ubetalte() {
  return data.fakturaer.filter((faktura) => faktura.status === "ubetalt");
}

export function betal(id) {
  const faktura = data.fakturaer.find((faktura) => faktura.id === id);
  if (!faktura || faktura.status === "betalt") return;
  faktura.status = "betalt";
  skriv(data);
}

export function betaltIÅr() {
  const iÅr = String(new Date().getFullYear());
  let sum = 0;

  for (const faktura of data.fakturaer) {
    if (faktura.status === "betalt" && faktura.dato.startsWith(iÅr)) {
      sum += faktura.beløp;
    }
  }
  return sum;
}

/* ---- Familien ---------------------------------------------------- */

/** Bekreftede medlemmer. Inviterte som ikke har svart teller ikke som brukt. */
export function bruktePlasser() {
  return data.familie.medlemmer.filter((medlem) => !medlem.venter).length;
}

export function ventende() {
  return data.familie.medlemmer.filter((medlem) => medlem.venter);
}

/** En ubesvart invitasjon holder av plassen, så man ikke kan overbooke. */
export function ledigePlasser() {
  return data.familie.plasser - data.familie.medlemmer.length;
}

export function leggTilMedlem(navn) {
  if (ledigePlasser() < 1) return false;

  data.familie.medlemmer.push({
    id: "m" + Date.now(),
    navn: navn.trim(),
    farge: FARGER[data.familie.medlemmer.length % FARGER.length],
    venter: true,
  });
  skriv(data);
  return true;
}

export function fjernMedlem(id) {
  const medlem = data.familie.medlemmer.find((medlem) => medlem.id === id);
  if (!medlem || medlem.eier) return;

  data.familie.medlemmer = data.familie.medlemmer.filter((medlem) => medlem.id !== id);
  skriv(data);
}

/* ---- Profil -------------------------------------------------------- */

export function settNavn(navn) {
  const rent = navn.trim();
  data.bruker.navn = rent;
  const eier = data.familie.medlemmer.find((medlem) => medlem.eier);
  if (eier) eier.navn = rent;      // eieren og brukeren er samme person
  skriv(data);
}