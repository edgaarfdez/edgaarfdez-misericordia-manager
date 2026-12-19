"""Ejecutar solo en una sesión nueva de Blender con --background --factory-startup."""
import bpy,sys
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
src=Path(sys.argv[sys.argv.index('--')+1]).resolve(strict=True)
dst=src.with_suffix('.blend')
if dst.exists(): raise FileExistsError(dst)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(src))
def comprobar():
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 assert len(meshes)==827
 assert sum(len(o.data.polygons) for o in meshes)==1945082
comprobar()
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dst))
comprobar()
