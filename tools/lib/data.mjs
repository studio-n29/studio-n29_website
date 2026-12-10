// Shared data + i18n helpers for the site generator.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (f) => JSON.parse(readFileSync(join(ROOT, f), "utf8"));

export const SITE = "https://n29-studio.fr";
export const EMAIL = "dm.nathiez@gmail.com";
export const MALT = "https://www.malt.fr/profile/djasonnathiez";
export const LINKEDIN = "https://www.linkedin.com/in/djason-nathiez-391b2b365";
export const ACCESS_KEY = "2061a5e7-2cc7-434f-b98f-9d11cdc1b6da"; // Web3Forms public key (client-side by design)

/** Android Alpha sign-up (Supabase, table public.site_alpha_signups: insert-only for the public key). Export the list as CSV from the Supabase dashboard
 *  (Table Editor > site_alpha_signups > Export) and import the emails in Google Play Console. The publishable key is public by design. */
export const ALPHA = { url: "https://ulwbghlrglwccozbdlvr.supabase.co", key: "sb_publishable_0Zig_nNczVDf_U5MuMxEQQ_fU1b0J8m" };
/** Google Play closed test of Heroes Dawn (page heroes-dawn-test.html). Fill both links once the Google Group and the Play Console test exist;
 *  an empty or non-https link renders a disabled "opening soon" button, never a dead link. group: Google Group (open to everyone) used as the tester list;
 *  optin: the "become a tester" link shown in the Play Console for the closed test. */
export const TEST = { group: "", optin: "" };
export const testLink = (url) => { const u = typeof url === "string" ? url.trim() : ""; return /^https:\/\//.test(u) ? u : null; };

/** Steam store page of Heroes Dawn. Leave empty until the page exists: the wishlist button then shows "Coming soon on Steam". */
export const STEAM_URL = "";

// i18n: i18n/{en,fr}.json hold the original keys; i18n/{en,fr}.studio.json hold the studio-site keys (they override).
export const fr = { ...read("i18n/fr.json"), ...read("i18n/fr.studio.json"), ...read("i18n/fr.agents.json") };
export const en = { ...read("i18n/en.json"), ...read("i18n/en.studio.json"), ...read("i18n/en.agents.json") };
export const t = (k) => {
  if (!(k in en)) throw new Error(`Missing i18n key (en): ${k}`);
  if (!(k in fr)) throw new Error(`Missing i18n key (fr): ${k}`);
  return en[k];
};
/** Element with translatable text. html=true allows markup in the value. */
export const tx = (tag, key, cls = "", html = false, extra = "") =>
  `<${tag}${cls ? ` class="${cls}"` : ""}${extra ? " " + extra : ""} ${html ? "data-i18n-html" : "data-i18n"}="${key}">${t(key)}</${tag}>`;

const hdManifest = read("assets/heroes-dawn/manifest.json");
/** In-game captures: [{ name, w, h, cap }] */
export const hdImages = hdManifest.shots;
/** Production key arts: [{ name, w, h, cap }] */
export const hdKeys = hdManifest.keys;
/** Illustrations: [{ slug, label, kind: "agent" | "place", zone: "ny" | "paris" | "moscow" | "salem" | "", w, h }] (cryptides are agents too, zone "salem") */
export const hdArts = hdManifest.arts;

const m = (slug, list) => list.map(([f, w, h]) => ({ src: `${slug}/${f}`, w, h }));
// Animated WebP clips (get a "gameplay" badge in the galleries)
export const ANIM = new Set(["beat-strike/08.webp",
  ...["01", "02", "03", "04", "05"].map((n) => `discosmos/${n}.webp`), ...["01", "02", "03", "04", "05", "06", "07"].map((n) => `delight/${n}.webp`),
  "sweet-courrier/03.webp", "sweet-courrier/05.webp", "sweet-courrier/06.webp"]);

/** cat: "game" | "tool". href overrides the default projects/<slug>.html (Heroes Dawn has its own page). */
export const PROJECTS = [
  { slug: "heroes-dawn", name: "Heroes Dawn", href: "heroes-dawn.html", cover: "heroes-dawn/poster.jpg", cat: "game", engine: "Unity 6", tech: ["Unity 6", "C#", "Clean architecture", "Editor tools"], status: "wip", featured: true },
  { slug: "discosmos", name: "Discosmos", cover: "discosmos/03.webp", cat: "game", engine: "Unity (URP)", tech: ["Unity", "C#", "Photon", "Netcode"], c: 4,
    media: m("discosmos", [["06.webp", 1326, 2048], ["01.webp", 512, 394], ["02.webp", 512, 364], ["03.webp", 512, 353], ["04.webp", 527, 445], ["05.webp", 601, 513]]) },
  { slug: "beat-strike", name: "Beat Strike", cover: "beat-strike/07.webp", coverFit: "contain", cat: "game", engine: "Unity 2021 LTS", tech: ["Unity", "C#", "Editor tools", "Rhythm engine"], c: 5,
    media: m("beat-strike", [["01.webp", 1913, 1011], ["04.webp", 1253, 711], ["02.webp", 279, 635], ["03.webp", 296, 239], ["05.webp", 294, 284], ["06.webp", 512, 503], ["07.webp", 362, 646], ["08.webp", 294, 640]]) },
  { slug: "delight", name: "Delight", cover: "delight/03.webp", cat: "game", engine: "Unity 6", tech: ["Unity 6", "C#", "FSM AI", "Audio"], c: 5,
    video: "https://www.youtube.com/watch?v=Ls7xzg5Ivjg",
    media: m("delight", [["07.webp", 1124, 554], ["01.webp", 890, 490], ["02.webp", 512, 408], ["03.webp", 512, 309], ["04.webp", 638, 508], ["05.webp", 512, 224], ["06.webp", 638, 508]]) },
  { slug: "sweet-courrier", name: "Sweet Courrier", cover: "sweet-courrier/05.webp", cat: "game", engine: "Unity", tech: ["Unity", "C#", "Physics", "Local co-op"], c: 3,
    media: m("sweet-courrier", [["02.webp", 512, 304], ["03.webp", 512, 272], ["04.webp", 667, 211], ["05.webp", 612, 442], ["06.webp", 512, 272]]) },
  { slug: "n29-hq", name: "N29 HQ", cover: "n29-hq/01.webp", cat: "tool", engine: "Web app (PWA)", tech: ["JavaScript", "WebCrypto", "Supabase", "PWA"], c: 5,
    media: m("n29-hq", [["01.webp", 1280, 860], ["02.webp", 1280, 860], ["03.webp", 1280, 860], ["04.webp", 1280, 860], ["05.webp", 1280, 860], ["06.webp", 1280, 860], ["07.webp", 390, 844], ["08.webp", 390, 844]]) },
  { slug: "project-x", name: "Project X", cover: "project-x-cover.svg", cat: "game", engine: "Unity", tech: ["Unity", "C#"], c: 3, status: "nda", nda: true },
];
/** Where the WebGL builds are hosted. Large builds (> 100 MB per file) cannot live on GitHub Pages: upload each build to an external static host
 *  under <BUILDS_HOST><slug>/ (index.html at its root) and put the base URL here, e.g. "https://play.n29-studio.fr/". Empty: builds are served from builds/<slug>/ in this repo. */
export const BUILDS_HOST = "https://play.n29-studio.fr/"; // Cloudflare R2 bucket n29-play, custom domain
export const gameBuild = (slug, host = BUILDS_HOST) => (host ? `${host.replace(/\/*$/, "/")}${slug}/` : `builds/${slug}/`);
/** Playable (WebGL) games. Image paths are relative to assets/. `credits` (optional): { school, team: [{ name, role }] } shown under the controls ; fill `team` with the real names. `build` is a local folder (builds/<slug>/, with an index.html) or an https:// URL.
 *  Set ready: true once the build is uploaded: until then the game shows "Coming soon" and no iframe/link points to the missing folder. */
export const GAMES = [
  { slug: "heroes-dawn", name: "Heroes Dawn", hero: "heroes-dawn/keyart.webp", cover: "heroes-dawn/keyart-960.webp", engine: "Unity 6", build: gameBuild("heroes-dawn"), ready: true, aspect: "16 / 9", page: "heroes-dawn.html",
    shots: ["heroes-dawn/combat-800.webp", "heroes-dawn/plateau.webp", "heroes-dawn/qg.webp"] },
  { slug: "hell-rising", name: "Hell Rising", hero: "play/hell-rising.webp", cover: "play/hell-rising-800.webp", engine: "Unity", build: gameBuild("hell-rising"), ready: true, aspect: "16 / 9", page: "hell-rising.html",
    shots: ["hell-rising/hud-800.webp", "hell-rising/impact-800.webp", "hell-rising/arene-800.webp"] },
  { slug: "delight", name: "Delight", hero: "play/delight.webp", cover: "play/delight-800.webp", engine: "Unity 6", build: gameBuild("delight"), ready: true, credits: { school: "Rubika", team: [] }, aspect: "16 / 9", page: "projects/delight.html",
    shots: ["projects/delight/03.webp", "projects/delight/04.webp", "projects/delight/06.webp"] },
  { slug: "discosmos", name: "Discosmos", hero: "play/discosmos.webp", cover: "play/discosmos-800.webp", engine: "Unity (URP)", build: gameBuild("discosmos"), ready: true, credits: { school: "Rubika", team: [] }, aspect: "16 / 9", page: "projects/discosmos.html",
    shots: ["projects/discosmos/01.webp", "projects/discosmos/02.webp", "projects/discosmos/03.webp"] },
];
/** Sample page (play/demo.html): same layout as a game page, with a tiny WebGL demo. Not listed in the library or the sitemap. */
export const DEMO_GAME = { slug: "demo", name: "WebGL demo", hero: "hell-rising/gros-plan.webp", cover: "hell-rising/gros-plan-800.webp", engine: "WebGL", build: "builds/demo/", ready: true, aspect: "16 / 9", page: "playable-games.html", shots: [] };
export const gameBuildSrc = (g, prefix) => (/^https:\/\//.test(g.build) ? `${g.build.replace(/\/*$/, "/")}index.html` : `${prefix}${g.build}index.html`);
export const projectHref = (p, prefix) => `${prefix}${p.href || `projects/${p.slug}.html`}`;
