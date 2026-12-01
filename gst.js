/* Grace's Table Stroy (gracestablestroy.com) page loader.
   A Squarespace Code Block holds one line:
     <div data-gst="PAGE"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>
   This file finds every [data-gst] placeholder and fills it with pages/PAGE.html from this repo.
   Edit or add files in pages/; the live site picks up changes within a few minutes. */
(function () {
  if (window.__gstLoader) { window.__gstLoader(); return; }

  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^\/]*(\?.*)?$/, "") : "https://jarrfran.github.io/gracestablestroy-site/";
  var bust = Math.floor(Date.now() / 12e4); // refresh cached pages every 2 minutes

  // scripts inserted with innerHTML don't run; re-create them so page code can use <script>
  function runScripts(root) {
    root.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      s.text = old.textContent;
      old.parentNode.replaceChild(s, old);
    });
  }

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
