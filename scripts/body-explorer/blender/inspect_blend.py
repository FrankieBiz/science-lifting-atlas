"""Inventory a Z-Anatomy .blend: collection tree, mesh objects, triangle counts.

blender --background --factory-startup --disable-autoexec <file.blend> \
  --python scripts/body-explorer/blender/inspect_blend.py -- <out.json>
"""

import json
import sys

import bpy

out = sys.argv[sys.argv.index("--") + 1]


def tri_count(obj):
    me = obj.data
    return sum(len(p.vertices) - 2 for p in me.polygons)


def walk(coll, path):
    rows = []
    here = path + [coll.name]
    for obj in coll.objects:
        row = {
            "name": obj.name,
            "type": obj.type,
            "collection": "/".join(here),
            "parent": obj.parent.name if obj.parent else None,
            "hidden": obj.hide_get() if hasattr(obj, "hide_get") else None,
            "hide_render": obj.hide_render,
        }
        if obj.type == "MESH":
            row["tris"] = tri_count(obj)
            row["verts"] = len(obj.data.vertices)
            row["materials"] = [m.name for m in obj.data.materials if m]
            row["modifiers"] = [m.type for m in obj.modifiers]
            row["dims"] = [round(v, 4) for v in obj.dimensions]
            row["loc"] = [round(v, 4) for v in obj.matrix_world.translation]
        rows.append(row)
    for child in coll.children:
        rows.extend(walk(child, here))
    return rows


rows = walk(bpy.context.scene.collection, [])
tree = []


def tree_walk(coll, depth):
    tree.append({"depth": depth, "name": coll.name, "objects": len(coll.objects)})
    for child in coll.children:
        tree_walk(child, depth + 1)


tree_walk(bpy.context.scene.collection, 0)
with open(out, "w") as fh:
    json.dump({"tree": tree, "objects": rows, "unit_scale": bpy.context.scene.unit_settings.scale_length}, fh, indent=1)
print("wrote", out, len(rows), "objects")
