#!/usr/bin/env python3

import argparse
import sys

from PIL import Image, ImageOps

DEFAULT_RAMP = " .:-=+*#%@"


def image_to_ascii(path: str, cols: int, ramp: str, invert: bool, cell: float) -> str:
    im = Image.open(path)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        im = im.convert("RGBA")
        bg.paste(im, mask=im.split()[-1])
        im = bg
    else:
        im = im.convert("RGB")

    aspect = im.height / im.width
    rows = max(1, int(cols * aspect * cell))

    im = im.resize((cols, rows), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1)
    gray = im.convert("L")

    pixels = gray.load()
    last = len(ramp) - 1
    out_lines = []
    for y in range(rows):
        line = []
        for x in range(cols):
            idx = int(pixels[x, y] / 255 * last + 0.5)
            if invert:
                idx = last - idx
            line.append(ramp[idx])
        out_lines.append("".join(line).rstrip())
    return "\n".join(out_lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--cols", type=int, default=160, help="target character width")
    ap.add_argument("--ramp", default=DEFAULT_RAMP, help="density ramp, dark -> light")
    ap.add_argument(
        "--invert",
        action="store_true",
        help="map bright image regions to sparse glyphs instead of dense",
    )
    ap.add_argument(
        "--cell",
        type=float,
        default=0.5,
        help="glyph height/width ratio (Geist Mono ~0.6); higher = more rows",
    )
    args = ap.parse_args()

    text = image_to_ascii(args.input, args.cols, args.ramp, args.invert, args.cell)
    with open(args.output, "w", encoding="utf-8") as fh:
        fh.write(text)

    width = max((len(l) for l in text.splitlines()), default=0)
    height = len(text.splitlines())
    print(f"wrote {args.output} ({width}x{height} chars)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
