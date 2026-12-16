"""Make web copies of the rescue-wall photos: images/rescues/wall/NN-600.webp and NN-2000.webp.
Usage: python3 tools/wall-images.py OUT_DIR SRC1 SRC2 ...  (numbered in the order given)"""
import sys
from PIL import Image, ImageOps
import pillow_heif; pillow_heif.register_heif_opener()
out, srcs = sys.argv[1], sys.argv[2:]
for i, s in enumerate(srcs, 1):
    im = ImageOps.exif_transpose(Image.open(s)).convert('RGB')
    # trim black letterbox bars (phone screenshots)
    g = im.convert('L').point(lambda v: 255 if v > 18 else 0)
    box = g.getbbox()
    if box and (box[3]-box[1]) < im.height*0.95: im = im.crop((0, box[1], im.width, box[3]))
    for w in (600, 2000):
        c = im.copy(); c.thumbnail((w, w*2)) if im.width < im.height else c.thumbnail((w*2 if w==2000 else 900, w))
        c.save(f'{out}/{i:02d}-{w}.webp', quality=80, method=6)
    print(i, s, im.size)
