/* ============================================================
   familie.js — Familie
   Dekker US-6, US-7, US-8 og forbedringspunkt 6.

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo å regne ut brukte og ledige plasser fra
   medlemslista, for å slippe å lagre antallet to steder.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { bekreft, beskjed, tryggTekst } from "./ui.js";
import {
  hent, bruktePlasser, ventende, ledigePlasser, leggTilMedlem, fjernMedlem,
} from "./state.js";

function visPlassoversikt() {
  const familie = hent().familie;
  const brukt = bruktePlasser();
  const venter = ventende();

  const prikker = Array.from({ length: familie.plasser }, (_, plassnummer) => {
    const medlem = familie.medlemmer[plassnummer];
    if (!medlem) return `<li class="ledig" title="Ledig plass"></li>`;
    if (medlem.venter) return `
      <li class="venter" style="border-color:${medlem.farge};color:${medlem.farge}"
          title="${tryggTekst(medlem.navn)} har ikke svart">${tryggTekst(medlem.navn[0])}</li>`;
    return `<li style="background:${medlem.farge}" title="${tryggTekst(medlem.navn)}">${tryggTekst(medlem.navn[0])}</li>`;
  }).join("");

  document.getElementById("oversikt").innerHTML = `
    <div class="kort">
      <h3>${brukt} av ${familie.plasser} plasser brukt</h3>
      <p class="liten">Du betaler for husstanden. Hver av dem logger inn med egen
        konto og får tilgang til ${tryggTekst(hent().medlemskap.navn)}.</p>
      <ul class="plasser">${prikker}</ul>
      ${venter.length
        ? `<p class="liten">${venter.map((medlem) => tryggTekst(medlem.navn)).join(" og ")}
             har ikke svart på invitasjonen ennå. Plassen står reservert så lenge.</p>`
        : ""}
      ${ledigePlasser()
        ? `<p class="liten">${ledigePlasser()} ${ledigePlasser() === 1 ? "plass" : "plasser"} ledig.</p>`
        : ""}
    </div>`;
}

function visMedlemmer() {
  document.getElementById("medlemmer").innerHTML = hent().familie.medlemmer
    .map((medlem) => {
      const status = medlem.eier
        ? `<span class="lapp aktiv">Deg</span>`
        : medlem.venter
          ? `<span class="lapp pauset">Venter på svar</span>`
          : "";

      const linje = medlem.venter
        ? "Har ikke svart på invitasjonen ennå."
        : `Har tilgang til ${tryggTekst(hent().medlemskap.navn)}.`;

      return `
        <article class="kort">
          <div class="rad">
            <span class="ikon" style="background:${medlem.farge}">${tryggTekst(medlem.navn[0])}</span>
            <span class="vokse">
              <strong class="navn">${tryggTekst(medlem.navn)}
                ${medlem.alder ? `<span class="rolle">${medlem.alder} år</span>` : ""}</strong>
              <span class="pris">${linje}</span>
            </span>
            ${status}
          </div>
          ${medlem.eier ? "" : `
            <div class="knapperad">
              <button class="knapp-fare" data-handling="fjern" data-id="${medlem.id}">
                ${medlem.venter ? "Trekk tilbake invitasjonen" : "Fjern fra familien"}
              </button>
            </div>`}
        </article>`;
    }).join("");
}

function visInvitasjonsskjema() {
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
      <p class="liten">De får en e-post fra ${tryggTekst(hent().skaper.navn)} med en lenke,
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

function visFamilie() {
  visPlassoversikt();
  visMedlemmer();
  visInvitasjonsskjema();
}

document.addEventListener("click", async (hendelse) => {
  const knapp = hendelse.target.closest("[data-handling]");
  if (!knapp) return;

  if (knapp.dataset.handling === "fjern") {
    const medlem = hent().familie.medlemmer.find((medlem) => medlem.id === knapp.dataset.id);
    if (!medlem) return;

    const ja = await bekreft({
      tittel: medlem.venter
        ? `Trekke tilbake invitasjonen til ${medlem.navn}?`
        : `Fjerne ${medlem.navn} fra familien?`,
      tekst: medlem.venter
        ? `Lenken slutter å virke, og plassen blir ledig med én gang.`
        : `Plassen blir ledig med én gang, og ${medlem.navn} mister tilgangen til `
          + `${hent().medlemskap.navn}. Du kan invitere ${medlem.navn} på nytt senere.`,
      bekreftTekst: medlem.venter ? "Ja, trekk tilbake" : "Ja, fjern",
      fare: true,
    });
    if (!ja) return;

    fjernMedlem(medlem.id);
    beskjed(medlem.venter ? "Invitasjonen er trukket tilbake." : `${medlem.navn} er fjernet.`);
    visFamilie();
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
    if (hent().familie.medlemmer.some((medlem) => medlem.navn.toLowerCase() === navn.toLowerCase())) {
      feil.textContent = `${navn} er allerede i familien.`;
      felt.focus();
      return;
    }

    leggTilMedlem(navn);
    beskjed(`Invitasjon sendt til ${navn}. Den er gyldig i 30 dager.`);
    visFamilie();
  }
});

visMeny("familie");
visFooter();
visFamilie();