"""The car, built from numbers: every piece is its own object, so it can come apart.
Metres. x points to the front, y to the car's left, z up. The ground is z = 0."""
import math

import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import TAU, bake, box, cut, cyl, glass, hexa, join, lathe, mat, mesh, palette, ring, smooth_rows, spring, text, thicken, torus, tube

FRONT, REAR = 1.38, -1.36  # axles
TRACK = 0.79
WHEEL = 0.335

# ---------------------------------------------------------------- the body
# x, height of the top line, half width, bottom, how much of the width the nose keeps
STATIONS = [
    # x      top    half   low    crown
    (2.310, 0.560, 0.560, 0.330, 0.000),
    (2.285, 0.640, 0.690, 0.262, 0.004),
    (2.190, 0.715, 0.800, 0.215, 0.012),
    (1.990, 0.782, 0.872, 0.196, 0.022),  # 3 bonnet starts
    (1.720, 0.838, 0.902, 0.190, 0.030),
    (1.380, 0.888, 0.912, 0.190, 0.034),
    (0.960, 0.940, 0.908, 0.190, 0.032),  # 6 bonnet ends, windscreen
    (0.760, 0.955, 0.905, 0.190, 0.020),  # 7 front door
    (0.300, 0.965, 0.902, 0.190, 0.010),
    (-0.200, 0.975, 0.902, 0.190, 0.010),  # 9 rear door
    (-0.660, 0.988, 0.906, 0.190, 0.010),
    (-0.980, 1.000, 0.912, 0.190, 0.014),  # 11 rear wing
    (-1.360, 1.022, 0.914, 0.200, 0.024),
    (-1.700, 1.040, 0.900, 0.225, 0.030),  # 13 boot
    (-1.980, 1.048, 0.868, 0.262, 0.030),  # 14 rear bumper
    (-2.180, 1.030, 0.800, 0.310, 0.022),
    (-2.262, 0.940, 0.700, 0.400, 0.010),
    (-2.280, 0.800, 0.560, 0.500, 0.000),
]
PER_X, PER_S = 9, 7


def section(top, half, low, crown):
    """Half a slice through the body, from the middle of the top to the middle of the floor."""
    h = top - low
    return [
        (0.0, top + crown), (half * 0.42, top + crown * 0.86), (half * 0.80, top + crown * 0.18), (half * 0.925, top - h * 0.055),
        (half * 0.978, top - h * 0.17), (half * 0.965, top - h * 0.30), (half * 0.992, top - h * 0.52), (half * 1.0, top - h * 0.70),
        (half * 0.965, top - h * 0.88), (half * 0.86, low + h * 0.02), (0.0, low),
    ]


def body_grid():
    ctrl = np.array([[(x, y, z) for y, z in section(top, half, low, crown)] for x, top, half, low, crown in STATIONS])
    dense = smooth_rows(ctrl, PER_X)
    return np.stack([smooth_rows(row, PER_S) for row in dense])


# x, height of the roof, half width of the roof, half width at the belt
CABIN = [
    (1.080, 0.955, 0.700, 0.800),
    (0.700, 1.150, 0.640, 0.836),
    (0.330, 1.318, 0.600, 0.838),  # 2 windscreen ends
    (-0.060, 1.405, 0.590, 0.838),
    (-0.460, 1.428, 0.586, 0.838),
    (-0.860, 1.396, 0.576, 0.832),  # 5 rear window starts
    (-1.260, 1.262, 0.560, 0.810),
    (-1.700, 1.060, 0.600, 0.740),
]


def cabin_grid():
    belt = np.interp([c[0] for c in CABIN][::-1], [s[0] for s in STATIONS][::-1], [s[1] for s in STATIONS][::-1])[::-1]
    ctrl = []
    for (x, top, roof, wide), low in zip(CABIN, belt):
        low = min(low - 0.012, top - 0.002)
        ctrl.append([(x, 0, top + 0.018), (x, roof * 0.55, top + 0.013), (x, roof * 0.90, top - 0.006), (x, roof * 1.03, top - max(0, top - low) * 0.12),
                     (x, roof * 0.42 + wide * 0.61, low + (top - low) * 0.45), (x, wide, low)])
    dense = smooth_rows(np.array(ctrl), PER_X)
    return np.stack([smooth_rows(row, PER_S) for row in dense])


def patch(grid, x0, x1, s0, s1, material, per_x=PER_X, both=True, side=1, thick=0.018, inset=0.0, lift=0.0, name="panel", hole=None):
    """A panel: a piece of the grid between two stations and two lines along the body."""
    i0, i1, j0, j1 = round(x0 * per_x), round(x1 * per_x), round(s0 * PER_S), round(s1 * PER_S)
    part = np.array(grid[i0:i1 + 1, j0:j1 + 1])
    obs = []
    for sgn in (1, -1) if both else (side,):
        verts, faces, n = [], [], part.shape[1]
        for row in part:
            verts += [(x, y * sgn, z) for x, y, z in row]
        for i in range(part.shape[0] - 1):
            for j in range(n - 1):
                q = (i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)
                if hole and hole(*np.mean([part[i, j], part[i + 1, j + 1]], axis=0)):
                    continue
                faces.append(q)
        ob = mesh(name, verts, faces, material, 45)
        if lift:
            me = ob.data
            for v in me.vertices:
                v.co += Vector((0, sgn * lift, 0)) if s0 >= 3 else Vector((0, 0, lift))
        obs.append(ob)
    ob = join(obs, name) if len(obs) > 1 else obs[0]
    if both:
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(ob.data)
        bm.free()
    if thick:
        thicken(ob, thick)
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    kit.sharp(ob, 45)
    return ob


def line(grid, points, r, material, sides=(1, -1), per_x=PER_X):
    """A tube that follows the body: points are (station, line) pairs."""
    out = []
    for sgn in sides:
        pts = []
        for x, s in points:
            a, b = x * per_x, s * PER_S
            i, j = min(int(a), grid.shape[0] - 2), min(int(b), grid.shape[1] - 2)
            u, v = a - i, b - j
            p = (1 - u) * (1 - v) * grid[i, j] + u * (1 - v) * grid[i + 1, j] + (1 - u) * v * grid[i, j + 1] + u * v * grid[i + 1, j + 1]
            pts.append((p[0], p[1] * sgn, p[2]))
        out.append(tube(pts, r, material, res=6, sides=3))
    return out


def run(x0, x1, s, step=0.5):
    return [(x, s) for x in np.arange(x0, x1 + 1e-6, step)]


def rise(x, s0, s1, step=0.5):
    return [(x, s) for s in np.arange(s0, s1 + 1e-6, step)]


def arches(ob):
    for x in (FRONT, REAR):
        cut(ob, cyl(0.392, 2.4, (x, 0, WHEEL + 0.012), (0, 1, 0), bevel=0, segs=90))
    return ob


def arch_lips(material, x, sides=(1, -1)):
    out = []
    for sgn in sides:
        pts = [(x + 0.394 * math.cos(a), sgn * (0.905 - 0.02 * abs(math.cos(a)) ** 2), WHEEL + 0.012 + 0.394 * math.sin(a)) for a in np.linspace(-0.28, math.pi + 0.28, 22)]
        out.append(tube(pts, 0.009, material, res=4, sides=3))
    return out


def body(p):
    g, c = body_grid(), cabin_grid()
    shell = glass("shell")
    pane = glass("pane", (0.74, 0.82, 0.90), (0.10, 0.13, 0.17), 0.07, 0.72, 2.6)
    seam = mat("seam", (0.10, 0.105, 0.115), 0.6, 0.3)
    trim = p["chrome"]
    parts = {}

    nose = arches(patch(g, 0, 3, 0, 10, shell, name="nose"))
    parts["bumper_front"] = join([nose, *front_face(p, g, seam), *line(g, run(0.6, 3, 7.4), 0.006, seam)], "bumper_front")
    parts["bonnet"] = join([patch(g, 3, 6, 0, 2.86, shell), *line(g, run(3, 6, 2.86), 0.006, seam), *line(g, run(3, 6, 1.35), 0.0045, seam), *line(g, rise(3, 0, 2.86), 0.006, seam), *line(g, rise(6, 0, 2.86), 0.007, seam)], "bonnet")
    for sgn, tag in ((1, "near"), (-1, "far")):
        wing = arches(patch(g, 3, 7, 3, 9.2, shell, both=False, side=sgn))
        parts[f"wing_front_{tag}"] = join([wing, *arch_lips(seam, FRONT, (sgn,)), *line(g, run(3, 7, 4), 0.004, seam, (sgn,)), *line(g, rise(7, 3, 9), 0.006, seam, (sgn,))], f"wing_front_{tag}")
        quarter = arches(patch(g, 11, 14, 3, 9.2, shell, both=False, side=sgn))
        parts[f"wing_rear_{tag}"] = join([quarter, *arch_lips(seam, REAR, (sgn,)), *line(g, run(11, 14, 4), 0.004, seam, (sgn,)), *line(g, rise(11, 3, 9), 0.006, seam, (sgn,))], f"wing_rear_{tag}")
        for a, b, ca, cb, name in ((7, 9, 1.05, 3.4, "door_front"), (9, 11, 3.4, 5.72, "door_rear")):
            skin = arches(patch(g, a, b, 3, 9.0, shell, both=False, side=sgn))
            window = patch(c, ca, cb, 3, 5, pane, both=False, side=sgn, thick=0.006)
            frame = line(c, run(ca, cb, 3, 0.29), 0.012, seam, (sgn,)) + line(c, rise(cb, 3, 5), 0.013, seam, (sgn,)) + line(c, run(ca, cb, 4.96, 0.29), 0.008, trim, (sgn,))
            edges = line(g, rise(a, 3, 9), 0.006, seam, (sgn,)) + line(g, rise(b, 3, 9), 0.006, seam, (sgn,)) + line(g, run(a, b, 4), 0.004, seam, (sgn,)) + line(g, run(a, b, 9), 0.008, seam, (sgn,))
            x = (STATIONS[a][0] * 0.13 + STATIONS[b][0] * 0.87)
            handle = [box((0.17, 0.028, 0.03), (x + 0.03, sgn * 0.895, 0.835), trim, 0.012)]
            extra = mirror(p, sgn) if name == "door_front" else []
            card = [box((abs(STATIONS[a][0] - STATIONS[b][0]) * 0.62, 0.05, 0.055), ((STATIONS[a][0] + STATIONS[b][0]) / 2 - 0.05, sgn * 0.80, 0.66), p["leather"], 0.02), tube([(STATIONS[b][0] + 0.12, sgn * 0.80, 0.625), (STATIONS[a][0] - 0.1, sgn * 0.80, 0.628)], 0.006, p["hot"])]
            parts[f"{name}_{tag}"] = join([skin, window, *frame, *edges, *handle, *extra, *card], f"{name}_{tag}")
    quarter_glass = [patch(c, 5.72, 7, 3, 5, pane, thick=0.006), *line(c, run(5.72, 7, 3, 0.32), 0.012, seam)]
    parts["windscreen"] = join([patch(c, 0, 2, 0, 3, pane, thick=0.008), *line(c, run(0, 2, 3, 0.25), 0.014, seam), *line(c, rise(2, 0, 3), 0.012, seam), *line(c, rise(0.05, 0, 3), 0.012, seam), *wipers(p)], "windscreen")
    parts["roof"] = join([patch(c, 2, 5, 0, 3, shell), *line(c, run(2, 5, 3, 0.3), 0.013, seam), *line(c, run(2, 5, 1.2, 0.3), 0.003, seam), fin(p)], "roof")
    parts["rear_window"] = join([patch(c, 5, 7, 0, 3, pane, thick=0.008), *line(c, rise(5, 0, 3), 0.012, seam), *line(c, run(5, 7, 3, 0.25), 0.013, seam), *quarter_glass], "rear_window")
    parts["boot"] = join([patch(g, 13, 14.6, 0, 3, shell), *line(g, run(13, 14.6, 3, 0.4), 0.006, seam), *line(g, rise(13, 0, 3), 0.006, seam), *spoiler(p, shell)], "boot")
    tail = arches(patch(g, 14.6, 17, 0, 10, shell))
    tail2 = arches(patch(g, 14, 14.6, 3, 10, shell))
    parts["bumper_rear"] = join([tail, tail2, *lights_rear(p, g), *line(g, run(14, 16.6, 7.4), 0.006, seam)], "bumper_rear")
    return parts


def front_face(p, g, seam):
    """Grille, intakes and the two eyes."""
    obs = []
    dark = p["black"]
    x = 2.302
    outline = [(0.31, 0.655), (0.40, 0.60), (0.33, 0.505), (0.20, 0.435), (-0.20, 0.435), (-0.33, 0.505), (-0.40, 0.60), (-0.31, 0.655)]
    curve = lambda y: x - 0.20 * y * y
    obs.append(tube([(curve(y) + 0.012, y, z) for y, z in outline], 0.011, p["chrome"], closed=True, res=6))
    back = mesh("grille", [(curve(y) - 0.02, y, z) for y, z in outline], [tuple(range(len(outline)))], dark)
    obs.append(back)
    for z in np.arange(0.462, 0.645, 0.026):
        ys = [y for y, _ in outline]
        w = np.interp(z, [0.435, 0.505, 0.60, 0.655], [0.20, 0.33, 0.40, 0.31]) * 0.97
        obs.append(tube([(curve(y) + 0.002, y, z) for y in np.linspace(-w, w, 7)], 0.0065, seam, res=4, sides=3))
        del ys
    low = [(0.50, 0.375), (0.43, 0.285), (-0.43, 0.285), (-0.50, 0.375)]
    obs.append(tube([(curve(y) - 0.01, y, z) for y, z in low + low[:1]], 0.008, seam, res=4))
    obs.append(mesh("intake", [(curve(y) - 0.03, y, z) for y, z in low], [(0, 1, 2, 3)], dark))
    for z in np.arange(0.30, 0.37, 0.022):
        obs.append(tube([(curve(y) - 0.006, y, z) for y in np.linspace(-0.44, 0.44, 7)], 0.005, seam, res=4, sides=3))
    splitter = [(curve(y) + 0.004 - 0.16 * abs(y) ** 3, y, 0.246) for y in np.linspace(-0.66, 0.66, 13)]
    obs.append(tube(splitter, 0.010, seam, res=6))
    for s in (1, -1):
        eye_line = [(1.25, 2.95), (1.9, 3.05), (2.7, 3.22), (3.5, 3.40), (3.55, 3.62), (2.7, 3.72), (1.9, 3.66), (1.35, 3.42)]
        obs += line(g, eye_line + eye_line[:1], 0.0062, p["lamp"], (s,))
        obs += line(g, [(1.5, 3.30), (2.1, 3.42), (2.8, 3.50), (3.3, 3.53)], 0.0045, p["warm"], (s,))
        obs.append(patch(g, 1.34, 3.45, 3.0, 3.72, glass("lens", (0.20, 0.21, 0.23), (0.03, 0.03, 0.035), 0.50, 0.95), both=False, side=s, thick=0.006))
        eye = [lathe([(0, 0.0), (0.024, 0.0), (0.030, 0.012), (0.026, 0.026), (0.018, 0.032), (0, 0.034)], p["chrome"], (1, 0.35 * s, 0.05), (2.075 - 0.09 * k, s * (0.665 + 0.075 * k), 0.672 + 0.016 * k), 40) for k in range(2)]
        glow = [cyl(0.016, 0.008, (2.075 - 0.09 * k + 0.03, s * (0.665 + 0.075 * k + 0.011), 0.674 + 0.016 * k), (1, 0.35 * s, 0.05), p["lamp"], 0.002, 32) for k in range(2)]
        obs += eye + glow
        fog = (2.215, s * 0.62, 0.345)
        obs += [cyl(0.04, 0.03, fog, (1, 0.45 * s, 0), p["chrome"]), cyl(0.028, 0.034, fog, (1, 0.45 * s, 0), p["warm"])]
    return obs


def lights_rear(p, g):
    obs = []
    for s in (1, -1):
        obs += line(g, [(14.15, 3.4), (14.8, 3.35), (15.5, 3.2), (15.9, 3.6), (15.6, 4.6), (14.9, 4.9), (14.25, 4.7), (14.15, 3.4)], 0.011, p["red"], (s,))
        obs += line(g, [(14.4, 4.0), (15.0, 4.05), (15.7, 4.0)], 0.014, p["red"], (s,))
        obs.append(ring(0.042, 0.09, 0.008, (-2.27, s * 0.52, 0.335), (1, 0, 0), p["chrome"], 48))
    return obs


def spoiler(p, shell):
    wing = [(-2.135 + 0.16 * y * y, y, 1.078 - 0.03 * y * y) for y in np.linspace(-0.66, 0.66, 13)]
    return [tube(wing, 0.008, p["dark"], res=6)]


def fin(p):
    v = [(-0.98, 0.012, 1.40), (-1.12, 0.012, 1.352), (-1.10, 0.0, 1.45), (-0.98, -0.012, 1.40), (-1.12, -0.012, 1.352)]
    return mesh("fin", v, [(0, 1, 2), (3, 2, 4), (0, 2, 3), (1, 4, 2), (0, 3, 4, 1)], p["dark"], 0)


def wipers(p):
    return [tube([(1.02, y, 0.975), (0.93, y - 0.24, 1.035), (0.86, y - 0.50, 1.068)], 0.007, p["black"], res=5) for y in (0.36, 0.02)]


def mirror(p, s):
    import bmesh
    import bpy
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=20, radius=1)
    bmesh.ops.scale(bm, vec=(0.075, 0.115, 0.072), verts=bm.verts)
    me = bpy.data.meshes.new("mirror")
    bm.to_mesh(me)
    bm.free()
    cap = kit.put(bpy.data.objects.new("mirror", me), glass("mirrorshell", (0.55, 0.57, 0.6), (0.12, 0.13, 0.15), 0.62, 0.96))
    bake(cap, Matrix.Translation((0.70, s * 1.005, 1.035)) @ Matrix.Rotation(math.radians(-14 * s), 4, "Z"))
    arm = tube([(0.70, s * 0.86, 0.975), (0.70, s * 0.93, 1.0), (0.70, s * 0.98, 1.02)], 0.016, p["dark"])
    blink = tube([(0.768, s * 0.95, 1.03), (0.772, s * 1.02, 1.03), (0.745, s * 1.085, 1.032)], 0.005, p["warm"])
    return [cap, arm, blink]


# ---------------------------------------------------------------- what is inside
def wheel(p, x, s, front=True):
    """Ten spokes, a tyre with grooves, and room for the brake behind it."""
    r = WHEEL
    tyre = lathe([(0.232, -0.105), (0.262, -0.116), (0.305, -0.112), (0.325, -0.098), (r, -0.078), (r, -0.052), (r - 0.012, -0.049), (r - 0.012, -0.040), (r, -0.037), (r, -0.012), (r - 0.012, -0.009), (r - 0.012, 0.009), (r, 0.012), (r, 0.037),
                  (r - 0.012, 0.040), (r - 0.012, 0.049), (r, 0.052), (r, 0.078), (0.325, 0.098), (0.305, 0.112), (0.262, 0.116), (0.232, 0.105)], p["rubber"], closed=False, segs=140)
    blocks = [bake(box((0.014, 0.004, 0.034), (r - 0.0045, 0, z), p["black"], 0.0, 1), Matrix.Rotation(a, 4, "Z")) for z in (-0.066, 0.066) for a in np.arange(76) * TAU / 76]
    alloy = mat("alloy", (0.60, 0.615, 0.64), 1, 0.2)
    rim = lathe([(0.206, 0.104), (0.236, 0.110), (0.240, 0.100), (0.216, 0.088), (0.205, 0.02), (0.205, -0.09), (0.236, -0.106)], alloy, segs=110)
    lip = torus(0.234, 0.0035, (0, 0, 0.109), material=p["orange"], segs=110)
    hub = [cyl(0.052, 0.03, (0, 0, 0.066), material=alloy, bevel=0.008), cyl(0.026, 0.012, (0, 0, 0.086), material=p["orange"], bevel=0.004)]
    nuts = [hexa(0.0085, 0.02, (0.036 * math.cos(a), 0.036 * math.sin(a), 0.084), material=p["chrome"]) for a in np.arange(5) * TAU / 5]
    spokes = []
    for k in range(10):
        a = k * TAU / 10
        bend = 0.05
        v = []
        for t in np.linspace(0, 1, 9):
            rr = 0.035 + t * 0.178
            w = 0.0165 - 0.005 * math.sin(t * math.pi) + 0.004 * t
            z = 0.071 + 0.026 * t - 0.02 * math.sin(t * math.pi)
            y = bend * t * t * 0.4
            v += [(rr, y - w, z), (rr, y - w * 0.62, z + 0.012), (rr, y + w * 0.62, z + 0.012), (rr, y + w, z), (rr, y + w * 0.7, z - 0.024), (rr, y - w * 0.7, z - 0.024)]
        f = [(6 * i + j, 6 * i + (j + 1) % 6, 6 * i + 6 + (j + 1) % 6, 6 * i + 6 + j) for i in range(8) for j in range(6)]
        spokes.append(bake(mesh("spoke", v, f, alloy, 40), Matrix.Rotation(a, 4, "Z")))
    ob = join([tyre, *blocks, rim, lip, *hub, *nuts, *spokes], "wheel")
    m = Matrix.Translation((x, s * TRACK, WHEEL)) @ Matrix.Rotation(math.radians(-90 * s), 4, "X")
    return bake(ob, m)


def corner(p, x, s):
    """Brake, spring and arms of one wheel."""
    y = s * (TRACK - 0.06)
    ax = (0, s, 0)
    disc = lathe([(0.075, -0.012), (0.176, -0.012), (0.176, -0.004), (0.150, -0.003), (0.150, 0.003), (0.176, 0.004), (0.176, 0.012), (0.075, 0.012), (0.070, 0.035), (0, 0.035)], p["steel"], ax, (x, y, WHEEL), 90)
    holes = [cyl(0.0062, 0.026, (x + rr * math.cos(a), y, WHEEL + rr * math.sin(a)), ax, p["black"], 0.0, 10) for rr, o in ((0.112, 0), (0.135, 0.13), (0.158, 0.26)) for a in np.arange(12) * TAU / 12 + o]
    cal = lathe([(0.112, -0.042), (0.19, -0.042), (0.198, -0.03), (0.198, 0.03), (0.19, 0.042), (0.112, 0.042)], p["orange"], (0, 1, 0), (0, 0, 0), 26, arc=math.radians(66), closed=True)
    bake(cal, Matrix.Translation((x, y, WHEEL)) @ Matrix.Rotation(math.radians(200), 4, "Y"))
    top = Vector((x - 0.02, s * 0.60, 0.80))
    foot = Vector((x, s * 0.66, WHEEL + 0.05))
    d = (top - foot).normalized()
    mid = foot.lerp(top, 0.62)
    damper = [cyl(0.026, 0.3, foot.lerp(top, 0.32), d, p["dark"], 0.004, 32), cyl(0.012, 0.3, foot.lerp(top, 0.8), d, p["chrome"], 0.002, 24), cyl(0.075, 0.012, foot.lerp(top, 0.33), d, p["steel"]), cyl(0.07, 0.02, top, d, p["steel"])]
    coil = spring(0.062, 0.25, 6.2, 0.0085, p["orange"], mid, d)
    arms = [tube([(x + e, s * 0.33, WHEEL - 0.06), (x, y - s * 0.03, WHEEL - 0.09)], 0.015, p["cast"]) for e in (0.16, -0.16)]
    rod = [cyl(0.018, 0.34, (x, s * 0.50, WHEEL), (0, 1, 0), p["steel"])]
    boot = [torus(0.024 + 0.004 * k, 0.006, (x, s * (0.60 - 0.012 * k), WHEEL), (0, 1, 0), p["rubber"], 30) for k in range(5)]
    return join([disc, *holes, cal, *damper, coil, *arms, *rod, *boot], "corner")


EX, EZ = 1.42, 0.60  # middle of the engine


def engine(p):
    """An inline four, lengthwise. Block, head, cover, pistons and the belt drive come apart separately."""
    c, s, k = p["cast"], p["steel"], p["dark"]
    P = {}
    block = [box((0.52, 0.27, 0.25), (EX, 0, EZ - 0.05), c, 0.02), box((0.50, 0.22, 0.10), (EX, 0, EZ - 0.20), k, 0.03)]
    block += [box((0.012, 0.29, 0.22), (EX + x, 0, EZ - 0.05), c, 0.004) for x in np.arange(-0.24, 0.25, 0.08)]
    block += [cyl(0.052, 0.012, (EX + x, 0, EZ + 0.078), (0, 0, 1), p["black"]) for x in (-0.18, -0.06, 0.06, 0.18)]
    block += [cyl(0.022, 0.012, (EX + x, 0.142, EZ - 0.02), (0, 1, 0), p["zinc"]) for x in (-0.16, 0, 0.16)]
    P["block"] = join(block, "block")
    pist = []
    for i, x in enumerate((-0.18, -0.06, 0.06, 0.18)):
        z = EZ + (0.17 if i in (0, 3) else 0.13)
        pist += [cyl(0.049, 0.062, (EX + x, 0, z), material=s, bevel=0.005), torus(0.049, 0.0022, (EX + x, 0, z + 0.016), material=k), torus(0.049, 0.0022, (EX + x, 0, z + 0.006), material=k), torus(0.049, 0.0022, (EX + x, 0, z - 0.004), material=p["hot"])]
        pist += [box((0.02, 0.03, 0.12), (EX + x, 0, z - 0.09), s, 0.006), torus(0.026, 0.009, (EX + x, 0, z - 0.155), (1, 0, 0), s)]
    P["pistons"] = join(pist, "pistons")
    head = [box((0.52, 0.29, 0.10), (EX, 0, EZ + 0.13), p["brushed"], 0.012)]
    head += [cyl(0.026, 0.05, (EX + x, -0.15, EZ + 0.13), (0, 1, 0), s) for x in (-0.18, -0.06, 0.06, 0.18)]
    P["head"] = join(head, "head")
    cams = []
    for y in (-0.07, 0.07):
        cams.append(cyl(0.013, 0.52, (EX, y, EZ + 0.205), (1, 0, 0), p["chrome"], 0.002))
        for i in range(8):
            a = i * 2.2
            cams.append(bake(box((0.018, 0.034, 0.05), (0, 0, 0.009), p["chrome"], 0.014), Matrix.Translation((EX - 0.21 + i * 0.06, y, EZ + 0.205)) @ Matrix.Rotation(a, 4, "X")))
        cams.append(lathe([(0.0, -0.01), (0.056, -0.01), (0.06, 0), (0.056, 0.01), (0, 0.01)], s, (1, 0, 0), (EX + 0.275, y, EZ + 0.205)))
    P["cams"] = join(cams, "cams")
    lid = mat("lid", (0.70, 0.71, 0.73), 1, 0.28)
    cover = [box((0.50, 0.27, 0.075), (EX, 0, EZ + 0.255), lid, 0.024, 5)]
    cover += [box((0.42, 0.012, 0.014), (EX, y, EZ + 0.297), lid, 0.004) for y in np.arange(-0.09, 0.091, 0.03)]
    cover += [box((0.055, 0.045, 0.05), (EX + x, 0, EZ + 0.315), p["orange"], 0.01) for x in (-0.18, -0.06, 0.06, 0.18)]
    cover += [cyl(0.03, 0.03, (EX + 0.19, 0.09, EZ + 0.305), material=k), cyl(0.008, 0.012, (EX - 0.23, 0.115, EZ + 0.29), material=p["chrome"])]
    cover += [cyl(0.008, 0.012, (EX + a, b, EZ + 0.29), material=p["chrome"]) for a in (-0.23, 0.23) for b in (-0.115, 0.115)]
    P["cover"] = join(cover, "cover")
    fx = EX + 0.31
    wheels = [(0, EZ - 0.17, 0.075), (0, EZ + 0.03, 0.05), (0.15, EZ - 0.05, 0.042), (-0.15, EZ + 0.05, 0.045)]
    drive = []
    for y, z, r in wheels:
        drive.append(lathe([(0, -0.02), (r * 0.8, -0.02), (r, -0.016), (r - 0.006, -0.008), (r, 0), (r - 0.006, 0.008), (r, 0.016), (r * 0.8, 0.02), (r * 0.7, 0.008), (0.02, 0.008), (0.018, 0.022), (0, 0.022)], s, (1, 0, 0), (fx, y, z), 60))
    belt = [(0.05, EZ - 0.232), (-0.055, EZ - 0.222), (-0.198, EZ + 0.04), (-0.155, EZ + 0.098), (0.0, EZ + 0.084), (0.168, EZ - 0.012), (0.19, EZ - 0.06)]
    drive.append(tube([(fx, y, z) for y, z in belt], 0.0065, p["rubber"], closed=True, res=8))
    drive += [cyl(0.062, 0.12, (fx - 0.09, 0.15, EZ - 0.05), (1, 0, 0), c, 0.01), cyl(0.055, 0.1, (fx - 0.09, -0.15, EZ + 0.05), (1, 0, 0), c, 0.01)]
    P["drive"] = join(drive, "drive")
    box_ = [lathe([(0.17, 0.16), (0.17, 0.14), (0.125, -0.08), (0.095, -0.14), (0.09, -0.32), (0.055, -0.36), (0.045, -0.44), (0, -0.44)], c, (1, 0, 0), (EX - 0.44, 0, EZ - 0.08), 64)]
    box_ += [bake(box((0.24, 0.012, 0.02), (EX - 0.44, 0, 0.145), c, 0.004), Matrix.Translation((0, 0, EZ - 0.08)) @ Matrix.Rotation(a, 4, "X") @ Matrix.Translation((0, 0, 0))) for a in np.arange(12) * TAU / 12]
    P["gearbox"] = join(box_, "gearbox")
    return P


def turbo(p):
    """The manifold glows, the snail behind it blows."""
    hot, s, c = p["hot"], p["steel"], p["cast"]
    out = []
    join_at = Vector((EX - 0.10, 0.31, EZ + 0.02))
    for x in (-0.18, -0.06, 0.06, 0.18):
        out.append(tube([(EX + x, 0.145, EZ + 0.13), (EX + x, 0.21, EZ + 0.135), (EX + x * 0.6 - 0.05, 0.285, EZ + 0.09), tuple(join_at)], 0.024, hot, res=10))
        out.append(box((0.07, 0.014, 0.07), (EX + x, 0.153, EZ + 0.13), s, 0.012))
    t = join_at + Vector((-0.10, 0.02, -0.03))

    def snail(centre, material, sgn):
        pts, rad = [], []
        for i, a in enumerate(np.linspace(0, TAU * 0.98, 20)):
            r = 0.082 - 0.014 * i / 19
            pts.append((centre.x, centre.y + sgn * r * math.sin(a), centre.z + r * math.cos(a)))
            rad.append(1.0 - 0.55 * i / 19)
        body_ = tube(pts, 0.042, material, radii=rad, res=6)
        return [body_, cyl(0.055, 0.05, centre, (1, 0, 0), material, 0.01)]
    a, b = t + Vector((0.085, 0, 0)), t - Vector((0.075, 0, 0))
    out += snail(a, mat("alu", (0.72, 0.73, 0.75), 1, 0.3, bump=(120, 0.15)), 1) + snail(b, c, -1)
    out.append(cyl(0.038, 0.10, t, (1, 0, 0), c, 0.006))
    out.append(lathe([(0.030, 0), (0.046, 0.0), (0.05, 0.05), (0.056, 0.062), (0.05, 0.066), (0.034, 0.03)], p["chrome"], (1, 0, 0), a + Vector((0.02, 0, 0)), 60, closed=True))
    out += [bake(box((0.004, 0.012, 0.026), (0, 0, 0.018), p["chrome"], 0.001, 1), Matrix.Translation(a + Vector((0.05, 0, 0))) @ Matrix.Rotation(q, 4, "X") @ Matrix.Rotation(0.5, 4, "Z")) for q in np.arange(9) * TAU / 9]
    return join(out, "turbo"), a, b


def cooling(p):
    s, k = p["steel"], p["dark"]
    x = 1.985
    rad = [box((0.045, 0.60, 0.030), (x, 0, 0.745), k, 0.01), box((0.045, 0.60, 0.030), (x, 0, 0.375), k, 0.01), box((0.05, 0.035, 0.36), (x, 0.305, 0.56), k, 0.01), box((0.05, 0.035, 0.36), (x, -0.305, 0.56), k, 0.01)]
    rad += [box((0.028, 0.0035, 0.34), (x, y, 0.56), p["brushed"], 0, 1) for y in np.arange(-0.285, 0.286, 0.0082)]
    rad += [box((0.034, 0.58, 0.004), (x, 0, z), s, 0, 1) for z in np.arange(0.40, 0.73, 0.022)]
    rad += [cyl(0.026, 0.02, (x, 0.20, 0.768), material=p["orange"]), cyl(0.024, 0.06, (x - 0.045, -0.20, 0.70), (1, 0, 0), s)]
    fan = [torus(0.155, 0.007, (x - 0.09, 0, 0.56), (1, 0, 0), k), cyl(0.04, 0.05, (x - 0.095, 0, 0.56), (1, 0, 0), k)]
    for i in range(7):
        blade = box((0.004, 0.052, 0.112), (0, 0, 0.094), k, 0.0015, 1)
        fan.append(bake(blade, Matrix.Translation((x - 0.09, 0, 0.56)) @ Matrix.Rotation(i * TAU / 7, 4, "X") @ Matrix.Rotation(math.radians(28), 4, "Z")))
    return join(rad, "radiator_core"), join(fan, "fan")


def plumbing(p, a, b):
    """Hoses, pipes and the airbox: where the shop's parts belong."""
    r, s = p["rubber"], p["steel"]
    P = {}
    P["hose_top"] = join([tube([(1.94, -0.20, 0.70), (1.86, -0.20, 0.72), (1.79, -0.12, 0.78), (1.72, -0.05, 0.80), (1.66, -0.02, 0.765)], 0.026, r)], "hose_top")
    charge = [tube([(a.x + 0.06, a.y + 0.0, a.z + 0.01), (a.x + 0.16, a.y + 0.03, a.z + 0.02), (1.72, 0.37, 0.60), (1.86, 0.36, 0.50), (1.93, 0.28, 0.43)], 0.030, p["chrome"], res=20)]
    charge += [tube([(1.93, -0.28, 0.43), (1.84, -0.35, 0.52), (1.66, -0.33, 0.66), (1.52, -0.27, 0.72)], 0.030, p["chrome"], res=20)]
    charge += [box((0.045, 0.54, 0.10), (1.93, 0, 0.42), p["brushed"], 0.012)]
    charge += [cyl(0.036, 0.06, (1.735, 0.368, 0.592), (0.9, -0.05, -0.55), p["orange"], 0.004), cyl(0.036, 0.06, (1.74, -0.35, 0.60), (0.8, -0.1, -0.6), p["orange"], 0.004)]
    P["charge"] = join(charge, "charge")
    intake = [box((0.44, 0.075, 0.075), (EX, -0.27, EZ + 0.13), p["dark"], 0.03, 5)]
    intake += [tube([(EX + x, -0.155, EZ + 0.13), (EX + x, -0.20, EZ + 0.15), (EX + x, -0.25, EZ + 0.135)], 0.022, p["dark"]) for x in (-0.18, -0.06, 0.06, 0.18)]
    P["intake"] = join(intake, "intake")
    P["airbox"] = join([box((0.24, 0.20, 0.13), (1.70, -0.52, 0.74), glass("smoke", (0.10, 0.10, 0.11), (0.02, 0.02, 0.02), 0.55, 0.95), 0.025, 4), lathe([(0.05, -0.045), (0.088, -0.045), (0.088, 0.045), (0.05, 0.045)], p["paper"], (0, 0, 1), (1.70, -0.52, 0.75), 50, closed=True), tube([(1.62, -0.46, 0.76), (1.56, -0.40, 0.76), (1.54, -0.33, 0.74)], 0.034, r)], "airbox")
    P["battery"] = join([box((0.17, 0.24, 0.17), (1.12, -0.55, 0.72), p["dark"], 0.01), box((0.172, 0.242, 0.05), (1.12, -0.55, 0.75), p["orange"], 0.006), cyl(0.012, 0.03, (1.17, -0.48, 0.82), material=p["steel"]), cyl(0.012, 0.03, (1.17, -0.62, 0.82), material=p["red"])], "battery")
    tail = Vector((b.x - 0.05, b.y, b.z))
    ex = [tube([tuple(tail), (0.98, 0.31, 0.46), (0.86, 0.26, 0.27), (0.62, 0.20, 0.235), (0.2, 0.17, 0.235)], 0.034, s, res=18), lathe([(0.034, -0.17), (0.062, -0.12), (0.066, -0.05), (0.066, 0.05), (0.062, 0.12), (0.034, 0.17)], p["brushed"], (1, 0, 0), (0.12, 0.17, 0.235), 50)]
    ex += [tube([(-0.02, 0.17, 0.235), (-0.6, 0.16, 0.235), (-1.05, 0.15, 0.27), (-1.36, 0.13, 0.40), (-1.62, 0.12, 0.30), (-1.78, 0.12, 0.29)], 0.031, s, res=18)]
    ex += [box((0.30, 0.86, 0.15), (-1.94, 0, 0.295), p["brushed"], 0.06, 6)]
    ex += [tube([(-2.08, y, 0.30), (-2.18, y * 1.02, 0.315), (-2.30, y * 1.03, 0.33)], 0.036, p["chrome"]) for y in (0.34, -0.34)]
    ex += [cyl(0.029, 0.004, (-2.302, y, 0.33), (1, 0, 0), p["black"]) for y in (0.35, -0.35)]
    P["exhaust_line"] = join(ex, "exhaust_line")
    P["tank"] = join([box((0.42, 0.88, 0.17), (-0.98, 0, 0.315), glass("tank", (0.16, 0.17, 0.18), (0.03, 0.03, 0.035), 0.55, 0.95), 0.05, 5), torus(0.06, 0.01, (-0.98, 0.22, 0.405), material=p["steel"]), tube([(-0.80, 0.30, 0.38), (-0.4, 0.36, 0.25), (0.4, 0.40, 0.23), (0.95, 0.34, 0.34), (1.1, 0.10, 0.52)], 0.007, p["orange"], res=12)], "tank")
    P["shaft"] = join([cyl(0.028, 1.62, (0.02 - 0.02, 0, 0.42), (1, 0, 0.02), s, 0.003), cyl(0.045, 0.05, (0.74, 0, 0.435), (1, 0, 0), p["cast"]), cyl(0.045, 0.05, (-0.78, 0, 0.40), (1, 0, 0), p["cast"]), lathe([(0, 0.13), (0.05, 0.12), (0.10, 0.05), (0.115, 0), (0.10, -0.05), (0.05, -0.10), (0, -0.11)], p["cast"], (1, 0, 0), (REAR, 0, 0.37), 50)], "shaft")
    return P


def seat(p, x, y, wide=0.46):
    l, o = p["leather"], p["hot"]
    base = [box((0.48, wide, 0.15), (x, y, 0.45), l, 0.06, 6), box((0.40, wide * 0.6, 0.05), (x + 0.02, y, 0.525), l, 0.025, 5)]
    back = [box((0.14, wide, 0.60), (0, 0, 0.30), l, 0.06, 6), box((0.05, wide * 0.58, 0.46), (0.062, 0, 0.30), l, 0.024, 5), box((0.09, 0.24, 0.14), (0.0, 0, 0.70), l, 0.04, 6)]
    back += [cyl(0.007, 0.12, (0, sy, 0.60), material=p["chrome"]) for sy in (-0.06, 0.06)]
    seams = [tube([(0.09, wide * q, 0.06), (0.095, wide * q, 0.30), (0.088, wide * q, 0.54)], 0.0055, o) for q in (-0.31, 0.31)] + [tube([(0.092, -wide * 0.26, z), (0.098, 0, z), (0.092, wide * 0.26, z)], 0.0035, o) for z in np.arange(0.12, 0.5, 0.075)]
    m = Matrix.Translation((x - 0.22, y, 0.47)) @ Matrix.Rotation(math.radians(-17), 4, "Y")
    return base + [bake(b, m) for b in back + seams] + [tube([(x - 0.18, y + q * wide, 0.50), (x + 0.2, y + q * wide, 0.515)], 0.0055, o) for q in (-0.31, 0.31)]


def cabin(p):
    P = {}
    P["seats"] = join([*seat(p, 0.22, 0.38), *seat(p, 0.22, -0.38), *seat(p, -0.72, 0.36, 0.52), *seat(p, -0.72, -0.36, 0.52)], "seats")
    k = p["dark"]
    dash = [box((0.30, 1.46, 0.16), (0.80, 0, 0.845), k, 0.06, 5), box((0.02, 0.34, 0.15), (0.655, 0.0, 0.90), p["black"], 0.012), box((0.004, 0.31, 0.12), (0.643, 0.0, 0.90), mat("screen", (0.95, 0.40, 0.10), 0, 0.4, glow=1.3), 0.0, 1), box((0.60, 0.20, 0.18), (0.46, 0, 0.44), k, 0.04)]
    c = Vector((0.56, -0.38, 0.86))
    ax = Vector((-0.86, 0, 0.5))
    dash += [torus(0.165, 0.014, c, ax, p["leather"], 60), cyl(0.045, 0.03, c, ax, k), cyl(0.016, 0.22, c - ax.normalized() * 0.1, ax, k)]
    dash += [tube([tuple(c), tuple(c + Vector(q))], 0.011, k) for q in ((0, 0.155, 0), (0, -0.155, 0), (-0.08, 0, -0.135))]
    dash += [torus(0.166, 0.0045, c + ax.normalized() * 0.012, ax, p["hot"], 60)]
    P["dash"] = join(dash, "dash")
    floor = [box((3.5, 0.10, 0.06), (0.02, s * 0.74, 0.225), k, 0.02) for s in (1, -1)] + [box((0.07, 1.42, 0.06), (x, 0, 0.225), k, 0.02) for x in (1.72, 0.92, -0.25, -1.72)] + [box((1.9, 1.40, 0.014), (-0.02, 0, 0.245), glass("floorpan", (0.3, 0.31, 0.33), (0.07, 0.075, 0.08), 0.38, 0.9), 0, 1)]
    floor += [tube([(1.75, s * 0.42, 0.33), (1.0, s * 0.42, 0.33), (0.86, s * 0.5, 0.24)], 0.028, k) for s in (1, -1)]
    P["frame"] = join(floor, "frame")
    return P


def build():
    """Everything, as {name: object}."""
    p = palette()
    P = body(p)
    P.update(engine(p))
    P["turbo"], a, b = turbo(p)
    P["radiator_core"], P["fan"] = cooling(p)
    P.update(plumbing(p, a, b))
    P.update(cabin(p))
    for x, e in ((FRONT, "front"), (REAR, "rear")):
        for s, side in ((1, "near"), (-1, "far")):
            P[f"wheel_{e}_{side}"] = wheel(p, x, s)
            P[f"corner_{e}_{side}"] = corner(p, x, s)
    P["badge"] = join([bake(lathe([(0, -0.004), (0.052, -0.004), (0.055, 0.003), (0.05, 0.008), (0, 0.010)], p["black"], segs=60), Matrix.Identity(4)), torus(0.054, 0.005, material=p["chrome"], segs=70), bake(text("A", 0.078, 0.003, p["chrome"], "C:/Windows/Fonts/georgiab.ttf", bevel=0.001), Matrix.Translation((0, 0, 0.011)))], "badge")
    bake(P["badge"], Matrix.Translation((2.318, 0, 0.552)) @ Matrix.Rotation(math.radians(90), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X"))
    P["plate"] = join([box((0.012, 0.40, 0.088), (2.322, 0, 0.402), p["white"], 0.004), bake(text("ARIHANT", 0.072, 0.002, p["black"], "C:/Windows/Fonts/bahnschrift.ttf"), Matrix.Translation((2.330, 0, 0.402)) @ Matrix.Rotation(math.radians(90), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X"))], "plate")
    for n, o in P.items():
        o.name = n
    return P
