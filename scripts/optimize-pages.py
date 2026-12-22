"""Pages-only performance and readability fixes; run after image optimization."""
from pathlib import Path
import re
from PIL import Image

with Image.open("assests/logo.png") as im:
    im = im.convert("RGBA")
    im.thumbnail((72, 72), Image.Resampling.LANCZOS)
    im.save("assests/logo-header.webp", "WEBP", quality=88, method=6)

p = Path("js/components.js")
s = p.read_text(encoding="utf-8").replace("/assests/logo.png", "/assests/logo-header.webp")
p.write_text(s, encoding="utf-8")

for name in ("index", "projects", "academics", "blogs"):
    p = Path(name + ".html")
    s = p.read_text(encoding="utf-8")
    s = s.replace('href="assests/logo.png" type="image/png"', 'href="assests/logo-header.webp" type="image/webp"')
    s = re.sub(r'<script>\s*/\* Shared domain-wide page-view counter\.[\s\S]*?</script>', '', s)
    if name == "projects":
        s = re.sub(r'<img\b[^>]*class="project-card-image"[^>]*>', lambda m: m[0].replace('loading="lazy"', 'loading="eager" fetchpriority="high"'), s, count=1)
    p.write_text(s, encoding="utf-8")

p = Path("css/forest-night.css")
s = p.read_text(encoding="utf-8")
s = "\n".join(line for line in s.split("\n") if not (line.lstrip().startswith("@import") and "fonts.googleapis.com" in line))
p.write_text(s, encoding="utf-8")
