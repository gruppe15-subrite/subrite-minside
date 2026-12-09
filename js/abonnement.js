/* ============================================================
   abonnement.js — Abonnement
   Pause og oppsigelse, med bekreftelse som sier hva som skjer
   og når. Forbedringspunkt 1 og 2.
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { bekreft, beskjed, esc } from "./ui.js";
import {
  hent, kr, datoTekst, kortDato, nesteTrekk, aktivTil, settMedlemskap,
} from "./state.js";

function merkelapp(status) {
  if (status === "pauset")  return `<span class="lapp pauset">På pause</span>`;
  if (status === "oppsagt") return `<span class="lapp utlopt">Sagt opp</span>`;
  return `<span class="lapp gul">Aktiv til ${kortDato(aktivTil())}</span>`;
}

function tegn() {
  const m = hent().medlemskap;
  const k = hent().kort;

  const knapper = m.status === "aktiv"
    ? `<button class="knapp-sekundar" data-handling="pause">Sett på pause</button>
       <button class="knapp-fare" data-handling="oppsi">Si opp</button>`
    : `<button class="knapp" data-handling="start">Start igjen</button>`;

  document.getElementById("medlemskap").innerHTML = `
    <div class="kort">
      <div class="rad">
        <h3>${esc(m.navn)}</h3>
        ${merkelapp(m.status)}
      </div>

      <p class="prisstor">${kr(m.pris)} <span class="enhet">/ mnd</span></p>

      <div class="fakta">
        <div>
          <span class="etikett">Neste trekk</span>
          <span class="verdi">${m.status === "aktiv"
            ? `${datoTekst(nesteTrekk())}, ${kr(m.pris)}`
            : "Ingen trekk"}</span>
        </div>
        <div>
          <span class="etikett">Betaler med</span>
          <span class="verdi">${esc(k.type)} •• ${esc(k.sisteFire)}</span>
        </div>
        <div>
          <span class="etikett">Plasser i familien</span>
          <span class="verdi">${hent().familie.plasser}</span>
        </div>
      </div>

      <div class="knapperad">${knapper}</div>
    </div>`;
}

document.addEventListener("click", async (e) => {
  const knapp = e.target.closest("[data-handling]");
  if (!knapp) return;

  const m = hent().medlemskap;
  const til = datoTekst(aktivTil());

  if (knapp.dataset.handling === "pause") {
    const ja = await bekreft({
      tittel: `Sette ${m.navn} på pause?`,
      tekst: `Du beholder tilgangen til ${til}. Ingen trekk før du starter igjen, `
           + `og plassene i familien står som de er.`,
      bekreftTekst: "Ja, sett på pause",
    });
    if (!ja) return;
    settMedlemskap("pauset");
    beskjed("Medlemskapet er satt på pause.");
  }

  if (knapp.dataset.handling === "oppsi") {
    const andre = hent().familie.medlemmer.filter((x) => !x.eier && !x.venter);
    const mister = andre.length
      ? ` Da mister ${andre.map((x) => x.navn).join(" og ")} tilgangen sin.`
      : "";

    const ja = await bekreft({
      tittel: `Si opp ${m.navn}?`,
      tekst: `Du har tilgang til ${til}. Etter det stopper trekket på ${kr(m.pris)} `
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

  tegn();
});

tegnNav("abonnement");
tegnFot();
tegn();