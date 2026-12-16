/* Grace Stables (gracestablestroy.com) page loader.
   A Squarespace Code Block holds one line:
     <div data-gst="PAGE"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>
   This file loads the shared fonts and styles (site.css), fills every [data-gst] placeholder with
   pages/PAGE.html, and runs the shared behaviour: scroll reveals, count-ups, the photo viewer and Airbnb icons.
   Edit or add files in pages/; the live site picks up changes within a few minutes. */
(function () {
  if (window.__gstLoader) { window.__gstLoader(); return; }

  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^\/]*(\?.*)?$/, "") : "https://jarrfran.github.io/gracestablestroy-site/";
  var bust = Math.floor(Date.now() / 12e4); // refresh cached files every 2 minutes

  function addCSS(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
  }
  addCSS("https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Roboto:wght@400;500&display=swap");
  addCSS(BASE + "site.css?v=" + bust);

  // scripts inserted with innerHTML don't run; re-create them so page code can use <script>
  function runScripts(root) {
    root.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      s.text = old.textContent;
      old.parentNode.replaceChild(s, old);
    });
  }

  var ICON = "https://cdn.simpleicons.org/airbnb/";

  function initPage(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    // full-height home hero sits below the Squarespace header bar
    var setHead = function () {
      var hd = document.querySelector("#header, header.header, header");
      var hh = hd ? Math.round(hd.getBoundingClientRect().height) : 0;
      if (hd && getComputedStyle(hd).position === "fixed" && hd.getBoundingClientRect().top < 0) hh = 0;
      root.style.setProperty("--gs-head", hh + "px");
    };
    setHead(); window.addEventListener("resize", setHead); setTimeout(setHead, 600);
    // background video in a hero: data-video="URL of .mp4" (the hero photo stays as the poster/fallback)
    root.querySelectorAll("[data-video]").forEach(function (h) {
      var src = h.getAttribute("data-video"); if (!src) return;
      var img = h.querySelector("img"), reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      var v = document.createElement("video");
      v.src = src; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      if (img) v.poster = img.currentSrc || img.src;
      if (img) img.insertAdjacentElement("afterend", v); else h.insertBefore(v, h.firstChild);
      v.addEventListener("playing", function () { if (img) img.style.visibility = "hidden"; });
    });
    root.querySelectorAll("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });

    // Airbnb icon inside Airbnb buttons and in the logo row
    root.querySelectorAll(".gs-btn--airbnb").forEach(function (a) {
      a.insertAdjacentHTML("afterbegin", '<img class="gs-airbnb-mark" src="' + ICON + 'ffffff" alt="" width="18" height="18">');
    });
    root.querySelectorAll("[data-airbnb-logo]").forEach(function (el) {
      el.insertAdjacentHTML("afterbegin", '<img src="' + ICON + 'FF385C" alt="" width="30" height="30">');
    });

    // scroll animations: reveal on scroll, count numbers up, slide lines in
    var motionOK = window.matchMedia && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (motionOK && "IntersectionObserver" in window) {
      root.classList.add("gs-anim");
      var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
      var countUp = function (el) {
        var to = +el.getAttribute("data-count"), start = null, dur = to > 9 ? 1400 : 900;
        el.textContent = 0;
        var step = function (ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / dur);
          el.textContent = Math.round(to * ease(p));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add("in");
          var nums = el.matches("[data-count]") ? [el] : [].slice.call(el.querySelectorAll("[data-count]"));
          var delay = (parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0) * 1000 + 200;
          nums.forEach(function (n) { setTimeout(function () { countUp(n); }, delay); });
          io.unobserve(el);
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
      root.querySelectorAll("[data-reveal]").forEach(function (el) { io.observe(el); });
    }

    // scrolling photo strips: drift on their own, and can be scrolled by hand (swipe, wheel, trackpad, drag)
    root.querySelectorAll(".gs-marquee").forEach(function (m) {
      var track = m.querySelector(".gs-track"); if (!track) return;
      var auto = motionOK, pos = 0, last = 0, pausedUntil = 0, speed = 28; // px per second
      var pause = function (ms) { pausedUntil = performance.now() + (ms || 2500); };
      var half = function () { return track.scrollWidth / 2; };
      // manual input pauses the drift briefly
      ["wheel", "touchstart", "keydown"].forEach(function (ev) { m.addEventListener(ev, function () { pause(); }, { passive: true }); });
      m.addEventListener("mouseenter", function () { pause(1e9); });
      m.addEventListener("mouseleave", function () { pause(800); });
      // drag with the mouse
      var down = false, startX = 0, startL = 0;
      m.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; startX = e.clientX; startL = m.scrollLeft; m.classList.add("is-dragging"); pause(1e9); });
      window.addEventListener("pointermove", function (e) { if (down) m.scrollLeft = startL - (e.clientX - startX); });
      window.addEventListener("pointerup", function () { if (!down) return; down = false; m.classList.remove("is-dragging"); pause(m.matches(":hover") ? 1e9 : 1500); });
      // keep looping seamlessly in both directions (the photos are listed twice)
      m.addEventListener("scroll", function () {
        if (!auto) return;
        var h = half(); if (!h) return;
        if (m.scrollLeft >= h) { m.scrollLeft -= h; pos = m.scrollLeft; }
        else if (m.scrollLeft <= 0 && performance.now() < pausedUntil) { m.scrollLeft += h; pos = m.scrollLeft; }
        else if (Math.abs(m.scrollLeft - pos) > 2) pos = m.scrollLeft; // moved by hand
      }, { passive: true });
      if (!auto) return;
      var tick = function (t) {
        var dt = last ? Math.min(64, t - last) : 0; last = t;
        if (t > pausedUntil && !down) {
          pos += speed * dt / 1000;
          var h = half(); if (h && pos >= h) pos -= h;
          m.scrollLeft = pos;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    // contact page: move the Squarespace form on this page into the card, then pre-select ?reason=
    root.querySelectorAll("[data-gst-form]").forEach(function (slot) {
      var editing = window.self !== window.top || /sqs-edit-mode/.test(document.body.className);
      if (editing) { slot.querySelector(".gs-form-empty").textContent = "Your Squarespace form appears here on the live site."; return; }
      var tries = 0;
      var find = function () {
        var forms = [].slice.call(document.querySelectorAll(".sqs-block.form-block, .sqs-block-form, .form-block"));
        var blk = forms.filter(function (b) { return !b.closest(".gst-page"); })[0];
        if (!blk) { var f = [].slice.call(document.querySelectorAll("form")).filter(function (x) { return !x.closest(".gst-page") && !x.closest("header"); })[0]; if (f) blk = f.closest(".sqs-block") || f; }
        if (!blk) { if (++tries < 40) return setTimeout(find, 200); return; }
        var sec = blk.closest("section.page-section, section"), fe = blk.closest(".fe-block");
        slot.innerHTML = ""; slot.appendChild(blk);
        if (fe && !fe.querySelector(".sqs-block")) fe.style.display = "none";
        if (sec && !sec.querySelector(".sqs-block") && !sec.contains(root)) sec.style.display = "none";
        // if the form sat in the same section as this page, drop the grid space it left behind
        var myFe = root.closest(".fe-block"), grid = myFe && myFe.parentElement;
        if (grid && fe && fe.parentElement === grid) {
          grid.style.gridTemplateRows = "auto"; grid.style.gridAutoRows = "auto"; grid.style.rowGap = "0";
          myFe.style.gridRow = "1 / 2";
          [].forEach.call(grid.children, function (c) { if (c !== myFe && !c.querySelector(".sqs-block")) c.style.display = "none"; });
          var sc = root.closest("section"); if (sc) { var cw = sc.querySelector(".content-wrapper"); if (cw) { cw.style.paddingTop = "0"; cw.style.paddingBottom = "0"; } sc.style.minHeight = "0"; }
        }
        // Squarespace forces its own field background; set ours on the fields themselves
        var paint = function () {
          slot.querySelectorAll(".field-list input[type=text],.field-list input[type=email],.field-list input[type=tel],.field-list input:not([type]),.field-list textarea,.field-list select").forEach(function (el) {
            if (el.closest(".field-list > div:not(.form-item)")) return;
            el.style.setProperty("background-color", "#fff", "important");
          });
        };
        paint(); setTimeout(paint, 800);
        var reason = (location.search.match(/[?&]reason=([^&]+)/) || [])[1];
        if (reason) {
          reason = decodeURIComponent(reason).toLowerCase();
          setTimeout(function () {
            var pick = function () {
              slot.querySelectorAll(".option label").forEach(function (lab) {
                var box = lab.querySelector("input");
                if (box && !box.checked && lab.textContent.trim().toLowerCase() === reason) lab.click();
              });
            };
            pick(); setTimeout(pick, 700); setTimeout(pick, 1600);
            slot.querySelectorAll("select").forEach(function (sel) {
              [].forEach.call(sel.options, function (o) {
                if (o.text.trim().toLowerCase() === reason || o.value.toLowerCase() === reason) {
                  var set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
                  set.call(sel, o.value);
                  sel.dispatchEvent(new Event("input", { bubbles: true }));
                  sel.dispatchEvent(new Event("change", { bubbles: true }));
                }
              });
            });
          }, 500);
        }
      };
      find();
    });

    // photo viewer: any element with data-full="large image URL" opens it, with prev/next through the page
    var tiles = [].slice.call(root.querySelectorAll("[data-full]"));
    if (!tiles.length) return;
    root.insertAdjacentHTML("beforeend",
      '<dialog aria-label="Photo viewer"><div class="gs-lb"><img alt=""><p></p>' +
      '<button class="prev" type="button" aria-label="Previous photo">&#8249;</button>' +
      '<button class="next" type="button" aria-label="Next photo">&#8250;</button>' +
      '<button class="x" type="button" aria-label="Close">&#10005;</button></div></dialog>');
    var dlg = root.querySelector("dialog"), big = dlg.querySelector("img"), cap = dlg.querySelector("p"), i = 0, set = tiles;
    var strip = document.createElement("div"); strip.className = "gs-lb__thumbs"; dlg.querySelector(".gs-lb").appendChild(strip);
    // photos with data-group (one rescue's photos) page only through that group, with thumbnails; others page through the whole page
    function show(n, dir) {
      i = (n + set.length) % set.length;
      // skip photos hidden by a filter (e.g. the rescues name search)
      for (var k = 0; k < set.length && set[i].closest("li[hidden]"); k++) i = (i + (dir || 1) + set.length) % set.length;
      var t = set[i], fig = t.closest("figure"), fc = fig && fig.querySelector("figcaption");
      big.src = t.getAttribute("data-full");
      big.alt = (t.querySelector("img") || {}).alt || t.getAttribute("aria-label") || "";
      var name = fc ? fc.textContent : "";
      cap.textContent = set.length > 1 && set !== tiles ? name + "  \u00b7  " + (i + 1) + " of " + set.length : name;
      [].forEach.call(strip.children, function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });
      dlg.classList.toggle("gs-lb--single", set.length < 2);
    }
    function open(t) {
      var g = t.getAttribute("data-group");
      set = g ? tiles.filter(function (x) { return x.getAttribute("data-group") === g; }) : tiles;
      strip.innerHTML = "";
      if (g && set.length > 1) set.forEach(function (x, j) {
        var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Photo " + (j + 1) + " of " + set.length);
        b.innerHTML = '<img alt="" src="' + (x.getAttribute("data-thumb") || x.getAttribute("data-full")) + '">';
        b.onclick = function () { show(j); }; strip.appendChild(b);
      });
      show(set.indexOf(t));
      if (dlg.showModal) dlg.showModal(); else window.open(big.src, "_blank");
    }
    tiles.forEach(function (t) { t.addEventListener("click", function () { open(t); }); });
    dlg.querySelector(".prev").onclick = function () { show(i - 1, -1); };
    dlg.querySelector(".next").onclick = function () { show(i + 1); };
    dlg.querySelector(".x").onclick = function () { dlg.close(); };
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("gs-lb")) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(i - 1, -1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  // "Send us a message" (/#contact) scrolls to the Squarespace form on the home page
  function findForm() { return document.querySelector(".form-block, .sqs-block-form, form:not([role=search])"); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="/#contact"],a[href="#contact"]');
    if (!a) return;
    var f = findForm();
    if (f && (location.pathname === "/" || a.getAttribute("href") === "#contact")) { e.preventDefault(); f.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
  if (location.hash === "#contact") window.addEventListener("load", function () { setTimeout(function () { var f = findForm(); if (f) f.scrollIntoView({ block: "start" }); }, 400); });

  function mount(el) {
    var name = (el.getAttribute("data-gst") || "").trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(name) || el.hasAttribute("data-gst-ready")) return;
    el.setAttribute("data-gst-ready", "loading");
    fetch(BASE + "pages/" + name + ".html?v=" + bust)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        el.innerHTML = html;
        el.setAttribute("data-gst-ready", "1");
        runScripts(el);
        el.querySelectorAll(".gst-page").forEach(initPage);
      })
      .catch(function (e) {
        el.setAttribute("data-gst-ready", "error");
        console.warn("[gst] could not load page \"" + name + "\":", e);
      });
  }

  function boot() { document.querySelectorAll("[data-gst]").forEach(mount); }
  window.__gstLoader = boot;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  // Squarespace swaps page content without a full reload on some templates
  window.addEventListener("mercury:load", boot);
})();
