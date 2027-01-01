"""Turn the static FK Raster Grotesk Sharp (with our Cyrillic) into a variable font with two axes,
built from the hooks the font already carries:

- pxls (0..100): rounds the convex corners of every pixel. Each such corner is stored in Sharp as
  on, off, off, on at the same point; here the on-points slide along the two edges by r and the
  off-curves go to 0.586·r, which gives a near-circular quarter arc (two quadratic segments).
  pxls 100 = r 80 units = half a pixel, i.e. a lone pixel becomes a dot.
- jnts (0..100): fills the inside corners where pixels meet (three pixels around a vertex, or two
  touching diagonally) with a rounded fillet. The hidden "star" contours at those vertices have
  on-points 1 unit from the vertex and two off-curves on it; moving them out the same way draws the
  fillet into the empty corner. jnts 100 = fillet radius JOINT_MAX units.

Default (pxls 0, jnts 0) is exactly the Sharp outlines, so text without font-variation-settings is
unchanged. Usage: python3 -I make_variable.py <static.ttf> <out.ttf> <out.woff2>
"""
import sys, os, math, tempfile
from fontTools.ttLib import TTFont
from fontTools.designspaceLib import DesignSpaceDocument, AxisDescriptor, SourceDescriptor
from fontTools import varLib

PIXEL_MAX = 80   # pxls 100 → corner radius (units; 1 pixel = 160)
JOINT_MAX = 80   # jnts 100 → fillet radius
K = 0.586        # off-curve distance / radius for a circular quarter arc with two quadratics


def unit(dx, dy):
    d = math.hypot(dx, dy)
    return (dx / d, dy / d) if d else (0.0, 0.0)


def transform(font, r_pixel, r_joint):
    glyf = font['glyf']
    for gn in font.getGlyphOrder():
        g = glyf[gn]
        if g.isComposite() or g.numberOfContours <= 0:
            continue
        coords = list(g.coordinates); flags = g.flags; start = 0
        for end in g.endPtsOfContours:
            idx = list(range(start, end + 1)); n = len(idx)
            on = lambda k: flags[idx[k % n]] & 1
            pt = lambda k: coords[idx[k % n]]
            new = {}
            for k in range(n):
                # a hook: two consecutive off-curves on the same point c
                if on(k) or on(k + 1) or pt(k) != pt(k + 1):
                    continue
                c = pt(k)
                # on-points just before and after, and the directions of the edges leaving c
                kp, kn = k - 1, k + 2
                p_prev = next(pt(j) for j in range(kp, kp - n, -1) if pt(j) != c)
                p_next = next(pt(j) for j in range(kn, kn + n) if pt(j) != c)
                u = unit(p_prev[0] - c[0], p_prev[1] - c[1])
                w = unit(p_next[0] - c[0], p_next[1] - c[1])
                star = pt(kp) != c   # star hooks have their on-points 1 unit off the vertex
                r = r_joint if star else r_pixel
                if r <= 0:
                    continue
                new[idx[kp % n]] = (c[0] + u[0] * r, c[1] + u[1] * r)
                new[idx[k % n]] = (c[0] + u[0] * r * K, c[1] + u[1] * r * K)
                new[idx[(k + 1) % n]] = (c[0] + w[0] * r * K, c[1] + w[1] * r * K)
                new[idx[kn % n]] = (c[0] + w[0] * r, c[1] + w[1] * r)
            for i, p in new.items():
                coords[i] = (round(p[0]), round(p[1]))
            start = end + 1
        g.coordinates = type(g.coordinates)(coords)
        g.recalcBounds(glyf)


def main(src, out_ttf, out_woff2):
    tmp = tempfile.mkdtemp()
    masters = {'sharp': (0, 0), 'pixels': (PIXEL_MAX, 0), 'joints': (0, JOINT_MAX)}
    paths = {}
    for name, (rp, rj) in masters.items():
        f = TTFont(src)
        if rp or rj:
            transform(f, rp, rj)
        paths[name] = os.path.join(tmp, name + '.ttf'); f.save(paths[name])

    ds = DesignSpaceDocument()
    for tag, label in (('pxls', 'Pixels'), ('jnts', 'Joints')):
        a = AxisDescriptor(); a.tag = tag; a.name = label; a.minimum = 0; a.default = 0; a.maximum = 100
        ds.addAxis(a)
    for name, loc in (('sharp', (0, 0)), ('pixels', (100, 0)), ('joints', (0, 100))):
        s = SourceDescriptor(); s.path = paths[name]; s.name = name
        s.location = {'Pixels': loc[0], 'Joints': loc[1]}
        ds.addSource(s)
    vf, _, _ = varLib.build(ds)
    vf.save(out_ttf)
    vf.flavor = 'woff2'; vf.save(out_woff2)
    print('variable font: axes', [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in vf['fvar'].axes])


if __name__ == '__main__':
    main(*sys.argv[1:4])
