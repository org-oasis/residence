"""Cut the Arabic font of the site from Scheherazade New, by SIL Global.

    python3 -I scripts/cut-naskh.py ScheherazadeNew-Medium.ttf Medium public/fonts/naskh-500-arabic.woff2
    python3 -I scripts/cut-naskh.py ScheherazadeNew-Bold.ttf Bold public/fonts/naskh-700-arabic.woff2

A fourth argument keeps only the letters of that text. The full fonts are at
github.com/google/fonts (ofl/scheherazadenew). Their licence, copied in
public/fonts/naskh-OFL.txt, reserves the names "Scheherazade" and "SIL" for the
whole font: a cut one must take another name.
"""
import sys

from fontTools import subset

FAMILY = "Oasis Naskh"
# The same letters as the unicode-range of src/fonts.css.
LETTERS = [
    0x60C, 0x61B, 0x61F, *range(0x621, 0x656), *range(0x660, 0x66D), 0x670, 0x671,
    0x67E, 0x686, 0x698, 0x6A4, 0x6A8, 0x6A9, 0x6AF, 0x6CC, *range(0x200C, 0x2010), 0xFD3E, 0xFD3F,
]
# Joining forms, required ligatures, marks and kerning.
FEATURES = ["init", "medi", "fina", "isol", "rlig", "ccmp", "liga", "calt", "mark", "mkmk", "kern", "curs", "locl"]
ENGLISH_ON_WINDOWS = (3, 1, 0x409)


def cut(source: str, weight: str, target: str, text: str = "") -> None:
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = FEATURES
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    options.hinting = False

    font = subset.load_font(source, options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[ord(letter) for letter in text] or LETTERS)
    subsetter.subset(font)

    names = {
        1: FAMILY,
        3: f"{FAMILY.replace(' ', '')}-{weight}; cut of an OFL font",
        4: f"{FAMILY} {weight}",
        6: f"{FAMILY.replace(' ', '')}-{weight}",
        10: "Cut and renamed from the Arabic Naskh by SIL Global, under the SIL Open Font License 1.1",
    }
    for name_id, value in names.items():
        font["name"].setName(value, name_id, *ENGLISH_ON_WINDOWS)
    subset.save_font(font, target, options)


if __name__ == "__main__":
    cut(*sys.argv[1:5])
