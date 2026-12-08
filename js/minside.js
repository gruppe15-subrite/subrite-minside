/* ============================================================
   minside.js — forsiden
   ============================================================ */

import { hent, settStatus, nesteTrekkdato, datoTekst } from "./state.js";
import { bekreft } from "./ui.js";

function merkelapp(status) {
  if (status === "pauset")  return "På pause";
  if (status === "oppsagt") return "Sagt opp";
  return "Aktivt";
}

function tegn() {
  const data = hent();
  document.getElementById("hilsen").textContent = `Hei, ${data.bruker.navn}.`;

  document.getElementById("abonnementer").innerHTML = data.abonnementer
    .map((abo) => `
      <article class="kort">
        <div class="rad">
          <strong class="navn">${abo.navn}</strong>
          <span class="lapp ${abo.status}">${merkelapp(abo.status)}</span>
        </div>
        <span class="pris">${abo.pris} kr i måneden</span>
        <div class="knapperad">
          ${abo.status === "aktiv"
            ? `<button class="knapp-sekundar" data-handling="pause" data-id="${abo.id}">Sett på pause</button>
               <button class="knapp-fare" data-handling="oppsi" data-id="${abo.id}">Si opp</button>`
            : `<button class="knapp" data-handling="start" data-id="${abo.id}">Start igjen</button>`}
        </div>
      </article>`)
    .join("");
}

document.addEventListener("click", async (e) => {
  const knapp = e.target.closest("[data-handling]");
  if (!knapp) return;

  const { handling, id } = knapp.dataset;
  const abo = hent().abonnementer.find((a) => a.id === id);
  if (!abo) return;

  const trekk = datoTekst(nesteTrekkdato(abo.trekkdag));

  if (handling === "pause") {
    const ja = await bekreft({
      tittel: `Sette ${abo.navn} på pause?`,
      tekst: `Du beholder tilgangen til ${trekk}. Ingen trekk før du starter igjen.`,
      bekreftTekst: "Ja, sett på pause",
    });
    if (!ja) return;
    settStatus(id, "pauset");
  }

  if (handling === "oppsi") {
    const ja = await bekreft({
      tittel: `Si opp ${abo.navn}?`,
      tekst: `Du har tilgang til ${trekk}. Etter det stopper trekket på ${abo.pris} kr i måneden. Du kan angre fram til den datoen.`,
      bekreftTekst: "Ja, si opp",
      fare: true,
    });
    if (!ja) return;
    settStatus(id, "oppsagt");
  }

  if (handling === "start") settStatus(id, "aktiv");

  tegn();
});

tegn();