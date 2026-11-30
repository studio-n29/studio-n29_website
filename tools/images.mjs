// Imports the Heroes Dawn visuals ("Aube Tactique" identity, latest captures and key arts) as optimised WebP into assets/heroes-dawn/.
// Run: npm run images   (needs the game repository at HD_ROOT; the generated files are committed, so this is only for refreshes)
import sharp from "sharp";
import { mkdirSync, writeFileSync, statSync, copyFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AGENTS } from "./lib/agents.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HD = process.env.HD_ROOT || "E:/Projets/HeroesDawn";
const PUB = `${HD}/livrables/publication-stores-aube-tactique`;
// Recent phone captures (2400x1080), letterboxed to 16:9
const BENCH = `${HD}/principal/.pilot-bench`;
const KEYARTS = `${HD}/principal/03_Art_UI_UX/Identite/KeyArts`;
const ART = `${HD}/principal/03_Art_UI_UX/Illustrations`;
const OUT = join(ROOT, "assets/heroes-dawn");

// In-game captures (real Unity render, Aube Tactique UI). [name, source, caption key suffix]
export const SHOTS = [
  ["combat", `${PUB}/captures-release/04-combat.png`, "combat"],
  ["combat-sort", `${PUB}/captures-release/04b-combat-animation.png`, "combat2"],
  ["plateau", `${BENCH}/qg2c-screens/PHONE-plateau.png`, "board"],
  ["qg", `${PUB}/captures-pc/10b-qg-sans-tuto.png`, "hq"],
  ["missions", `${PUB}/steam/screenshots/03-missions_1920x1080.png`, "missions"],
  ["equipe", `${PUB}/steam/screenshots/01-equipe_1920x1080.png`, "team"],
  ["fiche", `${PUB}/steam/screenshots/02-agent_1920x1080.png`, "sheet"],
  ["grimoire", `${BENCH}/ui8p-screens/PHONE-page-grimoire.png`, "grimoire"],
  ["recrutement", `${PUB}/steam/screenshots/06-recrutement_1920x1080.png`, "recruit"],
  ["atelier", `${PUB}/steam/screenshots/04-atelier_1920x1080.png`, "craft"],
  ["expeditions", `${PUB}/steam/screenshots/05-expeditions_1920x1080.png`, "expeditions"],
  ["minijeu", `${BENCH}/ui8p-screens/PHONE-page-mini-jeux.png`, "minigame"],
  ["repaire", `${BENCH}/ui8p-screens/2400x1080-encoche__fr__repaires-popup-normal.png`, "lair"],
  ["pass", `${PUB}/captures-pc/40-pass.png`, "pass"],
  ["boutique", `${PUB}/captures-pc/50b-boutique-boosters.png`, "shop"],
];

// Illustrations from the game's art production. [slug, display name, kind, source file]
// All the agents of The Dawn that have an illustration (list in tools/lib/agents.mjs), cryptides included: they are agents too.
// [slug, label, kind, source file, zone]
export const ARTS = [
  ...AGENTS.map((a) => [a.slug, a.name, "agent", a.src, a.zone]),
  ["porte-des-enfers", "Paris", "place", "Lieux/paris_porte_des_enfers.jpg", ""],
  ["place-rouge", "Moscou", "place", "Lieux/moscou_place_rouge_futuriste.jpg", ""],
];

// Production key arts (the climax one is left out: story spoiler). [slug, caption key suffix, file]
export const KEYS = [
  ["ka-qg", "kaHq", "KA03_QG.jpg"],
  ["ka-combat", "kaFight", "KA04_Combat.jpg"],
  ["ka-recrutement", "kaRecruit", "KA05_Recrutement.jpg"],
];

// Hell Rising: captures of the playable prototype + two in-engine story renders from the opening (no later spoilers).
const HR = process.env.HR_ROOT || "E:/Projets/HellRising";
const HR_CAP = "Captures/feel-the-power";
const HR_RENDER = "04_Direction_artistique/11_Key_Arts_v01/Rendus-Unity";
const HR_SHOTS = [
  ["gros-plan", `${HR_CAP}/06_gros_plan.png`],
  ["hud", `${HR_CAP}/hud_16x9.png`],
  ["impact", `${HR_CAP}/11_poing_impact.png`],
  ["arene", `${HR_CAP}/00_vue_ensemble.png`],
  ["eda", `${HR_CAP}/09_eda.png`],
  ["paris", `${HR_RENDER}/01-paris-supernova.png`],
  ["seuil", `${HR_RENDER}/04-bloc-sisyphe.png`],
];

// Check every source before deleting anything: a moved file must not leave the site without images.
const missing = [
  ...SHOTS.map(([, src]) => src),
  ...ARTS.map((a) => `${ART}/${a[3]}`),
  ...KEYS.map(([, , f]) => `${KEYARTS}/${f}`),
  ...HR_SHOTS.map(([, rel]) => `${HR}/${rel}`),
  `${PUB}/sources/key-art-paysage.png`, `${PUB}/steam/library-logo_1280.png`, `${PUB}/steam/main-capsule_1232x706.jpg`,
].filter((f) => !existsSync(f));
if (missing.length) { console.error("Missing sources:\n" + missing.join("\n")); process.exit(1); }

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "art"), { recursive: true });
const kb = (f) => Math.round(statSync(f).size / 1024);
const webp = async (src, dest, width, q) => sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: q }).toFile(dest);

// 16:9 frame: wider captures get navy bands instead of being cropped
const NAVY = "#101C29";
const frame = (src, dest, width, q) => sharp(src).resize({ width, height: (width * 9) / 16, fit: "contain", background: NAVY }).flatten({ background: NAVY }).webp({ quality: q }).toFile(dest);

const shots = [];
for (const [name, src, cap] of SHOTS) {
  await frame(src, join(OUT, `${name}.webp`), 1600, 80);
  await frame(src, join(OUT, `${name}-800.webp`), 800, 78);
  shots.push({ name, w: 1600, h: 900, cap });
  console.log(`shot ${name}: ${kb(join(OUT, `${name}.webp`))} KB`);
}

const arts = [];
for (const [slug, label, kind, rel, zone] of ARTS) {
  const src = `${ART}/${rel}`;
  const m = await sharp(src).metadata();
  const w = Math.min(1600, m.width);
  await webp(src, join(OUT, "art", `${slug}.webp`), w, 80);
  await webp(src, join(OUT, "art", `${slug}-800.webp`), 800, 76);
  if (kind === "agent") await webp(src, join(OUT, "art", `${slug}-320.webp`), 320, 72);
  arts.push({ slug, label, kind, zone, w, h: Math.round((m.height * w) / m.width) });
  console.log(`art ${slug}: ${kb(join(OUT, "art", `${slug}.webp`))} KB`);
}

const keys = [];
for (const [slug, cap, file] of KEYS) {
  const src = `${KEYARTS}/${file}`;
  await frame(src, join(OUT, `${slug}.webp`), 1600, 82);
  await frame(src, join(OUT, `${slug}-800.webp`), 800, 78);
  keys.push({ name: slug, w: 1600, h: 900, cap });
}

// Key art (clean, no text) + transparent wordmark logo, both from the store pack
const key = `${PUB}/sources/key-art-paysage.png`;
await webp(key, join(OUT, "keyart.webp"), 1672, 84);
await webp(key, join(OUT, "keyart-960.webp"), 960, 80);
copyFileSync(`${PUB}/steam/library-logo_1280.png`, join(OUT, "logo.png"));

// Card cover + social share image from the Steam main capsule
const cap = `${PUB}/steam/main-capsule_1232x706.jpg`;
await sharp(cap).jpeg({ quality: 86 }).toFile(join(ROOT, "assets/projects/heroes-dawn/poster.jpg"));
await sharp(cap).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 84 }).toFile(join(ROOT, "assets/og.jpg"));

const HR_OUT = join(ROOT, "assets/hell-rising");
rmSync(HR_OUT, { recursive: true, force: true });
mkdirSync(HR_OUT, { recursive: true });
for (const [name, rel] of HR_SHOTS) {
  await frame(`${HR}/${rel}`, join(HR_OUT, `${name}.webp`), 1600, 80);
  await frame(`${HR}/${rel}`, join(HR_OUT, `${name}-800.webp`), 800, 76);
  console.log(`hell-rising ${name}: ${kb(join(HR_OUT, `${name}.webp`))} KB`);
}

writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ shots, keys, arts }, null, 2) + "\n");
console.log(`Wrote ${shots.length} captures + ${keys.length} key arts + ${arts.length} illustrations.`);
