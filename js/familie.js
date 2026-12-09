/* ============================================================
   familie.js — Familien
   Dekker US-6, US-7, US-8 og forbedringspunkt 6.
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { bekreft, beskjed, esc } from "./ui.js";
import {
  hent, tilgangFor, ledigePlasser, leggTilMedlem, fjernMedlem,
} from "./state.js";

function tegnOversikt() {
  const fam = hent().familie;
  const ledig = ledigePlasser();

  document.getElementById("oversikt").innerHTML = `
    <div class="kort">
      <h3>${fam.medlemmer.length} av ${fam.plasser} plasser brukt</h3>
      <p class="liten">Du betaler for husstanden. Hver av dem logger inn med egen
        konto og ser bare det du har gitt dem tilgang til.</p>
      <ul class="plasser">
        ${Array.from({ length: fam.plasser }, (_, i) => {
          const m = fam.medlemmer[i];
          return m
            ? `<li class="brukt" style="background:${m.farge}" title="${esc(m.navn)}">${esc(m.navn[0])}</li>`
            : `<li class="ledig" title="Ledig plass"></li>`;
        }).join("")}
      </ul>
      ${ledig ? `<p class="liten">${ledig} ${ledig === 1 ? "plass" : "plasser"} ledig.</p>` : ""}
    </div>`;
}

function tegnMedlemmer() {
  document.getElementById("medlemmer").innerHTML = hent().familie.medlemmer
    .map((m) => {
      const tilgang = tilgangFor(m.navn);

      const status = m.eier
        ? `<span class="lapp aktiv">Deg</span>`
        : m.venter
          ? `<span class="lapp pauset">Venter på svar</span>`
          : "";

      const linje = m.venter
        ? "Har ikke svart på invitasjonen ennå."
        : tilgang.length
          ? "Har tilgang til " + tilgang.map(esc).join(" og ")
          : "Har ikke tilgang til noe ennå.";

      return `
        <article class="kort">
          <div class="rad">
            <span class="ikon rund" style="background:${m.farge}">${esc(m.navn[0])}</span>
            <span class="vokse">
              <strong class="navn">${esc(m.navn)} <span class="rolle">${m.alder} år</span></strong>
              <span class="pris">${linje}</span>
            </span>
            ${status}
          </div>
          ${m.eier ? "" : `
            <div class="knapperad">
              <button class="knapp-fare" data-handling="fjern" data-id="${m.id}">
                Fjern fra familien
              </button>
            </div>`}
        </article>`;
    }).join("");
}

function tegnInviter() {
  const boks = document.getElementById("inviter");

  if (ledigePlasser() < 1) {
    boks.innerHTML = `
      <div class="kort">
        <h3>Ingen ledige plasser</h3>
        <p class="liten">Alle ${hent().familie.plasser} plassene er i bruk.
          Fjern noen først hvis du vil invitere en ny.</p>
      </div>`;
    return;
  }

  boks.innerHTML = `
    <div class="kort">
      <h3>Inviter noen</h3>
      <p class="liten">De får en e-post fra Subrite med en lenke, og lager sin egen
        konto. Du kan trekke invitasjonen tilbake så lenge den ikke er besvart.</p>
      <div class="felt">
        <label for="nytt-navn">Navn</label>
        <input id="nytt-navn" type="text" autocomplete="off">
        <span class="feil" id="navn-feil"></span>
      </div>
      <div class="knapperad">
        <button class="knapp" data-handling="inviter">Send invitasjon</button>
      </div>
    </div>`;
}

function tegn() {
  tegnOversikt();
  tegnMedlemmer();
  tegnInviter();
}

document.addEventListener("click", async (e) => {
  const knapp = e.target.closest("[data-handling]");
  if (!knapp) return;

  if (knapp.dataset.handling === "fjern") {
    const m = hent().familie.medlemmer.find((x) => x.id === knapp.dataset.id);
    if (!m) return;

    const tilgang = tilgangFor(m.navn);
    const mister = tilgang.length
      ? ` ${m.navn} mister tilgangen til ${tilgang.join(" og ")}.`
      : "";

    const ja = await bekreft({
      tittel: `Fjerne ${m.navn} fra familien?`,
      tekst: `Plassen blir ledig med én gang.${mister} Du kan invitere ${m.navn} på nytt senere.`,
      bekreftTekst: "Ja, fjern",
      fare: true,
    });
    if (!ja) return;

    fjernMedlem(m.id);
    beskjed(`${m.navn} er fjernet fra familien.`);
    tegn();
  }

  if (knapp.dataset.handling === "inviter") {
    const felt = document.getElementById("nytt-navn");
    const feil = document.getElementById("navn-feil");
    const navn = felt.value.trim();

    if (!navn) {
      feil.textContent = "Skriv inn et navn.";
      felt.focus();
      return;
    }
    if (hent().familie.medlemmer.some((m) => m.navn.toLowerCase() === navn.toLowerCase())) {
      feil.textContent = `${navn} er allerede i familien.`;
      felt.focus();
      return;
    }

    leggTilMedlem(navn);
    beskjed(`Invitasjon sendt til ${navn}. Den er gyldig i 30 dager.`);
    tegn();
  }
});

tegnNav("familie");
tegnFot();
tegn();