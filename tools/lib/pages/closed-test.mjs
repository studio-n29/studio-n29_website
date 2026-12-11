// Heroes Dawn closed-test page: join the Google Group, then the Play Console opt-in link (links: TEST in data.mjs).
import { SITE, TEST, testLink, hdImages, t, tx } from "../data.mjs";
import { head, header, footer, scripts, sectionHead, hdImg } from "../layout.mjs";

// Game screenshots shown above the steps (names from the Heroes Dawn gallery, same zoom/lightbox).
const SHOTS = ["combat", "plateau", "qg", "fiche", "missions", "combat-sort"];

const button = (url, key) => {
  const u = testLink(url);
  return u
    ? `<a class="btn btn--solid" href="${u}" target="_blank" rel="noopener"><span data-i18n="${key}">${t(key)}</span><span class="arrow" aria-hidden="true">→</span></a>`
    : `<a class="btn btn--solid" role="link" aria-disabled="true" tabindex="-1"><span data-i18n="test.soon">${t("test.soon")}</span></a>`;
};

export const render = (links = TEST) => {
  const p = "";
  const step = (n, k, action = "") => `<li class="test-step">
          <span class="test-num" aria-hidden="true">${n}</span>
          <div>${tx("h3", `test.${k}.title`)}${tx("p", `test.${k}.text`)}${action}</div>
        </li>`;
  return `${head({ title: t("page.test.title"), desc: t("page.test.desc"), prefix: p, canonical: SITE + "/heroes-dawn-test.html", page: "test" })}
<body>
${header(p, "heroes")}
<main id="main">
  <section class="section test-section">
    <div class="wrap">
      ${sectionHead("test.eyebrow", "test.title", "test.lead")}
      ${sectionHead("test.shots.eyebrow", "test.shots.title")}
      <div class="gallery gallery--grid test-shots" data-gallery>
        ${SHOTS.map((n, i) => { const x = hdImages.find((s) => s.name === n); return `<button type="button" class="shot reveal" style="--d:${(i % 3) * 0.07}s" aria-label="${t("pg.zoom")}" data-i18n-attr="aria-label:pg.zoom">${hdImg(p, x.name, "", { w: x.w, h: x.h, altKey: `hd.cap.${x.cap}`, sizes: "(max-width: 700px) 100vw, 33vw" })}</button>`; }).join("")}
      </div>
      <ol class="test-steps">
        ${step(1, "step1", button(links.group, "test.step1.btn"))}
        ${step(2, "step2", button(testLink(links.group) ? links.optin : "", "test.step2.btn"))}
        ${step(3, "step3")}
      </ol>
      <div class="test-ios">
        ${tx("h3", "test.ios.title")}${tx("p", "test.ios.text")}
        <a class="btn btn--ghost" href="play/heroes-dawn.html"><span data-i18n="test.ios.btn">${t("test.ios.btn")}</span><span class="arrow" aria-hidden="true">▶</span></a>
      </div>
      ${tx("p", "test.note", "teaser-note")}
      <p><a class="btn btn--ghost" href="heroes-dawn.html"><span data-i18n="test.back">${t("test.back")}</span></a></p>
    </div>
  </section>
</main>
${footer(p)}
${scripts(p, { lightbox: true })}`;
};
