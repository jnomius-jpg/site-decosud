/* ==========================================================
   MUSIQUE EN BOUTIQUE - indicateur au centre de l'en-tête
   Morceaux choisis par la boutique, en rotation. Barres dorées animées
   pendant les horaires d'ouverture (heure de Paris), grises sinon.
   Extrait de 30 s : API publique Deezer (JSONP), au clic.
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Réglages ---------- */
  /* Morceaux choisis par la boutique, qui défilent dans l'en-tête.
     Pour en ajouter ou en retirer : une ligne par morceau, { titre: "…", artiste: "…" }.
     (Le direct via Last.fm a été abandonné le 01/12/2026 : flux RSS supprimé,
     API payante, et l'iPhone ne permet pas d'envoyer les écoutes Deezer ailleurs.) */
  var PLAYLIST = [
    { titre: "Oriental Melody (Live)", artiste: "Faraj Suleiman" },
    { titre: "Aloula", artiste: "Fairuz" },
    { titre: "I Love You More Than You'll Ever Know", artiste: "Blood, Sweat & Tears" },
    { titre: "2 Wicky", artiste: "Hooverphonic" },
    { titre: "Ain't No Sunshine", artiste: "Bill Withers" },
    { titre: "Cannock Chase", artiste: "Labi Siffre" },
    { titre: "No Surprises", artiste: "Radiohead" },
    { titre: "Patria amada idolatrada", artiste: "Manduka" },
    { titre: "I Love You", artiste: "Fontaines D.C." },
    { titre: "Angel", artiste: "Massive Attack" },
    { titre: "Gnossienne n°1", artiste: "Thibault Cauvin & -M-" },
    { titre: "Maggot Brain", artiste: "Funkadelic" },
    { titre: "Surf Rider", artiste: "Il Est Vilaine" },
    { titre: "Round About Midnight", artiste: "Gotan Project & Chet Baker" },
    { titre: "Générique", artiste: "Miles Davis" },
    { titre: "Liberian Girl", artiste: "Michael Jackson" },
    { titre: "I Can't Quit You Baby", artiste: "Led Zeppelin" },
    { titre: "The World We Knew (Over and Over)", artiste: "Frank Sinatra" },
    { titre: "Pearls", artiste: "Sade" },
    { titre: "Hold Somebody", artiste: "Téo Amo" },
    { titre: "So Real", artiste: "Jeff Buckley" },
    { titre: "Nebulosa", artiste: "Tenório Jr." },
    { titre: "Wahdon", artiste: "Fairuz" },
    { titre: "L'Amour pour bouclier", artiste: "Elaine Kibaro" },
    { titre: "Babe I'm Gonna Leave You", artiste: "Led Zeppelin" },
    { titre: "Hardly Ever Smile", artiste: "Poison Girl Friend" },
    { titre: "Le vieux couple", artiste: "Serge Reggiani" },
    { titre: "Flying Away with You", artiste: "WhoMadeWho" },
    { titre: "Mystery", artiste: "Miles Davis" },
    { titre: "One Nation Under a Groove", artiste: "Funkadelic" },
    { titre: "Taxi Driver", artiste: "Gym Class Heroes" },
    { titre: "Oiticumana", artiste: "Manduka" },
    { titre: "Dusty Blue", artiste: "Charles Bradley" },
    { titre: "Summertime", artiste: "Big Brother & The Holding Company" },
    { titre: "Is It Any Wonder?", artiste: "Durand Jones & The Indications" },
    { titre: "Inner City Blues (Make Me Wanna Holler)", artiste: "Marvin Gaye" },
    { titre: "Asas", artiste: "Domenico Lancellotti" },
    { titre: "Rubberz", artiste: "Fenix Flexin" },
    { titre: "Naranjita", artiste: "Manduka" },
    { titre: "Time", artiste: "Curtis Harding" },
    { titre: "Smalltown Boy", artiste: "Bronski Beat" },
    { titre: "What's Going On", artiste: "Marvin Gaye" },
    { titre: "Cause We've Ended as Lovers", artiste: "Jeff Beck" },
    { titre: "Rubberband of Life", artiste: "Miles Davis" },
    { titre: "Heaven", artiste: "I Monster" }
  ];
  var ROTATION_MS = 4 * 60 * 1000;   /* un morceau toutes les 4 minutes, le même pour tous les visiteurs */
  var ACTUALISATION_MS = 20 * 1000;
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
  var STATUT = "Entendu à la boutique";
  var STATUT_COURT = "À la boutique";   /* petits écrans (menu burger) */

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
  /* Le bloc porte aussi le lien vers la page des disques, montré au survol */
  var bloc = document.createElement("span");
  bloc.className = "ecoute-bloc";
  bloc.appendChild(el);
  if (!document.body.classList.contains("disques-page")) {
    var versDisques = document.createElement("a");
    versDisques.className = "ecoute-disques";
    versDisques.href = "disques.html";
    versDisques.setAttribute("data-umami-event", "clic-indicateur-disques");
    versDisques.innerHTML = 'Tous nos disques <span aria-hidden="true">→</span>';
    bloc.appendChild(versDisques);
  }
  logo.insertAdjacentElement("afterend", bloc);
  var statutEl = el.querySelector(".ecoute-statut");
  var titreEl = el.querySelector(".ecoute-titre");
  var astuceEl = el.querySelector(".ecoute-astuce");

  var courant = null;   /* { titre, artiste } affiché */
  var enDirect = false;

  statutEl.innerHTML = '<span class="long"></span><span class="court" aria-hidden="true"></span>';
  statutEl.firstChild.textContent = STATUT;
  statutEl.lastChild.textContent = STATUT_COURT;

  function afficher(m, direct) {
    var change = !courant || courant.titre !== m.titre || courant.artiste !== m.artiste;
    enDirect = direct;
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

  /* ---------- Rotation ---------- */
  function actualiser() {
    if (!audio.paused || verrou) return;   /* on ne change pas de morceau pendant l'écoute d'un extrait */
    var i = Math.floor(Date.now() / ROTATION_MS) % PLAYLIST.length;
    var m = PLAYLIST[i];
    var change = !courant || courant.titre !== m.titre || courant.artiste !== m.artiste;
    if (change && courant) {
      el.classList.add("fondu");
      setTimeout(function () { afficher(m, ouvert(Date.now())); el.classList.remove("fondu"); }, 400);
    } else afficher(m, ouvert(Date.now()));
  }

  /* ---------- Extrait Deezer (JSONP) ---------- */
  var audio = new Audio();
  audio.preload = "none";
  var extrait = null;      /* promesse de l'URL de l'extrait pour le morceau courant */
  var verrou = false;      /* vrai pendant la reprise d'un extrait après un changement de page */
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
    el.classList.remove("reprendre");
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
  /* Une seule musique à la fois sur la page (les disques ont leur propre lecteur) */
  document.addEventListener("decosud:musique", function (e) { if (e.detail !== audio) audio.pause(); });
  audio.addEventListener("play", function () { if (audio.src !== SILENCE) document.dispatchEvent(new CustomEvent("decosud:musique", { detail: audio })); });
  ["play", "pause", "ended"].forEach(function (ev) {
    audio.addEventListener(ev, function () { if (audio.src !== SILENCE) majEtat(); });
  });
  audio.addEventListener("ended", function () { try { audio.currentTime = 0; } catch (e) {} });

  /* ---------- Continuité entre les pages ----------
     Le site a plusieurs pages : changer de page coupe le son. On garde le morceau,
     l'adresse de l'extrait et la position, puis on reprend sur la page suivante.
     Si le navigateur bloque la reprise automatique (iPhone notamment), le morceau
     reste affiché et un toucher le relance là où il s'était arrêté. */
  var CLE = "decosud-extrait";
  window.addEventListener("pagehide", function () {
    try {
      if (!audio.paused && audio.src && audio.src !== SILENCE && courant) {
        sessionStorage.setItem(CLE, JSON.stringify({ titre: courant.titre, artiste: courant.artiste, url: audio.currentSrc || audio.src, t: audio.currentTime, at: Date.now() }));
      } else sessionStorage.removeItem(CLE);
    } catch (e) {}
  });
  ["pause", "ended"].forEach(function (ev) { audio.addEventListener(ev, function () { if (!el.classList.contains("reprendre")) verrou = false; }); });
  function reprendre() {
    var r = null;
    try { r = JSON.parse(sessionStorage.getItem(CLE) || "null"); sessionStorage.removeItem(CLE); } catch (e) { return; }
    if (!r || !r.url || Date.now() - r.at > 20000 || r.t > 29) return;
    verrou = true;
    setTimeout(function () { if (audio.paused) { verrou = false; el.classList.remove("reprendre"); } }, 60000);
    afficher({ titre: r.titre, artiste: r.artiste }, ouvert(Date.now()));
    extrait = Promise.resolve(r.url);
    audio.preload = "auto";
    audio.src = r.url;
    audio.addEventListener("loadedmetadata", function () { try { audio.currentTime = r.t; } catch (e) {} }, { once: true });
    audio.play().then(function () { el.classList.remove("reprendre"); }).catch(function () {
      el.classList.add("reprendre");
      astuceEl.textContent = "Reprendre l'extrait";
    });
  }

  /* ---------- Démarrage ---------- */
  reprendre();
  actualiser();
  var minuterie = setInterval(actualiser, ACTUALISATION_MS);
  document.addEventListener("visibilitychange", function () {
    clearInterval(minuterie);
    if (!document.hidden) { actualiser(); minuterie = setInterval(actualiser, ACTUALISATION_MS); }
  });
})();
