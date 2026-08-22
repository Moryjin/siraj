from pathlib import Path
from PIL import Image

images = Path(__file__).resolve().parent.parent / "assets" / "images"
icon = images / "icon.png"

with Image.open(icon) as source:
    normalized = source.convert("RGBA")
    normalized.thumbnail((512, 512), Image.Resampling.LANCZOS)
    normalized.save(icon, "PNG", optimize=True, compress_level=9)

for name in ("splash-icon.png", "favicon.png", "android-icon-foreground.png"):
    target = images / name
    if target.exists() or target.is_symlink():
        target.unlink()
    target.symlink_to("icon.png")
