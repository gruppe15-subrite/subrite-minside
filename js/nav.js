/* ============================================================
   nav.js — topplinje, sidemeny og bunntekst, like på alle sidene
   Hver side kaller tegnNav("oversikt") og tegnFot().
   ============================================================ */

import { hent, ubetalte } from "./state.js";

const SIDER = [
  { id: "oversikt",      tekst: "Oversikt",                fil: "index.html" },
  { id: "abonnement",    tekst: "Abonnement",              fil: "abonnement.html" },
  { id: "fakturaer",     tekst: "Betaling og fakturaer",   fil: "fakturaer.html", teller: true },
  { id: "familie",       tekst: "Familie",                 fil: "familie.html" },
  { id: "lagret",        tekst: "Lagret innhold",          fil: "lagret.html" },
  { id: "hjelp",         tekst: "Spørsmål og svar",        fil: "hjelp.html" },
  { id: "innstillinger", tekst: "Profil og innstillinger", fil: "innstillinger.html" },
];

export function tegnNav(aktivSide) {
  const s = hent();
  const antall = ubetalte().length;

  const topp = document.querySelector(".topp");
  if (topp) {
    topp.innerHTML = `
      <span class="skapernavn">${s.skaper.navn}</span>
      <span class="toppskille">/</span>
      <span class="sidetittel">Min side</span>
      <a class="profil" href="innstillinger.html"
         aria-label="Profil og innstillinger">${s.bruker.navn[0].toUpperCase()}</a>`;
  }

  const meny = document.querySelector(".sidemeny");
  if (meny) {
    meny.innerHTML = SIDER.map((side) => `
      <a href="${side.fil}"${side.id === aktivSide ? ' aria-current="page"' : ""}>
        <span>${side.tekst}</span>
        ${side.teller && antall
          ? `<span class="teller" aria-label="${antall} ubetalt">${antall}</span>`
          : ""}
      </a>`).join("");
  }
}

export function tegnFot() {
  const s = hent();
  const fot = document.createElement("footer");
  fot.className = "fot";
  fot.innerHTML = `
    <div class="fotinnhold">
      <span>${s.skaper.selskap}</span>
      <span>Org.nr. ${s.skaper.orgnr}</span>
      <span>Levert av Subrite</span>
      <span class="fotlenker">
        <a href="hjelp.html">Spørsmål og svar</a>
        <a href="hjelp.html">Kundeservice</a>
        <a href="hjelp.html">Personvern</a>
      </span>
    </div>`;
  document.body.appendChild(fot);
}