// Playable game page (play/<slug>.html): the WebGL build in an iframe. Also renders the sample page play/demo.html.
import { SITE, gameBuildSrc, t, tx } from "../data.mjs";
import { head, header, footer, scripts, credits } from "../layout.mjs";

export const render = (g, { demo = false } = {}) => {
  const p = "../";
  const title = `${g.name} — ${t("play.eyebrow")} · STUDIO N29`;
  const frame = g.ready
    ? `<div class="play-frame is-loading" data-play style="aspect-ratio:${g.aspect}">
          <iframe src="${gameBuildSrc(g, p)}" title="${g.name}" allow="fullscreen; autoplay; gamepad" allowfullscreen loading="lazy"></iframe>
          ${tx("p", "play.loading", "play-status")}
          ${tx("p", "play.nowebgl", "play-error", false, "hidden")}
        </div>`
    : `<div class="play-frame play-frame--soon" style="aspect-ratio:${g.aspect}">${tx("p", "play.btn.soon", "play-status")}</div>`;
  return `${head({ title, desc: t(`play.${g.slug}.desc`), prefix: p, canonical: `${SITE}/play/${g.slug}.html`, page: "play", image: `${SITE}/assets/${g.hero}`, extra: demo ? '<meta name="robots" content="noindex">\n' : "" })}
<body>
${header(p, "play")}
<main id="main">
  <section class="play-hero">
    <img class="play-hero-bg" src="${p}assets/${g.hero}" alt="" aria-hidden="true" fetchpriority="high">
    <div class="wrap">
      <a class="play-back" href="${p}playable-games.html" data-i18n="play.back">${t("play.back")}</a>
      ${tx("span", `play.${g.slug}.type`, "eyebrow")}
      <h1 class="play-title">${g.name}</h1>
    </div>
  </section>

  <section class="section play-section">
    <div class="wrap">
      <div class="play-bar">
        ${tx("p", "play.warn", "play-warn")}
        ${g.ready ? `<div class="play-tools"><button class="btn btn--ghost btn--sm" type="button" data-fullscreen hidden><span data-i18n="play.btn.fs">${t("play.btn.fs")}</span></button><a class="btn btn--ghost btn--sm" href="${gameBuildSrc(g, p)}" target="_blank" rel="noopener"><span data-i18n="play.btn.newtab">${t("play.btn.newtab")}</span></a></div>` : ""}
      </div>
      ${frame}
      <div class="play-info">
        <div>${tx("h2", "play.controls", "play-h")}${tx("p", `play.${g.slug}.controls`)}</div>
        <div>${tx("p", `play.${g.slug}.desc`)}</div>
      </div>
      ${credits(g)}
    </div>
  </section>
</main>
${footer(p)}
${scripts(p, { play: true })}`;
};
