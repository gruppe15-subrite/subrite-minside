/* ============================================================
   abonnement.js — Abonnement
   Pause og oppsigelse, med bekreftelse som sier hva som skjer
   og når. Forbedringspunkt 1 og 2.

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo bekreftelsesteksten som sier hva som skjer og
   når, for at pause og oppsigelse skal være mulig å angre på.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { bekreft, beskjed, tryggTekst } from "./ui.js";
import {
  hent, kr, datoMedOrd, datoMedTall, nesteTrekk, aktivTil, settMedlemskap,
} from "./state.js";

function statusMerke(status) {
  if (status === "pauset")  return `<span class="lapp pauset">På pause</span>`;
  if (status === "oppsagt") return `<span class="lapp utløpt">Sagt opp</span>`;
  return `<span class="lapp gul">Aktiv til ${datoMedTall(aktivTil())}</span>`;
}

function visAbonnement() {
  const medlemskap = hent().medlemskap;
  const kort = hent().kort;

  const knapper = medlemskap.status === "aktiv"
    ? `<button class="knapp-sekundar" data-handling="pause">Sett på pause</button>
       <button class="knapp-fare" data-handling="oppsi">Si opp</button>`
    : `<button class="knapp" data-handling="start">Start igjen</button>`;

  document.getElementById("medlemskap").innerHTML = `
    <div class="kort">
      <div class="rad">
        <h3>${tryggTekst(medlemskap.navn)}</h3>
        ${statusMerke(medlemskap.status)}
      </div>

      <p class="prisstor">${kr(medlemskap.pris)} <span class="enhet">/ mnd</span></p>

      <div class="fakta">
        <div>
          <span class="etikett">Neste trekk</span>
          <span class="verdi">${medlemskap.status === "aktiv"
            ? `${datoMedOrd(nesteTrekk())}, ${kr(medlemskap.pris)}`
            : "Ingen trekk"}</span>
        </div>
        <div>
          <span class="etikett">Betaler med</span>
          <span class="verdi">${tryggTekst(kort.type)} •• ${tryggTekst(kort.sisteFire)}</span>
        </div>
        <div>
          <span class="etikett">Plasser i familien</span>
          <span class="verdi">${hent().familie.plasser}</span>
        </div>
      </div>

      <div class="knapperad">${knapper}</div>
    </div>`;
}

document.addEventListener("click", async (hendelse) => {
  const knapp = hendelse.target.closest("[data-handling]");
  if (!knapp) return;

  const medlemskap = hent().medlemskap;
  const til = datoMedOrd(aktivTil());

  if (knapp.dataset.handling === "pause") {
    const ja = await bekreft({
      tittel: `Sette ${medlemskap.navn} på pause?`,
      tekst: `Du beholder tilgangen til ${til}. Ingen trekk før du starter igjen, `
           + `og plassene i familien står som de er.`,
      bekreftTekst: "Ja, sett på pause",
    });
    if (!ja) return;
    settMedlemskap("pauset");
    beskjed("Medlemskapet er satt på pause.");
  }

  if (knapp.dataset.handling === "oppsi") {
    const andre = hent().familie.medlemmer.filter((medlem) => !medlem.eier && !medlem.venter);
    const mister = andre.length
      ? ` Da mister ${andre.map((medlem) => medlem.navn).join(" og ")} tilgangen sin.`
      : "";

    const ja = await bekreft({
      tittel: `Si opp ${medlemskap.navn}?`,
      tekst: `Du har tilgang til ${til}. Etter det stopper trekket på ${kr(medlemskap.pris)} `
           + `i måneden.${mister} Du kan angre fram til den datoen.`,
      bekreftTekst: "Ja, si opp",
      fare: true,
    });
    if (!ja) return;
    settMedlemskap("oppsagt");
    beskjed(`Medlemskapet avsluttes ${til}.`);
  }

  if (knapp.dataset.handling === "start") {
    settMedlemskap("aktiv");
    beskjed("Medlemskapet løper igjen.");
  }

  visAbonnement();
});

visMeny("abonnement");
visFooter();
visAbonnement();