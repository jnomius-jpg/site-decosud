// Construit assets/catalogue.js à partir des fiches contenu/objets/*.json
// (une fiche par objet, éditées dans l'espace d'administration Pages CMS ou à la main).
// Usage : node outils/construire-catalogue.js
// Lancé automatiquement à chaque mise en ligne (.github/workflows/mise-en-ligne.yml).
// Le site lit ensuite les objets exactement comme avant (format décrit dans assets/donnees.js).
const fs = require("fs"), path = require("path");
const RACINE = path.join(__dirname, "..");
const DOSSIER = path.join(RACINE, "contenu/objets");

// "/assets/img/Vase%20bleu.jpeg" -> "assets/img/Vase bleu.jpeg" (chemin tel qu'écrit dans le dossier)
const chemin = s => {
  let c = String(s || "").trim().replace(/^\/+/, "");
  try { c = decodeURIComponent(c); } catch (e) {}
  return c.normalize("NFC");
};
const texte = v => typeof v === "string" ? v.trim() : v;
const joindre = v => Array.isArray(v) ? v.map(texte).filter(Boolean).join(" · ") : texte(v);

// Une photo de la fiche { src, legende, variante } -> format du site
function photo(ph) {
  if (typeof ph === "string") return chemin(ph);
  const src = chemin(ph.src), legende = texte(ph.legende) || "", variante = texte(ph.variante) || "";
  if (!src) return null;
  if (variante) return legende ? { src, legende, variante } : { src, legende: variante, variante };
  if (legende) return { src, legende, variante: false };
  return src;
}

const LISTES = ["formatsTarifs", "formats", "coloris", "modeles", "motifs", "senteurs", "camaieux"];
const GERES = new Set(["nom", "par", "univers", "photos", "description", "tarif", "cadeau", "cadeauLibelle", "epuise", "coupDeCoeur", "rang"].concat(LISTES));

const fiches = fs.readdirSync(DOSSIER).filter(f => f.endsWith(".json")).map(f => {
  const o = JSON.parse(fs.readFileSync(path.join(DOSSIER, f), "utf8"));
  return { id: f.replace(/\.json$/, ""), o };
});
// Ordre stable : celui d'origine (rang), puis les nouvelles fiches par nom de fichier
fiches.sort((a, b) => ((a.o.rang ?? 1e9) - (b.o.rang ?? 1e9)) || a.id.localeCompare(b.id));

const erreurs = [];
const pieces = fiches.map(({ id, o }) => {
  const p = { id, univers: [].concat(o.univers || []).filter(Boolean), nom: texte(o.nom) || "", par: texte(o.par) || "" };
  if (!p.nom) erreurs.push(id + " : pas de nom");
  if (!p.univers.length) erreurs.push(id + " : aucun univers");
  if (p.univers.length === 1) p.univers = p.univers[0];
  const photos = (o.photos || []).map(photo).filter(Boolean);
  p.image = photos[0] || "";
  if (photos.length > 1) p.images = photos.slice(1);
  for (const ph of photos) {
    const f = typeof ph === "string" ? ph : ph.src;
    if (!fs.existsSync(path.join(RACINE, f))) erreurs.push(id + " : photo introuvable " + f);
  }
  if (o.description) p.description = texte(o.description);
  if (o.tarif) p.tarif = texte(o.tarif);
  for (const k of LISTES) { const v = joindre(o[k]); if (v) p[k] = v; }
  if (o.cadeau) p.cadeau = texte(o.cadeauLibelle) || true;
  if (o.epuise) p.epuise = true;
  if (o.coupDeCoeur) p.coupDeCoeur = +o.coupDeCoeur;
  for (const k of Object.keys(o)) if (!GERES.has(k) && o[k] != null && o[k] !== "") p[k] = o[k];   // nuancier, teintes, cadrage…
  return p;
});

fs.writeFileSync(path.join(RACINE, "assets/catalogue.js"),
  "/* Généré par outils/construire-catalogue.js à partir de contenu/objets/. Ne pas modifier à la main :\n" +
  "   modifier les fiches (espace d'administration) ; le fichier est refait à chaque mise en ligne. */\n" +
  "window.DECOSUD.pieces = " + JSON.stringify(pieces, null, 1) + ".concat(window.DECOSUD.pieces || []);\n");
console.log(pieces.length + " objets, dont " + pieces.filter(p => p.epuise).length + " plus en stock.");
if (erreurs.length) { console.log("À vérifier :\n- " + erreurs.join("\n- ")); }
