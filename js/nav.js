/* ============================================================
   nav.js — hovedmenyen og bunnteksten, like på alle sidene

   Hver side kaller tegnNav("minside") og tegnFot() ved oppstart.

   Menyen ligger i toppen med tekst, ikke ikoner. På en nettside
   på laptop er det plass til å si hva lenkene fører til, og et
   ikon uten tekst er bare en gåte brukeren må løse.
   ============================================================ */

import { hent } from "./state.js";

const SIDER = [
  { id: "minside",       tekst: "Min side",      fil: "index.html" },
  { id: "familie",       tekst: "Familien",      fil: "familie.html" },
  { id: "fakturaer",     tekst: "Fakturaer",     fil: "fakturaer.html" },
  { id: "innstillinger", tekst: "Innstillinger", fil: "innstillinger.html" },
  { id: "hjelp",         tekst: "Hjelp",         fil: "hjelp.html" },
];

function initialer(navn) {
  return navn.split(" ").map((o) => o[0]).join("").slice(0, 2).toUpperCase();
}

export function tegnNav(aktivSide) {
  const topp = document.querySelector(".topp");
  if (!topp) return;

  topp.innerHTML = `
    <a class="merke" href="index.html">Subrite</a>

    <nav class="meny" aria-label="Hovedmeny">
      ${SIDER.map((s) => `
        <a href="${s.fil}"${s.id === aktivSide ? ' aria-current="page"' : ""}>${s.tekst}</a>`).join("")}
    </nav>

    <a class="profil" href="innstillinger.html"
       aria-label="Profilen din og innstillinger">${initialer(hent().bruker.navn)}</a>`;
}

export function tegnFot() {
  const fot = document.createElement("footer");
  fot.className = "fot";
  fot.innerHTML = `
    <div class="fotinnhold">
      <span><strong>Subrite</strong> — abonnementene dine samlet ett sted</span>
      <span>Kundeservice 22 00 11 90, hverdager 9–15</span>
    </div>`;
  document.body.appendChild(fot);
}