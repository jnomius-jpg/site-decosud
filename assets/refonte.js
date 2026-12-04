/* ==========================================================
   REFONTE « RESPIRATION » (aperçu du 03/12/2026)
   - Bandeau de Noël tout en haut (remplace la pop-up d'accueil)
   - En-tête épuré : Menu à gauche, logo au centre, « Nous rendre visite » à droite
   - Menu plein écran : grandes rubriques en serif + photo qui change au survol
   Chargé après main.js et musique.js. Pour annuler : retirer ce fichier
   et assets/refonte.css des pages.
   ========================================================== */
(function () {
  "use strict";
  var header = document.querySelector(".header");
  var bar = header && header.querySelector(".bar");
  var nav = bar && bar.querySelector(".nav");
  var menuBtn = bar && bar.querySelector(".menu-btn");
  if (!bar || !nav || !menuBtn) return;
  var root = document.documentElement;
  root.classList.add("refonte");
  /* Accueil : la imgOuv reste en place, la page remonte dessus ; flou et voile suivent le défilement */
  var citation = document.querySelector("body.home .cover-quote");
  var passe = document.querySelector("body.home .cover .passe");
  if (passe && citation) {
    var imgOuv = passe.querySelector("img"), coups = document.querySelector("body.home .coups");
    /* tout ce qui suit l'ouverture passe au-dessus de la imgOuv, sur fond papier s'il n'en a pas */
    var apres = [].slice.call(document.querySelectorAll("body.home main > :not(.cover):not(.coups), body.home .footer"));
    apres.forEach(function (el) { var bg = getComputedStyle(el).backgroundColor; if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") el.style.backgroundColor = "var(--lin)"; });
    var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var enCours = false;
    var suivre = function () {
      enCours = false;
      var h = passe.offsetHeight || window.innerHeight, y = window.scrollY, p = Math.min(Math.max(y / (h * 0.7), 0), 1);
      var e = p * p * (3 - 2 * p); /* départ et arrivée en douceur */
      passe.style.setProperty("--p", p.toFixed(3));
      passe.style.setProperty("--voile", (e * 0.6).toFixed(3));
      if (imgOuv && !calme) imgOuv.style.filter = e > 0.003 ? "blur(" + (e * 22).toFixed(1) + "px)" : "";
      var fin = coups ? coups.offsetTop + coups.offsetHeight : h * 2;
      passe.style.visibility = y > fin ? "hidden" : "";
    };
    window.addEventListener("scroll", function () { if (!enCours) { enCours = true; requestAnimationFrame(suivre); } }, { passive: true });
    window.addEventListener("resize", suivre);
    suivre();
    /* la citation se pose quand la feuille arrive */
    if ("IntersectionObserver" in window) {
      citation.classList.add("a-venir");
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { citation.classList.add("vue"); obs.disconnect(); } });
      }, { rootMargin: "0px 0px -22% 0px" });
      obs.observe(citation.querySelector("blockquote") || citation);
    }
    /* trait en bas de la photo : fait remonter la page */
    var trait = document.createElement("a");
    trait.className = "descendre"; trait.href = "#coups"; trait.setAttribute("aria-label", "Descendre");
    trait.addEventListener("click", function (ev) { ev.preventDefault(); window.scrollTo({ top: passe.offsetHeight * 0.85, behavior: "smooth" }); });
    passe.appendChild(trait);
  }

  /* ---------- Bandeau de Noël ---------- */
  var noelOn = typeof SAISON_NOEL_ACTIVE !== "undefined" && SAISON_NOEL_ACTIVE;
  var ferme = false;
  try { ferme = sessionStorage.getItem("decosud-bandeau") === "1"; } catch (e) {}
  if (noelOn && !ferme) {
    var MESSAGES = [
      '<span class="b-long">Noël chez Déco Sud · Tables de fête, lumières d’hiver et cadeaux choisis</span><span class="b-court">Noël chez Déco Sud</span> <a href="selection.html#noel" data-umami-event="clic-bandeau-noel">Découvrir</a>'
    ];
    var bd = document.createElement("div");
    bd.className = "bandeau";
    bd.setAttribute("role", "region");
    bd.setAttribute("aria-label", "Noël chez Déco Sud");
    bd.innerHTML = '<div class="bandeau-msgs">' + MESSAGES.map(function (m, i) {
      return '<p class="bandeau-msg' + (i === 0 ? ' on' : '') + '">' + m + '</p>';
    }).join("") + '</div><button type="button" class="bandeau-x" aria-label="Fermer le bandeau">×</button>';
    header.insertBefore(bd, header.firstChild);
    root.classList.add("avec-bandeau");
    var msgs = bd.querySelectorAll(".bandeau-msg"), k = 0, pause = false;
    bd.addEventListener("mouseenter", function () { pause = true; });
    bd.addEventListener("mouseleave", function () { pause = false; });
    var tic = msgs.length > 1 && setInterval(function () {
      if (pause || document.hidden) return;
      msgs[k].classList.remove("on"); k = (k + 1) % msgs.length; msgs[k].classList.add("on");
    }, 6000);
    bd.querySelector(".bandeau-x").addEventListener("click", function () {
      clearInterval(tic);
      root.classList.remove("avec-bandeau");
      bd.remove();
      try { sessionStorage.setItem("decosud-bandeau", "1"); } catch (e) {}
    });
  }

  /* ---------- En-tête : trois zones ---------- */
  var gauche = document.createElement("div");
  gauche.className = "bar-gauche";
  var droite = document.createElement("div");
  droite.className = "bar-droite";
  bar.insertBefore(gauche, bar.firstChild);
  bar.appendChild(droite);
  menuBtn.innerHTML = '<span class="burger" aria-hidden="true"><i></i><i></i></span><span class="menu-mot">Menu</span>';
  gauche.appendChild(menuBtn);
  var ecoute = bar.querySelector(".ecoute-bloc");
  if (ecoute) {
    gauche.appendChild(ecoute);
    /* place « Tous nos disques » juste après l'astuce (Écouter / Mettre en pause) */
    var caler = function () {
      var ast = ecoute.querySelector(".ecoute-astuce"), lien = ecoute.querySelector(".ecoute-disques");
      if (!ast || !lien) return;
      var rb = ecoute.getBoundingClientRect(), ra = ast.getBoundingClientRect();
      var fin = ra.width ? ra.right - rb.left : 150;
      lien.style.setProperty("--decal", Math.round(fin + 14) + "px");
    };
    ecoute.addEventListener("mouseenter", caler);
    ecoute.addEventListener("focusin", caler);
  }
  var visite = document.createElement("a");
  visite.className = "btn bar-visite";
  visite.href = "visite.html";
  visite.innerHTML = '<span>Nous rendre visite</span>';
  droite.appendChild(visite);

  /* ---------- Menu plein écran ---------- */
  var PHOTOS = {
    "La Boutique": "boutique-vitrine.jpg",
    "Sélection": "carafe-verre-recycle.jpg",
    "Ambiances": "ambiance-printemps.jpg",
    "Les Disques": "menu-disques.jpg",
    "Les Guides": "guide-noel/sapins-chandelles-vertes.jpg",
    "Nous rendre visite": "hero-portrait.jpg",
    "Concours": "concours/porte-verticale.jpg"
  };
  var panneau = document.createElement("div");
  panneau.className = "rideau";
  panneau.id = "rideau";
  panneau.innerHTML =
    '<div class="rideau-liens"></div>' +
    '<figure class="rideau-photo" aria-hidden="true"></figure>' +
    '<div class="rideau-pied"><p>8 rue Gabriel Péri, La Cadière-d’Azur</p><p>Mar-Sam 10h-12h30 · 14h30-18h30 · Dim 10h-13h</p>' +
    '<a href="https://www.instagram.com/decosud_83740/" target="_blank" rel="noopener" data-umami-event="clic-instagram">Instagram</a></div>';
  var liens = panneau.querySelector(".rideau-liens");
  var photo = panneau.querySelector(".rideau-photo");
  Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a, i) {
    var nom = a.textContent.trim();
    var c = a.cloneNode(true);
    c.innerHTML = '<span class="r-num">' + String(i + 1).padStart(2, "0") + '</span><span class="r-mot">' + nom + '</span>';
    c.style.setProperty("--i", i);
    liens.appendChild(c);
    if (PHOTOS[nom]) {
      var img = document.createElement("img");
      img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.dataset.src = "assets/img/" + PHOTOS[nom];
      img.dataset.nom = nom;
      photo.appendChild(img);
      c.dataset.nom = nom;
    }
  });
  header.appendChild(panneau);
  menuBtn.setAttribute("aria-controls", "rideau");
  var imgs = photo.querySelectorAll("img");
  function montrer(nom) {
    imgs.forEach(function (im) { im.classList.toggle("on", im.dataset.nom === nom); });
  }
  liens.addEventListener("mouseover", function (e) {
    var a = e.target.closest("a[data-nom]"); if (a) montrer(a.dataset.nom);
  });
  liens.addEventListener("focusin", function (e) {
    var a = e.target.closest("a[data-nom]"); if (a) montrer(a.dataset.nom);
  });

  /* main.js gère déjà header.open ; on remplace son comportement par le nôtre */
  var neuf = menuBtn.cloneNode(true);
  menuBtn.parentNode.replaceChild(neuf, menuBtn);
  menuBtn = neuf;
  function basculer(ouvrir) {
    var open = typeof ouvrir === "boolean" ? ouvrir : !root.classList.contains("rideau-ouvert");
    root.classList.toggle("rideau-ouvert", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.querySelector(".menu-mot").textContent = open ? "Fermer" : "Menu";
    if (open) {
      imgs.forEach(function (im) { if (!im.src) im.src = im.dataset.src; });
      var cur = liens.querySelector('[aria-current="page"]') || liens.querySelector("a");
      if (cur) montrer(cur.dataset.nom);
    }
  }
  menuBtn.addEventListener("click", function () { basculer(); });
  liens.addEventListener("click", function () { basculer(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") basculer(false); });
})();
