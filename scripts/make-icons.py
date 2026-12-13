# Builds every icon/splash file from resources/logo-source.webp (ring on a black background).
# Run:  python3 scripts/make-icons.py   (needs Pillow + numpy)
import numpy as np
from PIL import Image, ImageDraw

src = Image.open('resources/logo-source.webp').convert('RGB')
BLACK = (0, 0, 0)

def big(size):
    return src.resize((size, size), Image.LANCZOS)

def to_alpha(img):
    """Black background -> transparent, keeping the glow soft."""
    a = np.asarray(img).astype(np.float32)
    al = a.max(axis=2)
    rgb = np.where(al[..., None] > 0, a / np.maximum(al[..., None], 1) * 255, 0)
    return Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), 'RGBA')

def rounded(img, radius_ratio=0.225):
    """Soft rounded corners with smooth (anti-aliased) edges."""
    S = img.size[0]; k = 4
    m = Image.new('L', (S * k, S * k), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, S * k - 1, S * k - 1], radius=int(S * k * radius_ratio), fill=255)
    m = m.resize((S, S), Image.LANCZOS)
    out = img.convert('RGBA'); out.putalpha(m); return out

# Android adaptive icon (launcher applies its own mask; ring kept inside the safe zone)
Image.new('RGB', (1024, 1024), BLACK).save('resources/icon-background.png')
fg = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
ring = to_alpha(big(1024)).resize((840, 840), Image.LANCZOS)
fg.alpha_composite(ring, (92, 92)); fg.save('resources/icon-foreground.png')
big(1024).save('resources/icon-only.png')

# splash: ring + official wordmark on black
W = 2732
sp = Image.new('RGBA', (W, W), BLACK + (255,))
r = to_alpha(big(1024)).resize((900, 900), Image.LANCZOS)
sp.alpha_composite(r, ((W - 900) // 2, int(W * 0.5 - 760)))
wm = Image.open('www/assets/xionai-wordmark.png').convert('RGBA')
k = 640 / wm.width; wm = wm.resize((int(wm.width * k), int(wm.height * k)), Image.LANCZOS)
sp.alpha_composite(wm, ((W - wm.width) // 2, int(W * 0.5 + 180)))
sp.convert('RGB').save('resources/splash.png'); sp.convert('RGB').save('resources/splash-dark.png')

# Windows icon + window icon (rounded corners)
ic = rounded(big(1024))
ic.resize((512, 512), Image.LANCZOS).save('build/icon.png')
ic.save('build/icon.ico', sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('icons ok')
