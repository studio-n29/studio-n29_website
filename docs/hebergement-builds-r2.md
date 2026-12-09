# Héberger les builds WebGL sur Cloudflare R2 (gratuit)

Les builds lourds (> 100 Mo par fichier) ne peuvent pas aller sur GitHub Pages. Ils vivent dans un bucket Cloudflare R2, servi sur un sous-domaine (`play.n29-studio.fr`). Le site les lit via `BUILDS_HOST` dans `tools/lib/data.mjs`.

Offre gratuite R2 (vérifiée le 2026-12-09) : 10 Go de stockage, 1 M d'écritures et 10 M de lectures par mois, sortie de données gratuite. Au-delà : 0,015 $/Go/mois, sans plafond automatique (surveiller la facturation). Cloudflare peut demander une carte bancaire à l'inscription à R2.

## 1. Cloudflare
1. Créer un compte sur cloudflare.com et activer R2 (menu *R2 Object Storage*).
2. Créer un bucket, par exemple `n29-play` (région automatique).

## 2. Domaine `play.n29-studio.fr`
Le domaine personnalisé exige que la zone DNS de `n29-studio.fr` soit sur Cloudflare.
1. Ajouter le site `n29-studio.fr` à Cloudflare, **recopier tous les enregistrements DNS existants** (dont ceux de GitHub Pages et de la messagerie), puis changer les serveurs DNS chez le registrar. Vérifier que `https://n29-studio.fr` fonctionne toujours après la propagation.
2. Dans le bucket : *Settings → Public access → Custom Domains → Connect Domain* → `play.n29-studio.fr`.
3. Ne pas utiliser le domaine `r2.dev` en production (limité en débit, réservé aux tests).

## 3. Envoyer un build
Installer `rclone`, le configurer avec une clé API R2 (*R2 → Manage API tokens*, droits « Object Read & Write » limités à ce bucket) : `rclone config` → type *s3*, provider *Cloudflare*, endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, remote nommé `r2`.

Ne jamais mettre la clé dans le dépôt du site.

```powershell
rclone copy "E:\Projets\HeroesDawn\builds\webgl-showroom\v5" r2:n29-play/heroes-dawn --progress
```

Règles :
- `index.html` à la racine du dossier du jeu : l'adresse du jeu est `https://play.n29-studio.fr/<slug>/index.html`.
- Garder l'arborescence du build telle quelle (chemins relatifs).
- **Heroes Dawn** (gzip décodé par la page) : servir les `.unityweb` tels quels, sans `Content-Encoding` ni recompression. Après l'envoi, vérifier que le jeu démarre.
- Ne jamais recompresser un build Unity avec « decompression fallback ».

## 4. Brancher le site
1. Dans `tools/lib/data.mjs` : `BUILDS_HOST = "https://play.n29-studio.fr/"`.
2. Passer `ready: true` pour chaque jeu dont le build est en ligne (après validation de Djason).
3. `npm run build && npm run check`, puis commit et push.
4. Tester `https://n29-studio.fr/play/<slug>.html` : le jeu démarre dans l'iframe, le plein écran et « Ouvrir dans un nouvel onglet » fonctionnent.

## Mises à jour d'un build
Renvoyer le dossier avec `rclone sync` (supprime les fichiers retirés du build). Les navigateurs peuvent garder l'ancien build en cache : si besoin, vider le cache Cloudflare du domaine.
