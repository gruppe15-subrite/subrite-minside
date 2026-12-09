/* ============================================================
   minside.js — Oversikt

   Mønsteret de andre sidene følger:
     1. importer fra state.js og ui.js
     2. én tegn()-funksjon bygger hele sida fra tilstanden
     3. klikk endrer tilstanden og kaller tegn() på nytt
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { esc } from "./ui.js";
import {
  hent, kr, datoTekst, kortDato, nesteTrekk, aktivTil,
  kortetUtloperSnart, ubetalte, brukteePlasser, ventende, ledigePlasser,
} from "./state.js";

/* ---- Varselet øverst ------------------------------------------ */

function tegnStatus() {
  const boks = document.getElementById("status");
  const uten = ubetalte();

  if (!uten.length && !kortetUtloperSnart()) {
    boks.innerHTML = "";
    return;
  }

  const k = hent().kort;
  const frist = aktivTil();

  const tittel = uten.length
    ? `Vi fikk ikke trukket ${kr(uten[0].belop)}`
    : "Kortet ditt utløper snart";

  boks.innerHTML = `
    <div class="varsel">
      <span class="tegn" aria-hidden="true">&#9888;</span>
      <span class="vokse">
        <strong>${tittel}</strong>
        <span>Kortet ditt er utløpt. Oppdater det innen ${datoTekst(frist)}
          for å beholde tilgangen din.</span>
      </span>
      <a class="knapp" href="innstillinger.html">Oppdater kort</a>
    </div>`;
}

/* ---- Medlemskapet ---------------------------------------------- */

function tegnMedlemskap() {
  const m = hent().medlemskap;
  const k = hent().kort;
  const utloper = kortetUtloperSnart();

  document.getElementById("medlemskap").innerHTML = `
    <div class="kort">
      <div class="rad">
        <h3>${esc(m.navn)}</h3>
        <span class="lapp gul">Aktiv til ${kortDato(aktivTil())}</span>
      </div>

      <p class="prisstor">${kr(m.pris)} <span class="enhet">/ mnd</span></p>

      <div class="fakta">
        <div>
          <span class="etikett">Neste trekk</span>
          <span class="verdi">${datoTekst(nesteTrekk())}, ${kr(m.pris)}</span>
        </div>
        <div>
          <span class="etikett">Betaler med</span>
          <span class="verdi">
            ${esc(k.type)} •• ${esc(k.sisteFire)}
            ${utloper ? '<span class="lapp utlopt">Utløpt</span>' : ""}
          </span>
        </div>
      </div>

      <div class="knapperad">
        <a class="knapp-sekundar" href="abonnement.html">Endre abonnement</a>
      </div>
    </div>`;
}

/* ---- Familien --------------------------------------------------- */

function tegnFamilie() {
  const fam = hent().familie;
  const brukt = brukteePlasser();
  const venter = ventende();

  const avatarer = fam.medlemmer
    .filter((m) => !m.venter)
    .map((m) => `
      <span class="ikon liten" style="background:${m.farge}"
            title="${esc(m.navn)}">${esc(m.navn[0])}</span>`).join("");

  const ventetekst = venter.length
    ? ` ${venter.map((m) => esc(m.navn)).join(" og ")} har ikke svart ennå.`
    : "";

  document.getElementById("familie").innerHTML = `
    <div class="kort">
      <h3>Familie</h3>

      <div class="avatarrad">
        ${avatarer}
        ${ledigePlasser() > 0
          ? `<a class="ikon liten ledig" href="familie.html"
                aria-label="Inviter noen til en ledig plass">+</a>`
          : ""}
      </div>

      <p class="liten">${brukt} av ${fam.plasser} plasser brukt.${ventetekst}</p>

      <div class="knapperad">
        <a class="knapp-sekundar" href="familie.html">Se familien</a>
      </div>
    </div>`;
}

/* ---- Tegn hele sida ---------------------------------------------- */

function tegn() {
  document.getElementById("hilsen").textContent = hent().bruker.navn;
  document.getElementById("skaper").textContent = hent().skaper.navn;
  tegnStatus();
  tegnMedlemskap();
  tegnFamilie();
}

tegnNav("oversikt");
tegnFot();
tegn();