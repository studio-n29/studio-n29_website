// Tests for the Playable Games pages. Run: npm run build && node tools/test-play.mjs
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { ROOT, GAMES, DEMO_GAME, gameBuildSrc, gameBuild, en, fr } from "./lib/data.mjs";

let n = 0;
const t = (name, fn) => { try { fn(); n++; console.log("  ok  ", name); } catch (e) { console.error("  FAIL", name, "\n", e.message); process.exitCode = 1; } };
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const SLUGS = ["delight", "discosmos", "hell-rising", "heroes-dawn"];

console.log("data");
t("GAMES lists the four games", () => assert.deepEqual(GAMES.map((g) => g.slug), SLUGS));
t("every hero, cover and shot exists under assets/", () => {
  for (const g of [...GAMES, DEMO_GAME]) for (const f of [g.hero, g.cover, ...g.shots]) assert.ok(existsSync(join(ROOT, "assets", f)), `${g.slug}: missing assets/${f}`);
});
t("gameBuildSrc: external URL kept, local path resolved", () => {
  assert.equal(gameBuildSrc({ build: "https://x.test/g/" }, "../"), "https://x.test/g/index.html");
  assert.equal(gameBuildSrc({ build: "builds/demo/" }, "../"), "../builds/demo/index.html");
});
t("gameBuild: local by default, external host when set", () => {
  assert.equal(gameBuild("delight", ""), "builds/delight/");
  assert.equal(gameBuild("delight", "https://play.example.test"), "https://play.example.test/delight/");
  assert.equal(gameBuild("delight", "https://play.example.test/"), "https://play.example.test/delight/");
  assert.equal(gameBuildSrc({ build: gameBuild("delight", "https://play.example.test/") }, "../"), "https://play.example.test/delight/index.html");
});
t("i18n keys exist in en and fr", () => {
  const keys = ["nav.play", "page.play.title", "page.play.desc", "play.eyebrow", "play.title", "play.lead", "play.btn.play", "play.btn.soon", "play.btn.page", "play.btn.fs", "play.loading", "play.controls", "play.warn", "play.nowebgl", "play.back", "play.shots"];
  for (const s of [...SLUGS, "demo"]) keys.push(`play.${s}.type`, `play.${s}.desc`, `play.${s}.controls`);
  for (const k of keys) { assert.ok(k in en, `en ${k}`); assert.ok(k in fr, `fr ${k}`); }
});

if (existsSync(join(ROOT, "play"))) {
  console.log("play pages");
  t("unreleased game page (delight) has no iframe, shows the soon state", () => {
    const h = read("play/delight.html");
    assert.ok(h.includes('data-i18n="play.btn.soon"'));
    assert.ok(!h.includes("<iframe"));
  });
  t("demo page embeds the demo build, noindex, not in sitemap", () => {
    const h = read("play/demo.html");
    assert.ok(h.includes('<iframe') && h.includes('src="../builds/demo/index.html"'));
    assert.ok(h.includes("noindex"));
    assert.ok(h.includes('href="../builds/demo/index.html" target="_blank"'), "new-tab link");
    const sm = read("sitemap.xml");
    assert.ok(!sm.includes("play/demo") && !sm.includes("builds/"));
    assert.ok(sm.includes("play/delight.html") && sm.includes("playable-games.html"));
  });
}

if (existsSync(join(ROOT, "playable-games.html"))) {
  console.log("library");
  t("library has 4 items, 4 panels, only the first visible", () => {
    const h = read("playable-games.html");
    assert.equal((h.match(/data-game="/g) || []).length, 4);
    const panels = h.match(/<article class="lib-panel"[^>]*>/g) || [];
    assert.equal(panels.length, 4);
    assert.equal(panels.filter((p) => !/\bhidden\b/.test(p)).length, 1);
  });
  t("unreleased games get an inert soon button, no play link", () => {
    const h = read("playable-games.html");
    assert.ok(h.includes('data-i18n="play.btn.soon"'));
    assert.ok(!/href="play\/(delight|discosmos)\.html"[^>]*>\s*<span data-i18n="play\.btn\.play"/.test(h));
    assert.ok(["hell-rising", "heroes-dawn"].every((s) => h.includes(`href="play/${s}.html"`)));
  });
}
console.log(`${n} passed`);
