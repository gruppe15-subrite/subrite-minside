/* ============================================================
   minside.js — Oversikt

   Mønsteret de andre sidene følger:
     1. importer fra state.js og ui.js
     2. én vis<Side>()-funksjon bygger hele sida fra tilstanden
        (her visOversikt(), på familie.html visFamilie() osv.)
     3. klikk endrer tilstanden og kaller vis<Side>() på nytt

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo tegn()-mønsteret, der hele siden bygges opp på
   nytt fra dataene, for å slippe å holde skjerm og data i synk hver for seg.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { tryggTekst } from "./ui.js";
import {
  hent, kr, datoMedOrd, datoMedTall, nesteTrekk, aktivTil,
  kortetUtløperSnart, ubetalte, bruktePlasser, ventende, ledigePlasser,
} from "./state.js";

/* ---- Varselet øverst ------------------------------------------ */

function visStatusvarsel() {
  const boks = document.getElementById("status");
  const ubetalt = ubetalte();

  if (!ubetalt.length && !kortetUtløperSnart()) {
    boks.innerHTML = "";
    return;
  }

  const frist = aktivTil();

  const tittel = ubetalt.length
    ? `Vi fikk ikke trukket ${kr(ubetalt[0].beløp)}`
    : "Kortet ditt utløper snart";

  boks.innerHTML = `
    <div class="varsel">
      <span class="tegn" aria-hidden="true">&#9888;</span>
      <span class="vokse">
        <strong>${tittel}</strong>
        <span>Kortet ditt er utløpt. Oppdater det innen ${datoMedOrd(frist)}
          for å beholde tilgangen din.</span>
      </span>
      <a class="knapp" href="innstillinger.html">Oppdater kort</a>
    </div>`;
}

/* ---- Medlemskapet ---------------------------------------------- */

function visMedlemskap() {
  const medlemskap = hent().medlemskap;
  const kort = hent().kort;
  const utløper = kortetUtløperSnart();

  document.getElementById("medlemskap").innerHTML = `
    <div class="kort">
      <div class="rad">
        <h3>${tryggTekst(medlemskap.navn)}</h3>
        <span class="lapp gul">Aktiv til ${datoMedTall(aktivTil())}</span>
      </div>

      <p class="prisstor">${kr(medlemskap.pris)} <span class="enhet">/ mnd</span></p>

      <div class="fakta">
        <div>
          <span class="etikett">Neste trekk</span>
          <span class="verdi">${datoMedOrd(nesteTrekk())}, ${kr(medlemskap.pris)}</span>
        </div>
        <div>
          <span class="etikett">Betaler med</span>
          <span class="verdi">
            ${tryggTekst(kort.type)} •• ${tryggTekst(kort.sisteFire)}
            ${utløper ? '<span class="lapp utløpt">Utløpt</span>' : ""}
          </span>
        </div>
      </div>

      <div class="knapperad">
        <a class="knapp-sekundar" href="abonnement.html">Endre abonnement</a>
      </div>
    </div>`;
}

/* ---- Familien --------------------------------------------------- */

function visFamilieboks() {
  const familie = hent().familie;
  const brukt = bruktePlasser();
  const venter = ventende();

  const avatarer = familie.medlemmer
    .filter((medlem) => !medlem.venter)
    .map((medlem) => `
      <span class="ikon liten" style="background:${medlem.farge}"
            title="${tryggTekst(medlem.navn)}">${tryggTekst(medlem.navn[0])}</span>`).join("");

  const ventetekst = venter.length
    ? ` ${venter.map((medlem) => tryggTekst(medlem.navn)).join(" og ")} har ikke svart ennå.`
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

      <p class="liten">${brukt} av ${familie.plasser} plasser brukt.${ventetekst}</p>

      <div class="knapperad">
        <a class="knapp-sekundar" href="familie.html">Se familien</a>
      </div>
    </div>`;
}

/* ---- Hele sida ----------------------------------------------------- */

function visOversikt() {
  document.getElementById("hilsen").textContent = hent().bruker.navn;
  document.getElementById("skaper").textContent = hent().skaper.navn;
  visStatusvarsel();
  visMedlemskap();
  visFamilieboks();
}

visMeny("oversikt");
visFooter();
visOversikt();