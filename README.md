# gracestablestroy-site

Hosted code for gracestablestroy.com (Squarespace), served by GitHub Pages.

- `gst.js`: the loader. Loads fonts and `site.css`, fills each `<div data-gst="NAME">` with `pages/NAME.html`, and runs the shared behaviour (scroll reveals, count-ups, photo viewer, Airbnb icons).
- `site.css`: the shared design system for every page.
- `pages/`: one HTML file per page.
- `images/`: photos used by the pages (resized WebP, 1000px and 2000px).
- `preview/`: test pages that mimic a Squarespace page.

## Squarespace Code Blocks

Each page gets one Code Block holding one line:

| Page | Code Block |
|---|---|
| Home | `<div data-gst="home"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Equestrian | `<div data-gst="equestrian"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Stays | `<div data-gst="stays"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Events | `<div data-gst="events"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Rescues | `<div data-gst="rescues"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| About | `<div data-gst="about"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Contact | `<div data-gst="contact"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |
| Footer | `<div data-gst="footer"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |

To add a page, add `pages/NAME.html` and use the same line with `data-gst="NAME"`.
Changes go live within a few minutes of pushing.

Contact page: put a Squarespace Form Block in its own section below the Code Block. gst.js moves it into the styled card. Links can pre-select the reason, e.g. `/contact?reason=Events`.

## Wall of Rescues

The Rescues page's photo wall is built from `tools/rescues.json` (names, photos, crop points).
Edit that file, then run `python3 tools/build-wall.py` to rewrite the wall in `pages/rescues.html`.
New photos: `python3 tools/wall-images.py images/rescues/wall PHOTO...` makes the web copies (needs `pip install pillow-heif`).
