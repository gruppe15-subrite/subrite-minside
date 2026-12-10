/* ============================================================
   lagret.js — Lagret innhold
   ANSVARLIG: ______________
   TODO: hjertet fra prototypen, så man kan fjerne noe fra lista.
   ============================================================ */

import { visMeny, visFooter } from "./nav.js";
import { tryggTekst } from "./ui.js";
import { hent } from "./state.js";

function visLagret() {
  const liste = hent().lagret;

  document.getElementById("lagret").innerHTML = liste.length
    ? liste.map((innhold) => `
        <article class="kort">
          <div class="rad">
            <span class="vokse">
              <strong class="navn">${tryggTekst(innhold.tittel)}</strong>
              <span class="pris">${tryggTekst(innhold.type)} · lagret ${tryggTekst(innhold.dato)}</span>
            </span>
          </div>
        </article>`).join("")
    : `<div class="kort">
         <h3>Ingenting lagret ennå</h3>
         <p class="liten">Trykk hjertet på noe du vil finne igjen senere.</p>
       </div>`;
}

visMeny("lagret");
visFooter();
visLagret();