# Page d'inscription au test fermé de Heroes Dawn (conception courte)

## Pourquoi
Il faut au moins 12 testeurs inscrits au test fermé Google Play de Heroes Dawn, ouvert à tout le monde. L'inscription doit être la plus simple possible pour le visiteur.

## Objectifs / hors objectifs
- Objectif : une page dédiée, claire, où le visiteur rejoint le test en suivant deux boutons.
- Hors objectif : collecter ou stocker des adresses e-mail sur le site pour ce test (aucune donnée personnelle à gérer), compteur d'inscrits, iOS.
- À éviter : une page qui promet « un clic » alors que le visiteur doit en faire deux, sans le dire.

## Approches envisagées
- A. Groupe Google ouvert à tous + lien d'inscription au test : aucun e-mail stocké, aucune liste à importer, deux clics pour le visiteur. **Choisie** par vous.
- B. Formulaire e-mail existant : import manuel du CSV, attente de l'invitation.
- C. Bouton « Se connecter avec Google » : un clic, mais configuration Google en plus et import manuel.

## Conception
- Nouvelle page `heroes-dawn-test.html` (FR/EN, comme le reste du site), liée depuis la section Alpha de la page Heroes Dawn et depuis l'accueil.
- Trois étapes visibles : 1) « Rejoindre le groupe » (bouton vers le groupe Google), 2) « Devenir testeur » (bouton vers le lien d'inscription Google Play), 3) « Installer l'application et la garder installée » (Google Play exige que les testeurs restent inscrits 14 jours d'affilée).
- Les deux liens se règlent à un seul endroit, `TEST = { group, optin }` dans `tools/lib/data.mjs`. Tant qu'ils sont vides, les boutons affichent « Ouverture prochaine » et ne mènent nulle part, pour ne pas publier de lien mort.
- Mention claire : Android uniquement, compte Google requis, aucune donnée collectée par le site.
- Ajoutée au plan du site, vérifiée par `npm run check`, et couverte par un test (boutons actifs avec liens renseignés, état « bientôt » sans liens).

## Ce que je décide moi-même (à corriger si besoin)
- Décision de l'utilisateur (aucun inscrit à ce jour) : le formulaire e-mail est **supprimé** (section de la page Heroes Dawn, de l'accueil, script `js/alpha.js`, styles et textes associés) et remplacé par un bloc d'appel à l'action vers la nouvelle page. La table Supabase `site_alpha_signups` n'est pas touchée.
- Adresse de la page : `heroes-dawn-test.html`.

## Reste à faire par vous
Créer le groupe Google (ouvert à tous), l'ajouter comme liste de testeurs du test fermé dans la Play Console, puis me donner les deux liens (groupe, inscription au test).
