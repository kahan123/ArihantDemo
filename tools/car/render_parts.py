"""Renders every kind of part on a transparent background.
blender -b -P tools/car/render_parts.py -- <out folder> <pixels> <samples> [names…]"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math  # noqa: E402

from mathutils import Vector  # noqa: E402

import kit  # noqa: E402
import parts  # noqa: E402

out, px, samples, *names = sys.argv[sys.argv.index("--") + 1:]
for name in names or parts.PARTS:
    kit.reset()
    kit._mats.clear()
    kit.studio((int(px), int(px)), int(samples))
    ob = parts.build(name)
    cam = kit.camera(-90, 14, 12, 100, (0, 0, 0))
    kit.area((-3, -4, 5), (3, 3), 260)
    kit.area((4, -2, 2), (1, 4), 130, color=(1, 0.86, 0.72))
    kit.area((0, 5, 3), (4, 1.2), 260)
    # Fill the frame: look at the middle of what the camera sees, and scale the part to it.
    inv = cam.matrix_world.inverted()
    seen = [inv @ v.co for v in ob.data.vertices]
    x0, x1 = min(v.x for v in seen), max(v.x for v in seen)
    y0, y1 = min(v.y for v in seen), max(v.y for v in seen)
    view = 12 * 36 / 100
    s = view * 0.93 / max(x1 - x0, y1 - y0)
    middle = cam.matrix_world.to_3x3() @ Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0))
    ob.scale = (s, s, s)
    ob.location = -middle * s
    kit.render(os.path.join(out, f"{name}.png"))
    print("done", name, math.ceil(len(ob.data.polygons) / 1000), "k faces", flush=True)
