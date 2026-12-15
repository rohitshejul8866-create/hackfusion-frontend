"""Build the original voxel display font used by the wordmark and prize cards."""

from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

GLYPHS = {
    "A": ".####./######/##..##/##..##/######/##..##/##..##",
    "C": ".#####/######/##..../##..../##..../######/.#####",
    "D": "#####./######/##..##/##..##/##..##/######/#####.",
    "E": "######/######/##..../#####./##..../######/######",
    "F": "######/######/##..../#####./#####./##..../##....",
    "H": "##..##/##..##/##..##/######/######/##..##/##..##",
    "I": "####/.##./.##./.##./.##./.##./####",
    "N": "##...##/###..##/####.##/##.####/##..###/##...##/##...##",
    "O": ".####./######/##..##/##..##/##..##/######/.####.",
    "R": "#####./######/##..##/#####./##.##./##..##/##..##",
    "S": ".#####/######/##..../.####./....##/######/#####.",
    "T": "######/######/..##../..##../..##../..##../..##..",
    "U": "##..##/##..##/##..##/##..##/##..##/######/.####.",
    "0": ".####./######/##..##/##..##/##..##/######/.####.",
    "1": ".##./###./.##./.##./.##./.##./####",
    "2": ".####./######/....##/.#####/##..../######/######",
    "5": "######/######/##..../#####./....##/######/#####.",
    ".": "/".join([".."] * 5 + ["##", "##"]),
    ",": "/".join([".."] * 5 + ["##", ".#", "#."]),
    "₹": "######/######/...##./#####./.##.../..##../...##.",
}

CELL = 100


def draw_glyph(rows):
    pen = TTGlyphPen(None)
    for row, cells in enumerate(rows):
        for column, pixel in enumerate(cells):
            if pixel == "#":
                x = 25 + CELL * column
                y = CELL * (len(rows) - 1 - row - max(0, len(rows) - 7))
                pen.moveTo((x, y))
                pen.lineTo((x, y + CELL))
                pen.lineTo((x + CELL, y + CELL))
                pen.lineTo((x + CELL, y))
                pen.closePath()
    return pen.glyph()


def main():
    glyphs = {".notdef": TTGlyphPen(None).glyph(), "space": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (400, 0), "space": (325, 0)}
    codepoints = {ord(" "): "space"}
    for character, pattern in GLYPHS.items():
        name = f"uni{ord(character):04X}"
        rows = pattern.split("/")
        glyphs[name] = draw_glyph(rows)
        metrics[name] = (max(map(len, rows)) * CELL + 90, 25)
        codepoints[ord(character)] = name
        if character.isalpha():
            codepoints[ord(character.lower())] = name

    font = FontBuilder(1000, isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(codepoints)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=760, descent=-130)
    font.setupNameTable({
        "familyName": "CodeCraft Voxel",
        "styleName": "Regular",
        "uniqueFontIdentifier": "CodeCraft Voxel 1",
        "fullName": "CodeCraft Voxel",
        "psName": "CodeCraftVoxel-Regular",
    })
    font.setupOS2(sTypoAscender=760, sTypoDescender=-130, usWinAscent=760, usWinDescent=130)
    font.setupPost()
    font.save(Path(__file__).resolve().parents[1] / "public/assets/codecraft-voxel.ttf")


if __name__ == "__main__":
    main()
