"""Generate WebP assets in the Pages artifact, retaining originals."""
from pathlib import Path
import re
from PIL import Image

pages = [Path(p) for p in ("index.html", "projects.html", "blogs.html", "academics.html")]
pattern = re.compile(r'(?P<prefix>(?:src|data-depth-src)=["\']/?)(?P<path>assests/[^"\']+?\.(?:png|jpe?g))(?P<suffix>["\'])', re.I)
for page in pages:
    html = page.read_text(encoding="utf-8")
    def convert(match):
        source = Path(match["path"])
        if not source.is_file():
            return match[0]
        target = source.with_suffix(".webp")
        if not target.exists():
            with Image.open(source) as im:
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
                limit = 640 if source.name.lower().startswith("headshot") else 960
                im.thumbnail((limit, limit), Image.Resampling.LANCZOS)
                im.save(target, "WEBP", quality=82, method=6)
                print(f"{source}: {source.stat().st_size} -> {target.stat().st_size} bytes")
        return match["prefix"] + target.as_posix() + match["suffix"]
    page.write_text(pattern.sub(convert, html), encoding="utf-8")
