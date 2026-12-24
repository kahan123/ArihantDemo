"""Shapes, materials and studio shared by the car and the parts. Runs inside Blender."""
import math
import os

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

TAU = math.tau
C = bpy.context
D = bpy.data


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- materials
_mats = {}


def mat(name, color=(0.8, 0.8, 0.8), metal=0.0, rough=0.4, glow=0.0, coat=0.0, bump=None, spec=0.5):
    if name in _mats:
        return _mats[name]
    m = D.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    p = n["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Specular IOR Level"].default_value = spec
    if glow:
        p.inputs["Emission Color"].default_value = (*color, 1)
        p.inputs["Emission Strength"].default_value = glow
    if bump:
        scale, strength = bump
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        b = n.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = strength
        b.inputs["Distance"].default_value = 0.002
        co = n.new("ShaderNodeTexCoord")
        m.node_tree.links.new(co.outputs["Object"], t.inputs["Vector"])
        m.node_tree.links.new(t.outputs["Fac"], b.inputs["Height"])
        m.node_tree.links.new(b.outputs["Normal"], p.inputs["Normal"])
    _mats[name] = m
    return m


def glass(name, tint=(0.66, 0.72, 0.79), edge=(0.10, 0.115, 0.14), base=0.11, rim=0.90, power=1.9):
    """Clear in the middle, inked at the edges: the see-through body of the original artwork."""
    if name in _mats:
        return _mats[name]
    m = D.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    n, link = t.nodes, t.links.new
    n.clear()
    out = n.new("ShaderNodeOutputMaterial")
    mix = n.new("ShaderNodeMixShader")
    clear = n.new("ShaderNodeBsdfTransparent")
    p = n.new("ShaderNodeBsdfPrincipled")
    p.inputs["Roughness"].default_value = 0.09
    p.inputs["Metallic"].default_value = 0.55
    lw = n.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.42
    pw = n.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = power
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = base
    mr.inputs["To Max"].default_value = rim
    ramp = n.new("ShaderNodeMix")
    ramp.data_type = "RGBA"
    ramp.inputs[6].default_value = (*tint, 1)
    ramp.inputs[7].default_value = (*edge, 1)
    link(lw.outputs["Facing"], pw.inputs[0])
    link(pw.outputs[0], mr.inputs["Value"])
    link(lw.outputs["Facing"], ramp.inputs[0])
    link(ramp.outputs[2], p.inputs["Base Color"])
    link(mr.outputs["Result"], mix.inputs["Fac"])
    link(clear.outputs[0], mix.inputs[1])
    link(p.outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs["Surface"])
    _mats[name] = m
    return m


ORANGE = (0.95, 0.27, 0.03)


def palette():
    return dict(
        chrome=mat("chrome", (0.86, 0.87, 0.89), 1, 0.08),
        steel=mat("steel", (0.62, 0.63, 0.65), 1, 0.24),
        brushed=mat("brushed", (0.52, 0.53, 0.55), 1, 0.36, bump=(180, 0.12)),
        zinc=mat("zinc", (0.72, 0.62, 0.36), 1, 0.3),
        cast=mat("cast", (0.40, 0.41, 0.43), 0.9, 0.52, bump=(90, 0.35)),
        dark=mat("dark", (0.045, 0.047, 0.052), 0.3, 0.42),
        black=mat("black", (0.018, 0.018, 0.02), 0, 0.35, coat=0.4),
        rubber=mat("rubber", (0.022, 0.022, 0.024), 0, 0.62, bump=(60, 0.12)),
        orange=mat("orange", ORANGE, 0.1, 0.32, coat=0.6),
        anod=mat("anod", (0.98, 0.30, 0.04), 0.85, 0.22),
        paper=mat("paper", (0.93, 0.36, 0.06), 0, 0.72),
        hot=mat("hot", (1.0, 0.17, 0.0), 0.2, 0.4, glow=0.95),
        warm=mat("warm", (1.0, 0.42, 0.10), 0, 0.4, glow=2.6),
        lamp=mat("lamp", (1.0, 0.80, 0.55), 0, 0.3, glow=4.0),
        red=mat("red", (0.75, 0.03, 0.02), 0, 0.25, glow=0.5, coat=0.6),
        white=mat("white", (0.9, 0.9, 0.9), 0, 0.4),
        leather=mat("leather", (0.05, 0.045, 0.045), 0, 0.5, bump=(140, 0.15)),
        copper=mat("copper", (0.85, 0.42, 0.24), 1, 0.25),
    )


# ---------------------------------------------------------------- shapes
def put(ob, material=None, smooth=35):
    C.scene.collection.objects.link(ob)
    if material:
        ob.data.materials.append(material)
    if smooth and ob.type == "MESH":
        ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
        sharp(ob, smooth)
    return ob


def sharp(ob, degrees):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    limit = math.radians(degrees)
    for e in bm.edges:
        e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < limit
    bm.to_mesh(ob.data)
    bm.free()


def mesh(name, verts, faces, material, smooth=35):
    me = D.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return put(D.objects.new(name, me), material, smooth)


def orient(axis):
    """Turns +Z towards an axis."""
    return Vector((0, 0, 1)).rotation_difference(Vector(axis).normalized()).to_matrix().to_4x4()


def bake(ob, m):
    ob.data.transform(m)
    ob.data.update()
    return ob


def box(size, loc=(0, 0, 0), material=None, bevel=0.01, segs=3, name="box"):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bevel, min(size) * 0.49), segments=segs, profile=0.6, affect="EDGES")
    me = D.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return bake(put(D.objects.new(name, me), material), Matrix.Translation(loc))


def lathe(profile, material=None, axis=(0, 0, 1), loc=(0, 0, 0), segs=72, name="lathe", arc=TAU, closed=False):
    """Spins a list of (radius, height) around an axis."""
    full = abs(arc - TAU) < 1e-6
    steps = segs if full else segs + 1
    verts, faces, n = [], [], len(profile)
    for i in range(steps):
        a = arc * i / segs
        for r, z in profile:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    rows = n if closed else n - 1
    for i in range(segs):
        k = (i + 1) % steps
        for j in range(rows):
            q = (j + 1) % n
            faces.append((i * n + j, k * n + j, k * n + q, i * n + q))
    ob = mesh(name, verts, faces, material)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return bake(ob, Matrix.Translation(loc) @ orient(axis))


def cyl(r, h, loc=(0, 0, 0), axis=(0, 0, 1), material=None, bevel=0.004, segs=48, name="cyl"):
    b = min(bevel, r * 0.45, h * 0.45)
    p = [(0, -h / 2), (r - b, -h / 2), (r - b * 0.3, -h / 2 + b * 0.3), (r, -h / 2 + b), (r, h / 2 - b), (r - b * 0.3, h / 2 - b * 0.3), (r - b, h / 2), (0, h / 2)]
    return lathe(p, material, axis, loc, segs, name)


def ring(r, w, t, loc=(0, 0, 0), axis=(0, 0, 1), material=None, segs=96, name="ring"):
    """A flat band: radius, width along the axis, thickness."""
    b = min(t, w) * 0.25
    p = [(r, -w / 2 + b), (r + b, -w / 2), (r + t - b, -w / 2), (r + t, -w / 2 + b), (r + t, w / 2 - b), (r + t - b, w / 2), (r + b, w / 2), (r, w / 2 - b)]
    return lathe(p, material, axis, loc, segs, name, closed=True)


def torus(r, t, loc=(0, 0, 0), axis=(0, 0, 1), material=None, segs=72, name="torus"):
    p = [(r + t * math.cos(a), t * math.sin(a)) for a in np.linspace(0, TAU, 17)[:-1]]
    return lathe(p, material, axis, loc, segs, name, closed=True)


def hexa(r, h, loc=(0, 0, 0), axis=(0, 0, 1), material=None, hole=0.0, name="hex"):
    """A hexagon with its corners turned off, as every nut has."""
    bm = bmesh.new()
    top = [bm.verts.new((r * math.cos(a), r * math.sin(a), h / 2)) for a in np.arange(6) * TAU / 6]
    f = bm.faces.new(top)
    e = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, -h), verts=[v for v in e["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r * 0.05, segments=2, affect="EDGES")
    me = D.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = put(D.objects.new(name, me), material)
    if hole:
        cut(ob, cyl(hole, h * 3, segs=40, bevel=0))
    return bake(ob, Matrix.Translation(loc) @ orient(axis))


def tube(points, r, material=None, name="tube", closed=False, res=16, radii=None, sides=10):
    cu = D.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = sides
    cu.use_fill_caps = True
    cu.resolution_u = res
    s = cu.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for i, (b, p) in enumerate(zip(s.bezier_points, points)):
        b.co = p
        b.handle_left_type = b.handle_right_type = "AUTO"
        if radii:
            b.radius = radii[i]
    s.use_cyclic_u = closed
    ob = D.objects.new(name, cu)
    C.scene.collection.objects.link(ob)
    return solid(ob, material, name)


def solid(ob, material=None, name=None):
    """Turns a curve, text or modified object into a plain mesh."""
    dg = C.evaluated_depsgraph_get()
    me = D.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    me.transform(ob.matrix_world)
    new = D.objects.new(name or ob.name, me)
    me.materials.clear()
    D.objects.remove(ob, do_unlink=True)
    return put(new, material)


def spring(r, h, turns, t, material=None, loc=(0, 0, 0), axis=(0, 0, 1), name="spring"):
    n = int(turns * 14)
    pts = [(r * math.cos(turns * TAU * i / n), r * math.sin(turns * TAU * i / n), h * (i / n - 0.5)) for i in range(n + 1)]
    return bake(tube(pts, t, material, name, res=4, sides=5), Matrix.Translation(loc) @ orient(axis))


def thread(r, h, pitch, material=None, loc=(0, 0, 0), axis=(0, 0, 1), depth=None):
    """A real screw thread: the radius follows the angle."""
    depth = depth or pitch * 0.55
    seg, per = 32, 8
    rows = int(h / pitch * per)
    verts, faces = [], []
    for j in range(rows + 1):
        z = -h / 2 + h * j / rows
        fade = min(1, j / per, (rows - j) / per * 1.5)
        for i in range(seg):
            a = TAU * i / seg
            f = ((z / pitch) - i / seg) % 1
            rr = r - depth * fade * (abs(f - 0.5) * 2) - (1 - fade) * depth * 0.7
            verts.append((rr * math.cos(a), rr * math.sin(a), z))
    for j in range(rows):
        for i in range(seg):
            k = (i + 1) % seg
            faces.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    faces.append(tuple(range(seg))[::-1])
    faces.append(tuple(rows * seg + i for i in range(seg)))
    return bake(mesh("thread", verts, faces, material, 60), Matrix.Translation(loc) @ orient(axis))


def text(words, size, depth, material=None, font=None, loc=(0, 0, 0), m=None, align="CENTER", bevel=0.0):
    cu = D.curves.new("text", "FONT")
    cu.body = words
    cu.size = size
    cu.extrude = depth
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    cu.align_x = align
    cu.align_y = "CENTER"
    if font and os.path.exists(font):
        cu.font = D.fonts.load(font)
    ob = D.objects.new("text", cu)
    C.scene.collection.objects.link(ob)
    return bake(solid(ob, material), Matrix.Translation(loc) @ (m or Matrix.Identity(4)))


def outward(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()


def cut(ob, tool, keep=False):
    outward(ob)  # a cut through an inside-out shape removes the wrong half
    outward(tool)
    for solver in ("MANIFOLD", "EXACT"):  # the quick one needs closed shapes, the slow one sometimes loses thin ones
        ob.modifiers.clear()
        md = ob.modifiers.new("cut", "BOOLEAN")
        md.operation = "DIFFERENCE"
        md.object = tool
        md.solver = solver
        dg = C.evaluated_depsgraph_get()
        me = D.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
        if len(me.polygons):
            break
    ob.modifiers.clear()
    old = ob.data
    mats = list(old.materials)
    ob.data = me
    me.materials.clear()
    for x in mats:
        me.materials.append(x)
    D.meshes.remove(old)
    if not keep:
        D.objects.remove(tool, do_unlink=True)
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    sharp(ob, 35)
    return ob


def thicken(ob, t):
    md = ob.modifiers.new("thick", "SOLIDIFY")
    md.thickness = t
    md.offset = -1
    dg = C.evaluated_depsgraph_get()
    me = D.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    ob.modifiers.clear()
    ob.data = me
    return ob


def join(obs, name):
    obs = [o for o in obs if o]
    bm = bmesh.new()
    mats, me = [], D.meshes.new(name)
    for o in obs:
        remap = []
        for m in o.data.materials:
            if m not in mats:
                mats.append(m)
            remap.append(mats.index(m))
        tmp = o.data.copy()
        tmp.transform(o.matrix_world)
        if remap:
            for p in tmp.polygons:
                p.material_index = remap[min(p.material_index, len(remap) - 1)]
        bm.from_mesh(tmp)
        D.meshes.remove(tmp)
        D.objects.remove(o, do_unlink=True)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    ob = D.objects.new(name, me)
    C.scene.collection.objects.link(ob)
    return ob


def smooth_rows(ctrl, per):
    """Catmull-Rom through a list of points (rows of numpy arrays), `per` steps between two of them."""
    c = np.asarray(ctrl, float)
    p = np.concatenate([[2 * c[0] - c[1]], c, [2 * c[-1] - c[-2]]])
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p[i]) + (-p[i - 1] + p[i + 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t**2 + (-p[i - 1] + 3 * p[i] - 3 * p[i + 1] + p[i + 2]) * t**3))
    out.append(p[-2])
    return np.array(out)


# ---------------------------------------------------------------- studio
def studio(res, samples=96, strength=0.9):
    s = C.scene
    s.render.engine = "CYCLES"
    pr = C.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            pr.compute_device_type = kind
            pr.get_devices()
            for d in pr.devices:
                d.use = d.type == kind
            s.cycles.device = "GPU"
            break
        except TypeError:
            continue
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 14
    s.cycles.transparent_max_bounces = 40
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y = res
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "Khronos PBR Neutral"  # keeps the orange orange
    s.view_settings.exposure = 0.1
    w = D.worlds.new("studio")
    s.world = w
    w.use_nodes = True
    n, link = w.node_tree.nodes, w.node_tree.links.new
    hdr = os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles", "studiolights", "world", "studio.exr")
    env = n.new("ShaderNodeTexEnvironment")
    env.image = D.images.load(hdr)
    co = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(35))
    link(co.outputs["Generated"], mp.inputs["Vector"])
    link(mp.outputs["Vector"], env.inputs["Vector"])
    lift = n.new("ShaderNodeMix")  # a little light from everywhere, so chrome never turns black
    lift.data_type = "RGBA"
    lift.blend_type = "ADD"
    lift.inputs[0].default_value = 1
    lift.inputs[7].default_value = (0.26, 0.265, 0.275, 1)
    link(env.outputs["Color"], lift.inputs[6])
    link(lift.outputs[2], n["Background"].inputs["Color"])
    n["Background"].inputs["Strength"].default_value = strength


def area(loc, size, power, target=(0, 0, 0.5), color=(1, 1, 1)):
    li = D.lights.new("area", "AREA")
    li.shape = "RECTANGLE"
    li.size, li.size_y = size
    li.energy = power
    li.color = color
    ob = D.objects.new("area", li)
    C.scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    ob.visible_camera = False
    return ob


def camera(azimuth, elevation, distance, lens, target):
    cam = D.objects.new("cam", D.cameras.new("cam"))
    C.scene.collection.objects.link(cam)
    a, e = math.radians(azimuth), math.radians(elevation)
    t = Vector(target)
    cam.location = t + distance * Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.sensor_width = 36
    C.scene.camera = cam
    C.view_layer.update()
    return cam


def render(path):
    C.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
