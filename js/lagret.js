/* ============================================================
   lagret.js — Lagret innhold
   ANSVARLIG: ______________
   TODO: hjertet fra prototypen, så man kan fjerne noe fra lista.
   ============================================================ */

import { tegnNav, tegnFot } from "./nav.js";
import { esc } from "./ui.js";
import { hent } from "./state.js";

function tegn() {
  const liste = hent().lagret;

  document.getElementById("lagret").innerHTML = liste.length
    ? liste.map((l) => `
        <article class="kort">
          <div class="rad">
            <span class="vokse">
              <strong class="navn">${esc(l.tittel)}</strong>
              <span class="pris">${esc(l.type)} · lagret ${esc(l.dato)}</span>
            </span>
          </div>
        </article>`).join("")
    : `<div class="kort">
         <h3>Ingenting lagret ennå</h3>
         <p class="liten">Trykk hjertet på noe du vil finne igjen senere.</p>
       </div>`;
}

tegnNav("lagret");
tegnFot();
tegn();