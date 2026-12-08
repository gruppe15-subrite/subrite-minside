/* ============================================================
   state.js — eneste sted som endrer data
   Ingen side skal røre dataene direkte. Bruk funksjonene her.
   ============================================================ */

import { START } from "./data.js";

const NOKKEL = "subrite-minside-v2";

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