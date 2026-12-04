"""Generate Play Store and PWA art from the Nubi mascot used on the home page.

Run with: python3 tools/generate_play_assets.py
Requires CairoSVG (pip install cairosvg). All artwork is original to this repo.
"""

from pathlib import Path
import re

import cairosvg


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "assets" / "app"
STORE = ROOT / "play-store" / "graphics"
PUBLIC.mkdir(parents=True, exist_ok=True)
STORE.mkdir(parents=True, exist_ok=True)

home = (ROOT / "index.html").read_text(encoding="utf-8")
mascot = re.search(r'<svg class="nubi"[^>]*>(.*?)</svg>', home, re.S)
if not mascot:
    raise SystemExit("Nubi SVG not found in index.html")
mascot_art = mascot.group(1)


def svg(width: int, height: int, content: str) -> str:
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{content}</svg>'


def save(path: Path, markup: str, width: int, height: int) -> None:
    path.with_suffix(".svg").write_text(markup, encoding="utf-8")
    cairosvg.svg2png(bytestring=markup.encode(), write_to=str(path.with_suffix(".png")), output_width=width, output_height=height)


def nubi(x: int, y: int, size: int) -> str:
    return f'<svg x="{x}" y="{y}" width="{size}" height="{size}" viewBox="0 0 300 300">{mascot_art}</svg>'


icon_content = (
    '<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#27ad72"/><stop offset="1" stop-color="#137f68"/></linearGradient></defs>'
    '<rect width="512" height="512" rx="115" fill="url(#g)"/>'
    '<circle cx="256" cy="241" r="185" fill="#ffffff" opacity=".13"/>'
    '<circle cx="107" cy="120" r="23" fill="#ffd66b"/><path d="M107 107v26m-13-13h26" stroke="#9c5d15" stroke-width="6" stroke-linecap="round"/>'
    '<circle cx="405" cy="378" r="22" fill="#d8f6df"/><path d="M392 378h26" stroke="#137f68" stroke-width="6" stroke-linecap="round"/>'
    + nubi(69, 84, 375)
)
save(PUBLIC / "icon-512", svg(512, 512, icon_content), 512, 512)
cairosvg.svg2png(bytestring=svg(512, 512, icon_content).encode(), write_to=str(PUBLIC / "icon-192.png"), output_width=192, output_height=192)
save(STORE / "play-icon-512", svg(512, 512, icon_content), 512, 512)

maskable = svg(512, 512,
    '<rect width="512" height="512" fill="#188e69"/>'
    '<circle cx="256" cy="256" r="162" fill="#ffffff" opacity=".13"/>'
    + nubi(115, 115, 282))
save(PUBLIC / "icon-maskable-512", maskable, 512, 512)

feature = svg(1024, 500,
    '<defs><linearGradient id="f" x2="1" y2="1"><stop stop-color="#153c57"/><stop offset="1" stop-color="#157c62"/></linearGradient></defs>'
    '<rect width="1024" height="500" fill="url(#f)"/>'
    '<circle cx="804" cy="257" r="230" fill="#ffffff" opacity=".08"/>'
    '<circle cx="113" cy="91" r="24" fill="#ffd66b"/><path d="M113 78v26m-13-13h26" stroke="#895718" stroke-width="6" stroke-linecap="round"/>'
    '<circle cx="904" cy="93" r="15" fill="#ffd66b"/>'
    '<text x="75" y="186" fill="#ffffff" font-family="Arial,sans-serif" font-size="64" font-weight="800">Learning Studio</text>'
    '<text x="78" y="256" fill="#d4f5e3" font-family="Arial,sans-serif" font-size="30" font-weight="600">Maths · Jeux · Échecs</text>'
    '<path d="M78 305h360" stroke="#ffd66b" stroke-width="8" stroke-linecap="round"/>'
    + nubi(617, 68, 379))
save(STORE / "feature-1024x500", feature, 1024, 500)

splash = svg(1080, 1920,
    '<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#1aa873"/><stop offset="1" stop-color="#116d65"/></linearGradient></defs>'
    '<rect width="1080" height="1920" fill="url(#s)"/>'
    '<circle cx="540" cy="765" r="340" fill="#ffffff" opacity=".11"/>'
    '<circle cx="176" cy="384" r="37" fill="#ffd66b"/><path d="M176 362v44m-22-22h44" stroke="#9c5d15" stroke-width="9" stroke-linecap="round"/>'
    '<circle cx="918" cy="1138" r="34" fill="#d8f6df"/>'
    + nubi(240, 473, 600)
    + '<text x="540" y="1193" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="92" font-weight="800">Learning Studio</text>'
    '<text x="540" y="1260" text-anchor="middle" fill="#d6f7e6" font-family="Arial,sans-serif" font-size="43" font-weight="600">Apprendre en jouant</text>')
save(STORE / "splash-1080x1920", splash, 1080, 1920)
print("Generated", *(str(p.relative_to(ROOT)) for p in (PUBLIC, STORE)))
