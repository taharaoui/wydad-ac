# Basket : saisie dans l'admin

Les matchs et le classement du basket se saisissent dans l'admin (`/admin`, rubrique **Sport**). Le site se met à jour dès l'enregistrement, sans redéploiement.

| Ce que vous saisissez | Où ça s'affiche |
|---|---|
| Matchs (hors Botola) | Calendrier de l'accueil : prochains matchs, résultats des 14 derniers jours et, toujours, les 3 derniers résultats. Page `/basketball` : prochain match et tous les résultats. |
| Classements (hors Botola) | Page `/basketball/standings`. |

Tant qu'aucun match n'est publié et que le classement n'a aucune ligne, le site affiche les données intégrées au code (`apps/web/src/lib/basketball.ts`).

## Saisir un match

Sport › Matchs (hors Botola) › Nouveau match.

| Champ | À saisir |
|---|---|
| Identifiant | `bb-<domicile>-<extérieur>-<date>`, par exemple `bb-wac-ass-2026-11-30`. Il ne sert qu'à l'admin et doit être unique. |
| Section | Basket-ball |
| Compétition | DISLOG Basketball League |
| Équipe à domicile / à l'extérieur | Les deux clubs. |
| Date et heure du match | L'heure de **votre appareil**. Si vous êtes au Maroc, c'est l'heure du Maroc. Pour un résultat dont l'heure est inconnue, saisissez **12:00** : un match terminé n'affiche que sa date. |
| Journée | Facultatif : « 8e journée ». |
| Lieu | Vide pour un match à domicile (la salle Mohammed V s'affiche, traduite). Sinon, le nom de la salle. |
| État du match | « À venir » avant le match, « Terminé » après. |
| Score domicile / extérieur | **Obligatoires** quand le match est « Terminé » : l'admin refuse d'enregistrer sans eux. |
| Lien billetterie | La page du match sur wydad.ticketing.ma. Le bouton « Acheter des billets » disparaît dès que le match est terminé. |
| Statut | « Publié » pour l'afficher. Un brouillon reste invisible. |

Après le match : ouvrez-le dans la liste, passez l'état à « Terminé », saisissez les deux scores et enregistrez.

Pour un match déjà joué, créez-le directement en « Terminé » avec son score.

## Mettre à jour le classement

Sport › Classements (hors Botola). Il y a une ligne par club, soit 12 lignes, toutes dans la compétition **DISLOG Basketball League**.

| Champ | À saisir |
|---|---|
| Position | 1 à 12 |
| Équipe | Le club. Il ne peut avoir qu'une ligne par classement. |
| Joués, Gagnés, Perdus | Obligatoires. « Joués » doit être égal à gagnés + nuls + perdus. |
| Nuls | Laissez vide : il n'y a pas de nul au basket. |
| Points | Les points au classement (2 par victoire, 1 par défaite). |
| Différence (+/-) | Telle que publiée, par exemple `191` ou `-91`. Laissez vide si vous ne l'avez pas : elle est alors calculée avec les points marqués et encaissés, s'ils sont saisis. Sinon, le site affiche « — ». |

Après chaque journée, ouvrez chaque ligne et mettez-la à jour. La liste affiche J, V, D, +/- et Pts pour relire d'un coup d'œil.

## Équipes

Les 12 clubs de la saison 2026-27 sont déjà créés (Sport › Équipes).

- **Identifiant de l'écusson** :
  - `tm_…` reprend l'écusson du club de football ;
  - `bb-…` désigne un club sans équipe de football (par exemple `bb-as-sale`). Il affiche ses initiales tant qu'il n'a pas d'écusson.
- **Écusson** : importez le logo d'un club pour remplacer ses initiales.
- **C'est le Wydad** : cochée uniquement pour le Wydad. Le site le reconnaît grâce à cette case (écusson, ligne mise en avant dans le classement, victoires et défaites).
