/* ==========================================================
   DÉCO SUD - LE FICHIER À MODIFIER
   Tout ce qui change souvent est ici : coordonnées, univers et objets.
   ========================================================== */

/* ---------- Saison de Noël ----------
   true = le pop-up « Noël » s'affiche sur la page d'accueil (une fois par visite).
   false = il disparaît. L'univers Noël, lui, reste dans la Sélection tant qu'il est listé plus bas. */
const SAISON_NOEL_ACTIVE = true;

window.DECOSUD = {

  /* ---------- Coordonnées ---------- */
  contact: {
    email: "decosud83740@gmail.com",
    formspree: "https://formspree.io/f/xppdbjob",   // adresse d'envoi des formulaires (Formspree)
    telephone: "04 94 98 21 77",
    instagram: "https://www.instagram.com/decosud_83740/"
  },

  /* ---------- Les univers (catégories) ----------
     Pour ajouter un univers : copier une ligne, choisir un id court en minuscules
     sans accent ni espace (il sert dans l'adresse : selection.html#mon-id).
     Les filtres de la page Sélection apparaissent dans cet ordre. */
  univers: [
    { id: "noel",                 nom: "Noël" },
    { id: "arts-de-la-table",     nom: "Arts de la table" },
    { id: "matieres-et-lumieres", nom: "Matières & lumières" },
    { id: "couleurs-du-sud",      nom: "Couleurs du Sud" },
    { id: "objets-de-decoration", nom: "Objets de décoration" },
    { id: "linge-et-etoffes",     nom: "Linge & étoffes" }
  ],

  /* ---------- Nuancier « La Sardine » (25 émaux, fait main à Cassis) ----------
     Les pastilles du volet « Se renseigner » des objets qui ont un champ nuancier.
     Dans chaque objet : nuancier: { "Teinte": "assets/img/photo.jpeg" } relie une teinte à sa photo,
     "Teinte": true = la teinte se voit sur la photo principale. Les autres teintes restent au choix. */
  nuancier: [
    ["Chambray", "#7C8FA6"], ["Bleu canard", "#1B4B72"], ["Lagon", "#5BB5B0"], ["Ciel", "#7998B5"], ["Pomme", "#A3C454"],
    ["Herbe", "#3F7035"], ["Hollywood", "#2E7368"], ["Réglisse", "#1E1918"], ["Ficelle", "#B4A48E"], ["Bronze", "#745A32"],
    ["Absinthe", "#C7AD36"], ["Daim", "#C98744"], ["Ocre doré", "#9E6234"], ["Corail", "#D63F26"], ["Pêche", "#EDA892"],
    ["Framboise", "#D94354"], ["Rouge", "#D41C1C"], ["Orange", "#E65117"], ["Jaune", "#ECC01B"], ["Griotte", "#781E1E"],
    ["Goyave", "#E8742B"], ["Terracotta", "#C34A2C"], ["Blanc", "#EAE2D3"], ["Green curry", "#8B8C3B"], ["Indigo", "#232963"]
  ],
  /* ---------- Couleurs des pastilles « coloris » ----------
     Chaque objet qui a des coloris (ou des camaïeux) les affiche en pastilles dans le volet « Se renseigner ».
     Ici, la couleur de chaque nom (en hexadécimal). Un nom en deux parties (« Pêche & bordeaux »)
     donne une pastille partagée en deux. Un nom absent de la liste donne une pastille sable. */
  teintes: {
    "Vert sapin": "#1E4D36", "Rouge": "#B3261E", "Blanc": "#F1ECE2", "Doré": "#C9A44C", "Camel": "#B5814A",
    "Aubergine": "#4A2335", "Curry": "#C9A13A", "Rhubarbe": "#B8475A", "Vert": "#6E8B4E", "Gold": "#C8A464",
    "Naturel": "#D9CBB2", "Encre": "#2E3B5C", "Kaki": "#7A7A4E", "Terre brûlée": "#8A4A3A", "Ganache": "#5A3A2E",
    "Champagne": "#E6D3A8", "Or bronze": "#A67C3D", "Argent": "#C3C4C8", "Rouge carmin": "#9E1B2C",
    "Pêche": "#EDA892", "Bordeaux": "#6D1F2A", "Bleu paon": "#1F5E6E", "Ocre": "#C98A2E", "Chocolat": "#4E3328",
    "Vert sauge": "#9AAA8A", "Écru": "#EDE5D3", "Vieux rose": "#C98C8C", "Taupe": "#8B7D70", "Gris": "#A3A29C",
    "Bleu": "#8FB2BF", "Brun": "#6B4A36", "Tartan kaki": "#6F6B45", "Terracotta": "#C34A2C", "Sable": "#D8C3A0",
    "Jaune moutarde": "#C99A1F", "Beige": "#D8C8AE",
    "Tons naturels": "#D9CBB2", "Anthracite": "#3A3B3D", "Ardoise": "#5E6B73", "Rose": "#D99A9E",
    "Orange": "#E07A3A", "Bleu cobalt": "#1F4FA0", "Grisé": "#7F92A8", "Forêt": "#2F4A32"
  },
  atelierNuancier: "Chaque pièce est façonnée à la main à Cassis par l'atelier La Sardine, puis cuite deux fois : d'abord la terre, ensuite l'émail coloré. Toute la gamme existe dans les 25 coloris du nuancier, en boutique selon stock ou sur commande. Travail artisanal oblige, les dimensions sont données à titre indicatif.",

  /* ---------- Les objets ----------
     Les objets ne sont plus écrits ici : chaque objet a sa fiche dans contenu/objets/<id>.json,
     modifiable depuis l'espace d'administration (Pages CMS, https://app.pagescms.org).
     À chaque mise en ligne, outils/construire-catalogue.js transforme ces fiches en assets/catalogue.js,
     que le site lit juste après ce fichier, au format ci-dessous (inchangé) :
     - univers : l'id d'un univers ci-dessus, ou son nom tel qu'écrit ci-dessus.
       Plusieurs univers : une liste, ex. univers: ["Arts de la table", "Noël"].
       L'objet apparaît une seule fois dans « Tout », et dans chacun de ses univers.
     - nom / par : titre et sous-titre affichés sous la photo.
     - image : photo principale, celle de la grille (portrait 4:5 conseillé, 1200 px de haut).
       Le nom du fichier s'écrit exactement comme dans le dossier assets/img/ :
       majuscules, espaces et accents compris (ex. "assets/img/Vase Écume bleu.jpg").
       Laisser "" tant que la photo n'est pas prête : une cigale colorée s'affiche à la place.
     - images : photos supplémentaires (facultatif), parcourues avec les flèches du volet « Se renseigner ».
       Avec un libellé : { src: "assets/img/carnet-lune-noir.jpeg", legende: "Lune noire" }.
       Pour une simple vue (intérieur, détail) : ajouter variante: false.
       La photo principale peut aussi s'écrire ainsi : image: { src: "…", legende: "…" }.
     - couleur : couleur de la cigale de remplacement (terra, cobalt, ocre, olive).
     - coupDeCoeur : 1, 2, 3… = l'objet apparaît aussi sur la page d'accueil, dans cet ordre.
     - cadeau : true = badge « Idée cadeau » avec un petit nœud rouge (sur la carte et dans le volet).
       Pour un autre libellé : cadeau: "Idée cadeau · Secret Santa".
     - epuise : true = mention « Plus en stock » sur la carte et dans le volet.
     Détails affichés seulement dans le volet « Se renseigner » :
     - description : 1 ou 2 phrases.
     - formats : tailles ou modèles, séparés par « · ».
     - modeles / coloris / motifs / senteurs : variantes, séparées par « · ».
     - camaieux : camaïeux de couleurs, séparés par « · ».
     - tarif : prix TTC, affiché aussi sous la carte dans la grille (ex. "À partir de 30 €").
     - formatsTarifs : à la place de formats + tarif, quand chaque format a son prix.
     Ici ne restent que les cartes « Nouvelles pièces en chemin » (photo à venir, sans lien) :
       { attente: true, univers: "id-de-l-univers" }
       La couleur de fond alterne toute seule (vert sapin, terracotta, mimosa, sable).
  */
  pieces: [
    { attente: true, univers: "arts-de-la-table" },
    { attente: true, univers: "arts-de-la-table" },
    { attente: true, univers: "matieres-et-lumieres" },
    { attente: true, univers: "couleurs-du-sud" },
    { attente: true, univers: "couleurs-du-sud" },
    { attente: true, univers: "objets-de-decoration" }
  ]
};
