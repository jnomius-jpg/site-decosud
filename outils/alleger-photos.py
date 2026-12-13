"""Allège les photos trop lourdes des objets, au moment de la mise en ligne uniquement.

Usage (dans .github/workflows/mise-en-ligne.yml) :
    node outils/exporter-pieces.js > /tmp/pieces.json
    python3 outils/alleger-photos.py /tmp/pieces.json --sur-place

Une photo dont le grand côté dépasse 1600 px (photo de téléphone envoyée depuis l'espace
d'administration) est seulement REDIMENSIONNÉE à 1280 px de grand côté : ni couleur, ni contraste,
ni recadrage ne changent (choix de Jules, 27/11 : on ne retouche jamais les photos d'origine).
Le profil couleur est conservé et la photo est remise droite selon son orientation EXIF.
Les photos d'origine restent intactes dans le dépôt : seule la copie mise en ligne est allégée.
Toutes les photos actuelles du site font déjà moins de 1600 px : elles ne sont pas touchées.
"""
import sys, os, json
from PIL import Image, ImageOps

RACINE = os.path.join(os.path.dirname(__file__), "..")
SEUIL, CIBLE = 1600, 1280

def main():
    if "--sur-place" not in sys.argv:
        sys.exit("À lancer seulement pendant la mise en ligne (ajouter --sur-place) : les fichiers sont remplacés.")
    pieces = json.load(open(sys.argv[1]))
    vues = sorted({v for p in pieces for v in p.get("vues", [])})
    n = 0
    for v in vues:
        f = os.path.join(RACINE, v)
        if not os.path.exists(f):
            continue
        im = Image.open(f)
        if max(im.size) <= SEUIL:
            continue
        icc, fmt = im.info.get("icc_profile"), im.format
        im = ImageOps.exif_transpose(im)
        r = CIBLE / max(im.size)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        opts = {"icc_profile": icc} if icc else {}
        if fmt == "JPEG":
            im.convert("RGB").save(f, "JPEG", quality=88, subsampling=0, **opts)
        else:
            im.save(f, fmt, **opts)
        n += 1
        print("Allégée :", v, "->", im.size)
    print(n, "photo(s) allégée(s) sur", len(vues))

if __name__ == "__main__":
    main()
