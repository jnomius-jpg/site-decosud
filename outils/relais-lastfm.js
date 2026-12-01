/* ==========================================================
   Relais Last.fm pour le site Déco Sud (Cloudflare Worker, offre gratuite)
   Lit la page publique https://www.last.fm/user/Decosud et renvoie en JSON
   les derniers morceaux, avec le morceau en cours (« Scrobbling now »).
   Le site l'appelle depuis assets/musique.js (constante RELAIS_URL).

   Mise en place (10 min) :
   1. Créer un compte gratuit sur https://dash.cloudflare.com
   2. Workers & Pages > Create > Create Worker > nom « musique-decosud » > Deploy
   3. Edit code : tout remplacer par ce fichier > Deploy
   4. Copier l'adresse du Worker (https://musique-decosud.<compte>.workers.dev)
      et la donner à Claude, ou la coller dans RELAIS_URL.
   ========================================================== */
const UTILISATEUR = "Decosud";
const ORIGINES = ["https://chezdecosud.fr", "https://www.chezdecosud.fr", "https://jnomius-jpg.github.io"];

function decoder(s) {
  return String(s || "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
}

/* « Tuesday 1 Dec 2026, 4:05pm » (heure UTC pour un visiteur anonyme) -> millisecondes */
const MOIS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
function dateLastfm(s) {
  const m = /(\d{1,2}) (\w{3}) (\d{4}),? (\d{1,2}):(\d{2})\s*(am|pm)/i.exec(s || "");
  if (!m) return null;
  let h = +m[4] % 12;
  if (m[6].toLowerCase() === "pm") h += 12;
  return Date.UTC(+m[3], MOIS[m[2]], +m[1], h, +m[5]);
}

function analyser(html) {
  const morceaux = [];
  const lignes = html.split(/<tr\s/).slice(1);
  for (const l of lignes) {
    if (!/class="[^"]*chartlist-row/.test(l)) continue;
    const titre = /class="chartlist-name"[\s\S]*?<a[^>]*title="([^"]*)"/.exec(l);
    const artiste = /class="chartlist-artist"[\s\S]*?<a[^>]*title="([^"]*)"/.exec(l);
    if (!titre || !artiste) continue;
    const enCours = /chartlist-row--now-scrobbling/.test(l);
    const horo = /class="chartlist-timestamp[\s\S]*?<span[^>]*title="([^"]*)"/.exec(l);
    morceaux.push({
      titre: decoder(titre[1]),
      artiste: decoder(artiste[1]),
      enCours,
      t: enCours ? Date.now() : dateLastfm(horo && decoder(horo[1]))
    });
    if (morceaux.length >= 30) break;
  }
  return morceaux;
}

export default {
  async fetch(req) {
    const origine = req.headers.get("Origin") || "";
    const entetes = {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=30",
      "Access-Control-Allow-Origin": ORIGINES.includes(origine) ? origine : ORIGINES[0],
      "Vary": "Origin"
    };
    try {
      const r = await fetch("https://www.last.fm/user/" + UTILISATEUR, {
        headers: { "User-Agent": "Mozilla/5.0 (relais musique Deco Sud)", "Accept-Language": "en" },
        cf: { cacheTtl: 30, cacheEverything: true }
      });
      if (!r.ok) throw new Error("Last.fm " + r.status);
      return new Response(JSON.stringify({ morceaux: analyser(await r.text()) }), { headers: entetes });
    } catch (e) {
      return new Response(JSON.stringify({ erreur: String(e.message || e), morceaux: [] }), { status: 502, headers: entetes });
    }
  }
};
