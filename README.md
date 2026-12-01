# gracestablestroy-site

Hosted code for gracestablestroy.com (Squarespace), served by GitHub Pages.

- `gst.js`: the loader. It fills each placeholder `<div data-gst="NAME">` with `pages/NAME.html`.
- `pages/`: one HTML file per page.

## Squarespace Code Blocks

Each page gets one Code Block holding one line:

| Page | Code Block |
|---|---|
| Equestrian | `<div data-gst="equestrian"></div><script src="https://jarrfran.github.io/gracestablestroy-site/gst.js"></script>` |

To add a page, add `pages/NAME.html` and use the same line with `data-gst="NAME"`.
Changes go live within a few minutes of pushing.
