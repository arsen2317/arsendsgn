# Voxel avatar generator: voxel grid -> greedy-merged quads + baked soft light/AO atlas -> .glb
import sys, json, struct, io, math
import numpy as np
from PIL import Image

# ---------------- palette (sRGB) ----------------
PAL = {
    'skin':    (241, 207, 181),
    'skin2':   (231, 191, 163),   # slightly darker skin (lids, nostrils)
    'earin':   (226, 170, 140),
    'hair':    (70, 45, 33),
    'hair2':   (78, 51, 37),      # lighter hair voxels
    'beard':   (74, 48, 35),
    'beard2':  (82, 54, 39),
    'brow':    (60, 39, 29),
    'white':   (246, 243, 239),
    'iris':    (120, 72, 40),
    'pupil':   (70, 40, 24),
    'lip':     (226, 152, 142),
    'lip2':    (206, 118, 110),
    'shirt':   (244, 244, 242),
    'shirt2':  (236, 236, 234),
}
NAMES = list(PAL)
ID = {n: i + 1 for i, n in enumerate(NAMES)}

# grid in centred coords: x [-13,13] (viewer right = +x), y [0,31], z [-12,12] (face looks +z)
OX, OY, OZ = 15, 8, 12
G = np.zeros((31, 41, 25), np.uint8)

def put(x, y, z, c):
    G[x + OX, y + OY, z + OZ] = ID[c]

def get(x, y, z):
    i, j, k = x + OX, y + OY, z + OZ
    if 0 <= i < G.shape[0] and 0 <= j < G.shape[1] and 0 <= k < G.shape[2]:
        return G[i, j, k]
    return 0

def rnd(*a):  # deterministic hash noise 0..1
    h = 2166136261
    for v in a:
        h = ((h ^ (v & 0xffffffff)) * 16777619) & 0xffffffff
    h ^= h >> 13; h = (h * 1274126177) & 0xffffffff; h ^= h >> 16
    return h / 0xffffffff

# ---------------- head volume ----------------
# per y: half width a, front z, back z
HEAD = {
    8: (4.6, 6.3, -1.0), 9: (6.0, 7.0, -2.5), 10: (7.2, 7.6, -4.0), 11: (8.0, 8.2, -5.5),
    12: (8.6, 8.4, -7.0), 13: (8.7, 8.4, -8.2),
}
for y in range(14, 26): HEAD[y] = (8.7, 8.4, -9.0)
HEAD.update({26: (8.5, 8.3, -8.8), 27: (8.0, 7.8, -8.3)})

def inside(x, z, a, zf, zb, p=5.0):
    cz = (zf + zb) / 2; bz = (zf - zb) / 2
    return (abs(x) / a) ** p + (abs(z - cz) / bz) ** p <= 1.0

for y, (a, zf, zb) in HEAD.items():
    for x in range(-9, 10):
        for z in range(-10, 10):
            if inside(x, z, a, zf, zb):
                put(x, y, z, 'skin')

# hair shell: bigger on back/sides/top, terraced top with noise
def hair_top(x, z):
    # dome: highest a little behind the front, irregular terraces
    d = (x / 8.6) ** 2 + ((z + 1.0) / 9.6) ** 2
    if d > 1.0: return None
    h = 26.4 + 2.1 * math.sqrt(max(0.0, 1 - d ** 1.8))
    h += 0.8 * (rnd(x // 2, (z + 1) // 3, 3) - 0.5) + (0.6 if rnd(x, z, 7) > 0.93 else 0.0)
    return int(round(h))

for x in range(-10, 11):
    for z in range(-11, 10):
        top = hair_top(x, z)
        for y in range(19, 32):
            a, zf, zb = HEAD.get(min(y, 27), HEAD[27])
            shell = False
            if y <= 27:
                # sides/back grow by 1 voxel; front stays flush below y 24
                front = zf + (0.0 if y < 24 else 0.6)
                shell = inside(x, z, a + 1.0, front, zb - 1.1)
            if top is not None and y <= top and y >= 24:
                shell = shell or inside(x, z, 9.3, 8.6, -10.0, 3.0)
            if shell and (top is None or y <= top):
                if get(x, y, z) == 0 or y >= 24:
                    put(x, y, z, 'hair')

# ---------------- colour regions on the head ----------------
def hairline(x, z):
    # lowest y that is still hair at this (x, z) on the head surface
    if z >= 5:                                   # forehead
        hl = 23
        if x in (-2, -1): hl = 24                # small recession, off centre
        if abs(x) >= 8: hl = 22                  # temples
        return hl
    if z >= 1:  return 16 if abs(x) >= 7 else 21  # sideburns
    if z >= -5: return 20                          # above the ear
    return 12                                      # back of the head

for (i, j, k) in zip(*np.nonzero(G)):
    x, y, z = i - OX, j - OY, k - OZ
    if G[i, j, k] != ID['skin']: continue
    if y >= hairline(x, z):
        put(x, y, z, 'hair')

# beard: jaw, chin and sides, up to the sideburns
for (i, j, k) in zip(*np.nonzero(G)):
    x, y, z = i - OX, j - OY, k - OZ
    if G[i, j, k] != ID['skin']: continue
    b = False
    if z >= -5 and y <= 12: b = True
    if z < -5: b = False
    if y == 13 and (abs(x) >= 7 or z < 4): b = True
    if y in (14, 15) and abs(x) >= 8 and z >= -2 and z < 6: b = True
    if y == 14 and z < 2: b = True
    if b: put(x, y, z, 'beard')

# ---------------- face front (z = 8 surface, features at z = 9/10) ----------------
FZ = 8
# cheeks: skin on the front at y 13 between the beard sides (cheek bones) already; mouth area:
for x in range(-5, 5): put(x, 12, FZ, 'beard')           # moustache band
for x in range(-5, 5): put(x, 12, FZ + 1, 'beard')       # moustache sticks out
put(-6, 12, FZ, 'beard'); put(5, 12, FZ, 'beard')
# lips: lower lip protrudes, asymmetric (5 wide, off centre)
for x in range(-3, 2): put(x, 11, FZ + 1, 'lip')
for x in range(-3, 2): put(x, 11, FZ, 'lip2')
put(-2, 11, FZ + 1, 'lip'); put(1, 11, FZ + 1, 'lip')
# skin patch under the lip
for x in (-2, -1, 0): put(x, 10, FZ, 'skin2')
put(-1, 9, FZ, 'skin2') if rnd(1, 2) > 2 else None
# chin beard sticks out and hangs down, irregular
for y in (8, 9, 10):
    for x in range(-5, 5):
        if y == 10 and -3 <= x <= 1: continue
        if abs(x + 0.5) <= 5 - (10 - y) * 0.6:
            put(x, y, FZ + 1 if y in (9, 10) and (y == 9 or abs(x) > 3) else FZ, 'beard')
for x in range(-3, 3):
    put(x, 7, 5, 'beard'); put(x, 7, 6, 'beard')
# beard under the jaw, going back to the neck
for x in range(-6, 7):
    for z in range(-1, 7):
        if get(x, 8, z) and not get(x, 7, z) and abs(x) <= 4 - (0 if z > 2 else 1):
            put(x, 7, z, 'beard')

# nose: bridge, tip (2 deep), wings; off-centre by half a voxel
for y in (15, 16, 17): put(-1, y, FZ + 1, 'skin'); put(0, y, FZ + 1, 'skin')
for x in (-2, -1, 0, 1): put(x, 14, FZ + 1, 'skin')
put(-1, 14, FZ + 2, 'skin'); put(0, 14, FZ + 2, 'skin')
put(-2, 13, FZ + 1, 'skin2'); put(1, 13, FZ + 1, 'skin2')
put(-1, 13, FZ + 1, 'skin'); put(0, 13, FZ + 1, 'skin')
put(-1, 13, FZ + 2, 'skin')

# eyes (2 rows): white, iris 2x2 with darker upper row (lid shadow), white
def eye(x0, gaze):
    cols = ['white'] * 4
    cols[1 + gaze] = 'iris'; cols[2 + gaze] = 'iris'
    for dx, c in enumerate(cols):
        put(x0 + dx, 16, FZ, c)
        put(x0 + dx, 17, FZ, 'pupil' if c == 'iris' else c)
    # upper lid line
    for dx in range(4): put(x0 + dx, 18, FZ, 'skin2')
eye(-6, 0)
eye(3, -1 if False else 0)
# brows: thick, stick out, right one a bit higher on the outer end
for x in range(-7, -2): put(x, 19, FZ + 1, 'brow')
put(-7, 19, FZ, 'brow'); put(-6, 20, FZ, 'hair') if False else None
for x in range(3, 8): put(x, 19, FZ + 1, 'brow')
put(7, 20, FZ + 1, 'brow')
put(-3, 18, FZ + 1, 'brow')   # inner end of the left brow drops a bit

# ---------------- ears (left/right slightly different) ----------------
EAR_BASE = [  # rows y 19..13, cols z -5..-1
    ".###.",
    "#####",
    "#####",
    "#####",
    ".####",
    ".###.",
    "..##.",
]
EAR_RIM = [
    ".###.",
    "#...#",
    "#....",
    "#..#.",
    ".#...",
    "..#..",
    ".....",
]
def ear(side, dy):
    xb = 9 * side; xr = 10 * side
    for r, row in enumerate(EAR_BASE):
        y = 19 - r + dy
        for c, ch in enumerate(row):
            z = -5 + c
            if ch == '#': put(xb, y, z, 'earin')
    for r, row in enumerate(EAR_RIM):
        y = 19 - r + dy
        for c, ch in enumerate(row):
            z = -5 + c
            if ch == '#':
                put(xr, y, z, 'skin')
                if c == 0 or (r == 0 and c <= 2): put(11 * side, y, z, 'skin')
    # lobe
    put(xb, 13 + dy, -3, 'skin'); put(xb, 13 + dy, -2, 'skin')
ear(-1, 0)
ear(1, 1)

# ---------------- neck and shirt ----------------
for y in range(3, 9):
    for x in range(-3, 4):
        for z in range(-4, 3):
            if get(x, y, z) == 0: put(x, y, z, 'skin')
def slab(y, hx, zb, zf, c='shirt'):
    for x in range(-hx, hx + 1):
        for z in range(zb, zf + 1):
            if get(x, y, z) == 0 or get(x, y, z) == ID['skin']:
                put(x, y, z, c)
for yy in range(-4, 1): slab(yy, 14, -6, 5)
slab(1, 13, -6, 5); slab(2, 12, -6, 5); slab(3, 10, -5, 4); slab(4, 8, -5, 4); slab(5, 5, -4, 3)
for yy in range(-4, 3):
    for xx in (-14, 14):
        for zz in (-6, 5): G[xx + OX, yy + OY, zz + OZ] = 0
for yy in (1, 2):
    for xx in (-13, -12, 12, 13):
        for zz in (-6, -5, 4, 5): G[xx + OX, yy + OY, zz + OZ] = 0
# collar ring
for x in range(-4, 5):
    for z in range(-5, 4):
        if max(abs(x) - 3, z - 2, -4 - z) >= 0 and get(x, 5, z) == 0: put(x, 5, z, 'shirt')
# neck keeps skin inside the collar
for y in (3, 4, 5):
    for x in range(-3, 4):
        for z in range(-4, 3):
            if abs(x) <= 2 and -3 <= z <= 1: put(x, y, z, 'skin')
# a few uneven shoulder voxels
put(12, 3, 0, 'shirt'); put(-10, 4, 1, 'shirt'); put(-12, 3, -2, 'shirt')

# hair/beard tone variation
for (i, j, k) in zip(*np.nonzero(G)):
    v = G[i, j, k]
    if v == ID['hair'] and rnd(i // 3, j, k // 3, 11) < 0.14: G[i, j, k] = ID['hair2']
    elif v == ID['beard'] and rnd(i, j, k, 12) < 0.10: G[i, j, k] = ID['beard2']
    elif v == ID['shirt'] and rnd(i, j, k, 13) < 0.06: G[i, j, k] = ID['shirt2']

# ---------------- meshing ----------------
S = np.array(G.shape)
solid = G > 0
AX_UV = {0: (2, 1), 1: (0, 2), 2: (0, 1)}
quads = []  # (axis, sign, plane, u0, v0, w, h)
for ax in range(3):
    u_ax, v_ax = AX_UV[ax]
    for sign in (1, -1):
        for p in range(S[ax]):
            sl = [slice(None)] * 3; sl[ax] = p
            cur = solid[tuple(sl)]
            q = p + sign
            if 0 <= q < S[ax]:
                sl2 = [slice(None)] * 3; sl2[ax] = q
                nb = solid[tuple(sl2)]
            else:
                nb = np.zeros_like(cur)
            mask = cur & ~nb
            # the two remaining axes in order of the sliced array
            rem = [a for a in range(3) if a != ax]
            if rem != [min(u_ax, v_ax), max(u_ax, v_ax)]: pass
            m = mask if rem[0] == u_ax else mask.T  # m[u, v]
            if ax == 1 and sign == -1 and p == OY - 4:
                continue  # bottom of the shirt is never seen
            m = m.copy()
            U, V = m.shape
            for u in range(U):
                v = 0
                while v < V:
                    if not m[u, v]: v += 1; continue
                    h = 1
                    while v + h < V and m[u, v + h]: h += 1
                    w = 1
                    while u + w < U and m[u + w, v:v + h].all(): w += 1
                    m[u:u + w, v:v + h] = False
                    plane = p + (1 if sign > 0 else 0)
                    quads.append((ax, sign, p, plane, u, v, w, h))
                    v += h
print('quads', len(quads), 'tris', len(quads) * 2)

# ---------------- baked lighting ----------------
L = np.array([0.35, 0.78, 0.52]); L /= np.linalg.norm(L)
rng = np.random.default_rng(3)
def hemi_dirs(n, N):
    d = rng.normal(size=(N * 4, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    d = d[d @ n > 0.08][:N]
    return d
DIRS = {}
for ax in range(3):
    for sign in (1, -1):
        n = np.zeros(3); n[ax] = sign
        DIRS[(ax, sign)] = hemi_dirs(n, 48)
cone = rng.normal(size=(12, 3)) * 0.18 + L; cone /= np.linalg.norm(cone, axis=1, keepdims=True)

def occ(points, dirs, maxd=7.0, step=0.35, falloff=True):
    # points (P,3) in grid corner coords; returns hit fraction weighted by distance
    P = points[:, None, None, :]
    D = dirs[None, :, None, :]
    t = np.arange(step, maxd, step)[None, None, :, None]
    pos = np.floor(P + D * t).astype(int)
    ok = (pos >= 0).all(-1) & (pos < S).all(-1)
    posc = np.clip(pos, 0, S - 1)
    hit = solid[posc[..., 0], posc[..., 1], posc[..., 2]] & ok
    first = np.where(hit.any(-1), hit.argmax(-1), -1)
    if not falloff:
        return (first >= 0).mean(-1)
    dist = (first + 1) * step
    w = np.where(first >= 0, 1.0 - (dist / maxd) ** 0.7, 0.0)
    return w.mean(-1)

corner_cache = {}
def corner_light(ax, sign, pts):
    n = np.zeros(3); n[ax] = sign
    P = pts + n * 0.02
    ao = 1 - occ(P, DIRS[(ax, sign)])
    key = max(0.0, float(n @ L))
    vis = 1 - occ(P, cone, maxd=10, falloff=False) if key > 0 else np.zeros(len(P))
    return ao, key * vis

PX = 8; PAD = 2
def srgb2lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lin2srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255
LIN = {ID[n]: srgb2lin(PAL[n]) for n in NAMES}

# pack rectangles (shelf)
rects = sorted(range(len(quads)), key=lambda i: -quads[i][7])
ATW = 1024
pos = {}; x = y = rowh = 0
for i in rects:
    w = quads[i][6] * PX + 2 * PAD; h = quads[i][7] * PX + 2 * PAD
    if x + w > ATW: x = 0; y += rowh; rowh = 0
    pos[i] = (x, y); x += w; rowh = max(rowh, h)
ATH = 1 << int(math.ceil(math.log2(y + rowh)))
print('atlas', ATW, ATH)
atlas = np.zeros((ATH, ATW, 3), np.float32)

AMB, KEY = 0.80, 0.30
verts, norms, uvs, idx = [], [], [], []
for qi, (ax, sign, p, plane, u0, v0, w, h) in enumerate(quads):
    u_ax, v_ax = AX_UV[ax]
    # lattice corner points of this rect: (w+1)x(h+1)
    us = np.arange(u0, u0 + w + 1); vs = np.arange(v0, v0 + h + 1)
    UU, VV = np.meshgrid(us, vs, indexing='ij')
    pts = np.zeros(UU.shape + (3,)); pts[..., ax] = plane; pts[..., u_ax] = UU; pts[..., v_ax] = VV
    ao, key = corner_light(ax, sign, pts.reshape(-1, 3))
    ao = ao.reshape(UU.shape); key = key.reshape(UU.shape)
    shade = AMB * (0.35 + 0.65 * ao) + KEY * key      # per corner
    # paint cells
    ax0, ay0 = pos[qi]
    tile = np.zeros((h * PX, w * PX, 3), np.float32)
    f = (np.arange(PX) + 0.5) / PX
    for cu in range(w):
        for cv in range(h):
            vox = [0, 0, 0]; vox[ax] = p; vox[u_ax] = u0 + cu; vox[v_ax] = v0 + cv
            col = LIN[G[tuple(vox)]]
            s00, s10, s01, s11 = shade[cu, cv], shade[cu + 1, cv], shade[cu, cv + 1], shade[cu + 1, cv + 1]
            fu = f[None, :]; fv = f[:, None]  # rows = v (bottom->top), cols = u
            s = (s00 * (1 - fu) * (1 - fv) + s10 * fu * (1 - fv) + s01 * (1 - fu) * fv + s11 * fu * fv)
            cell = s[..., None] * col[None, None, :]
            r0 = (h - 1 - cv) * PX
            tile[r0:r0 + PX, cu * PX:(cu + 1) * PX] = cell[::-1]
    padded = np.pad(tile, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
    atlas[ay0:ay0 + padded.shape[0], ax0:ax0 + padded.shape[1]] = padded
    # geometry
    base = len(verts)
    tx0, ty0 = ax0 + PAD, ay0 + PAD
    for (cu, cv) in ((0, 0), (w, 0), (w, h), (0, h)):
        pt = [0, 0, 0]; pt[ax] = plane; pt[u_ax] = u0 + cu; pt[v_ax] = v0 + cv
        verts.append(pt)
        n = [0, 0, 0]; n[ax] = sign; norms.append(n)
        uvs.append(((tx0 + cu * PX) / ATW, (ty0 + (h - cv) * PX) / ATH))
    a, b, c, d = base, base + 1, base + 2, base + 3
    e1 = np.subtract(verts[b], verts[a]); e2 = np.subtract(verts[c], verts[a])
    if np.dot(np.cross(e1, e2), norms[a]) > 0: idx += [a, b, c, a, c, d]
    else: idx += [a, c, b, a, d, c]

img = Image.fromarray(lin2srgb(atlas).astype(np.uint8))
buf = io.BytesIO(); img.save(buf, 'PNG', optimize=True); png = buf.getvalue()
print('png KB', len(png) // 1024)

# ---------------- to site coordinates ----------------
V = np.array(verts, np.float64) - [OX, OY, OZ]          # centred voxel coords, corners
# voxel centred at integer -> corner coords shift by -0.5
V -= 0.5
vmin, vmax = V.min(0), V.max(0)
scale = 1.0 / (vmax[1] - vmin[1])                        # total height 1.0 like the old model
V = (V - (vmin + vmax) / 2) * scale
F = np.stack([V[:, 2], V[:, 1], -V[:, 0]], 1).astype(np.float32)   # face +z -> file +x
Nm = np.array(norms, np.float64); Nf = np.stack([Nm[:, 2], Nm[:, 1], -Nm[:, 0]], 1).astype(np.float32)
UV = np.array(uvs, np.float32)
I = np.array(idx, np.uint16 if len(verts) < 65536 else np.uint32)
print('extent', F.min(0), F.max(0))

def pad4(b, c=b'\0'): return b + c * ((4 - len(b) % 4) % 4)
chunks = [F.tobytes(), Nf.tobytes(), UV.tobytes(), I.tobytes(), png]
bvs, off, binb = [], 0, b''
for ch in chunks:
    bvs.append({'buffer': 0, 'byteOffset': len(binb), 'byteLength': len(ch)})
    binb = pad4(binb + ch)
bvs[0]['target'] = bvs[1]['target'] = bvs[2]['target'] = 34962; bvs[3]['target'] = 34963
gj = {
    'asset': {'version': '2.0', 'generator': 'arsendsgn voxel gen'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'Avatar'}],
    'meshes': [{'name': 'Avatar', 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
    'materials': [{'name': 'Avatar', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}}],
    'textures': [{'sampler': 0, 'source': 0}], 'images': [{'bufferView': 4, 'mimeType': 'image/png'}],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987}],
    'accessors': [
        {'bufferView': 0, 'componentType': 5126, 'count': len(F), 'type': 'VEC3', 'min': F.min(0).tolist(), 'max': F.max(0).tolist()},
        {'bufferView': 1, 'componentType': 5126, 'count': len(F), 'type': 'VEC3'},
        {'bufferView': 2, 'componentType': 5126, 'count': len(F), 'type': 'VEC2'},
        {'bufferView': 3, 'componentType': 5123 if I.dtype == np.uint16 else 5125, 'count': len(I), 'type': 'SCALAR'},
    ],
    'bufferViews': bvs, 'buffers': [{'byteLength': len(binb)}],
}
js = pad4(json.dumps(gj, separators=(',', ':')).encode(), b' ')
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb))
out += struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binb), 0x004E4942) + binb
open(sys.argv[1], 'wb').write(out)
print('glb KB', len(out) // 1024)
