/* ============================================================
   hjelp.js: Spørsmål og svar
   Viser spørsmålene fra data.js. Hvert spørsmål kan åpnes
   for å se svaret (<details> gjør dette uten ekstra JavaScript).
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { tryggTekst } from "./ui.js";
import { spørsmål } from "./state.js";

/* ---- Små hjelpere -------------------------------------------- */

/** Ett spørsmål som kan åpnes og lukkes */
function spørsmålKort(spørsmålOgSvar) {
  return `
    <details class="kort spørsmål">
      <summary>${tryggTekst(spørsmålOgSvar.spørsmål)}</summary>
      <p>${tryggTekst(spørsmålOgSvar.svar)}</p>
    </details>`;
}

const INGEN_SPØRSMÅL = `
  <div class="kort">
    <h3>Ingen spørsmål ennå</h3>
    <p class="liten">Her kommer svar på det folk lurer mest på.</p>
  </div>`;

/* ---- Hele sida ----------------------------------------------- */

function visSpørsmål() {
  const liste = spørsmål();

  document.getElementById("spørsmålsliste").innerHTML = liste.length
    ? liste.map(spørsmålKort).join("")
    : INGEN_SPØRSMÅL;
}

/* ---- Start --------------------------------------------------- */

visMeny("hjelp");
visFooter();
visSpørsmål();
