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
  var pile = document.querySelector(".bac-pile");
  if (!platine || !pile) return;
  var $ = function (s) { return platine.querySelector(s); };
  var scene = $(".scene"), pistesEl = $(".pistes");
  var body = document.body;
  var avant = document.querySelectorAll(".disques-cover, .disques-intro, .bac");

  /* ---------- Le bac : les 4 disques en arc, qu'on fait tourner ----------
     La pochette choisie au milieu, face à soi ; ses voisines s'arrondissent de
     part et d'autre, la quatrième attend derrière. On tourne à la molette, au
     doigt, aux flèches ou en cliquant une pochette de côté ; un clic sur celle
     du milieu ouvre le disque. */
  var N = DISQUES.length, actif = 0;
  var CIG = '<svg class="p-art" viewBox="0 0 414 1020" aria-hidden="true"><use href="assets/cigales.svg#c"/></svg>';
  pile.className = "caisse";
  pile.setAttribute("role", "listbox");
  pile.setAttribute("aria-label", "Les disques");
  pile.tabIndex = 0;
  pile.innerHTML = DISQUES.map(function (d, j) {
    return '<div class="vin" role="option" data-j="' + j + '" aria-label="' + d.num + ', ' + d.titre + '"><div class="vin-face bac-pochette pc-' + d.couleur + '">' +
      '<span class="p-haut"><span>Déco Sud</span><span>' + d.num + '</span></span>' + CIG +
      '<span class="p-titre">' + d.titre + '</span><span class="p-filet"></span><span class="p-sign">La Cadière-d\'Azur</span></div></div>';
  }).join("");
  var vins = pile.querySelectorAll(".vin");
  var legende = document.querySelector(".bac-legende");
  function mod(n) { return ((n % N) + N) % N; }
  var f = 0, cible = 0, focus = -1, anime = false;
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function dessiner() {
    var W = vins[0].offsetWidth || 260, R = W * 2.3;
    for (var j = 0; j < N; j++) {
      var d = j - f; d = d - N * Math.round(d / N);           /* écart le plus court, entre -2 et 2 */
      var ad = Math.abs(d);
      /* toutes sur un grand cercle : les voisines s'arrondissent, la quatrième s'efface au loin */
      var th = d * 31;
      var st = vins[j].style;
      st.transform = "translateZ(" + (-R).toFixed(1) + "px) rotateY(" + th.toFixed(2) + "deg) translateZ(" + R.toFixed(1) + "px)";
      st.zIndex = 100 - Math.round(ad * 10);
      st.opacity = ad <= 1 ? 1 : Math.max(0, 1 - (ad - 1) * 1.6);
      st.setProperty("--voile", Math.min(ad, 1) * 0.18);
    }
  }
  function boucle() {
    var dx = cible - f;
    f = Math.abs(dx) < 0.002 || reduit ? cible : f + dx * 0.09;
    dessiner();
    var j = mod(Math.round(f));
    if (j !== focus) choisirFocus(j);
    if (f !== cible) requestAnimationFrame(boucle); else anime = false;
  }
  function viser(x) { cible = x; if (!anime) { anime = true; requestAnimationFrame(boucle); } }
  function choisirFocus(j) {
    if (focus >= 0) { vins[focus].classList.remove("devant"); vins[focus].setAttribute("aria-selected", "false"); }
    focus = j; actif = j;
    var d = DISQUES[j];
    vins[j].classList.add("devant"); vins[j].setAttribute("aria-selected", "true");
    body.setAttribute("data-feuillet", d.id);
    legende.innerHTML = '<span>' + d.num + ' · ' + d.pistes.length + ' morceaux</span>' + d.titre;
  }
  /* tourner jusqu'au disque i par le chemin le plus court */
  function feuilleter(n) {
    var i = mod(n), base = Math.round(cible), d = i - mod(base);
    d = d - N * Math.round(d / N);
    viser(base + d);
  }

  /* Doigt ou souris : on fait tourner le bac en le glissant */
  var x0 = null, f0 = 0, glisse = false;
  pile.addEventListener("pointerdown", function (e) { x0 = e.clientX; f0 = cible; glisse = false; });
  window.addEventListener("pointermove", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0;
    if (Math.abs(dx) > 6) glisse = true;
    if (glisse) viser(f0 - dx / ((vins[0].offsetWidth || 240) * 0.9));
  });
  window.addEventListener("pointerup", function () {
    if (x0 === null) return; x0 = null;
    if (glisse) viser(Math.round(cible));
    setTimeout(function () { glisse = false; }, 60);
  });
  /* Molette et pavé tactile */
  var dernier = 0;
  pile.addEventListener("wheel", function (e) {
    var dlt = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;   /* le défilement vertical reste à la page */
    e.preventDefault();
    var t = Date.now(); if (t - dernier < 380 || Math.abs(dlt) < 4) return;
    dernier = t; viser(Math.round(cible) + (dlt > 0 ? 1 : -1));
  }, { passive: false });
  pile.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); viser(Math.round(cible) + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); viser(Math.round(cible) - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortir(focus); }
  });
  pile.addEventListener("click", function (e) {
    var v = e.target.closest(".vin"); if (!v || glisse) return;
    var j = +v.getAttribute("data-j");
    if (j === focus) sortir(j); else feuilleter(j);
  });
  function sortir(j) {
    vins[j].classList.add("sort");
    setTimeout(function () { vins[j].classList.remove("sort"); }, 900);
    ouvrir(j);
  }
  document.querySelector(".bac-ecouter").addEventListener("click", function () { sortir(focus < 0 ? 0 : focus); });
  document.querySelectorAll(".bac-fleche").forEach(function (b) {
    b.addEventListener("click", function () { viser(Math.round(cible) + +b.getAttribute("data-sens")); });
  });
  window.addEventListener("resize", dessiner);

  /* ---------- Ouvrir / fermer un disque : le bac s'efface, l'ambiance s'installe ---------- */
  function ouvrir(i) {
    var dejaOuvert = body.classList.contains("vue-disque");
    choisir(i);
    body.removeAttribute("data-feuillet"); /* le halo pâle s'efface : seul le halo sombre reste */
    body.setAttribute("data-album", DISQUES[i].id);
    if (dejaOuvert) return;
    body.classList.add("bac-sort");
    setTimeout(function () {
      avant.forEach(function (el) { el.hidden = true; });
      platine.hidden = false;
      body.classList.remove("bac-sort");
      body.classList.add("vue-disque");
      window.scrollTo(0, 0);
      requestAnimationFrame(function () { platine.classList.add("visible"); });
    }, 450);
  }
  function fermer() {
    audio.pause();
    platine.classList.remove("visible");
    body.classList.remove("vue-disque");
    body.removeAttribute("data-album");
    setTimeout(function () {
      platine.hidden = true;
      avant.forEach(function (el) { el.hidden = false; });
      feuilleter(courant < 0 ? 0 : courant);
      document.querySelector(".bac").scrollIntoView({ block: "center" });
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
    }, 350);
  }
  $(".d-retour").addEventListener("click", fermer);
  $(".d-suivant").addEventListener("click", function () { ouvrir(mod(courant + 1)); });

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
  var cacheInfos = {};
  function infos(titre, artiste) {
    var k = titre + "|" + artiste;
    if (cacheInfos[k]) return cacheInfos[k];
    var base = "https://api.deezer.com/search?limit=10&q=";
    var art = artiste.split(" & ")[0];
    var un = function (d) { var r = (d && d.data || []).filter(function (x) { return x.preview; }); return r.length ? r[0] : null; };
    cacheInfos[k] = jsonp(base + encodeURIComponent('artist:"' + nu(art) + '" track:"' + nu(titre) + '"')).then(un).then(function (r) {
      return r || jsonp(base + encodeURIComponent(nu(art + " " + titre))).then(un);
    });
    cacheInfos[k].catch(function () { delete cacheInfos[k]; });
    return cacheInfos[k];
  }
  function extrait(titre, artiste) {
    var k = titre + "|" + artiste;
    if (cache[k]) return cache[k];
    cache[k] = infos(titre, artiste).then(function (r) { if (!r || !r.preview) throw "introuvable"; return r.preview; });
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
  function choisir(i) {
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
    try { history.replaceState(null, "", "#" + d.id); } catch (e) {}
    etat();
  }

  pistesEl.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-n]"); if (b) jouer(+b.getAttribute("data-n"));
  });
  scene.addEventListener("click", function () {
    if (!audio.paused) audio.pause(); else jouer(piste < 0 ? 0 : piste);
  });

  var depart = -1;
  DISQUES.forEach(function (d, i) { if (location.hash === "#" + d.id) depart = i; });
  feuilleter(depart < 0 ? 0 : depart);
  if (depart >= 0) ouvrir(depart);
})();
