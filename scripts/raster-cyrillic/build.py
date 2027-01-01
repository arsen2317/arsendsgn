"""Add Cyrillic to FK Raster Grotesk Sharp, built the way the font itself is built.

Structure found in the original (verified on all its Latin glyphs by validate()):
- every pixel is its own 160x160 square contour, drawn clockwise from the top-right corner;
- a pixel corner whose two side neighbours are both empty (a convex corner of the letter)
  carries a degenerate curve: on, off, off, on at the same point (a hook for rounded styles);
- every grid vertex where pixels touch only diagonally, or where three pixels meet, gets a
  "star": two 80-unit right triangles in the filled diagonal pair of cells, with degenerate
  curve points at the centre. In Sharp the triangles sit inside filled pixels, so they are
  invisible; they are what the smooth styles grow into.
Usage: python3 -I build.py <src.ttf> <out.ttf> <out.woff2>
"""
import sys, collections
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates, GlyphComponent
from cyr_bitmaps import CAPS, LOWER, REUSE

U, H = 160, 80


def cells_of(font, gn):
    glyf = font['glyf']; g = glyf[gn]
    if g.isComposite() or g.numberOfContours <= 0:
        return None
    c, ends, _ = g.getCoordinates(glyf); s = 0; out = set()
    for e in ends:
        ct = c[s:e + 1]; s = e + 1
        xs = {x for x, y in ct}; ys = {y for x, y in ct}
        if len(xs) == 2 and len(ys) == 2:
            out.add((min(xs) // U, min(ys) // U))
    return out


def contours_for(cells):
    """List of contours, each a list of ((x, y), on_curve)."""
    out = []
    def corner(pt, curved):
        return [(pt, 1), (pt, 0), (pt, 0), (pt, 1)] if curved else [(pt, 1)]
    for (cx, cy) in sorted(cells):
        x0, y0, x1, y1 = cx * U, cy * U, cx * U + U, cy * U + U
        def conv(dx, dy):  # both side neighbours of this corner empty
            return (cx + dx, cy) not in cells and (cx, cy + dy) not in cells
        ct = []
        ct += corner((x1, y1), conv(1, 1))
        ct += corner((x1, y0), conv(1, -1))
        ct += corner((x0, y0), conv(-1, -1))
        ct += corner((x0, y1), conv(-1, 1))
        out.append(ct)
    # stars
    if cells:
        xs = [c[0] for c in cells]; ys = [c[1] for c in cells]
        for vx in range(min(xs), max(xs) + 2):
            for vy in range(min(ys), max(ys) + 2):
                sw, se, nw, ne = [(c in cells) for c in
                                  [(vx - 1, vy - 1), (vx, vy - 1), (vx - 1, vy), (vx, vy)]]
                n = sw + se + nw + ne
                if (sw and ne and not se and not nw):
                    orient = 'A'
                elif (se and nw and not sw and not ne):
                    orient = 'B'
                elif n == 3:
                    # the empty cell's diagonal partner is filled; triangles go in the other diagonal
                    orient = 'B' if (not ne or not sw) else 'A'
                else:
                    continue
                X, Y = vx * U, vy * U
                c = (X, Y)
                if orient == 'A':
                    pts = [((X, Y - 1), 1), ((X, Y - H), 1), ((X - H, Y), 1), ((X - 1, Y), 1), (c, 0), (c, 0),
                           ((X, Y + 1), 1), ((X, Y + H), 1), ((X + H, Y), 1), ((X + 1, Y), 1), (c, 0), (c, 0)]
                else:
                    pts = [((X, Y - 1), 1), (c, 0), (c, 0), ((X - 1, Y), 1), ((X - H, Y), 1), ((X, Y + H), 1),
                           ((X, Y + 1), 1), (c, 0), (c, 0), ((X + 1, Y), 1), ((X + H, Y), 1), ((X, Y - H), 1)]
                out.append(pts)
    return out


def make_glyph(contours):
    g = Glyph(); coords = []; flags = []; ends = []
    for ct in contours:
        for (pt, on) in ct:
            coords.append(pt); flags.append(on)
        ends.append(len(coords) - 1)
    g.coordinates = GlyphCoordinates(coords)
    g.flags = bytearray(flags)
    g.endPtsOfContours = ends
    g.numberOfContours = len(ends)
    g.program = None
    from fontTools.ttLib.tables import ttProgram
    g.program = ttProgram.Program(); g.program.fromBytecode(b'')
    return g


def star_sig(contours):
    """Visible-geometry-independent signature: set of (centre, triangle quadrants)."""
    sig = set()
    for ct in contours:
        pts = [p for p, on in ct]
        if len({p for p in pts}) == 4 and all(p[0] % U == 0 and p[1] % U == 0 for p in pts):
            continue
        cen = collections.Counter(p for p in pts if p[0] % U == 0 and p[1] % U == 0).most_common(1)[0][0]
        tips = tuple(p for p in pts if abs(p[0] - cen[0]) + abs(p[1] - cen[1]) == H)
        # pair consecutive tips into triangles
        tri = set()
        for i in range(0, len(tips), 2):
            a, b = tips[i], tips[i + 1]
            tri.add((a[0] + b[0] - 2 * cen[0] > 0, a[1] + b[1] - 2 * cen[1] > 0))
        sig.add((cen, frozenset(tri)))
    return sig


def curve_sig(contours):
    return collections.Counter(p for ct in contours for p, on in ct if not on)


def orig_contours(font, gn):
    glyf = font['glyf']; g = glyf[gn]
    c, ends, fl = g.getCoordinates(glyf); s = 0; out = []
    for e in ends:
        out.append([(tuple(c[i]), fl[i] & 1) for i in range(s, e + 1)]); s = e + 1
    return out


def validate(font):
    cm = font.getBestCmap(); glyf = font['glyf']
    bad_star = bad_curve = total = 0
    for code in list(range(0x21, 0x7f)) + list(range(0xa1, 0x17f)):
        if code not in cm: continue
        gn = cm[code]
        if glyf[gn].isComposite() or glyf[gn].numberOfContours <= 0: continue
        cells = cells_of(font, gn)
        mine, orig = contours_for(cells), orig_contours(font, gn)
        total += 1
        if star_sig(mine) != star_sig(orig): bad_star += 1
        cm_, co = curve_sig(mine), curve_sig(orig)
        diff = sum(((cm_ - co) + (co - cm_)).values())
        if diff > 8: bad_curve += 1
    print(f'validated {total} Latin glyphs: star layout differs in {bad_star}, curve hooks differ noticeably in {bad_curve}')


def main(src, out_ttf, out_woff2):
    font = TTFont(src)
    validate(font)
    glyf = font['glyf']; hmtx = font['hmtx']
    order = list(font.getGlyphOrder())
    new = {}

    def add_simple(ch, top, rows):
        w = len(rows[0]); assert all(len(r) == w for r in rows), ch
        cells = {(x, top - r) for r, row in enumerate(rows) for x, c in enumerate(row) if c == '#'}
        g = make_glyph(contours_for(cells))
        gn = 'uni%04X' % ord(ch)
        glyf[gn] = g; g.recalcBounds(glyf)
        hmtx[gn] = (w * U, g.xMin)
        new[ord(ch)] = gn; order.append(gn)

    for table in (CAPS, LOWER):
        for ch, (top, rows) in table.items():
            add_simple(ch, top, rows)

    def resolve(name):
        return new[ord(name)] if len(name) == 1 and ord(name) in new else name

    for ch, comps in REUSE.items():
        g = Glyph(); g.numberOfContours = -1; g.components = []
        for (name, x, y) in comps:
            c = GlyphComponent(); c.glyphName = resolve(name); c.x, c.y = x, y; c.flags = 0x4  # ROUND_XY_TO_GRID
            g.components.append(c)
        g.components[0].flags |= 0x200  # USE_MY_METRICS
        gn = 'uni%04X' % ord(ch)
        glyf[gn] = g
        base = g.components[0].glyphName
        g.recalcBounds(glyf)
        hmtx[gn] = (hmtx[base][0], g.xMin)
        new[ord(ch)] = gn; order.append(gn)

    font.setGlyphOrder(order); glyf.glyphOrder = order
    # cmap: Cyrillic + the missing no-break space (mapped to the space glyph)
    for st in font['cmap'].tables:
        if st.isUnicode():
            st.cmap.update(new)
            st.cmap[0xA0] = st.cmap.get(0x20, 'space')
    os2 = font['OS/2']
    os2.ulUnicodeRange1 |= 1 << 9      # Cyrillic
    os2.ulCodePageRange1 |= 1 << 2     # cp1251
    font['name'].setName('Version 1.002; Cyrillic added', 5, 3, 1, 0x409)
    font['maxp'].recalc(font)
    font.save(out_ttf)
    font.flavor = 'woff2'; font.save(out_woff2)
    print('added', len(new), 'glyphs')


if __name__ == '__main__':
    main(*sys.argv[1:4])
