# Playable Games Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter au site une bibliothèque « Playable Games » (liste à gauche + panneau détaillé), une page de jeu WebGL par jeu, et une page exemple avec un mini-build de démonstration.

**Architecture:** Même mécanique que le reste du site : une liste `GAMES` dans `tools/lib/data.mjs`, deux générateurs de pages (`playable-games.mjs`, `play.mjs`) appelés par `tools/build.mjs`, textes FR/EN dans `i18n/*.studio.json`. Le build WebGL est affiché dans une iframe (dossier local `builds/<slug>/` ou URL externe).

**Tech Stack:** Node ESM (générateur existant), HTML/CSS/JS vanilla, WebGL brut pour la démo. Aucune nouvelle dépendance.

**Spec:** `docs/superpowers/specs/2026-12-09-playable-games-design.md`

## Global Constraints

- Les fichiers HTML, `sitemap.xml`, `css/site.css`, `js/i18n-data.js` sont générés : ne jamais les éditer à la main ; on lance `npm run build`.
- CSS : éditer `css/studio.css` (jamais `css/site.css`). Palette existante (`--gold`, marine `#101C29`, ivoire `#ECE7DC`).
- Toute clé i18n existe en `en` ET `fr` (`i18n/{en,fr}.studio.json`) ; `npm run check` doit passer.
- Ne pas toucher `hd-legal-4f7a2c91e6b3`, `hd-test-2088620bed5f92562b0e18cc`, `hq-r7k29m`, `d-pwqxes9jai6i`, `CNAME`.
- Dossiers : bibliothèque `playable-games.html`, pages de jeu `play/<slug>.html`, builds `builds/<slug>/index.html`.
- La page `play/demo.html` : `noindex`, absente du sitemap et de la bibliothèque.
- Jeux : `delight`, `hell-rising`, `heroes-dawn`.
- Commits : uniquement sur demande de l'utilisateur ; les étapes « Commit » sont à exécuter seulement s'il l'a demandé.

## Review Focus

- Jeu dont le build n'est pas encore déposé (`ready: false`) : bouton « Bientôt jouable » inactif, jamais de lien ni d'iframe vers un dossier absent (sinon `npm run check` échoue et le visiteur voit une 404).
- Navigateur sans JavaScript : la bibliothèque affiche le premier jeu et reste utilisable.
- Navigateur sans WebGL ou mobile : message clair sur la page de jeu, pas de cadre vide.
- Build externe (`build` commençant par `https://`) : iframe sans vérification de fichier local.
- Changement de langue FR/EN : tous les textes des nouvelles pages se traduisent (clés présentes).

---

### Task 1: Données, textes et build de démonstration

**Files:**
- Modify: `tools/lib/data.mjs` (ajouter après `PROJECTS`)
- Modify: `i18n/en.studio.json`, `i18n/fr.studio.json`
- Create: `builds/demo/index.html`
- Create: `tools/test-play.mjs`

**Interfaces:**
- Produces (`data.mjs`):
  - `GAMES: Array<{ slug: string, name: string, hero: string, cover: string, engine: string, build: string, ready: boolean, aspect: string, shots: string[] }>` — `hero`/`cover`/`shots` sont des chemins relatifs à `assets/` ; `build` vaut `builds/<slug>/` par défaut ou une URL `https://…` ; `aspect` ex. `"16 / 9"`.
  - `DEMO_GAME` : même forme, `slug: "demo"`, `ready: true`, `build: "builds/demo/"`.
  - `gameBuildSrc(g, prefix): string` — renvoie `g.build` tel quel s'il commence par `https://`, sinon `prefix + g.build + "index.html"`.
- Produces (i18n, clés en/fr) : `nav.play`, `page.play.title`, `page.play.desc`, `play.eyebrow`, `play.title`, `play.lead`, `play.btn.play`, `play.btn.soon`, `play.btn.page`, `play.btn.fs`, `play.loading`, `play.controls`, `play.warn`, `play.nowebgl`, `play.back`, `play.shots`, et pour chaque slug `play.<slug>.type`, `play.<slug>.desc`, `play.<slug>.controls` (slugs : `delight`, `hell-rising`, `heroes-dawn`, `demo`).

- [ ] **Step 1: Write the failing test** — `tools/test-play.mjs` (même style que `tools/test-time.mjs`, `node:assert`) vérifiant : `GAMES` contient exactement les slugs `delight`, `hell-rising`, `heroes-dawn` ; chaque `hero` existe sous `assets/` ; `gameBuildSrc({build:"https://x.test/g/"}, "../") === "https://x.test/g/"` ; `gameBuildSrc({build:"builds/demo/"}, "../") === "../builds/demo/index.html"` ; toutes les clés i18n ci-dessus existent dans `en` et `fr`.
- [ ] **Step 2: Run** `node tools/test-play.mjs` → FAIL (`GAMES` non exporté).
- [ ] **Step 3: Implement** `GAMES`, `DEMO_GAME`, `gameBuildSrc` dans `data.mjs`. Images : Delight `projects/delight/07.webp`, Hell Rising `hell-rising/gros-plan.webp`, Heroes Dawn `projects/heroes-dawn/poster.jpg` ; `shots` = 3 captures existantes de chaque jeu (`assets/hell-rising/*.webp`, `assets/projects/delight/*.webp`, `assets/heroes-dawn/*.webp`). Les trois jeux : `ready: false`. Ajouter les clés i18n (brouillons FR/EN des descriptions et contrôles, courts ; avertissement : « Mieux sur ordinateur, clavier recommandé »).
- [ ] **Step 4: Implement `builds/demo/index.html`** — page autonome avec un `<canvas>` WebGL qui affiche un triangle coloré en rotation (shaders inline, aucune dépendance) ; si `getContext("webgl")` est nul, afficher un texte de repli.
- [ ] **Step 5: Run** `node tools/test-play.mjs` → PASS.
- [ ] **Step 6: Commit** (si demandé) : `feat(play): game data, i18n keys, demo WebGL build`.

---

### Task 2: Page de jeu (`play/<slug>.html`) et page exemple

**Files:**
- Create: `tools/lib/pages/play.mjs`
- Create: `js/play.js`
- Modify: `tools/build.mjs`, `tools/lib/layout.mjs` (option `play` dans `scripts`), `tools/check.mjs`, `css/studio.css`
- Test: `tools/test-play.mjs`

**Interfaces:**
- Consumes: `GAMES`, `DEMO_GAME`, `gameBuildSrc`, `t`, `tx`, `head`, `header`, `footer`, `scripts` (Task 1 et existant).
- Produces: `render(game, { demo?: boolean }): string` dans `play.mjs` (prefix `"../"`, canonical `SITE/play/<slug>.html`) ; `scripts(prefix, { play: true })` charge `js/play.js`.

- [ ] **Step 1: Extend the test** — après `npm run build`, `play/delight.html` existe, contient `data-i18n="play.btn.soon"` et aucune `<iframe` (jeu `ready: false`) ; `play/demo.html` contient `<iframe` avec `src="../builds/demo/index.html"`, `noindex`, et `sitemap.xml` ne contient ni `play/demo` ni `builds/`.
- [ ] **Step 2: Run** `npm run build && node tools/test-play.mjs` → FAIL.
- [ ] **Step 3: Implement** `play.mjs` : bandeau titre (image `hero`), cadre `<div class="play-frame" style="aspect-ratio:${aspect}">` avec iframe `loading="lazy"` si `ready`, sinon panneau « Bientôt jouable » ; barre d'outils (bouton plein écran `data-fullscreen`, lien retour `../playable-games.html`) ; blocs contrôles (`play.<slug>.controls`) et avertissement `play.warn`. `build.mjs` : générer `play/<slug>.html` pour chaque jeu + `play/demo.html` (hors `urls` du sitemap, ajouter `play/<slug>.html` des jeux au sitemap). `check.mjs` : ajouter `playable-games.html` et `play/*.html` à `pages`, ignorer les URL `https://`.
- [ ] **Step 4: Implement `js/play.js`** — bouton `[data-fullscreen]` appelle `requestFullscreen` sur `.play-frame` (masqué si l'API est absente) ; détecte l'absence de WebGL (`canvas.getContext("webgl2")` et `"webgl"`) et affiche `play.nowebgl` ; retire l'état « chargement » à l'événement `load` de l'iframe.
- [ ] **Step 5: CSS** dans `css/studio.css` : `.play-frame` (cadre noir, bordure `--line`, plein largeur du `.wrap`), `.play-bar`, `.play-soon`, `.play-warn`.
- [ ] **Step 6: Run** `npm run build && node tools/test-play.mjs && npm run check` → PASS.
- [ ] **Step 7: Vérifier dans le navigateur** : `npx http-server -p 4173 -c-1 .`, ouvrir `/play/demo.html` : le triangle tourne, le plein écran fonctionne, FR/EN bascule ; `/play/delight.html` affiche « Bientôt jouable ».
- [ ] **Step 8: Commit** (si demandé) : `feat(play): game pages and demo sample page`.

---

### Task 3: Bibliothèque « Playable Games »

**Files:**
- Create: `tools/lib/pages/playable-games.mjs`
- Create: `js/library.js`
- Modify: `tools/build.mjs`, `tools/lib/layout.mjs` (`scripts` option `library`), `css/studio.css`
- Test: `tools/test-play.mjs`

**Interfaces:**
- Consumes: `GAMES`, `gameBuildSrc` non utilisé ici ; `head`, `header`, `footer`, `scripts`, `sectionHead`.
- Produces: `render(): string` ; structure : `<ul class="lib-list">` de `<button class="lib-item" data-game="<slug>" aria-pressed>` et un `<article class="lib-panel" id="panel-<slug>">` par jeu (tous présents dans le HTML ; `hidden` sur tous sauf le premier).

- [ ] **Step 1: Extend the test** — `playable-games.html` contient 3 `data-game=`, 3 panneaux `lib-panel`, un seul sans `hidden`, un lien « Jouer » vers `play/<slug>.html` uniquement pour les jeux `ready`, et le bouton `play.btn.soon` (sans `href`) pour les autres.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `playable-games.mjs` : en-tête de section (`play.eyebrow/title/lead`), colonne liste (vignette `cover` + nom + moteur), panneau (image `hero` en fond, nom, `play.<slug>.type`, bouton **Jouer** ou « Bientôt jouable », bouton secondaire vers la page du jeu (`heroes-dawn.html` / `hell-rising.html` / `projects/delight.html`), `play.<slug>.desc`, captures `shots` en `loading="lazy"`, contrôles). Brancher dans `build.mjs` et le sitemap.
- [ ] **Step 4: Implement `js/library.js`** — clic ou flèches haut/bas sur `.lib-item` : met à jour `aria-pressed`, affiche le panneau correspondant, `history.replaceState` avec `#<slug>` ; à l'ouverture, sélectionne le jeu du hash s'il existe. Sans JS le premier panneau reste visible.
- [ ] **Step 5: CSS** : grille deux colonnes (liste ~280 px + panneau) ≥ 900 px ; en dessous, liste horizontale défilante au-dessus du panneau ; état actif doré ; respecter `prefers-reduced-motion`.
- [ ] **Step 6: Run** `npm run build && node tools/test-play.mjs && npm run check` → PASS.
- [ ] **Step 7: Vérifier dans le navigateur** (bureau + `resize_window` mobile) : sélection, hash, bouton « Bientôt jouable » inerte, aucune erreur console.
- [ ] **Step 8: Commit** (si demandé) : `feat(play): playable games library page`.

---

### Task 4: Navigation, documentation et vérification finale

**Files:**
- Modify: `tools/lib/layout.mjs` (`NAV`, `footer`), `README.md`

**Interfaces:**
- Consumes: clé `nav.play` (Task 1) ; `playable-games.html` (Task 3).

- [ ] **Step 1: Implement** — ajouter `["play", "playable-games.html", "nav.play"]` à `NAV` (après `heroes`) ; lien dans la colonne « Studio » du pied de page ; `current` = `"play"` passé par `playable-games.mjs` et `play.mjs`.
- [ ] **Step 2: README** — section « Jeux jouables » : tableau des pages, comment ajouter un jeu (entrée `GAMES`, clés `play.<slug>.*`, passer `ready: true` une fois `builds/<slug>/` déposé), consigne d'export Unity pour GitHub Pages (Compression Format : Disabled, ou Decompression Fallback activé ; fichiers < 100 Mo ; sinon `build: "https://…"`).
- [ ] **Step 3: Run** `npm run build && node tools/test-play.mjs && npm run check` → tout PASS ; `git status` montre uniquement les fichiers attendus (aucun dossier protégé).
- [ ] **Step 4: Vérification finale dans le navigateur** : parcours complet accueil → menu « Jouer » → bibliothèque → page démo ; FR/EN ; mobile.
- [ ] **Step 5: Commit** (si demandé) : `feat(play): nav entry and docs`.
