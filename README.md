# Site vitrine Déco Sud

Site de la boutique Déco Sud, 8 rue Gabriel Péri, La Cadière-d'Azur.
Site statique (HTML, CSS, JavaScript), sans e-commerce, sans outil de construction : chaque fichier s'ouvre et se modifie tel quel.

## Les pages
- `index.html` : accueil (coups de cœur, manifeste, ambiances, guides, visite, Instagram)
- `selection.html` : la sélection d'objets, avec « Se renseigner » sur chaque pièce
- `visite.html` : adresse, horaires, plan et formulaire de demande (envoyé par e-mail via Formspree)
- `mentions-legales.html` : mentions légales et données personnelles

## Ce qu'on modifie le plus souvent
**Les objets** se gèrent dans l'espace d'administration (Pages CMS) : https://app.pagescms.org
Lucie s'y connecte avec son e-mail (invitée par Jules, sans compte GitHub), depuis son téléphone ou un ordinateur.
On y ajoute un objet (photos, nom, univers, description, prix, coloris…), on le modifie, on le retire,
ou on coche « Plus en stock ». Le site se met à jour tout seul environ 2 minutes après l'enregistrement.

Comment ça marche :
- chaque objet est une fiche `contenu/objets/<id>.json` (le formulaire est décrit dans `.pages.yml`) ;
- les photos envoyées vont dans `assets/img/`, telles quelles (jamais retouchées) ;
- à chaque mise en ligne, `.github/workflows/mise-en-ligne.yml` lance `outils/construire-catalogue.js`
  (fiches → `assets/catalogue.js`), `outils/alleger-photos.py` (redimensionne seulement les photos de plus de 1600 px,
  sur la copie en ligne), puis `outils/exporter-pieces.js` + `outils/ordonner_grille.py` (grille de la charte couleurs).
- Champs rares (nuancier La Sardine, teintes propres à une pièce, cadrage) : à écrire directement dans la fiche JSON,
  le formulaire les garde sans les afficher. Format complet décrit en haut de `assets/donnees.js`.
- Pour voir le site en local après avoir changé des fiches : `node outils/construire-catalogue.js`.

**`assets/donnees.js`** : l'e-mail de la boutique, l'adresse Formspree des formulaires, les univers, les teintes,
et les cartes « Nouvelles pièces en chemin ».

**Liens Instagram** : dans `index.html`, section « Suivez-nous », remplacer chaque lien par l'adresse du post.

**Horaires** : ils apparaissent dans `index.html`, `visite.html` et le pied de page de chaque page ; l'indicateur « ouvert / fermé » se règle dans `assets/main.js` (`SLOTS`, en minutes depuis minuit).

## Couleurs et polices
Dans `assets/style.css`, en haut (`:root`). Polices EB Garamond et DM Sans, hébergées dans `assets/fonts/` (pas d'appel à Google).

## Mise en ligne (GitHub Pages, gratuit)
Settings → Pages → Source : « GitHub Actions » (workflow `.github/workflows/mise-en-ligne.yml`, à chaque modification de `main`).

## Après une modification du style ou des scripts
Dans chaque page, les fichiers `style.css`, `donnees.js` et `main.js` sont appelés avec un numéro (`?v=1312a`). Changer ce numéro (dans toutes les pages) oblige les navigateurs à recharger la nouvelle version au lieu de garder l'ancienne en mémoire.
`catalogue.js` et `grille.js` reçoivent un numéro neuf à chaque mise en ligne, automatiquement.
