# Playable Games — bibliothèque de jeux WebGL (design court)

## Intention
Permettre aux visiteurs de jouer aux jeux du studio directement dans le navigateur. Une page « Playable Games » présente les jeux comme une bibliothèque Epic Games ; chaque jeu a sa page dédiée qui lance son build WebGL (Unity). Premiers jeux : Delight, Hell Rising, Heroes Dawn (builds en cours de création par Djason).

## Objectifs
- Bibliothèque : liste de jeux à gauche, grand panneau à droite (key art, titre, genre/moteur, bouton **Jouer**, lien vers la page du jeu, captures, description, contrôles).
- Bouton **Jouer** : ouvre la page de jeu dédiée.
- Page de jeu : en-tête/pied du site, cadre de jeu (iframe), bouton plein écran, état de chargement, touches, avertissement « mieux sur ordinateur ».
- Une page exemple avec un vrai mini-build WebGL de démonstration, qui sert de modèle.
- Ajouter un jeu = une entrée dans une liste (`data.mjs`) + ses textes FR/EN.
- Bilingue FR/EN comme le reste du site, via le générateur existant.

## Hors périmètre
- Comptes, sauvegardes en ligne, classements.
- Support mobile des builds (simple avertissement).
- Créer ou exporter les builds Unity (fait par Djason).

## À éviter
- Éditer à la main les HTML générés (`npm run build` les régénère).
- Toucher aux dossiers protégés (voir README).
- Lister dans la bibliothèque ou le sitemap la page exemple.

## Approches étudiées
1. Builds dans le dépôt (`builds/<jeu>/`) : simple, mais limite 100 Mo par fichier et dépôt qui grossit.
2. Hébergement externe : dépôt léger, mais second service à gérer.
3. **Retenue (choisie par Djason) : réglage par jeu.** Chaque jeu déclare l'emplacement de son build (dossier local par défaut, ou URL externe). On démarre en local et on déplace un jeu sans toucher au reste.

Mise en page : liste à gauche + panneau détaillé (choisie), plutôt qu'une grille de cartes ; cartes empilées sur mobile.

## Conception
- **Données** : `GAMES` dans `tools/lib/data.mjs` : `slug`, `name`, `cover`/`hero`, `engine`, `build` (chemin local ou URL), `aspect`, contrôles ; textes dans `i18n/{fr,en}.studio.json` (`play.<slug>.*`).
- **Pages générées** : `playable-games.html` (bibliothèque), `play/<slug>.html` (une par jeu), `play/demo.html` (exemple, `noindex`, hors sitemap et hors liste). Sources : `tools/lib/pages/playable-games.mjs` et `play.mjs`.
- **Builds** : `builds/<slug>/index.html` ; le build s'affiche dans une iframe, ce qui isole le modèle HTML Unity et accepte une URL externe. Démo : `builds/demo/` (WebGL brut, sans dépendance).
- **Navigation** : entrée « Jouer / Play » dans l'en-tête et le pied de page, ajout au sitemap, à `tools/check.mjs` si besoin.
- **JS/CSS** : sélection de jeu dans la bibliothèque (`js/library.js`, avec repli sans JS : premier jeu affiché) ; bouton plein écran sur la page de jeu ; styles dans `css/studio.css`, palette existante.
- **README** : consigne d'export Unity compatible GitHub Pages (compression désactivée, ou « decompression fallback »), limite 100 Mo, et comment déclarer un build externe.

## Laissé au réalisateur
Détails visuels (espacements, animations), textes de description des jeux (brouillon FR/EN, à relire par Djason), choix d'images parmi `assets/`.
