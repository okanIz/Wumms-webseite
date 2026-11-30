"""Verkleinert große Tierfotos, die über das Redaktionssystem hochgeladen wurden.

Fotos werden auf höchstens MAX_SIDE Pixel (längste Seite) gebracht und neu
komprimiert. Dateiname und Format bleiben gleich, damit die Verweise in
inhalte/tiere.json weiter stimmen. Eine Datei wird nur ersetzt, wenn sie
dadurch deutlich kleiner wird; ein zweiter Durchlauf ändert nichts mehr.
"""
import io
import sys
from pathlib import Path

from PIL import Image, ImageOps

MAX_SIDE = 1200
MAX_BYTES = 800_000  # Fotos bis zu dieser Größe und MAX_SIDE bleiben unangetastet
FORMATS = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP'}


def shrink(path: Path) -> bool:
    fmt = FORMATS.get(path.suffix.lower())
    if not fmt:
        return False
    before = path.stat().st_size
    with Image.open(path) as original:
        if before <= MAX_BYTES and max(original.size) <= MAX_SIDE:
            return False
        image = ImageOps.exif_transpose(original)
        image.thumbnail((MAX_SIDE, MAX_SIDE))
        if fmt == 'JPEG' and image.mode not in ('RGB', 'L'):
            image = image.convert('RGB')
        buffer = io.BytesIO()
        options = {'JPEG': {'quality': 82, 'optimize': True, 'progressive': True},
                   'WEBP': {'quality': 80, 'method': 6},
                   'PNG': {'optimize': True}}[fmt]
        image.save(buffer, fmt, **options)
    if buffer.tell() > before * 0.9:  # nur ersetzen, wenn es sich deutlich lohnt
        return False
    path.write_bytes(buffer.getvalue())
    print(f'{path}: {before // 1024} KB -> {buffer.tell() // 1024} KB')
    return True


if __name__ == '__main__':
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else 'assets/tiere')
    changed = sum(shrink(p) for p in sorted(folder.iterdir()) if p.is_file())
    print(f'{changed} Foto(s) verkleinert')
