"""Export a named subset of the Z-Anatomy model as one raw glTF binary.

Run with the pinned portable Blender (see scripts/body-explorer/README.md):

  blender --background --factory-startup --disable-autoexec Startup.blend \
    --python scripts/body-explorer/blender/export_subset.py -- <plan.json> <out.glb>

<plan.json> is written by scripts/body-explorer/build-plan.mjs from the committed
catalog. Each plan node names the exact Z-Anatomy source objects that are joined
into one output mesh. Nothing anatomical is generated or inferred here: the
script selects, joins, optionally subdivides (smoothing only), bakes ambient
occlusion and exports existing source geometry. The one derived surface is the
optional skin envelope (plan node kind "envelope"), a smoothed, offset voxel
hull of the selected source geometry; see build_envelope().

Per-vertex COLOR_0 carries two masks:
  R = 1 on faces whose source material is tendon or cartilage, else 0;
  G = baked ambient occlusion (1 = open, 0 = fully occluded).
AO for each layer is baked with only that layer and the layers beneath it
present, i.e. the configuration in which the layer is seen when peeled to.
"""

import json
import re
import sys

import bmesh
import bpy

argv = sys.argv[sys.argv.index("--") + 1 :]
plan_path, out_path = argv[0], argv[1]
with open(plan_path) as fh:
    plan = json.load(fh)

SECONDARY_MATERIALS = ("tendon", "cartilage")
BAKE = plan.get("bake", {"samples": 24, "distance": 0.06})

scene = bpy.context.scene
objects_by_name = {obj.name: obj for obj in bpy.data.objects}
depsgraph = bpy.context.evaluated_depsgraph_get()

# Hide every source object from render so only our output takes part in the AO bake.
for obj in bpy.data.objects:
    obj.hide_render = True

out_collection = bpy.data.collections.new("BodyExplorerExport")
scene.collection.children.link(out_collection)
missing = []
report = {}
outputs = []


def is_secondary(material):
    if material is None:
        return False
    name = material.name.lower()
    return any(name.startswith(prefix) for prefix in SECONDARY_MATERIALS)


SIDE = re.compile(r"\.(l|r)$")
NOT_GEOMETRY = re.compile(r"\.(j|g|[oe]\d?[lr]?|t)$")


def resolve_sources(node):
    """Return exact object names for a plan node.

    Explicit `sources` are base names; each resolves to its .l/.r objects and
    to the bare name when that exists. `select` picks every mesh in a
    collection (recursively) whose base name matches `include` and not
    `exclude`. Missing explicit names are recorded and fail the export.
    """
    names = []
    for base in node.get("sources", []):
        found = [n for n in (base, base + ".l", base + ".r") if n in objects_by_name
                 and objects_by_name[n].type == "MESH"]
        if not found:
            missing.append(base)
        names.extend(found)
    for key in ("select", "extraSelect"):
        spec = node.get(key)
        if not spec:
            continue
        collection = bpy.data.collections.get(spec["collection"])
        if collection is None:
            missing.append("collection:" + spec["collection"])
            continue
        include = re.compile(spec["include"], re.I) if spec.get("include") else None
        exclude = re.compile(spec["exclude"], re.I) if spec.get("exclude") else None
        for obj in collection.all_objects:
            if obj.type != "MESH" or len(obj.data.polygons) == 0:
                continue
            if SIDE.search(obj.name) is None and NOT_GEOMETRY.search(obj.name):
                continue
            base = SIDE.sub("", obj.name)
            if include and not include.search(base):
                continue
            if exclude and exclude.search(base):
                continue
            names.append(obj.name)
    forbidden = re.compile(plan["forbidden"], re.I) if plan.get("forbidden") else None
    for name in names:
        if forbidden and forbidden.search(name):
            raise SystemExit("forbidden source selected: " + name)
    return sorted(set(names))


def joined_bmesh(source_names, use_modifiers=True):
    bm = bmesh.new()
    tris = 0
    for source_name in source_names:
        obj = objects_by_name.get(source_name)
        if obj is None or obj.type != "MESH":
            missing.append(source_name)
            continue
        evaluated = obj.evaluated_get(depsgraph) if use_modifiers else obj
        mesh = evaluated.to_mesh()
        mesh.transform(obj.matrix_world)
        secondary_slots = {
            index for index, slot in enumerate(obj.material_slots) if is_secondary(slot.material)
        }
        part = bmesh.new()
        part.from_mesh(mesh)
        evaluated.to_mesh_clear()
        if obj.matrix_world.determinant() < 0:
            # Mirrored objects (negative scale) have inverted winding once baked.
            bmesh.ops.reverse_faces(part, faces=part.faces)
        layer = part.faces.layers.int.new("tissue")
        for face in part.faces:
            face[layer] = 1 if face.material_index in secondary_slots else 0
        tris += sum(len(face.verts) - 2 for face in part.faces)
        tmp = bpy.data.meshes.new("tmp")
        part.to_mesh(tmp)
        part.free()
        bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
    return bm, tris


def smooth_rims(bm, spec):
    """Straighten the serrated outlines of thin muscle sheets.

    Z-Anatomy's muscles are closed shells; where the upper and lower surfaces
    of a sheet meet (the rim, found as edges folded more sharply than
    `angle` radians) the low-poly source zig-zags, which reads as torn edges
    up close. Taubin (shrink-free) smoothing runs along each rim chain only,
    then the displacement is carried, decaying, into the surrounding rings so
    the surface follows. Large-scale outline and volume are kept; only the
    high-frequency saw-tooth is removed. Geometry is moved, never added.
    """
    angle = spec.get("angle", 0.8)
    strength = spec.get("strength", 0.5)
    bm.normal_update()
    neighbours = {}
    for edge in bm.edges:
        if edge.is_manifold and edge.calc_face_angle(0.0) > angle:
            a, b = edge.verts
            neighbours.setdefault(a, []).append(b)
            neighbours.setdefault(b, []).append(a)
    chain = {v: ns for v, ns in neighbours.items() if len(ns) == 2}
    original = {v: v.co.copy() for v in bm.verts}
    for step in range(spec.get("iterations", 120)):
        factor = strength if step % 2 == 0 else -strength * 1.06
        moved = {v: v.co + ((ns[0].co + ns[1].co) * 0.5 - v.co) * factor
                 for v, ns in chain.items()}
        for v, co in moved.items():
            v.co = co
    displacement = {v: v.co - original[v] for v in chain}
    front = set(chain)
    seen = set(chain)
    weight = 0.6
    for _ in range(spec.get("rings", 3)):
        reached = {}
        for v in front:
            for edge in v.link_edges:
                other = edge.other_vert(v)
                if other not in seen:
                    reached.setdefault(other, []).append(displacement[v])
        for v, moves in reached.items():
            total = moves[0].copy()
            for move in moves[1:]:
                total += move
            displacement[v] = total / len(moves) * weight
            v.co = original[v] + displacement[v]
        seen |= set(reached)
        front = set(reached)
        weight *= 0.6
    return len(chain)


def link_new_object(name, mesh):
    obj = bpy.data.objects.new(name, mesh)
    out_collection.objects.link(obj)
    obj.hide_render = False
    return obj


def apply_modifier_stack(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    evaluated = obj.evaluated_get(dg)
    new_mesh = bpy.data.meshes.new_from_object(evaluated)
    obj.modifiers.clear()
    old = obj.data
    obj.data = new_mesh
    bpy.data.meshes.remove(old)
    new_mesh.name = obj.name


def build_envelope(node):
    """Skin envelope: voxel hull of the source geometry, smoothed and pushed out.

    This is the only derived surface in the pipeline. It is a geometric
    operation on Z-Anatomy geometry (so it stays a CC BY-SA derivative), not a
    sculpted or generated body.
    """
    bm, tris = joined_bmesh(resolve_sources(node))
    mesh = bpy.data.meshes.new(node["id"])
    bm.to_mesh(mesh)
    bm.free()
    obj = link_new_object(node["id"], mesh)
    env = node.get("envelope", {})
    remesh = obj.modifiers.new("hull", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = env.get("voxel", 0.006)
    remesh.adaptivity = 0.0
    remesh.use_smooth_shade = True
    apply_modifier_stack(obj)
    displace = obj.modifiers.new("inflate", "DISPLACE")
    displace.strength = env.get("inflate", 0.004)
    displace.mid_level = 0.0
    lap = obj.modifiers.new("soften", "LAPLACIANSMOOTH")
    lap.iterations = env.get("laplacianIterations", 6)
    lap.lambda_factor = env.get("laplacianLambda", 0.4)
    lap.use_volume_preserve = True
    apply_modifier_stack(obj)
    return obj, tris


for node in plan["nodes"]:
    if node["kind"] == "envelope":
        obj, tris = build_envelope(node)
    else:
        resolved = resolve_sources(node)
        bm, tris = joined_bmesh(resolved, node.get("useModifiers", True))
        if len(bm.faces) == 0:
            bm.free()
            continue
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=node.get("weld", 0.00005))
        if node.get("rimSmooth"):
            smooth_rims(bm, node["rimSmooth"])
        if node.get("capHoles"):
            # Close every open boundary (wrist and neck cuffs, ear and eye
            # openings, patch seams the weld did not catch) so the porcelain
            # head, hands and feet read as closed sculpted forms, not shells.
            filled = bmesh.ops.holes_fill(bm, edges=bm.edges[:], sides=0)["faces"]
            # Dome each cap slightly outward so subdivision rounds it into a
            # sculpted end (eyelids, wrist, neck) instead of a flat cut.
            for face in filled:
                normal = face.normal.copy()
                radius = face.calc_area() ** 0.5
                poked = bmesh.ops.poke(bm, faces=[face])
                for vert in poked["verts"]:
                    vert.co += normal * radius * 0.22
        mesh = bpy.data.meshes.new(node["id"])
        bm.to_mesh(mesh)
        bm.free()
        obj = link_new_object(node["id"], mesh)
    relax = node.get("relax", 0)
    if relax:
        # Relax the zig-zag outlines of the low-poly source shells before the
        # AO bake and subdivision (volume-preserving, so muscles keep shape).
        smooth = obj.modifiers.new("relax", "LAPLACIANSMOOTH")
        smooth.iterations = relax
        smooth.lambda_factor = node.get("relaxLambda", 0.35)
        smooth.lambda_border = node.get("relaxBorder", 0.35)
        smooth.use_volume_preserve = True
        smooth.use_normalized = True
        apply_modifier_stack(obj)
    mesh = obj.data
    for poly in mesh.polygons:
        poly.use_smooth = True
    while mesh.uv_layers:
        mesh.uv_layers.remove(mesh.uv_layers[0])
    mesh.materials.clear()
    outputs.append((node, obj))
    report[node["id"]] = {"id": node["id"], "sourceTris": tris,
                          "sources": resolve_sources(node)}

if missing:
    print("MISSING SOURCE OBJECTS:", json.dumps(sorted(set(missing))))
    if plan.get("failOnMissing", True):
        sys.exit(2)

# --- Ambient occlusion bake, one pass per layer -------------------------------
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = max(BAKE["samples"], 1)
scene.cycles.use_denoising = False
if scene.world is None:
    scene.world = bpy.data.worlds.new("BakeWorld")
scene.world.light_settings.distance = BAKE["distance"]

for _, obj in outputs:
    ao = obj.data.color_attributes.new("AO", "FLOAT_COLOR", "POINT")
    for item in ao.data:
        item.color = (1.0, 1.0, 1.0, 1.0)


def bake_layer(node):
    return node.get("bakeLayer", 0)


if BAKE["samples"] > 0:
    for layer in sorted({bake_layer(node) for node, _ in outputs}):
        for node, obj in outputs:
            if node["kind"] in ("envelope", "skin"):
                # The skin only ever occludes itself.
                obj.hide_render = bake_layer(node) != layer
            else:
                obj.hide_render = bake_layer(node) < layer
        bpy.ops.object.select_all(action="DESELECT")
        targets = [obj for node, obj in outputs if bake_layer(node) == layer]
        for obj in targets:
            obj.select_set(True)
            obj.data.color_attributes.active_color = obj.data.color_attributes["AO"]
        bpy.context.view_layer.objects.active = targets[0]
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS", use_clear=True)
        print("BAKED AO layer", layer, len(targets), "objects")

# --- Pack COLOR_0, then subdivide (smoothing only) ----------------------------
for node, obj in outputs:
    mesh = obj.data
    tissue = mesh.attributes.get("tissue")
    values = [0.0] * len(mesh.vertices)
    counts = [0] * len(mesh.vertices)
    if tissue is not None and tissue.domain == "FACE":
        for poly in mesh.polygons:
            value = float(tissue.data[poly.index].value)
            for vertex_index in poly.vertices:
                values[vertex_index] += value
                counts[vertex_index] += 1
        mesh.attributes.remove(tissue)
    # Feather the tendon/aponeurosis mask over two neighbour-averaging passes
    # so its edge follows the surface instead of the source triangle zig-zag.
    mask = [values[i] / counts[i] if counts[i] else 0.0 for i in range(len(mesh.vertices))]
    neighbours = [[] for _ in range(len(mesh.vertices))]
    for edge in mesh.edges:
        a, b = edge.vertices
        neighbours[a].append(b)
        neighbours[b].append(a)
    for _ in range(2):
        mask = [
            (mask[i] + sum(mask[j] for j in neighbours[i])) / (1 + len(neighbours[i]))
            for i in range(len(mask))
        ]
    values = mask
    counts = [1] * len(mask)
    # Copy AO out first: adding an attribute invalidates existing references.
    ao_values = [item.color[0] for item in mesh.color_attributes["AO"].data]
    col = mesh.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for index in range(len(mesh.vertices)):
        mask = values[index] / counts[index] if counts[index] else 0.0
        col.data[index].color = (mask, ao_values[index], 0.0, 1.0)
    mesh.color_attributes.remove(mesh.color_attributes["AO"])
    mesh.color_attributes.active_color = mesh.color_attributes["Col"]

    subdivide = node.get("subdivide", 0)
    if subdivide:
        mod = obj.modifiers.new("subdivide", "SUBSURF")
        mod.levels = subdivide
        mod.render_levels = subdivide
        mod.subdivision_type = "CATMULL_CLARK"
        mod.boundary_smooth = "PRESERVE_CORNERS"
        apply_modifier_stack(obj)
        obj.data.color_attributes.active_color = obj.data.color_attributes["Col"]
    obj["sbla"] = json.dumps({"id": node["id"], "kind": node["kind"]})
    report[node["id"]]["exportTris"] = sum(len(p.vertices) - 2 for p in obj.data.polygons)

bpy.ops.object.select_all(action="DESELECT")
for _, obj in outputs:
    obj.hide_render = False
    obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format="GLB",
    use_selection=True,
    export_extras=True,
    export_apply=True,
    export_texcoords=False,
    export_normals=True,
    export_materials="NONE",
    export_vertex_color="ACTIVE",
    export_all_vertex_colors=False,
    export_yup=True,
    export_animations=False,
    export_skins=False,
    export_morph=False,
    export_cameras=False,
    export_lights=False,
)
with open(out_path + ".report.json", "w") as fh:
    json.dump({"nodes": list(report.values()), "missing": sorted(set(missing))}, fh, indent=1)
print("EXPORTED", out_path, len(outputs), "nodes")
