// Builds the start illustrations of the playable games (assets/play/*.webp) from the games' own title-screen art.
// Run: node tools/play-art.mjs   (env: DISCOSMOS_ROOT, HR_ROOT to override the source folders)
import sharp from "sharp";
import { join } from "node:path";
import { ROOT } from "./lib/data.mjs";

const DISCO = process.env.DISCOSMOS_ROOT || "E:/Projets/Discosmos2/Discosmos";
const HR = process.env.HR_ROOT || "E:/Projets/HellRising";
const out = (n) => join(ROOT, "assets/play", n);
const W = 1600, H = 900;
const save = async (img, name) => {
  await img.clone().webp({ quality: 82 }).toFile(out(`${name}.webp`));
  await img.clone().resize(800, 450).webp({ quality: 80 }).toFile(out(`${name}-800.webp`));
};

// Discosmos: start-screen background (transparent trapezoid) over deep space violet, with the logo on top.
const bg = await sharp(join(DISCO, "Assets/Dev/UGM/Start Screen/Background.png")).resize(W, H, { fit: "cover" }).toBuffer();
const logo = await sharp(join(DISCO, "Assets/Dev/UGM/Start Screen/discosmos_logo.png")).trim().resize({ width: Math.round(W * 0.72) }).toBuffer();
const base = sharp({ create: { width: W, height: H, channels: 3, background: "#1a0b3a" } });
await save(sharp(await base.composite([{ input: bg }, { input: logo, gravity: "centre" }]).png().toBuffer()), "discosmos-title");

// Hell Rising: the prototype's own title screen.
await save(sharp(join(HR, "Unity/Artifacts/ouverture/menu_titre.png")).resize(W, H, { fit: "cover" }), "hell-rising-title");
console.log("done");
