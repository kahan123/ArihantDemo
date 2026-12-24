"""The eighteen kinds of parts the shop sells, each modelled the way the real one works. Sizes are in decimetres-ish units: about 1 across."""
import math

import numpy as np
from mathutils import Matrix, Vector

from kit import TAU, bake, box, cut, cyl, hexa, join, lathe, mesh, palette, ring, smooth_rows, solid, spring, text, thicken, thread, torus, tube

SERIF = "C:/Windows/Fonts/georgiab.ttf"
SANS = "C:/Windows/Fonts/bahnschrift.ttf"


def turn(x=0, y=0, z=0):
    return Matrix.Rotation(math.radians(z), 4, "Z") @ Matrix.Rotation(math.radians(y), 4, "Y") @ Matrix.Rotation(math.radians(x), 4, "X")


def slots(r, w, t, count, start, step, material):
    """The slanted slots a worm screw bites into, as shallow dark dashes on the band."""
    out = []
    for i in range(count):
        a = math.radians(start + i * step)
        s = box((0.012, w * 0.52, 0.02), bevel=0.004, material=material)
        bake(s, Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((r + t, 0, 0)) @ turn(x=90) @ turn(x=0, z=0) @ Matrix.Rotation(math.radians(14), 4, "X"))
        out.append(s)
    return out


def worm(p, band, screw, wide=0.21, hump=False):
    """Hose clamp: a slotted band and a screw that pulls it through its housing."""
    r, t = 0.5, 0.014
    obs = [ring(r, wide, t, material=band), *slots(r, wide, t, 26, 112, 5.2, p["dark"])]
    house = [box((0.30, 0.17, wide * 1.16), (0, r + 0.085, 0), band, 0.05, 5)]
    house.append(box((0.36, 0.03, wide * 1.24), (0, r + 0.022, 0), band, 0.01))
    if hump:
        house += [torus(0.062, 0.012, (x, r + 0.105, 0), (1, 0, 0), band) for x in (-0.09, -0.03, 0.03, 0.09)]
    obs += house
    obs += [cyl(0.052, 0.4, (0.05, r + 0.09, 0), (1, 0, 0), screw), thread(0.05, 0.2, 0.026, screw, (-0.2, r + 0.09, 0), (1, 0, 0))]
    obs += [cyl(0.088, 0.03, (0.18, r + 0.09, 0), (1, 0, 0), screw), hexa(0.082, 0.1, (0.24, r + 0.09, 0), (1, 0, 0), screw)]
    slot = box((0.05, 0.13, 0.02), (0.3, r + 0.09, 0), bevel=0)
    cut(obs[-1], slot)
    return obs


def tbolt(p, locking=False):
    """T-bolt clamp: two folded loops, a barrel in each, and one long bolt across the gap."""
    r, t, w = 0.52, 0.016, 0.24
    s, c = p["steel"], p["chrome"]
    gap = math.radians(34)
    obs = []
    prof = [(r, -w / 2), (r + t, -w / 2), (r + t, w / 2), (r, w / 2)]
    band = lathe(prof, s, arc=TAU - gap, closed=True, segs=110)
    bake(band, Matrix.Rotation(math.pi / 2 + gap / 2, 4, "Z"))
    obs.append(band)
    bridge = lathe([(r - 0.012, -w / 2 * 0.92), (r - 0.002, -w / 2 * 0.92), (r - 0.002, w / 2 * 0.92), (r - 0.012, w / 2 * 0.92)], s, arc=gap * 1.9, closed=True, segs=30)
    obs.append(bake(bridge, Matrix.Rotation(math.pi / 2 - gap * 0.95, 4, "Z")))
    y = r + 0.115
    for side in (-1, 1):
        x = side * 0.235
        foot = Vector((side * (r + t) * math.sin(gap / 2 + 0.36), (r + t) * math.cos(gap / 2 + 0.36), 0))
        ring_pts = [foot, foot.lerp(Vector((x + side * 0.05, y - 0.07, 0)), 0.75)]
        for a in np.linspace(-60, 200, 9):
            q = math.radians(a)
            ring_pts.append(Vector((x + side * 0.062 * math.cos(q), y + 0.062 * math.sin(q), 0)))
        strip = [np.array(v[:2]) for v in ring_pts]
        line = smooth_rows(strip, 6)
        for z in (-w / 2 + 0.028, w / 2 - 0.028):
            verts, faces = [], []
            for i, q in enumerate(line):
                verts += [(q[0], q[1], z - 0.026), (q[0], q[1], z + 0.026)]
                if i:
                    faces.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
            obs.append(thicken(mesh("loop", verts, faces, s), 0.012))
        obs.append(cyl(0.05, w * 1.02, (x, y, 0), (0, 0, 1), c, 0.008))
        for z in (-0.055, 0.055):
            obs.append(cyl(0.017, 0.03, (foot.x * 1.0, foot.y * 1.0, z), (foot.x, foot.y, 0), c))
    end = 0.62 if locking else 0.46
    obs.append(cyl(0.031, 0.3 + end, (0.27 - (0.3 + end) / 2 + 0.02, y, 0), (1, 0, 0), c))
    obs.append(thread(0.034, 0.3 if not locking else 0.2, 0.021, c, (0.27 - end - 0.13 if not locking else 0.27 - end - 0.17, y, 0), (1, 0, 0)))
    obs.append(box((0.055, 0.15, 0.06), (0.30, y, 0), c, 0.02))
    if locking:
        obs.append(spring(0.062, 0.2, 5, 0.0145, c, (-0.43, y, 0), (1, 0, 0)))
        obs += [cyl(0.075, 0.02, (-0.32, y, 0), (1, 0, 0), s), cyl(0.075, 0.02, (-0.54, y, 0), (1, 0, 0), s), hexa(0.07, 0.075, (-0.59, y, 0), (1, 0, 0), c)]
    else:
        obs += [cyl(0.07, 0.018, (-0.305, y, 0), (1, 0, 0), s), hexa(0.07, 0.08, (-0.36, y, 0), (1, 0, 0), c)]
    return obs


def vband(p):
    """V-band: a channel that squeezes two flanges together."""
    s, c = p["steel"], p["chrome"]
    r = 0.522
    obs = []
    v = [(r, -0.03), (r - 0.085, -0.078), (r - 0.098, -0.07), (r - 0.02, -0.022), (r - 0.02, 0.022), (r - 0.098, 0.07), (r - 0.085, 0.078), (r, 0.03)]
    for start, arc in ((106, 96), (209, 112), (328, 106)):
        obs.append(bake(lathe(v, s, arc=math.radians(arc), closed=True, segs=40), Matrix.Rotation(math.radians(start), 4, "Z")))
    top = tbolt(p)
    for o in top[2:]:
        bake(o, Matrix.Translation((0, 0.0, 0)))
    w = 0.18
    band = lathe([(r, -w / 2), (r + 0.014, -w / 2), (r + 0.014, w / 2), (r, w / 2)], s, arc=math.radians(326), closed=True, segs=110)
    obs.append(bake(band, Matrix.Rotation(math.radians(107), 4, "Z")))
    from kit import D
    D.objects.remove(top[0], do_unlink=True)
    D.objects.remove(top[1], do_unlink=True)
    return obs + top[2:]


def bolt_hex(p):
    s = p["steel"]
    r = 0.11
    obs = [hexa(0.225, 0.15, (0, 0, 0.52), material=s), cyl(0.205, 0.016, (0, 0, 0.44), material=s), cyl(r, 0.5, (0, 0, 0.2), material=s), thread(r, 0.62, 0.052, s, (0, 0, -0.33))]
    head = text("8.8", 0.13, 0.006, p["brushed"], SANS, (0, 0, 0.598))
    nut = [hexa(0.225, 0.17, material=s, hole=0.112)]
    for o in nut:
        bake(o, Matrix.Translation((0.44, -0.12, -0.42)) @ turn(x=66, z=24))
    return obs + [head] + nut


def bolt_allen(p):
    k = p["dark"]
    from kit import mat
    k = mat("blackoxide", (0.07, 0.072, 0.078), 0.95, 0.3)
    head = cyl(0.205, 0.24, (0, 0, 0.5), material=k, bevel=0.02, segs=96)
    cut(head, hexa(0.115, 0.3, (0, 0, 0.63)))
    grip = [box((0.012, 0.012, 0.17), (0.205 * math.cos(a), 0.205 * math.sin(a), 0.48), k, 0.003, 1) for a in np.arange(64) * TAU / 64]
    key = tube([(0, 0, 0.52), (0, 0, 0.86), (0.03, 0.0, 0.95), (0.14, 0, 0.985), (0.62, 0, 0.985)], 0.066, p["steel"], sides=1)
    return [head, *grip, cyl(0.112, 0.3, (0, 0, 0.24), material=k), thread(0.112, 0.78, 0.05, k, (0, 0, -0.26)), key]


def bolt_flange(p):
    z = p["zinc"]
    skirt = lathe([(0, 0.41), (0.30, 0.41), (0.315, 0.425), (0.31, 0.44), (0.24, 0.475), (0.2, 0.52), (0, 0.52)], z, segs=96)
    teeth = [bake(box((0.085, 0.012, 0.02), (0.255, 0, 0.408), z, 0.003, 1), Matrix.Rotation(a, 4, "Z")) for a in np.arange(40) * TAU / 40]
    return [skirt, *teeth, hexa(0.215, 0.17, (0, 0, 0.58), material=z), cyl(0.108, 0.24, (0, 0, 0.3), material=z), thread(0.11, 0.8, 0.05, z, (0, 0, -0.2))]


def bolt_u(p):
    s = p["steel"]
    r = 0.36
    arch = [(-r, 0, -0.32), (-r, 0, -0.1), (-r, 0, 0.12)] + [(r * math.cos(a), 0, 0.14 + r * math.sin(a)) for a in np.linspace(math.pi, 0, 9)] + [(r, 0, 0.12), (r, 0, -0.1), (r, 0, -0.32)]
    obs = [tube(arch, 0.066, s, sides=8)]
    for x in (-r, r):
        obs += [thread(0.068, 0.46, 0.034, s, (x, 0, -0.42)), hexa(0.135, 0.1, (x, 0, -0.42), material=p["chrome"]), cyl(0.13, 0.016, (x, 0, -0.355), material=p["chrome"])]
    plate = box((1.06, 0.2, 0.06), (0, 0, -0.31), p["zinc"], 0.02)
    return obs + [plate]


def pleats(r0, r1, h, n, material):
    verts, faces = [], []
    for i in range(n * 2):
        a = TAU * i / (n * 2)
        r = r1 if i % 2 else r0
        verts += [(r * math.cos(a), r * math.sin(a), -h / 2), (r * math.cos(a), r * math.sin(a), h / 2)]
    for i in range(n * 2):
        k = (i + 1) % (n * 2)
        faces.append((2 * i, 2 * k, 2 * k + 1, 2 * i + 1))
    return mesh("pleats", verts, faces, material, 0)


def grid_cage(r, h, material, n=36, tilt=0.62):
    out = []
    for d in (-1, 1):
        for i in range(n):
            a = TAU * i / n
            pts = [((r) * math.cos(a + d * tilt * t), (r) * math.sin(a + d * tilt * t), h * (t - 0.5)) for t in np.linspace(0, 1, 7)]
            out.append(tube(pts, 0.0042, material, res=3, sides=1))
    return out


def filter_oil(p):
    c = p["orange"]
    can = lathe([(0, 0.52), (0.2, 0.52), (0.29, 0.5), (0.34, 0.45), (0.36, 0.38), (0.36, -0.34), (0.375, -0.37), (0.385, -0.4), (0.375, -0.43), (0.33, -0.44), (0.12, -0.44), (0.12, -0.36), (0, -0.36)], c, segs=96)
    flutes = [bake(cyl(0.03, 0.2, (0.352, 0, 0.36), (0, 0, 1), c, 0.012, 16), Matrix.Rotation(a, 4, "Z")) for a in np.arange(18) * TAU / 18]
    label = lathe([(0.3615, -0.2), (0.3625, -0.2), (0.3625, 0.16), (0.3615, 0.16)], p["white"], arc=math.radians(150), closed=True, segs=60)
    bake(label, Matrix.Rotation(math.radians(-157), 4, "Z"))
    seal = torus(0.3, 0.026, (0, 0, -0.445), material=p["rubber"])
    words = wrap_text("ARIHANT", 0.13, 0.364, 0.06, p["dark"], -82)
    small = wrap_text("OIL FILTER", 0.07, 0.364, -0.08, p["orange"], -82)
    return [can, *flutes, label, seal, *words, *small]


def wrap_text(words, size, r, z, material, centre):
    """Letters around a cylinder."""
    from kit import D
    out, wide, x = [], [], 0
    for ch in words:
        if ch == " ":
            wide.append((None, size * 0.35))
            continue
        o = text(ch, size, 0.002, material, SANS, align="LEFT")
        xs = [v.co.x for v in o.data.vertices]
        bake(o, Matrix.Translation((-min(xs), 0, 0)))
        wide.append((o, max(xs) - min(xs)))
    gap = size * 0.13
    total = sum(w for _, w in wide) + gap * (len(wide) - 1)
    for o, w in wide:
        if o:
            a = math.radians(centre) + (x + w / 2 - total / 2) / r
            bake(o, Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((r, 0, z)) @ turn(z=90) @ turn(x=90) @ Matrix.Translation((-w / 2, 0, 0)))
            out.append(o)
        x += w + gap
    return out


def filter_air(p):
    cap = lambda z: lathe([(0.24, z - 0.05), (0.52, z - 0.05), (0.55, z - 0.03), (0.55, z + 0.03), (0.52, z + 0.05), (0.24, z + 0.05), (0.22, z + 0.03), (0.22, z - 0.03)], p["rubber"], closed=True, segs=110)
    return [pleats(0.33, 0.49, 0.5, 92, p["paper"]), cap(0.27), cap(-0.27), *grid_cage(0.498, 0.46, p["steel"], 44, 0.5), *grid_cage(0.3, 0.46, p["steel"], 24, 0.5)]


def filter_fuel(p):
    s = p["steel"]
    body = lathe([(0, 0.48), (0.10, 0.48), (0.12, 0.44), (0.24, 0.4), (0.27, 0.36), (0.27, -0.36), (0.24, -0.4), (0.12, -0.44), (0.10, -0.48), (0, -0.48)], s, segs=90)
    band = lathe([(0.271, -0.08), (0.276, -0.08), (0.276, 0.08), (0.271, 0.08)], p["orange"], closed=True, segs=90)
    nip = lambda z, d: lathe([(0, z), (0.055, z), (0.055, z + d * 0.12), (0.072, z + d * 0.14), (0.055, z + d * 0.18), (0.055, z + d * 0.22), (0.072, z + d * 0.24), (0.052, z + d * 0.29), (0.03, z + d * 0.29), (0.03, z + d * 0.1)], p["chrome"], segs=40)
    arrow = wrap_text("FLOW >", 0.09, 0.277, 0, p["white"], -88)
    grooves = [torus(0.27, 0.008, (0, 0, z), material=s) for z in (-0.3, 0.3)]
    return [body, band, nip(0.47, 1), nip(-0.47, -1), *arrow, *grooves]


def hose_radiator(p):
    pts = [(-0.62, 0.0, -0.32), (-0.42, 0, -0.32), (-0.2, 0, -0.26), (-0.06, 0, -0.02), (0.06, 0, 0.2), (0.28, 0, 0.27), (0.6, 0, 0.27)]
    body = tube(pts, 0.125, p["rubber"], sides=12)
    lip = [ring(0.1, 0.03, 0.04, a, (1, 0, 0), p["rubber"]) for a in ((-0.61, 0, -0.32), (0.59, 0, 0.27))]
    hole = [cyl(0.098, 0.012, a, (1, 0, 0), p["black"]) for a in ((-0.624, 0, -0.32), (0.606, 0, 0.27))]
    lines = [tube([(x, y + 0.0, z + 0.127) for x, y, z in pts[3:]], 0.003, p["white"], sides=2)]
    clamp = []
    for at in ((-0.47, 0, -0.321), (0.44, 0, 0.271)):
        k = join(worm(p, p["zinc"], p["steel"], 0.2), "c")
        clamp.append(bake(k, Matrix.Translation(at) @ turn(y=90) @ Matrix.Scale(0.252, 4)))
    return [body, *lip, *hole, *lines, *clamp]


def pipe_exhaust(p):
    s = p["steel"]
    pts = [(-0.8, 0, -0.25), (-0.6, 0, -0.25), (-0.42, 0, -0.2), (-0.26, 0, -0.03), (-0.08, 0, 0.1), (0.14, 0, 0.12), (0.34, 0, 0.18), (0.5, 0, 0.32), (0.68, 0, 0.36), (0.82, 0, 0.36)]
    body = tube(pts, 0.098, s, sides=14)
    weld = [torus(0.099, 0.009, q, d, p["copper"]) for q, d in (((-0.42, 0, -0.2), (1, 0, 0.6)), ((0.14, 0, 0.12), (1, 0, 0.08)), ((0.5, 0, 0.32), (1, 0, 0.55)))]
    flange = box((0.05, 0.42, 0.26), (-0.8, 0, -0.25), p["brushed"], 0.02)
    cut(flange, cyl(0.086, 0.3, (-0.8, 0, -0.25), (1, 0, 0), bevel=0))
    nuts = [hexa(0.04, 0.03, (-0.765, y, -0.25), (1, 0, 0), p["chrome"]) for y in (-0.155, 0.155)]
    end = [ring(0.086, 0.05, 0.045, (0.82, 0, 0.36), (1, 0, 0), p["brushed"])]
    flex = [torus(0.103, 0.011, (x, 0, 0.12 + (x - 0.14) * 0.12), (1, 0, 0.1), s) for x in np.arange(-0.03, 0.12, 0.022)]
    return [body, *weld, flange, *nuts, *end, *flex]


def hose_general(p):
    n = 90
    pts = [((0.42 - 0.03 * i / n * 2) * math.cos(TAU * 2.1 * i / n), (0.42 - 0.03 * i / n * 2) * math.sin(TAU * 2.1 * i / n), -0.14 + 0.3 * i / n) for i in range(n + 1)]
    end = [(0.52, 0.42, 0.28), (0.66, 0.58, 0.42)]
    body = tube(pts + end, 0.058, p["rubber"], res=4, sides=8)
    d = Vector((0.14, 0.16, 0.14)).normalized()
    tip = Vector(end[-1])
    fit = [cyl(0.075, 0.12, tip, d, p["anod"]), hexa(0.09, 0.07, tip + d * 0.09, d, p["steel"]), cyl(0.045, 0.1, tip + d * 0.16, d, p["chrome"])]
    start = Vector(pts[0])
    fit += [cyl(0.075, 0.12, start + Vector((0, -0.03, 0)), (0, 1, 0), p["anod"]), hexa(0.09, 0.07, start + Vector((0, -0.12, 0)), (0, 1, 0), p["steel"])]
    stripe = tube([(x * 1.0, y * 1.0, z + 0.0585) for x, y, z in pts], 0.004, p["orange"], res=3, sides=2)
    return [body, stripe, *fit]


def letter_a(size, depth, material, bevel=0.006):
    return text("A", size, depth, material, SERIF, bevel=bevel)


def emblem(p):
    """The shop's own A, in the ring every grille has."""
    base = lathe([(0, -0.03), (0.5, -0.03), (0.52, 0.0), (0.5, 0.02), (0, 0.045)], p["black"], segs=110)
    rim = torus(0.51, 0.045, (0, 0, 0.0), material=p["chrome"], segs=120)
    inner = torus(0.42, 0.012, (0, 0, 0.035), material=p["anod"], segs=120)
    a = letter_a(0.74, 0.03, p["steel"], 0.012)
    bake(a, Matrix.Translation((0, 0, 0.07)))
    crown = [cyl(0.022, 0.03, (x, 0.33 + y, 0.065), (0, 0, 1), p["anod"]) for x, y in ((-0.12, -0.02), (0, 0.02), (0.12, -0.02))]
    return [base, rim, inner, a, *crown]


def decal(p):
    """A sheet of racing stripes, one corner lifting off its backing."""
    def sheet(w, h, z, material, curl, x0=0, y0=0):
        n = 28
        verts, faces = [], []
        for i in range(n + 1):
            for j in range(n + 1):
                x, y = (i / n - 0.5) * w + x0, (j / n - 0.5) * h + y0
                t = max(0, (x + y * 0.9) - (0.66 - curl)) if curl else 0
                verts.append((x - t * t * 0.7, y - t * t * 0.7, z + t * t * 2.2))
        for i in range(n):
            for j in range(n):
                a = i * (n + 1) + j
                faces.append((a, a + n + 1, a + n + 2, a + 1))
        return thicken(mesh("sheet", verts, faces, material, 60), 0.004)
    back = sheet(1.3, 0.86, 0, p["white"], 0)
    red = [sheet(1.22, 0.15, 0.012, p["orange"], 0.24, 0, 0.27), sheet(1.22, 0.06, 0.012, p["black"], 0.24, 0, 0.13)]
    words = bake(text("ARIHANT", 0.25, 0.003, p["black"], SANS), Matrix.Translation((-0.04, -0.06, 0.012)))
    low = bake(text("RACING PARTS", 0.105, 0.003, p["orange"], SANS), Matrix.Translation((-0.04, -0.27, 0.012)))
    return [back, *red, words, low]


def custom(p):
    """Lettering made to order: chrome script on a plate."""
    plate = box((1.5, 0.46, 0.05), (0, 0, 0), p["black"], 0.05, 5)
    edge = box((1.56, 0.52, 0.03), (0, 0, -0.012), p["chrome"], 0.06, 5)
    words = text("YOUR NAME", 0.27, 0.02, p["steel"], "C:/Windows/Fonts/ariblk.ttf", bevel=0.006)
    bake(words, Matrix.Translation((0, 0.0, 0.045)))
    line = box((1.2, 0.018, 0.02), (0, -0.165, 0.03), p["anod"], 0.006)
    return [edge, plate, words, line]


# name -> (how to build it, how to hold it in front of the camera)
PARTS = {
    "mswdc": (lambda p: worm(p, p["zinc"], p["zinc"]), turn(x=72, z=48)),
    "sswd": (lambda p: worm(p, p["chrome"], p["steel"], 0.24, True), turn(x=74, z=-50)),
    "tbolt": (tbolt, turn(x=74, z=46)),
    "sltb": (lambda p: tbolt(p, True), turn(x=72, z=40)),
    "vtb": (vband, turn(x=70, z=38)),
    "hex": (bolt_hex, turn(x=-38, y=26)),
    "allen": (bolt_allen, turn(x=-30, y=-28)),
    "flange": (bolt_flange, turn(x=-34, y=34)),
    "ubolt": (bolt_u, turn(x=-8, z=-34)),
    "oil": (filter_oil, turn(x=-16, y=16)),
    "air": (filter_air, turn(x=-30, y=20)),
    "fuel": (filter_fuel, turn(y=58, x=-10)),
    "radiator": (hose_radiator, turn(z=-24)),
    "exhaust": (pipe_exhaust, turn(z=-20)),
    "hose": (hose_general, turn(x=26, z=18)),
    "emblem": (emblem, turn(x=68, z=24)),
    "decal": (decal, turn(x=56, z=22)),
    "custom": (custom, turn(x=62, z=18)),
}


def build(name):
    make, pose = PARTS[name]
    ob = join(make(palette()), name)
    return bake(ob, pose)
