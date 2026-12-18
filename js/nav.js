/* ============================================================
   nav.js — topplinje, sidemeny og bunntekst, like på alle sidene
   Hver side kaller visMeny("oversikt") og visFooter().

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo å bygge meny og bunntekst fra én fil, for at de
   sju sidene ikke skal komme ut av takt.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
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

/**
 * Fyller topplinja og sidemenyen. aktivSide er id-en fra SIDER over,
 * og den siden blir markert i menyen. Kall den på nytt når noe i
 * menyen kan ha endret seg (navn, antall ubetalte fakturaer).
 */
export function visMeny(aktivSide) {
  const data = hent();
  const antall = ubetalte().length;

  const topp = document.querySelector(".topp");
  if (topp) {
    topp.innerHTML = `
      <span class="skapernavn">${data.skaper.navn}</span>
      <span class="toppskille">/</span>
      <span class="sidetittel">Min side</span>
      <a class="profil" href="innstillinger.html"
         aria-label="Profil og innstillinger">${data.bruker.navn[0].toUpperCase()}</a>`;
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

/** Legger footeren nederst på sida. Kall den bare én gang per side. */
export function visFooter() {
  const data = hent();
  const fot = document.createElement("footer");
  fot.className = "fot";
  fot.innerHTML = `
    <div class="fotinnhold">
      <span>${data.skaper.selskap}</span>
      <span>Org.nr. ${data.skaper.organisasjonsnummer}</span>
      <span>Levert av Subrite</span>
      <span class="fotlenker">
        <a href="hjelp.html">Spørsmål og svar</a>
        <a href="hjelp.html">Kundeservice</a>
        <a href="hjelp.html">Personvern</a>
      </span>
    </div>`;
  document.body.appendChild(fot);
}