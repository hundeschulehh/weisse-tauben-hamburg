/* Zwei weiße Tauben | main.js */
(function () {
  "use strict";

  /* Neue Seiten immer oben beginnen (außer bei Sprungmarken wie #preise).
     Manche Umgebungen stellen die alte Scrollposition erst nach dem Laden
     wieder her, deshalb mehrfach, bis der Besucher selbst scrollt. */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var userScrolled = false;
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
    window.addEventListener(ev, function () { userScrolled = true; }, { passive: true, once: true });
  });
  function toTop() {
    if (location.hash || userScrolled) return;
    if (window.scrollY > 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  toTop();
  document.addEventListener("DOMContentLoaded", toTop);
  window.addEventListener("load", function () {
    toTop();
    [50, 150, 400, 800].forEach(function (t) { setTimeout(toTop, t); });
  });
  window.addEventListener("pageshow", toTop);

  var WA_NUMBER = "491721812173";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tauben-Grafik ---------- */
  var P = {
    far: "M70 58 C64 38 66 20 80 6 C80 18 84 26 90 30 C88 22 90 14 96 8 C96 22 98 34 96 52 Z",
    tail: "M44 66 L14 58 C12 62 14 64 17 65 C11 66 9 70 11 72 C16 73 20 72 22 71 C18 74 18 78 21 79 L48 72 Z",
    body: "M40 68 C56 58 80 53 102 53 C112 53 117 48 121 42 C125 36 133 35 137 40 L146 43 L138 46 C140 58 132 70 116 75 C94 82 62 80 40 68 Z",
    near: "M78 62 C70 40 72 18 90 2 C90 14 94 22 100 26 C98 18 102 10 108 6 C108 18 110 24 116 28 C114 20 118 14 124 12 C122 32 114 50 104 60 C96 64 86 64 78 62 Z"
  };
  function doveSVG(style, flip) {
    var t = flip ? ' transform="translate(160 0) scale(-1 1)"' : "";
    return '<svg class="dove ' + (style || "") + '" viewBox="0 0 160 84" aria-hidden="true" focusable="false"><g' + t + ' class="ink">' +
      '<g class="wing wing-far"><path d="' + P.far + '"/></g>' +
      '<path d="' + P.tail + '"/><path d="' + P.body + '"/>' +
      '<g class="wing"><path d="' + P.near + '"/></g>' +
      '<circle class="eye" cx="131" cy="41" r="2"/></g></svg>';
  }
  document.querySelectorAll("[data-dove]").forEach(function (el) {
    el.innerHTML = doveSVG(el.getAttribute("data-dove"), el.hasAttribute("data-flip"));
  });

  /* ---------- Header ---------- */
  var header = document.querySelector(".site-header");
  var waFloat = document.querySelector(".wa-float");
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (waFloat) {
      waFloat.classList.toggle("show", y > 520);
      var f = document.querySelector(".site-footer");
      if (f) waFloat.classList.toggle("at-footer", f.getBoundingClientRect().top < window.innerHeight - 40);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      });
    });
  }

  /* ---------- Tauben-Überflug bei Kontakt ---------- */
  var fly = document.createElement("div");
  fly.className = "flyover";
  fly.setAttribute("aria-hidden", "true");
  fly.innerHTML = '<div class="bird">' + doveSVG("") + '</div><div class="bird b2">' + doveSVG("solid") + "</div>" +
    '<div class="msg"><span class="script">Flügel frei</span><p>Ich freue mich auf eure Nachricht.</p></div>';
  document.body.appendChild(fly);
  var flyTimer;
  function flyover(text, sub) {
    if (reduce) return;
    fly.querySelector(".script").textContent = text || "Flügel frei";
    fly.querySelector(".msg p").textContent = sub || "Ich freue mich auf eure Nachricht.";
    fly.classList.remove("on");
    void fly.offsetWidth;
    fly.classList.add("on");
    clearTimeout(flyTimer);
    flyTimer = setTimeout(function () { fly.classList.remove("on"); }, 1800);
  }
  fly.addEventListener("click", function () { fly.classList.remove("on"); });

  document.querySelectorAll("[data-fly]").forEach(function (el) {
    el.addEventListener("click", function () {
      var calm = document.body.classList.contains("calm");
      flyover(calm ? "In Ruhe" : "Flügel frei", calm ? "Rolf meldet sich persönlich bei Ihnen." : "Ich freue mich auf eure Nachricht.");
    });
  });

  /* ---------- Anfrage-Builder: baut eine WhatsApp-Nachricht ---------- */
  var form = document.getElementById("anfrage-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var calm = form.hasAttribute("data-calm");
      var lines = [];
      lines.push(calm ? "Guten Tag Herr Odemann," : "Hallo Rolf,");
      lines.push(calm ? "ich interessiere mich für weiße Tauben zu einer Trauerfeier." : "wir interessieren uns für deine weißen Tauben.");
      if (d.get("anlass")) lines.push("Anlass: " + d.get("anlass"));
      if (d.get("datum")) {
        var p = String(d.get("datum")).split("-");
        lines.push("Datum: " + (p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : d.get("datum")));
      }
      if (d.get("uhrzeit")) lines.push("Uhrzeit: " + d.get("uhrzeit"));
      if (d.get("ort")) lines.push("Ort: " + d.get("ort"));
      if (d.get("paket")) lines.push("Paket: " + d.get("paket"));
      if (d.get("tauben")) lines.push("Anzahl Tauben: " + d.get("tauben"));
      if (d.get("nachricht")) lines.push("", String(d.get("nachricht")));
      if (d.get("name")) lines.push("", (calm ? "Mit freundlichen Grüßen, " : "Liebe Grüße, ") + d.get("name"));
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      flyover(calm ? "In Ruhe" : "Flügel frei", calm ? "Ihre Nachricht öffnet sich in WhatsApp." : "Eure Anfrage öffnet sich in WhatsApp.");
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* Paket-Buttons füllen den Builder vor */
  document.querySelectorAll("[data-plan]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = document.querySelector('#anfrage-form [name="paket"]');
      if (sel) sel.value = btn.getAttribute("data-plan");
    });
  });

  /* ---------- Footer: Tauben auf dem Dach fliegen eine Runde ---------- */
  document.querySelectorAll(".perch").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.classList.contains("flying")) return;
      b.classList.add("flying");
      var svg = b.querySelector(".dove");
      if (svg) svg.classList.remove("still");
      setTimeout(function () {
        b.classList.remove("flying");
        if (svg) svg.classList.add("still");
      }, 2650);
    });
  });

  /* ---------- Bilder: fehlende Datei blendet sich aus, Illustration bleibt ---------- */
  document.querySelectorAll(".photo img, .hero-frame img").forEach(function (img) {
    function hide() { img.style.display = "none"; }
    if (img.complete && img.naturalWidth === 0) hide();
    img.addEventListener("error", hide);
  });
  /* ---------- Hero-Video: robust auf iPhone und Android ----------
     - stumm + inline erzwingen (Voraussetzung für Autoplay auf iOS)
     - Start erneut versuchen, sobald der Besucher tippt oder scrollt
       (Stromsparmodus blockiert sonst den automatischen Start)
     - Liefert der Server das Video nicht in Teilstücken aus (iOS braucht das),
       wird es komplett geladen und als Blob abgespielt
     - Darunter liegt immer das Standbild, der Rahmen bleibt nie leer */
  var vid = document.querySelector(".hero-frame video");
  if (vid) {
    vid.muted = true; vid.defaultMuted = true; vid.playsInline = true;
    vid.setAttribute("muted", ""); vid.setAttribute("playsinline", ""); vid.setAttribute("webkit-playsinline", "");
    var ready = false;
    var tryPlay = function () {
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
    };
    var blobFallback = function () {
      if (vid.dataset.blob) return;
      vid.dataset.blob = "1";
      var s = vid.querySelector("source");
      var url = s ? s.getAttribute("src") : vid.getAttribute("src");
      if (!url || !window.fetch) return;
      fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
        vid.src = URL.createObjectURL(new Blob([b], { type: "video/mp4" }));
        vid.load();
        tryPlay();
      }).catch(function () { vid.classList.add("failed"); });
    };
    vid.addEventListener("loadeddata", function () { ready = true; vid.classList.add("ready"); tryPlay(); });
    vid.addEventListener("error", blobFallback, true);
    var src = vid.querySelector("source");
    if (src) src.addEventListener("error", blobFallback);
    setTimeout(function () { if (!ready) blobFallback(); }, 3500);
    ["touchstart", "scroll", "click"].forEach(function (ev) {
      window.addEventListener(ev, function () { if (vid.paused) tryPlay(); }, { passive: true, once: true });
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && vid.paused) tryPlay(); });
    tryPlay();
  }

  var y = document.getElementById("jahr");
  if (y) y.textContent = new Date().getFullYear();
})();
