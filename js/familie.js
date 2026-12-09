/* ============================================================
   familie.js — Familie
   Dekker US-6, US-7, US-8 og forbedringspunkt 6.
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { bekreft, beskjed, esc } from "./ui.js";
import {
  hent, brukteePlasser, ventende, ledigePlasser, leggTilMedlem, fjernMedlem,
} from "./state.js";

function tegnOversikt() {
  const fam = hent().familie;
  const brukt = brukteePlasser();
  const venter = ventende();

  const prikker = Array.from({ length: fam.plasser }, (_, i) => {
    const m = fam.medlemmer[i];
    if (!m) return `<li class="ledig" title="Ledig plass"></li>`;
    if (m.venter) return `
      <li class="venter" style="border-color:${m.farge};color:${m.farge}"
          title="${esc(m.navn)} har ikke svart">${esc(m.navn[0])}</li>`;
    return `<li style="background:${m.farge}" title="${esc(m.navn)}">${esc(m.navn[0])}</li>`;
  }).join("");

  document.getElementById("oversikt").innerHTML = `
    <div class="kort">
      <h3>${brukt} av ${fam.plasser} plasser brukt</h3>
      <p class="liten">Du betaler for husstanden. Hver av dem logger inn med egen
        konto og får tilgang til ${esc(hent().medlemskap.navn)}.</p>
      <ul class="plasser">${prikker}</ul>
      ${venter.length
        ? `<p class="liten">${venter.map((m) => esc(m.navn)).join(" og ")}
             har ikke svart på invitasjonen ennå. Plassen står reservert så lenge.</p>`
        : ""}
      ${ledigePlasser()
        ? `<p class="liten">${ledigePlasser()} ${ledigePlasser() === 1 ? "plass" : "plasser"} ledig.</p>`
        : ""}
    </div>`;
}

function tegnMedlemmer() {
  document.getElementById("medlemmer").innerHTML = hent().familie.medlemmer
    .map((m) => {
      const status = m.eier
        ? `<span class="lapp aktiv">Deg</span>`
        : m.venter
          ? `<span class="lapp pauset">Venter på svar</span>`
          : "";

      const linje = m.venter
        ? "Har ikke svart på invitasjonen ennå."
        : `Har tilgang til ${esc(hent().medlemskap.navn)}.`;

      return `
        <article class="kort">
          <div class="rad">
            <span class="ikon" style="background:${m.farge}">${esc(m.navn[0])}</span>
            <span class="vokse">
              <strong class="navn">${esc(m.navn)}
                ${m.alder ? `<span class="rolle">${m.alder} år</span>` : ""}</strong>
              <span class="pris">${linje}</span>
            </span>
            ${status}
          </div>
          ${m.eier ? "" : `
            <div class="knapperad">
              <button class="knapp-fare" data-handling="fjern" data-id="${m.id}">
                ${m.venter ? "Trekk tilbake invitasjonen" : "Fjern fra familien"}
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
        <p class="liten">Alle ${hent().familie.plasser} plassene er i bruk eller
          reservert. Fjern noen først hvis du vil invitere en ny.</p>
      </div>`;
    return;
  }

  boks.innerHTML = `
    <div class="kort">
      <h3>Inviter noen</h3>
      <p class="liten">De får en e-post fra ${esc(hent().skaper.navn)} med en lenke,
        og lager sin egen konto. Du kan trekke invitasjonen tilbake så lenge den
        ikke er besvart.</p>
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

    const ja = await bekreft({
      tittel: m.venter
        ? `Trekke tilbake invitasjonen til ${m.navn}?`
        : `Fjerne ${m.navn} fra familien?`,
      tekst: m.venter
        ? `Lenken slutter å virke, og plassen blir ledig med én gang.`
        : `Plassen blir ledig med én gang, og ${m.navn} mister tilgangen til `
          + `${hent().medlemskap.navn}. Du kan invitere ${m.navn} på nytt senere.`,
      bekreftTekst: m.venter ? "Ja, trekk tilbake" : "Ja, fjern",
      fare: true,
    });
    if (!ja) return;

    fjernMedlem(m.id);
    beskjed(m.venter ? "Invitasjonen er trukket tilbake." : `${m.navn} er fjernet.`);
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