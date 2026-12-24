"""Renders the car.
blender -b -P tools/car/render_car.py -- look <file.png> <width> <samples> [azimuth elevation]
blender -b -P tools/car/render_car.py -- layers <folder> <width> <samples>   one picture per piece, plus car.json"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

import bpy  # noqa: E402
import car  # noqa: E402
import kit  # noqa: E402

mode, out, width, samples, *more = sys.argv[sys.argv.index("--") + 1:]
width, samples = int(width), int(samples)
RATIO = 0.74
AZ, EL = (float(more[0]), float(more[1])) if more else (47, 25)
AIM = (0.02, 0.05, 0.62)

# How far each piece flies, in metres: front, left, up.
FLY = {
    "bumper_front": (0.95, 0, -0.08), "badge": (1.45, 0, 0.1), "plate": (1.35, 0, -0.18), "bonnet": (0.55, 0, 1.05), "windscreen": (0.42, 0, 1.18), "roof": (0, 0, 1.28),
    "rear_window": (-0.5, 0, 1.12), "boot": (-0.95, 0, 0.72), "bumper_rear": (-0.95, 0, 0), "wing_front_near": (0.25, 0.85, 0.10), "wing_front_far": (0.1, -0.85, 0.32),
    "wing_rear_near": (-0.35, 0.85, 0.05), "wing_rear_far": (-0.35, -0.85, 0.25), "door_front_near": (0.05, 1.15, -0.02), "door_front_far": (0.05, -1.0, 0.25), "door_rear_near": (-0.12, 1.15, 0),
    "door_rear_far": (-0.15, -1.0, 0.25), "block": (0.12, 0, 0.10), "pistons": (0.12, 0, 0.36), "head": (0.12, 0, 0.56), "cams": (0.12, 0, 0.74), "cover": (0.12, 0, 0.95), "drive": (0.42, 0, 0.16),
    "gearbox": (-0.12, 0, 0.12), "turbo": (0.05, 0.42, 0.30), "radiator_core": (0.62, 0, 0.12), "fan": (0.48, 0, 0.14), "hose_top": (0.52, -0.12, 0.40), "charge": (0.5, 0.15, -0.06), "intake": (0.05, -0.42, 0.34),
    "airbox": (0.25, -0.5, 0.52), "battery": (-0.1, -0.5, 0.45), "exhaust_line": (-0.15, 0.1, -0.38), "tank": (-0.12, 0.05, -0.20), "shaft": (0, 0, -0.16), "seats": (-0.02, 0, 0.42), "dash": (0.10, 0, 0.36), "frame": (0, 0, -0.10),
    "wheel_front_near": (0.10, 0.95, -0.02), "wheel_front_far": (0.10, -0.9, 0), "wheel_rear_near": (-0.12, 0.95, -0.02), "wheel_rear_far": (-0.12, -0.9, 0),
    "corner_front_near": (0.05, 0.42, 0), "corner_front_far": (0.05, -0.4, 0), "corner_rear_near": (-0.06, 0.42, 0), "corner_rear_far": (-0.06, -0.4, 0),
}
# Where the shop's own parts sit before they fly out: a point on the car.
SOLD = {
    "radiator": (1.80, -0.13, 0.775), "mswdc": (1.90, -0.20, 0.71), "sswd": (1.68, -0.03, 0.78), "tbolt": (1.735, 0.368, 0.592), "sltb": (1.74, -0.35, 0.60), "vtb": (1.13, 0.33, 0.58),
    "hex": (1.60, 0.10, 0.80), "allen": (1.20, 0.11, 0.88), "flange": (1.36, 0.16, 0.73), "ubolt": (-0.60, 0.16, 0.235), "oil": (1.36, 0.20, 0.45), "air": (1.70, -0.52, 0.75), "fuel": (0.40, 0.40, 0.23),
    "exhaust": (0.70, 0.23, 0.25), "hose": (0.95, 0.34, 0.34), "emblem": (2.318, 0, 0.552), "custom": (2.33, 0, 0.402), "decal": (0.0, 0.90, 0.60),
}

kit.reset()
kit.studio((width, round(width * RATIO)), samples, 0.95)
P = car.build()
cam = kit.camera(AZ, EL, 9.2, 62, AIM)
kit.area((3.5, 5.5, 5), (4, 2), 620, (0.6, 0, 0.6))
kit.area((6, -3, 3.5), (2, 3), 330, (1.2, 0, 0.6), (1, 0.93, 0.85))
kit.area((-4, 2, 5.5), (5, 1.4), 520, (-0.5, 0, 0.8))
kit.area((0, 0, 7), (5, 2.4), 420, (0, 0, 0.6))
scene = bpy.context.scene


def spot(v):
    q = world_to_camera_view(scene, cam, Vector(v))
    return [round(q.x, 5), round(1 - q.y, 5), q.z]


if mode == "look":
    kit.render(out)
else:
    os.makedirs(out, exist_ok=True)
    info = {"ratio": RATIO, "pieces": {}, "sold": {n: spot(v)[:2] for n, v in SOLD.items()}}
    only = os.environ.get("ONLY", "").split(",") if os.environ.get("ONLY") else None
    crops = {}
    for name, ob in P.items():
        pts = [ob.matrix_world @ v.co for v in ob.data.vertices]
        mid = sum(pts, Vector()) / len(pts)
        a, b = spot(mid), spot(mid + Vector(FLY[name]))
        seen = [world_to_camera_view(scene, cam, v) for v in pts[:: max(1, len(pts) // 6000)]]
        m = 0.012
        crop = [max(0, min(q.x for q in seen) - m), max(0, min(q.y for q in seen) - m), min(1, max(q.x for q in seen) + m), min(1, max(q.y for q in seen) + m)]
        crops[name] = crop
        info["pieces"][name] = {"x": round(crop[0], 5), "y": round(1 - crop[3], 5), "w": round(crop[2] - crop[0], 5), "h": round(crop[3] - crop[1], 5), "dx": round(b[0] - a[0], 5), "dy": round(b[1] - a[1], 5), "s": round(a[2] / b[2], 4), "far": round(a[2], 3), "mid": a[:2]}
    json.dump(info, open(os.path.join(out, "car.json"), "w"), indent=1)
    if not only or "whole" in only:
        kit.render(os.path.join(out, "whole.png"))
    scene.render.use_border = scene.render.use_crop_to_border = True
    scene.render.use_persistent_data = True
    for ob in P.values():
        ob.hide_render = True
    for name, ob in P.items():
        if only and name not in only:
            continue
        ob.hide_render = False
        r = scene.render
        r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = crops[name]
        kit.render(os.path.join(out, f"{name}.png"))
        ob.hide_render = True
    print("rendered", len(P), flush=True)
