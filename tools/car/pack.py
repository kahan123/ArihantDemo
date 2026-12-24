"""Turns the renders into small web pictures, and car.json into the data the page needs.
python tools/car/pack.py <layers folder> <parts folder>"""
import json
import os
import sys

from PIL import Image, ImageEnhance

layers, parts = sys.argv[1:3]
here = os.path.dirname(os.path.abspath(__file__))
public = os.path.join(here, "..", "..", "public", "car")
kinds = os.path.join(here, "..", "..", "public", "parts")
os.makedirs(public, exist_ok=True)
os.makedirs(kinds, exist_ok=True)
info = json.load(open(os.path.join(layers, "car.json")))
W = 2200
total = 0


def rich(im):
    """The studio light washes the orange out a little; this puts it back."""
    alpha = im.getchannel("A")
    im = ImageEnhance.Contrast(ImageEnhance.Color(im.convert("RGB")).enhance(1.42)).enhance(1.05)
    im.putalpha(alpha)
    return im


def save(im, path, quality):
    global total
    im.save(path, "WEBP", quality=quality, method=6, alpha_quality=88)
    total += os.path.getsize(path)


whole = Image.open(os.path.join(layers, "whole.png")).convert("RGBA")
box = whole.getbbox()
H = whole.size[1]
save(rich(whole).crop(box).resize((round((box[2] - box[0]) * 0.8), round((box[3] - box[1]) * 0.8)), Image.LANCZOS), os.path.join(public, "whole.webp"), 82)
out = {"ratio": info["ratio"], "whole": [round(v, 4) for v in (box[0] / W, box[1] / H, (box[2] - box[0]) / W, (box[3] - box[1]) / H)], "pieces": [], "sold": info["sold"]}
# Far pieces are drawn first, near ones on top.
for name, p in sorted(info["pieces"].items(), key=lambda kv: -kv[1]["far"]):
    im = Image.open(os.path.join(layers, f"{name}.png")).convert("RGBA")
    b = im.getbbox()
    if not b:
        print("empty", name)
        continue
    x0, y0 = p["x"] + b[0] / W, p["y"] + b[1] / H
    im = im.crop(b)
    small = im.resize((max(1, round(im.width * 0.75)), max(1, round(im.height * 0.75))), Image.LANCZOS)
    save(rich(small), os.path.join(public, f"{name}.webp"), 80)
    out["pieces"].append({"name": name, "x": round(x0, 4), "y": round(y0, 4), "w": round(im.width / W, 4), "h": round(im.height / H, 4), "dx": p["dx"], "dy": p["dy"], "s": p["s"]})
for f in sorted(os.listdir(parts)):
    im = Image.open(os.path.join(parts, f)).convert("RGBA")
    save(im.resize((640, 640), Image.LANCZOS), os.path.join(kinds, f.replace(".png", ".webp")), 84)
    save(im.resize((220, 220), Image.LANCZOS), os.path.join(kinds, f.replace(".png", "-s.webp")), 82)
json.dump(out, open(os.path.join(here, "..", "..", "src", "data", "car.json"), "w"), separators=(",", ":"))
print(len(out["pieces"]), "pieces,", round(total / 1024), "KB")
