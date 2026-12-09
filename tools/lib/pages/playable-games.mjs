// Playable Games library: games list on the left, detail panel on the right (Epic Games style).
// All panels are in the HTML (only the first is visible); js/library.js switches between them.
import { SITE, GAMES, t, tx } from "../data.mjs";
import { head, header, footer, scripts, sectionHead, credits } from "../layout.mjs";

export const render = () => {
  const p = "";
  const item = (g, i) => `<li><button class="lib-item" type="button" data-game="${g.slug}" aria-controls="panel-${g.slug}" aria-pressed="${i === 0}">
            <img src="assets/${g.cover}" alt="" width="96" height="54" loading="${i === 0 ? "eager" : "lazy"}" decoding="async">
            <span class="lib-item-text"><strong>${g.name}</strong><small>${g.engine}</small></span>
          </button></li>`;
  const play = (g) => g.ready
    ? `<a class="btn btn--solid" href="play/${g.slug}.html"><span data-i18n="play.btn.play">${t("play.btn.play")}</span><span class="arrow" aria-hidden="true">▶</span></a>`
    : `<span class="btn btn--soon" role="note"><i aria-hidden="true"></i><span data-i18n="play.btn.soon">${t("play.btn.soon")}</span></span>`;
  const panel = (g, i) => `<article class="lib-panel" id="panel-${g.slug}"${i === 0 ? "" : " hidden"}>
          <div class="lib-hero">
            <img src="assets/${g.hero}" alt="" aria-hidden="true" loading="${i === 0 ? "eager" : "lazy"}" decoding="async">
            <div class="lib-hero-copy">
              ${tx("span", `play.${g.slug}.type`, "eyebrow")}
              <h3 class="lib-name">${g.name}</h3>
              <div class="lib-actions">${play(g)}<a class="btn btn--ghost" href="${g.page}"><span data-i18n="play.btn.page">${t("play.btn.page")}</span></a></div>
            </div>
          </div>
          <div class="lib-body">
            <div>${tx("p", `play.${g.slug}.desc`, "lib-desc")}${tx("h4", "play.controls", "play-h")}${tx("p", `play.${g.slug}.controls`)}${credits(g)}</div>
            <div class="lib-shots">${g.shots.map((s) => `<img src="assets/${s}" alt="${g.name}" loading="lazy" decoding="async">`).join("")}</div>
          </div>
        </article>`;
  return `${head({ title: t("page.play.title"), desc: t("page.play.desc"), prefix: p, canonical: SITE + "/playable-games.html", page: "library", image: `${SITE}/assets/${GAMES[0].hero}` })}
<body>
${header(p, "play")}
<main id="main">
  <section class="section lib-section">
    <div class="wrap">
      ${sectionHead("play.eyebrow", "play.title", "play.lead")}
      <div class="lib">
        <ul class="lib-list" aria-label="${t("play.eyebrow")}" data-i18n-attr="aria-label:play.eyebrow">
          ${GAMES.map(item).join("\n          ")}
        </ul>
        <div class="lib-panels">
        ${GAMES.map(panel).join("\n        ")}
        </div>
      </div>
      ${tx("p", "play.warn", "teaser-note")}
    </div>
  </section>
</main>
${footer(p)}
${scripts(p, { library: true })}`;
};
