"""
Blender 4.x Automation Script for Project Kakeibo — Focus City 3D Assets.
Generates stylized low-poly GLB buildings in `public/models/` when Blender is installed.
Run: blender --background --python scripts/blender/export_buildings.py
"""
import os
import bpy

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../public/models"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()


def create_machiya(name="machiya_house"):
    clear_scene()
    bpy.ops.mesh.primitive_cube_add(size=0.8, location=(0, 0.25, 0))
    body = bpy.context.active_object
    body.scale = (1.0, 0.6, 0.9)

    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.65, depth=0.4, location=(0, 0.68, 0))
    roof = bpy.context.active_object
    roof.rotation_euler[2] = 0.785398

    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT_DIR, f"{name}.glb"),
        export_format="GLB",
    )


if __name__ == "__main__":
    create_machiya()
    print(f"Exported stylized low-poly GLB assets to {OUT_DIR}")
