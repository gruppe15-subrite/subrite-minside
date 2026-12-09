/* ============================================================
   minside.js — forsiden

   Mønsteret de andre sidene følger:
     1. importer fra state.js og ui.js
     2. én tegn()-funksjon bygger hele sida fra tilstanden
     3. klikk endrer tilstanden og kaller tegn() på nytt

   Ikke flikk på enkeltelementer etter en handling. Tegn alt om.
   Da kan ikke skjermen komme i utakt med dataene.
   ============================================================ */

import {
  hent, settStatus, nesteTrekkdato, datoTekst, kommendeTrekk,
  maanedssum, aarssum, kr, kortetUtloperSnart,
} from "./state.js";
import { bekreft } from "./ui.js";
import { tegnNav, tegnFot } from "./nav.js";

function merkelapp(status) {
  if (status === "pauset")  return "På pause";
  if (status === "oppsagt") return "Sagt opp";
  return "Aktivt";
}

function tilgang(abo) {
  if (!abo.deltMed.length) return "bare du har tilgang"; 
  return abo.deltMed.join(" og ") + " har tilgang"; 
}

/* ---- Betalingslinja ----------------------------------------- */

function tegnLinje() {
  const trekk = kommendeTrekk(3);
  const boks = document.getElementById("betalingslinje");

  if (!trekk.length) {
    boks.innerHTML = `
      <div class="kort">
        <h3 class="overskrift">Dette betaler du framover</h3>
        <p class="pris">Ingen aktive abonnementer. Ingenting blir trukket.</p>
      </div>`;
    return;
  }

  boks.innerHTML = `
    <div class="kort">
      <h3 class="overskrift">Dette betaler du framover</h3>
      <div class="summer">
        <div><span class="stor">${kr(maanedssum())}</span><span class="etikett">Totalt i måneden</span></div>
        <div><span class="stor">${kr(aarssum())}</span><span class="etikett">Totalt i året</span></div>
        <div><span class="stor">${datoTekst(trekk[0].dato)}</span><span class="etikett">Neste trekk</span></div>
      </div>
      ${lagAkse(trekk)}
    </div>`;
}

/* ---- Abonnementene // Familie------------------------------------------ */

function tegnAbonnementer() {
  document.getElementById("abonnementer").innerHTML = hent().abonnementer
    .map((abo) => `
      <article class="kort">
        <div class="rad">
          <span class="ikon" style="background:${abo.farge}">${abo.navn[0]}</span>
          <span class="vokse">
            <strong class="navn">${abo.navn}</strong>
            <span class="pris">${kr(abo.pris)} i måneden · ${tilgang(abo)}</span>
          </span>
          <span class="lapp ${abo.status}">${merkelapp(abo.status)}</span>
        </div>
        <div class="knapperad">
          ${abo.status === "aktiv"
            ? `<button class="knapp-sekundar" data-handling="pause" data-id="${abo.id}">Sett på pause</button>
               <button class="knapp-fare" data-handling="oppsi" data-id="${abo.id}">Si opp</button>`
            : `<button class="knapp" data-handling="start" data-id="${abo.id}">Start igjen</button>`}
        </div>
      </article>`)
    .join("");
}

function tegnFamilie() {
  const fam = hent().familie;

  document.getElementById("familie").innerHTML = `
    <div class="kort">
      <p class="liten">Du betaler for husstanden. Hver av dem logger inn med
        egen konto og ser bare det du har gitt dem tilgang til.</p>
      <p class="liten"><strong>${fam.medlemmer.length} av ${fam.plasser} plasser brukt</strong></p>
      <ul class="rader">
        ${fam.medlemmer.map((m) => `
          <li>
            <span class="ikon rund" style="background:${m.farge}">${m.navn[0]}</span>
            <span class="vokse">
              <strong class="navn">${m.navn} <span class="rolle">${m.rolle}</span></strong>
              ${m.venter ? '<span class="pris">Invitasjon ikke besvart ennå</span>' : ""}
            </span>
          </li>`).join("")}
      </ul>
      <div class="knapperad">
        <a class="knapp-sekundar" href="familie.html">Se hele familieoversikten</a>
      </div>
    </div>`;
}

function tegnStatus() {
    const boks = document.getElementById("status"); 

    if (!kortetUtloperSnart()) {
        boks.innerHTML = ""; 
        return; 
    }
    const k = hent().kort;
    const siste = new Date(k.utloperAar, k.utloperManed, 0);
    const dato = `${siste.getDate()}.${k.utloperManed}.`;

    boks.innerHTML = `
        <div class="varsel">
            <div>
            <strong>Kortet ditt utløper ${dato}</strong>
            <span>Oppdater før neste trekk</span>
        </div>
         <a class="knapp" href="innstillinger.html">Oppdater kortet</a>
    </div>`;
}

function lagAkse(trekk) {
    const idag = new Date();
    const sist = trekk[trekk.length - 1].dato;
    const spenn = Math.max(sist - idag, 86400000);      // minst ett døgn
    const slutt = idag.getTime() + spenn * 1.15;        // litt luft etter siste
    const bredde = slutt - idag;
    
    const punkter = trekk.map((t, i) => {
    const andel = ((t.dato - idag) / bredde) * 100;
    const side  = i % 2 === 0 ? "over" : "under";
    const anker = andel < 22 ? "venstre" : andel > 78 ? "hoyre" : "midt";

    return `
      <span class="punkt" style="left:${andel}%"></span>
      <div class="trekk-kort ${side} ${anker}" style="left:${andel}%">
        <span class="ikon liten" style="background:${t.farge}">${t.navn[0]}</span>
        <span class="vokse">
          <strong>${t.navn}</strong>
          <span class="dag">${datoTekst(t.dato)}</span>
        </span>
        <strong>${t.pris} kr</strong>
      </div>`;
  }).join("");

  return `
    <div class="akse">
      <div class="aksestrek"></div>
      ${punkter}
    </div>
    <div class="aksetekst">
      <span>I dag, ${datoTekst(idag)}</span>
      <span>${datoTekst(new Date(slutt))}</span>
    </div>`;
}

/* ---- Tegn hele sida ----------------------------------------- */

function tegn() {
  document.getElementById("hilsen").textContent = `Hei, ${hent().bruker.navn}.`;
  tegnStatus();
  tegnLinje();
  tegnAbonnementer();
  tegnFamilie();
}

/* ---- Handlinger --------------------------------------------- */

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
    const mister = abo.deltMed.length
      ? ` Da mister ${abo.deltMed.join(" og ")} tilgangen sin.`
      : "";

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


/* ---- Oppstart ------------------------------------------------ */
tegnNav("minside");
tegnFot();
tegn();