"""Turn the game angel into one light, skinned GLB for the forest.

Usage:
    blender -b --factory-startup --python-exit-code 1 <angel_game.blend> -P tools/build_angel.py -- <work dir>
    bunx @gltf-transform/cli@4 webp <work dir>/angel_raw.glb <work dir>/angel_webp.glb --quality 82
    bunx @gltf-transform/cli@4 meshopt <work dir>/angel_webp.glb assets/angel/angel.glb

The source file is never saved.
"""

import sys

import bpy
import numpy as np

WORK = sys.argv[sys.argv.index("--") + 1]
RIG = "AngelFlightRig"
EYE = "AngelEye"
ACTION = "Angel Hover | Six Wing Loop"
SIZE = 2048
PAD = 6


def cleanup(rig):
    """Same in-memory cleanup as the Unity exporter: keep only the game rig."""
    legacy = bpy.data.objects["Armature"]
    game_bones = {b.name for b in rig.data.bones}
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    for mesh in meshes:
        world = mesh.matrix_world.copy()
        for mod in list(mesh.modifiers):
            if mod.type == "ARMATURE" and mod.object == legacy:
                mesh.modifiers.remove(mod)
        for group in list(mesh.vertex_groups):
            if group.name not in game_bones:
                mesh.vertex_groups.remove(group)
        mesh.parent = rig
        mesh.parent_type = "OBJECT"
        mesh.matrix_world = world
    bpy.data.objects.remove(legacy, do_unlink=True)
    bpy.data.objects.remove(bpy.data.objects["ParentNode"], do_unlink=True)
    return [o for o in meshes if o.name != EYE], bpy.data.objects[EYE]


def textures(material):
    """Base color and normal images of one tripo material."""
    color = normal = None
    for node in material.node_tree.nodes:
        if node.type != "TEX_IMAGE":
            continue
        targets = [link.to_node.type for link in node.outputs["Color"].links]
        if "NORMAL_MAP" in targets:
            normal = node.image
        else:
            color = node.image
    return color, normal


def shelves(sizes):
    """Place squares, largest first, on shelves; None if they do not fit."""
    places, x, y, row = {}, 0, 0, 0
    for name, s in sorted(sizes.items(), key=lambda item: (-item[1], item[0])):
        box = s + PAD * 2
        if x + box > SIZE:
            x, y, row = 0, y + row, 0
        if y + box > SIZE:
            return None
        places[name] = (x + PAD, y + PAD, s)
        x, row = x + box, max(row, box)
    return places


def pack(parts):
    original = {p.name: textures(p.data.materials[0])[0].size[0] for p in parts}
    scale = 1.0
    while True:
        # Multiples of 4 keep the half-size normal atlas on whole pixels.
        places = shelves({name: int(s * scale) // 4 * 4 for name, s in original.items()})
        if places:
            print("ATLAS scale", round(scale, 3))
            return places
        scale -= 0.005


def paint(parts, places, index, divisor, path, data):
    size = SIZE // divisor
    atlas = np.zeros((size, size, 4), np.float32)
    atlas[...] = (0.5, 0.5, 1, 1) if data else (0.45, 0.4, 0.33, 1)
    for part in parts:
        x, y, s = (v // divisor for v in places[part.name])
        pad = PAD // divisor
        image = textures(part.data.materials[0])[index].copy()
        image.scale(s, s)
        pixels = np.empty(s * s * 4, np.float32)
        image.pixels.foreach_get(pixels)
        tile = np.pad(pixels.reshape(s, s, 4), ((pad, pad), (pad, pad), (0, 0)), mode="edge")
        atlas[y - pad : y + s + pad, x - pad : x + s + pad] = tile
        bpy.data.images.remove(image)
    atlas[..., 3] = 1
    out = bpy.data.images.new(path.rsplit("/", 1)[-1], size, size, alpha=False)
    if data:
        out.colorspace_settings.name = "Non-Color"
    out.pixels.foreach_set(atlas.ravel())
    out.filepath_raw = path
    out.file_format = "PNG"
    out.save()
    return out


def remap(parts, places):
    for part in parts:
        x, y, s = places[part.name]
        layer = part.data.uv_layers[0]
        uv = np.empty(len(layer.data) * 2, np.float32)
        layer.data.foreach_get("uv", uv)
        outside = int(((uv < -0.001) | (uv > 1.001)).sum())
        if outside:
            print("UV outside 0..1", part.name, outside)
        uv = np.clip(uv.reshape(-1, 2), 0, 1) * s + (x, y)
        layer.data.foreach_set("uv", (uv / SIZE).astype(np.float32).ravel())


def principled(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.use_backface_culling = True
    shader = next(n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Roughness"].default_value = 1
    return material, material.node_tree, shader


def join(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = joined.data.name = name
    return joined


def body(parts):
    places = pack(parts)
    color = paint(parts, places, 0, 1, f"{WORK}/angel_color.png", False)
    normal = paint(parts, places, 1, 2, f"{WORK}/angel_normal.png", True)
    remap(parts, places)

    material, tree, shader = principled("angel_body")
    base = tree.nodes.new("ShaderNodeTexImage")
    base.image = color
    tree.links.new(base.outputs["Color"], shader.inputs["Base Color"])
    bump = tree.nodes.new("ShaderNodeTexImage")
    bump.image = normal
    node = tree.nodes.new("ShaderNodeNormalMap")
    tree.links.new(bump.outputs["Color"], node.inputs["Color"])
    tree.links.new(node.outputs["Normal"], shader.inputs["Normal"])
    for part in parts:
        part.data.materials.clear()
        part.data.materials.append(material)
    return join(parts, "angel_body")


def eye_colors(eye):
    """The four flat eye materials become vertex colors: one draw call."""
    mesh = eye.data
    flat = []
    for material in mesh.materials:
        shader = next(n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        flat.append(tuple(shader.inputs["Base Color"].default_value))
    layer = mesh.color_attributes.new("Color", "FLOAT_COLOR", "CORNER")
    for polygon in mesh.polygons:
        for loop in polygon.loop_indices:
            layer.data[loop].color = flat[polygon.material_index]
    material, tree, shader = principled("angel_eye")
    node = tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Color"
    tree.links.new(node.outputs["Color"], shader.inputs["Base Color"])
    mesh.materials.clear()
    mesh.materials.append(material)


def main():
    rig = bpy.data.objects[RIG]
    parts, eye = cleanup(rig)
    merged = body(parts)
    eye_colors(eye)

    rig.animation_data.action = bpy.data.actions[ACTION]
    scene = bpy.context.scene
    # Frame 49 repeats frame 1, so the loop closes without a step.
    scene.frame_start, scene.frame_end = 1, 49
    scene.frame_set(1)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in (rig, merged, eye):
        obj.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=f"{WORK}/angel_raw.glb",
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_frame_range=True,
        export_skins=True,
        export_morph=True,
        export_morph_normal=False,
        export_tangents=False,
    )
    print("TRIS", sum(len(p.vertices) - 2 for o in (merged, eye) for p in o.data.polygons))


main()
