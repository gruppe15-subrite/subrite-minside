/* ============================================================
   state.js — eneste sted som endrer data
   Ingen side skal røre dataene direkte. Bruk funksjonene her.
   ============================================================ */

import { START } from "./data.js";

const NOKKEL = "subrite-minside-v4";
const FARGER = ["#a8174b", "#5b3fa8", "#9c5410", "#2f7d4f", "#9c2a8c"];

function les() {
  try {
    return JSON.parse(localStorage.getItem(NOKKEL)) ?? structuredClone(START);
  } catch {
    return structuredClone(START);     // privat nettlesing nekter localStorage
  }
}

function skriv(data) {
  try {
    localStorage.setItem(NOKKEL, JSON.stringify(data));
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

export function datoTekst(d) {
  return d.toLocaleDateString("no-NO", { day: "numeric", month: "long" });
}

export function kortDato(d) {
  return d.toLocaleDateString("no-NO", { day: "2-digit", month: "2-digit" });
}

/* ---- Medlemskapet --------------------------------------------- */

export function nesteTrekk() {
  const naa = new Date();
  const d = new Date(naa.getFullYear(), naa.getMonth(), data.medlemskap.trekkdag);
  if (d <= naa) d.setMonth(d.getMonth() + 1);
  return d;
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
  const k = data.kort;
  return new Date(k.utloperAar, k.utloperManed, 0);
}

export function kortetUtloperSnart() {
  return kortGyldigTil() < nesteTrekk();
}

/**
 * Lagrer kortet. Legg merke til hva som IKKE kommer inn hit:
 * kortnummeret og CVC. Bare type, fire siste og utløpsdato.
 */
export function oppdaterKort({ type, sisteFire, utloperManed, utloperAar }) {
  data.kort = { type, sisteFire, utloperManed, utloperAar };
  skriv(data);
}

/* ---- Fakturaer -------------------------------------------------- */

export function fakturaer() {
  return [...data.fakturaer].sort((a, b) => b.dato.localeCompare(a.dato));
}

export function ubetalte() {
  return data.fakturaer.filter((f) => f.status === "ubetalt");
}

export function betal(id) {
  const f = data.fakturaer.find((x) => x.id === id);
  if (!f || f.status === "betalt") return;
  f.status = "betalt";
  skriv(data);
}

export function betaltIAar() {
  const aar = String(new Date().getFullYear());
  return data.fakturaer
    .filter((f) => f.status === "betalt" && f.dato.startsWith(aar))
    .reduce((sum, f) => sum + f.belop, 0);
}

/* ---- Familien ---------------------------------------------------- */

/** Bekreftede medlemmer. Inviterte som ikke har svart teller ikke som brukt. */
export function brukteePlasser() {
  return data.familie.medlemmer.filter((m) => !m.venter).length;
}

export function ventende() {
  return data.familie.medlemmer.filter((m) => m.venter);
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
  const m = data.familie.medlemmer.find((x) => x.id === id);
  if (!m || m.eier) return;

  data.familie.medlemmer = data.familie.medlemmer.filter((x) => x.id !== id);
  skriv(data);
}

/* ---- Profil -------------------------------------------------------- */

export function settNavn(navn) {
  const rent = navn.trim();
  data.bruker.navn = rent;
  const eier = data.familie.medlemmer.find((m) => m.eier);
  if (eier) eier.navn = rent;      // eieren og brukeren er samme person
  skriv(data);
}