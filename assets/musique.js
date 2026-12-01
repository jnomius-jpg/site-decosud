/* ==========================================================
   MUSIQUE EN BOUTIQUE - indicateur au centre de l'en-tête
   Source : API publique ListenBrainz, profil « Decosud ». Seuls les morceaux joués
   pendant les horaires d'ouverture (heure de Paris) sont montrés.
   Extrait de 30 s : API publique Deezer (JSONP), au clic.
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Réglages ---------- */
  /* Profil ListenBrainz (gratuit, ouvert, sans clé) : https://listenbrainz.org
     Le flux RSS de Last.fm n'existe plus (404) et son API exige un abonnement Pro
     (constaté le 01/12/2026). ListenBrainz donne aussi le morceau en cours. */
  var LB_USER = "Decosud";
  /* Relais Last.fm (Cloudflare Worker gratuit, code dans outils/relais-lastfm.js).
     S'il est renseigné, il remplace ListenBrainz. */
  var RELAIS_URL = "https://musique-decosud.jnomius.workers.dev/";
  var LB_API = "https://api.listenbrainz.org/1/user/" + encodeURIComponent(LB_USER);
  var REPLI = { titre: "Nebulosa", artiste: "Tenório Jr." };
  var EN_DIRECT_MS = 15 * 60 * 1000;  /* « en écoute » si en cours ou scrobblé il y a moins de 15 min (un morceau peut durer 10 min) */
  var ACTUALISATION_MS = 45 * 1000;
  /* Horaires d'ouverture, en minutes depuis minuit (0 = dimanche … 6 = samedi) */
  var HORAIRES = {
    0: [[600, 780]],                 /* dimanche 10h00-13h00 */
    1: [],                           /* lundi fermé */
    2: [[600, 750], [870, 1110]],    /* mardi à samedi 10h00-12h30 / 14h30-18h30 */
    3: [[600, 750], [870, 1110]],
    4: [[600, 750], [870, 1110]],
    5: [[600, 750], [870, 1110]],
    6: [[600, 750], [870, 1110]]
  };
  var STATUT_DIRECT = "En écoute à la boutique";
  var STATUT_DERNIER = "Dernière musique écoutée à la boutique";
  /* Versions courtes pour les petits écrans (menu burger) */
  var COURT_DIRECT = "En écoute";
  var COURT_DERNIER = "Dernière écoute";

  var bar = document.querySelector(".header .bar");
  var logo = bar && bar.querySelector(".logo");
  if (!bar || !logo || !window.fetch) return;

  /* ---------- Heure de Paris ---------- */
  var JOURS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  } catch (e) { return; }
  function ouvert(ms) {
    var p = {};
    fmt.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    var j = JOURS[p.weekday], m = (+p.hour % 24) * 60 + +p.minute;
    return (HORAIRES[j] || []).some(function (c) { return m >= c[0] && m < c[1]; });
  }

  /* ---------- Élément ---------- */
  var el = document.createElement("button");
  el.type = "button";
  el.className = "ecoute";
  el.innerHTML =
    '<span class="ecoute-barres" aria-hidden="true"><i></i><i></i><i></i></span>' +
    '<span class="ecoute-texte">' +
      '<span class="ecoute-statut"></span>' +
      '<span class="ecoute-point" aria-hidden="true">·</span>' +
      '<span class="ecoute-titre"></span>' +
    "</span>" +
    '<span class="ecoute-astuce" aria-hidden="true">Écouter un extrait</span>';
  logo.insertAdjacentElement("afterend", el);
  var statutEl = el.querySelector(".ecoute-statut");
  var titreEl = el.querySelector(".ecoute-titre");
  var astuceEl = el.querySelector(".ecoute-astuce");

  var courant = null;   /* { titre, artiste } affiché */
  var enDirect = false;

  function afficher(m, direct) {
    var change = !courant || courant.titre !== m.titre || courant.artiste !== m.artiste;
    enDirect = direct;
    statutEl.innerHTML = '<span class="long"></span><span class="court" aria-hidden="true"></span>';
    statutEl.firstChild.textContent = direct ? STATUT_DIRECT : STATUT_DERNIER;
    statutEl.lastChild.textContent = direct ? COURT_DIRECT : COURT_DERNIER;
    if (change) {
      if (courant && !audio.paused) arreter();
      courant = m;
      titreEl.textContent = m.titre + " - " + m.artiste;
      extrait = null;
    }
    majEtat();
  }
  function majEtat() {
    var lecture = !audio.paused;
    el.classList.toggle("vit", enDirect || lecture);
    el.classList.toggle("joue", lecture);
    astuceEl.textContent = lecture ? "Mettre en pause" : "Écouter un extrait";
    el.setAttribute("aria-label", statutEl.firstChild.textContent + " : " + titreEl.textContent + ". " + astuceEl.textContent + " (30 secondes)");
    el.setAttribute("aria-pressed", lecture ? "true" : "false");
  }

  /* ---------- Morceaux récents ---------- */
  function json(u) {
    return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  function versMorceau(l, enCours) {
    var md = l.track_metadata || {};
    return {
      titre: md.track_name,
      artiste: md.artist_name,
      t: enCours ? Date.now() : (l.listened_at && l.listened_at * 1000),
      enCours: enCours
    };
  }
  function lireFlux() {
    if (RELAIS_URL) {
      return json(RELAIS_URL).then(function (d) {
        return (d.morceaux || []).map(function (m) {
          return { titre: m.titre, artiste: m.artiste, t: m.enCours ? Date.now() : m.t, enCours: !!m.enCours };
        });
      });
    }
    var enCours = json(LB_API + "/playing-now").then(function (d) {
      return ((d.payload && d.payload.listens) || []).map(function (l) { return versMorceau(l, true); });
    }).catch(function () { return []; });
    var ecoutes = json(LB_API + "/listens?count=30").then(function (d) {
      return ((d.payload && d.payload.listens) || []).map(function (l) { return versMorceau(l, false); });
    });
    return Promise.all([enCours, ecoutes]).then(function (r) { return r[0].concat(r[1]); });
  }

  function actualiser(apres) {
    lireFlux().then(function (liste) {
      var valides = liste.filter(function (m) { return m.titre && m.artiste && m.t && ouvert(m.t); });
      valides.sort(function (a, b) { return b.t - a.t; });
      var m = valides[0];
      if (!m) return afficher(REPLI, false);
      var direct = ouvert(Date.now()) && (m.enCours || Date.now() - m.t < EN_DIRECT_MS);
      afficher({ titre: m.titre, artiste: m.artiste }, direct);
    }).catch(function () {
      if (!courant) afficher(REPLI, false);
      else afficher(courant, false);
    }).then(function () { if (typeof apres === "function") apres(); });
  }

  /* ---------- Extrait Deezer (JSONP) ---------- */
  var audio = new Audio();
  audio.preload = "none";
  var extrait = null;      /* promesse de l'URL de l'extrait pour le morceau courant */
  var SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

  function jsonp(url) {
    return new Promise(function (ok, ko) {
      var cb = "__decosudDz" + Math.random().toString(36).slice(2);
      var s = document.createElement("script");
      var fin = function () { delete window[cb]; s.remove(); clearTimeout(minuterie); };
      var minuterie = setTimeout(function () { fin(); ko("délai"); }, 8000);
      window[cb] = function (d) { fin(); ok(d); };
      s.onerror = function () { fin(); ko("réseau"); };
      s.src = url + "&output=jsonp&callback=" + cb;
      document.head.appendChild(s);
    });
  }
  function sansAccents(s) { return s.normalize ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s; }
  function chercherExtrait(m) {
    var base = "https://api.deezer.com/search?limit=10&q=";
    var precis = 'artist:"' + sansAccents(m.artiste) + '" track:"' + sansAccents(m.titre) + '"';
    var premier = function (d) {
      var r = (d && d.data || []).filter(function (x) { return x.preview; });
      return r.length ? r[0].preview : null;
    };
    return jsonp(base + encodeURIComponent(precis)).then(premier).then(function (u) {
      return u || jsonp(base + encodeURIComponent(sansAccents(m.artiste + " " + m.titre))).then(premier);
    }).then(function (u) { if (!u) throw "introuvable"; return u; });
  }
  function preparer() {
    if (!extrait && courant) {
      extrait = chercherExtrait(courant);
      extrait.catch(function () {});
    }
    return extrait;
  }

  function arreter() { audio.pause(); try { audio.currentTime = 0; } catch (e) {} majEtat(); }
  function indisponible() {
    astuceEl.textContent = "Extrait indisponible";
    el.classList.add("sans-extrait");
    setTimeout(function () { el.classList.remove("sans-extrait"); majEtat(); }, 2500);
  }

  el.addEventListener("pointerenter", preparer);
  el.addEventListener("focus", preparer);
  el.addEventListener("touchstart", preparer, { passive: true });
  el.addEventListener("click", function () {
    if (!audio.paused) { audio.pause(); return; }
    var m = courant, p = preparer();
    if (!p) return;
    /* Débloque la lecture sur iPhone pendant le geste, avant la réponse de Deezer */
    if (!audio.src || audio.src === SILENCE) { audio.src = SILENCE; audio.play().catch(function () {}); }
    el.classList.add("charge");
    p.then(function (u) {
      el.classList.remove("charge");
      if (m !== courant) return;
      if (audio.src !== u) audio.src = u;
      return audio.play().then(function () {
        if (window.umami && umami.track) umami.track("ecoute-extrait", { morceau: m.titre + " - " + m.artiste });
      });
    }).catch(function () { el.classList.remove("charge"); extrait = null; indisponible(); });
  });
  ["play", "pause", "ended"].forEach(function (ev) {
    audio.addEventListener(ev, function () { if (audio.src !== SILENCE) majEtat(); });
  });
  audio.addEventListener("ended", function () { try { audio.currentTime = 0; } catch (e) {} });

  /* ---------- Démarrage ---------- */
  /* Invisible jusqu'à la première réponse (ou 4 s), pour ne pas afficher le repli puis le changer */
  el.classList.add("attente");
  var montrer = function () { el.classList.remove("attente"); };
  setTimeout(function () { if (!courant) afficher(REPLI, false); montrer(); }, 4000);
  actualiser(montrer);
  var minuterie = setInterval(function () { actualiser(); }, ACTUALISATION_MS);
  document.addEventListener("visibilitychange", function () {
    clearInterval(minuterie);
    if (!document.hidden) { actualiser(); minuterie = setInterval(function () { actualiser(); }, ACTUALISATION_MS); }
  });
})();
