# STUDIO N29 — Site web

Site statique du studio (EN par défaut / FR) publié via GitHub Pages sur `n29-studio.fr`.

## Pages

| Page | Fichier | Source |
|---|---|---|
| Accueil | `index.html` | `tools/lib/pages/home.mjs` |
| Heroes Dawn (jeu en vedette) | `heroes-dawn.html` | `tools/lib/pages/heroes-dawn.mjs` |
| Studio | `studio.html` | `tools/lib/pages/studio.mjs` |
| Portfolio (à part, pro de Djason) | `portfolio.html` | `tools/lib/pages/portfolio.mjs` |
| Contact | `contact.html` | `tools/lib/pages/contact.mjs` |
| Jeux jouables (bibliothèque WebGL) | `playable-games.html` | `tools/lib/pages/playable-games.mjs` |
| Page d'un jeu jouable | `play/<slug>.html` (+ `play/demo.html`, exemple) | `tools/lib/pages/play.mjs` |
| Fiches projets (rattachées au portfolio) | `projects/<slug>.html` | `tools/lib/pages/project.mjs` |

Sections partagées accueil / Heroes Dawn (onglets de fonctionnalités, visionneuse de personnages, bannière wishlist) : `tools/lib/sections.mjs`.
Polices auto-hébergées (Barlow, Barlow Condensed, licence OFL) dans `assets/fonts/`. Palette « Aube Tactique » du jeu : marine `#101C29`, ivoire `#ECE7DC`, laiton `#D6AF5B`.

## Test fermé Android de Heroes Dawn

La page `heroes-dawn-test.html` (appel à l'action sur l'accueil et sur la page Heroes Dawn, ancre `#alpha`) fait rejoindre le test fermé Google Play en deux clics : 1) rejoindre un groupe Google ouvert à tous, 2) ouvrir le lien « devenir testeur » de la Play Console, puis installer le jeu et le garder 14 jours (Google demande au moins 12 testeurs inscrits sur cette durée). Le site ne collecte aucune donnée pour ce test.

Mise en place (une fois) :
1. Créer un groupe Google (Google Groups) dont tout le monde peut devenir membre, et l'ajouter comme liste de testeurs du test fermé dans la Google Play Console (Test → Test fermé → Testeurs → liste d'e-mails ou groupe Google).
2. Dans `tools/lib/data.mjs`, renseigner `TEST = { group, optin }` : `group` = lien d'invitation du groupe, `optin` = lien « devenir testeur » du test fermé. Tant qu'un lien est vide ou n'est pas en `https://`, son bouton reste désactivé (« Ouverture prochaine »).
3. `npm run build`, puis publier.

L'ancien formulaire e-mail (table Supabase `public.site_alpha_signups`, projet N29 HQ) a été retiré du site ; la table n'est plus utilisée et peut être supprimée dans le tableau de bord Supabase.

## Visuels Heroes Dawn et Hell Rising

`npm run images` importe depuis `E:\Projets\HeroesDawn` (variable `HD_ROOT` pour un autre chemin) :
- key art et logo « Aube Tactique » : `livrables/publication-stores-aube-tactique/sources/key-art-paysage.png` et `steam/library-logo_1280.png` ;
- captures réelles du jeu : pack boutiques (`livrables/publication-stores-aube-tactique`) et captures récentes de `principal/.pilot-bench` (liste `SHOTS` dans `tools/images.mjs`) ;
- key arts de production : `principal/03_Art_UI_UX/Identite/KeyArts` (liste `KEYS`) ;
- Hell Rising (variable `HR_ROOT`) : captures du prototype et rendus d'ouverture (liste `HR_SHOTS`), sans révélation de la suite de l'histoire ;
- illustrations des agents de The Dawn (cryptides inclus, ce sont des agents aussi) et de lieux : `principal/03_Art_UI_UX/Illustrations`. La liste des agents est dans `tools/lib/agents.mjs` ; leur zone, pouvoir et description (FR/EN) sont dans `i18n/{fr,en}.agents.json` (clés `ag.<slug>.t` et `ag.<slug>.d`, d'après `02_Lore_Narration/04_Agents_The_Dawn.md`).

Les fichiers générés sont dans `assets/heroes-dawn/` (committés) ; `assets/og.jpg` et `assets/projects/heroes-dawn/poster.jpg` viennent de la capsule Steam principale.

Les fichiers HTML, `sitemap.xml`, `robots.txt` et `js/i18n-data.js` sont **générés** : ne pas les éditer à la main.

## Modifier le contenu

- Textes : `i18n/{en,fr}.json` (portfolio d'origine) et `i18n/{en,fr}.studio.json` (site studio, prioritaire). Mêmes clés dans les deux langues.
- Projets (liste, technos, images) : `tools/lib/data.mjs`.
- **Lien Steam** : renseigner `STEAM_URL` dans `tools/lib/data.mjs`. Vide, les boutons affichent « Bientôt sur Steam » (non cliquable).
- Couleurs : variables `--accent` / `--gold` dans `css/base.css` et `css/studio.css`.
- CSS : on édite `css/{base,components,studio,animations}.css` ; `npm run build` les assemble dans `css/site.css` (la seule feuille chargée par les pages, avec un numéro de version). Ne jamais éditer `css/site.css`.

## Jeux jouables (WebGL)

La bibliothèque `playable-games.html` (liste à gauche, panneau à droite) et une page par jeu `play/<slug>.html` (le build dans une iframe, plein écran) sont générées depuis la liste `GAMES` de `tools/lib/data.mjs`. `play/demo.html` est une page exemple avec un mini-build (`builds/demo/`) : `noindex`, hors sitemap et hors bibliothèque.

**Ajouter ou activer un jeu**
1. Exporter le build Unity WebGL dans `builds/<slug>/` (le fichier d'entrée doit être `builds/<slug>/index.html`), ou héberger le build ailleurs et mettre son URL `https://…/` dans `build`.
2. Dans `GAMES` : renseigner l'entrée (`slug`, `name`, `hero`, `cover`, `shots`, `page`…) et passer `ready: true`. Tant que `ready` vaut `false`, le jeu affiche « Bientôt jouable » et aucun lien/iframe ne pointe vers le dossier.
3. Textes FR/EN dans `i18n/{en,fr}.studio.json` : `play.<slug>.type`, `.desc`, `.controls`.
4. `npm run build && npm run check`, puis commit du build et des fichiers générés.

**Export Unity compatible GitHub Pages** : Player Settings → Publishing Settings → *Compression Format* = **Disabled**, ou Brotli/Gzip avec **Decompression Fallback** activé (le chargeur décompresse lui-même, sans en-têtes serveur). Chaque fichier doit rester sous 100 Mo ; un build total de plusieurs centaines de Mo alourdit le dépôt : dans ce cas héberger le build ailleurs (URL externe dans `build`).

**Hébergement externe des builds (choisi)** : les builds lourds (> 100 Mo par fichier) vivent hors du dépôt, sur un hébergeur statique sans limite par fichier (ex. Cloudflare R2 avec un domaine du type `play.n29-studio.fr`). Une fois l'hébergeur prêt : 1) y envoyer chaque build dans `<slug>/` (`index.html` à la racine, fichiers servis avec le bon type MIME, HTTPS) ; 2) renseigner `BUILDS_HOST` dans `tools/lib/data.mjs` (ex. `"https://play.n29-studio.fr/"`) ; 3) passer `ready: true` pour chaque jeu en ligne ; 4) `npm run build`. Les jeux appellent alors `<BUILDS_HOST><slug>/index.html` dans l'iframe et dans le lien « Ouvrir dans un nouvel onglet ». Avec `BUILDS_HOST` vide, les builds sont lus depuis `builds/<slug>/`. **Heroes Dawn** (démo, build gzip décodé par la page) : l'hébergeur doit servir les `.unityweb` tels quels, sans recompression ni `Content-Encoding` ajouté ; vérifier après l'envoi que le jeu démarre. Le plein écran, `allow="fullscreen; autoplay; gamepad"` et l'avertissement mobile sont déjà gérés par la page de jeu.

## Commandes

```bash
npm install          # une fois (sharp, pour les images)
npm run build        # régénère toutes les pages
npm run check        # liens, clés i18n FR/EN, dossiers protégés
npm run images       # réimporte les captures Heroes Dawn (nécessite le dépôt du jeu en local)
npx http-server -p 4173 -c-1 .   # prévisualisation sur http://localhost:4173
```

Après toute modification : `npm run build && npm run check`, puis commit des fichiers générés (GitHub Pages sert le dépôt tel quel).

## Dossiers à ne pas toucher

`hd-legal-…`, `hd-test-…`, `hq-r7k29m`, `d-pwqxes9jai6i` (URLs non listées) et `CNAME`. `npm run check` vérifie qu'ils sont inchangés.
