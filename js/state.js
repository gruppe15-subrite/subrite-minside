/* ============================================================
   state.js — eneste sted som endrer data
   Ingen side skal røre dataene direkte. Bruk funksjonene her.
   ============================================================ */

import { START } from "./data.js";
const FARGER = ["#0f5c57", "#5b3fa8", "#9c5410", "#9c2a8c", "#b31e45", "#2f7d4f"];
const NOKKEL = "subrite-minside-v3";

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

export function settStatus(id, status) {
  const abo = data.abonnementer.find((a) => a.id === id);
  if (!abo) return;
  abo.status = status;
  skriv(data);
}

export function nullstill() {
  data = structuredClone(START);
  skriv(data);
}

export function nesteTrekkdato(trekkdag) {
  const naa = new Date();
  const dato = new Date(naa.getFullYear(), naa.getMonth(), trekkdag);
  if (dato <= naa) dato.setMonth(dato.getMonth() + 1);
  return dato;
}

export function datoTekst(d) {
  return d.toLocaleDateString("no-NO", { day: "numeric", month: "long" });
}

export function kommendeTrekk(antall = 3) {
  return data.abonnementer
    .filter((a) => a.status === "aktiv")
    .map((a) => ({ ...a, dato: nesteTrekkdato(a.trekkdag) }))
    .sort((a, b) => a.dato - b.dato)
    .slice(0, antall);
}

export function maanedssum() {
  return data.abonnementer
    .filter((a) => a.status === "aktiv")
    .reduce((sum, a) => sum + a.pris, 0);
}

export function aarssum() {
  return maanedssum() * 12;
}

export function kr(tall) {
  return tall.toLocaleString("no-NO") + " kr";
}

export function kortetUtloperSnart() {
  const k = data.kort;
  const sisteGyldige = new Date(k.utloperAar, k.utloperManed, 0);
  const neste = kommendeTrekk(1)[0];
  return neste ? sisteGyldige < neste.dato : false;
}

/**Hva denne personen har tilgang til, utledet av abonnementene */
export function tilgangFor(navn) {
  return data.abonnementer
    .filter((a) => a.status != "oppsagt" && a.deltMed.includes(navn))
    .map((a) => a.navn)    
}

export function ledigePlasser() {
  return data.familie.plasser - data.familie.medlemmer.length; 
}

export function leggTilMedlem(navn) {
  const fam = data.familie; 
  if (ledigePlasser() < 1) return false; 

  fam.medlemmer.push({
    id: "m" + Date.now(),
    navn: navn.trim(),
    farge: FARGER[fam.medlemmer.length % FARGER.length],
    venter: true, 
  }); 
  skriv(data); 
  return true; 
}

export function fjernMedlem(id) {
  const fam = data.familie; 
  const m = fam.medlemmer.find((x) => x.id !== id); 
  if (!m || m.eier) return; 

  fam.medlemmer = fam.medlemmer.filter((x) => x.id !== id); 

  // ta dem ut av abonnementene også, ellers peker deltMed på noen som er borte 
  data.abonnementer.forEach((a) => {
    a.deltMed = a.deltMed.filter((n) => n !== m.navn);
  });

  skriv(data);
}

/**
 * Lagrer kortet. Legg merke til hva som IKKE kommer inn hit:
 * kortnummeret og CVC. Bare type, fire siste og utløpsdato.
 */
export function oppdaterKort({ type, sisteFire, utloperManed, utloperAar }) {
  data.kort = { type, sisteFire, utloperManed, utloperAar };
  skriv(data);
}

export function settNavn(navn) {
  const rent = navn.trim();
  data.bruker.navn = rent;
  const eier = data.familie.medlemmer.find((m) => m.eier);
  if (eier) eier.navn = rent;      // eieren og brukeren er samme person
  skriv(data);
}