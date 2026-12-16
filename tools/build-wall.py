"""Writes the Wall of Rescues into pages/rescues.html (between the WALL markers) from tools/rescues.json."""
import json, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://jarrfran.github.io/gracestablestroy-site/images/rescues/"
data = json.load(open(os.path.join(ROOT, "tools/rescues.json")))
dogs = data["dogs"]
named = [d for d in dogs if d["name"].strip()]
# named animals first, A to Z; unnamed keep their order at the end
dogs = sorted(named, key=lambda d: d["name"].lower()) + [d for d in dogs if not d["name"].strip()]

def urls(p):
    if "n" in p:
        s = f"{BASE}wall/{p['n']:02d}"
        return s + "-600.webp", s + "-2000.webp"
    return f"{BASE}{p['src']}-1000.webp", f"{BASE}{p['src']}-2000.webp"

e = lambda s: html.escape(s, quote=True)
cards = []
for d in dogs:
    name = d["name"].strip()
    cover, *rest = d["photos"]
    small, big = urls(cover)
    n = len(d["photos"])
    grp = e(name.lower().replace(" ", "-"))
    label = f"View {n} photos of {name}" if n > 1 else f"View larger photo of {name}"
    more = ""
    if rest:
        more = f'<span class="gs-pup__more">{len(d["photos"])} photos</span>'
        more += "".join(f'<button type="button" hidden data-group="{grp}" data-thumb="{e(urls(p)[0])}" data-full="{e(urls(p)[1])}" aria-label="{e(p["alt"])}"><img alt="{e(p["alt"])}" hidden></button>' for p in rest)
    cards.append(
        f'<li data-name="{e(name.lower())}"><figure class="gs-pup">'
        f'<button type="button" class="gs-pup__photo" data-group="{grp}" data-thumb="{e(small)}" data-full="{e(big)}" aria-label="{e(label)}">'
        f'<img loading="lazy" src="{e(small)}" alt="{e(cover["alt"])}" style="object-position:{cover["pos"]}"></button>'
        f'<figcaption>{e(name)}</figcaption>{more}</figure></li>')

count = len(dogs)
search = ""
if len(named) >= 6:
    search = ('<div class="gs-wall__tools"><label class="gs-wall__search"><span>Find a rescue</span>'
              '<input type="search" placeholder="Search by name" autocomplete="off" data-wall-search></label>'
              f'<p class="gs-wall__count" data-wall-count aria-live="polite">{count} rescues</p></div>')
wall = f'''<!-- WALL:START (built by tools/build-wall.py from tools/rescues.json; edit those, not this) -->
  <section class="gs-wall" id="wall" aria-label="Wall of Rescues">
    <div class="gs-wrap">
      <div class="gs-head" data-reveal>
        <h2>Wall of Rescues</h2>
        <p>Every one of these faces stayed with us on the way to a forever home. Tap a dog to see all of their photos.</p>
      </div>
      {search}
      <ul class="gs-wall__grid" data-wall-grid>
        {"".join(cards)}
      </ul>
      <p class="gs-wall__none" data-wall-none hidden>No rescue by that name yet.</p>
    </div>
    <script>
    (function(){{
      var s=document.currentScript, w=s&&s.closest(".gs-wall"); if(!w) return;
      var q=w.querySelector("[data-wall-search]"); if(!q) return;
      var items=[].slice.call(w.querySelectorAll("[data-wall-grid] > li")), c=w.querySelector("[data-wall-count]"), none=w.querySelector("[data-wall-none]");
      q.addEventListener("input",function(){{
        var t=q.value.trim().toLowerCase(), n=0;
        items.forEach(function(li){{ var ok=!t||li.getAttribute("data-name").indexOf(t)>-1; li.hidden=!ok; if(ok) n++; }});
        c.textContent=n+(n===1?" rescue":" rescues"); none.hidden=n>0;
      }});
    }})();
    </script>
  </section>
  <!-- WALL:END -->'''

page = os.path.join(ROOT, "pages/rescues.html")
src = open(page).read()
a, b = src.index("<!-- WALL:START"), src.index("<!-- WALL:END -->") + len("<!-- WALL:END -->")
open(page, "w").write(src[:a] + wall + src[b:])
print(f"{count} cards, {len(named)} named")
