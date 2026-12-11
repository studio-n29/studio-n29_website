// Tests for the Heroes Dawn closed-test page. Run: npm run build && node tools/test-closedtest.mjs
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { ROOT, TEST, testLink, hdImages, en, fr } from "./lib/data.mjs";
import { render } from "./lib/pages/closed-test.mjs";

let n = 0;
const t = (name, fn) => { try { fn(); n++; console.log("  ok  ", name); } catch (e) { console.error("  FAIL", name, "\n", e.message); process.exitCode = 1; } };
const read = (f) => readFileSync(join(ROOT, f), "utf8");

console.log("closed test page");
t("testLink: only https URLs are kept", () => {
  assert.equal(testLink("https://groups.google.com/g/x"), "https://groups.google.com/g/x");
  assert.equal(testLink("  https://play.google.com/apps/testing/x  "), "https://play.google.com/apps/testing/x");
  for (const bad of ["", "   ", "http://x", "javascript:alert(1)", undefined]) assert.equal(testLink(bad), null, String(bad));
});
t("i18n keys exist in en and fr", () => {
  const keys = ["page.test.title", "page.test.desc", "test.eyebrow", "test.title", "test.lead", "test.step1.title", "test.step1.text", "test.step1.btn", "test.step2.title", "test.step2.text", "test.step2.btn", "test.step3.title", "test.step3.text", "test.soon", "test.note", "test.back", "test.cta.title", "test.cta.text", "test.cta.btn"];
  for (const k of keys) { assert.ok(k in en, `en ${k}`); assert.ok(k in fr, `fr ${k}`); }
});
t("render with empty links: three steps, disabled buttons, no external href", () => {
  const h = render({ group: "", optin: "" });
  assert.equal((h.match(/class="test-step"/g) || []).length, 3);
  assert.ok(h.includes('data-i18n="test.soon"') && h.includes('aria-disabled="true"'));
  assert.ok(!h.includes('href="https://groups.google.com') && !h.includes('href="https://play.google.com'));
});
t("render: each button becomes a link independently", () => {
  const g = "https://groups.google.com/g/n29-test";
  const h = render({ group: g, optin: "" });
  assert.equal(h.split(`href="${g}"`).length - 1, 1);
  assert.equal((h.match(/aria-disabled="true"/g) || []).length, 1, "step 2 still disabled");
  const both = render({ group: g, optin: "https://play.google.com/apps/testing/x" });
  assert.ok(!both.includes('aria-disabled="true"'));
});
t("render: step 2 stays disabled while step 1 has no valid link", () => {
  const o = "https://play.google.com/apps/testing/x";
  for (const group of ["", "http://x", "   "]) {
    const h = render({ group, optin: o });
    assert.equal((h.match(/aria-disabled="true"/g) || []).length, 2, "group=" + JSON.stringify(group));
    assert.ok(!h.includes(`href="${o}"`), "opt-in link must not be live without the group link");
  }
});
t("render ignores non-https links", () => {
  const h = render({ group: "javascript:alert(1)", optin: "http://x" });
  assert.ok(!h.includes("javascript:") && !h.includes('href="http://x"'));
  assert.equal((h.match(/aria-disabled="true"/g) || []).length, 2);
});
t("TEST defaults are strings", () => assert.ok(typeof TEST.group === "string" && typeof TEST.optin === "string"));
if (existsSync(join(ROOT, "heroes-dawn-test.html"))) {
  t("built page is listed in the sitemap", () => assert.ok(read("sitemap.xml").includes("heroes-dawn-test.html")));
  t("English pre-render has no French text", () => { const h = read("heroes-dawn-test.html"); assert.ok(!/Rejoignez|Installez|Devenez/.test(h.replace(/data-i18n[^>]*>/g, ""))); });
}
console.log("alpha form replaced");
t("heroes page and home link to the test page and keep #alpha", () => {
  for (const f of ["heroes-dawn.html", "index.html"]) {
    const h = read(f);
    assert.ok(h.includes('id="alpha"'), f + " id=alpha");
    assert.ok(h.includes('href="heroes-dawn-test.html"'), f + " link");
  }
  assert.ok(read("index.html").includes('href="heroes-dawn.html#alpha"'), "home banner still targets #alpha");
  assert.ok(read("heroes-dawn.html").includes('href="#alpha"'), "hero button still targets #alpha");
});
t("the old form is gone", () => {
  for (const f of ["heroes-dawn.html", "index.html"]) {
    const h = read(f);
    for (const bad of ["alpha-form", "js/alpha.js", "site_alpha_signups", "supabase.co"]) assert.ok(!h.includes(bad), f + " still has " + bad);
  }
  assert.ok(!existsSync(join(ROOT, "js", "alpha.js")), "js/alpha.js deleted");
  for (const [l, o] of [["en", en], ["fr", fr]]) {
    assert.ok(!Object.keys(o).some((k) => k.startsWith("alpha.done.")), l + " alpha.done.*");
    for (const k of ["alpha.email", "alpha.consent", "alpha.submit", "alpha.again"]) assert.ok(!(k in o), l + " " + k);
  }
});
console.log("screenshots");
t("page shows 6 game screenshots in a zoomable gallery, shots before the steps", () => {
  const h = render({ group: "", optin: "" });
  assert.ok(h.includes("data-gallery"), "gallery container");
  assert.equal((h.match(/class="shot[ "]/g) || []).length, 6);
  assert.ok(h.indexOf("data-gallery") < h.indexOf('class="test-steps"'), "gallery before the steps");
  assert.ok(h.includes("js/lightbox.js"), "lightbox script");
});
t("screenshots exist on disk with alt text keys in en and fr", () => {
  const h = render({ group: "", optin: "" });
  const names = [...h.matchAll(/assets\/heroes-dawn\/([a-z-]+?)(?:-800)?\.webp/g)].map((m) => m[1]);
  assert.ok(names.length >= 6, "image references found");
  for (const nm of new Set(names)) assert.ok(existsSync(join(ROOT, "assets", "heroes-dawn", nm + ".webp")), nm);
  for (const x of hdImages.filter((i) => names.includes(i.name))) { assert.ok(("hd.cap." + x.cap) in en && ("hd.cap." + x.cap) in fr, x.cap); }
  for (const k of ["test.shots.eyebrow", "test.shots.title"]) assert.ok(k in en && k in fr, k);
});
console.log("ios button");
t("page has a Test from iOS button to the WebGL play page, always live (no TEST link needed)", () => {
  const h = render({ group: "", optin: "" });
  assert.ok(h.includes('href="play/heroes-dawn.html"'), "link to the play page");
  assert.ok(h.includes('data-i18n="test.ios.btn"'), "button label key");
  for (const k of ["test.ios.title", "test.ios.text", "test.ios.btn"]) assert.ok(k in en && k in fr, k);
  assert.equal(en["test.ios.btn"], "Test from iOS");
});
console.log(`${n} passed`);
