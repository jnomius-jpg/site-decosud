/* ==========================================================
   LES DISQUES DE LA MAISON (disques.html)
   Quatre disques, chacun une pochette en aplat de couleur avec une
   cigale jaune au centre, de la couleur du rond du disque.
   Un clic sur un morceau joue l'extrait Deezer de 30 s ; le disque
   tourne, puis enchaîne le morceau suivant comme une face qui défile.
   ========================================================== */
(function () {
  "use strict";

  var DISQUES = [
    {
      id: "clair-obscur", num: "Disque I", titre: "Clair-obscur", couleur: "nuit",
      texte: "La fin du jour, quand les ombres s'allongent et qu'on n'a pas encore allumé. Une musique qu'on écoute vraiment, et dans laquelle on se laisse absorber. Les basses lentes de Bristol, la voix de Sade, la trompette de Chet Baker. Entre mélancolie et contemplation, un peu de saudade.",
      deezer: "",
      pistes: [
        ["Angel", "Massive Attack"], ["So Real", "Jeff Buckley"], ["Heaven", "I Monster"],
        ["2 Wicky", "Hooverphonic"], ["Pearls", "Sade"], ["No Surprises", "Radiohead"],
        ["Round About Midnight", "Gotan Project & Chet Baker"], ["Générique", "Miles Davis"]
      ]
    },
    {
      id: "un-autre-sud", num: "Disque II", titre: "Un autre Sud", couleur: "mer",
      texte: "Fairuz, que le Liban écoute le matin avec le café. Le samba-jazz de Rio, une Gnossienne de Satie à la guitare. Un Sud plus large que le nôtre, de Beyrouth au Brésil, chaud et un peu nostalgique.",
      deezer: "",
      pistes: [
        ["Wahdon", "Fairuz"], ["Naranjita", "Manduka"], ["Nebulosa", "Tenório Jr."],
        ["Asas", "Domenico Lancellotti"], ["Oriental Melody (Live)", "Faraj Suleiman"],
        ["Aloula", "Fairuz"], ["Oiticumana", "Manduka"], ["Gnossienne n°1", "Thibault Cauvin & -M-"]
      ]
    },
    {
      id: "a-table-tard", num: "Disque III", titre: "À table, tard", couleur: "terre",
      texte: "La soul des années 70, et celle d'aujourd'hui qui lui ressemble. Des voix chaudes, un groove qui ne force jamais. Le dîner s'étire, on ressert un verre, et vers la fin quelqu'un monte le son.",
      deezer: "",
      pistes: [
        ["Inner City Blues (Make Me Wanna Holler)", "Marvin Gaye"], ["Ain't No Sunshine", "Bill Withers"],
        ["Time", "Curtis Harding"], ["Dusty Blue", "Charles Bradley"], ["Is It Any Wonder?", "Durand Jones & The Indications"],
        ["One Nation Under a Groove", "Funkadelic"], ["Cannock Chase", "Labi Siffre"], ["What's Going On", "Marvin Gaye"]
      ]
    },
    {
      id: "de-mere-en-fils", num: "Disque IV", titre: "De mère en fils", couleur: "olive",
      texte: "Mes disques, ceux de mon fils, et ceux qu'on a fini par aimer tous les deux. Reggiani à côté de Led Zeppelin, Sinatra à côté de Bronski Beat. Rien ne va ensemble, et pourtant tout se tient.",
      deezer: "",
      pistes: [
        ["Le vieux couple", "Serge Reggiani"], ["The World We Knew (Over and Over)", "Frank Sinatra"],
        ["I Love You More Than You'll Ever Know", "Blood, Sweat & Tears"], ["Summertime", "Big Brother & The Holding Company"],
        ["Babe I'm Gonna Leave You", "Led Zeppelin"], ["Cause We've Ended as Lovers", "Jeff Beck"],
        ["Smalltown Boy", "Bronski Beat"], ["Liberian Girl", "Michael Jackson"]
      ]
    }
  ];

  var platine = document.querySelector(".platine");
  var carrousel = document.querySelector(".range-carrousel");
  if (!platine || !carrousel) return;
  var $ = function (s) { return platine.querySelector(s); };
  var scene = $(".scene"), pistesEl = $(".pistes");

  /* ---------- Range-disques tournant : 8 cases, un disque une case sur deux,
     les autres cases attendent les prochaines ambiances ---------- */
  var NB = 8, PAS = 360 / NB;
  var CASES = [];
  for (var c = 0; c < NB; c++) CASES.push(c % 2 === 0 ? DISQUES[c / 2] || null : null);
  var CIG = '<svg class="cig" viewBox="0 0 414 1020" aria-hidden="true"><use href="assets/cigales.svg#c"/></svg>';
  carrousel.innerHTML = '<div class="range-plateau" aria-hidden="true"></div><div class="range-axe" aria-hidden="true"></div>' + CASES.map(function (d, c) {
    var pos = ' style="--a:' + (c * PAS) + 'deg"';
    var cloison = '<span class="cloison" aria-hidden="true"></span>';
    /* chaque case est pleine : quelques pochettes serrées, légèrement en éventail */
    var pile = [-13, -6.5, 0, 6.5, 13].map(function (f) {
      return '<span class="profil" style="--f:' + f + 'deg">' + (f === 0 && d ? CIG : "") + '</span><span class="dos" style="--f:' + f + 'deg"></span>';
    }).join("");
    if (!d) return '<div class="case vide" data-c="' + c + '"' + pos + '>' + cloison + '<div class="case-in">' + pile + '</div></div>';
    var i = DISQUES.indexOf(d);
    return '<div class="case pc-' + d.couleur + '" data-c="' + c + '" data-i="' + i + '"' + pos + ' aria-label="' + d.num + ', ' + d.titre + '">' + cloison +
      '<div class="case-in">' + pile + '</div></div>';
  }).join("");
  var cases = carrousel.querySelectorAll(".case");
  var legende = document.querySelector(".range-legende");
  var ecouter = document.querySelector(".range-ecouter");
  var face = 0;   /* case tournée vers le visiteur (peut dépasser 0..7, on tourne sans fin) */
  function mod(n) { return ((n % NB) + NB) % NB; }
  function tourner(n) {
    face = n;
    carrousel.style.setProperty("--rot", (-face * PAS) + "deg");
    var f = mod(face);
    cases.forEach(function (b, c) {
      var ecart = Math.min(mod(c - f), mod(f - c));
      b.setAttribute("data-ecart", ecart);
    });
    var d = CASES[f];
    legende.innerHTML = d ? '<span>' + d.num + '</span> ' + d.titre : '<span>Bientôt</span> une nouvelle ambiance';
    ecouter.hidden = !d;
  }
  function versCase(c) {   /* chemin le plus court */
    var f = mod(face), diff = mod(c - f);
    if (diff > NB / 2) diff -= NB;
    tourner(face + diff);
  }
  function sortir(c) {
    var b = cases[c], i = +b.getAttribute("data-i");
    b.classList.add("sort");
    setTimeout(function () {
      choisir(i, true);
      setTimeout(function () { b.classList.remove("sort"); }, 900);
    }, 520);
  }
  carrousel.addEventListener("click", function (e) {
    var b = e.target.closest(".case"); if (!b || glisse) return;
    var c = +b.getAttribute("data-c");
    var dejaFace = mod(face) === c;
    versCase(c);
    if (b.hasAttribute("data-i")) setTimeout(function () { sortir(c); }, dejaFace ? 0 : 650);
  });
  ecouter.addEventListener("click", function () { sortir(mod(face)); });
  document.querySelectorAll(".range-fleche").forEach(function (b) {
    b.addEventListener("click", function () { tourner(face + +b.getAttribute("data-sens")); });
  });
  /* Glisser du doigt ou de la souris pour faire tourner */
  var x0 = null, glisse = false, rot0 = 0;
  var zone = document.querySelector(".range-scene");
  zone.addEventListener("pointerdown", function (e) { x0 = e.clientX; glisse = false; rot0 = face; });
  window.addEventListener("pointermove", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0;
    if (Math.abs(dx) > 8) { glisse = true; carrousel.classList.add("glisse"); carrousel.style.setProperty("--rot", (-rot0 * PAS + dx * .35) + "deg"); }
  });
  window.addEventListener("pointerup", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    carrousel.classList.remove("glisse");
    if (glisse) { tourner(rot0 - Math.round(dx * .35 / PAS)); setTimeout(function () { glisse = false; }, 50); }
  });
  $(".d-changer").addEventListener("click", function () {
    document.querySelector(".range").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* ---------- Audio ---------- */
  var audio = new Audio();
  var courant = -1, piste = -1;
  function jsonp(url) {
    return new Promise(function (ok, ko) {
      var cb = "__decosudDq" + Math.random().toString(36).slice(2);
      var s = document.createElement("script");
      var fin = function () { delete window[cb]; s.remove(); clearTimeout(t); };
      var t = setTimeout(function () { fin(); ko("délai"); }, 8000);
      window[cb] = function (d) { fin(); ok(d); };
      s.onerror = function () { fin(); ko("réseau"); };
      s.src = url + "&output=jsonp&callback=" + cb;
      document.head.appendChild(s);
    });
  }
  function nu(s) { return s.normalize ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s; }
  var cache = {};
  function extrait(titre, artiste) {
    var k = titre + "|" + artiste;
    if (cache[k]) return cache[k];
    var base = "https://api.deezer.com/search?limit=10&q=";
    var premier = function (d) { var r = (d && d.data || []).filter(function (x) { return x.preview; }); return r.length ? r[0].preview : null; };
    var art = artiste.split(" & ")[0];
    cache[k] = jsonp(base + encodeURIComponent('artist:"' + nu(art) + '" track:"' + nu(titre) + '"')).then(premier).then(function (u) {
      return u || jsonp(base + encodeURIComponent(nu(art + " " + titre))).then(premier);
    }).then(function (u) { if (!u) throw "introuvable"; return u; });
    cache[k].catch(function () { delete cache[k]; });
    return cache[k];
  }

  function etat() {
    var lecture = !audio.paused;
    scene.classList.toggle("tourne", lecture);
    pistesEl.querySelectorAll("li").forEach(function (li, i) {
      li.classList.toggle("en-cours", i === piste);
      li.classList.toggle("joue", i === piste && lecture);
      li.querySelector("button").setAttribute("aria-pressed", i === piste && lecture ? "true" : "false");
    });
  }

  function jouer(i) {
    var d = DISQUES[courant], p = d.pistes[i];
    if (!p) { piste = -1; etat(); return; }
    if (i === piste && !audio.paused) { audio.pause(); return; }
    if (i === piste && audio.src && audio.currentTime > 0) { audio.play(); return; }
    piste = i; etat();
    scene.classList.add("charge");
    extrait(p[0], p[1]).then(function (u) {
      scene.classList.remove("charge");
      if (DISQUES[courant] !== d || piste !== i) return;
      audio.src = u;
      document.dispatchEvent(new CustomEvent("decosud:musique", { detail: audio }));
      return audio.play().then(function () {
        if (window.umami && umami.track) umami.track("ecoute-disque", { disque: d.titre, morceau: p[0] + " - " + p[1] });
      });
    }).catch(function () {
      scene.classList.remove("charge");
      var li = pistesEl.children[i];
      if (li) li.classList.add("indispo");
      if (piste === i) jouer(i + 1);   /* morceau introuvable : on passe au suivant */
    });
  }
  ["play", "pause", "ended"].forEach(function (e) { audio.addEventListener(e, etat); });
  audio.addEventListener("ended", function () { jouer(piste + 1); });   /* la face continue */
  document.addEventListener("decosud:musique", function (e) { if (e.detail !== audio) audio.pause(); });

  /* ---------- Choisir un disque ---------- */
  function choisir(i, defiler) {
    if (i === courant) return;
    audio.pause(); piste = -1;
    var d = DISQUES[i];
    courant = i;
    scene.className = "scene pc-" + d.couleur + " change";
    setTimeout(function () { scene.classList.remove("change"); }, 20);
    $(".p-num").textContent = d.num;
    $(".p-titre").textContent = d.titre;
    $(".rond-num").textContent = d.num.replace("Disque ", "");
    $(".d-num").textContent = d.num + " · " + d.pistes.length + " morceaux";
    $(".d-titre").textContent = d.titre;
    $(".d-texte").textContent = d.texte;
    var dz = $(".d-deezer");
    dz.hidden = !d.deezer; if (d.deezer) dz.href = d.deezer;
    pistesEl.innerHTML = d.pistes.map(function (p, n) {
      return '<li><button type="button" data-n="' + n + '" aria-pressed="false">' +
        '<span class="n">' + String(n + 1).padStart(2, "0") + '</span>' +
        '<span class="t">' + p[0] + '</span><span class="a">' + p[1] + '</span>' +
        '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button></li>';
    }).join("");
    cases.forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-i") === String(i) ? "true" : "false"); });
    try { history.replaceState(null, "", "#" + d.id); } catch (e) {}
    if (defiler) platine.scrollIntoView({ behavior: "smooth", block: "start" });
    etat();
  }

  pistesEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-n]"); if (b) jouer(+b.getAttribute("data-n"));
  });
  scene.addEventListener("click", function () {
    if (!audio.paused) audio.pause(); else jouer(piste < 0 ? 0 : piste);
  });

  var depart = 0;
  DISQUES.forEach(function (d, i) { if (location.hash === "#" + d.id) depart = i; });
  choisir(depart, false);
  tourner(depart * 2);
})();
