import bpy,sys,math
from mathutils import Vector
k,f=sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=f)
ms=[o for o in S.objects if o.type=='MESH']
if k=='co1': # lấy một cây
    import re
    xs=sorted(ms,key=lambda o:(o.matrix_world@(sum((Vector(c) for c in o.bound_box),Vector())/8)).x);mid=sum((o.matrix_world@(sum((Vector(c) for c in o.bound_box),Vector())/8)).x for o in xs)/len(xs)
    for o in xs:
        if (o.matrix_world@(sum((Vector(c) for c in o.bound_box),Vector())/8)).x<mid: o.hide_render=True
    ms=[o for o in ms if not o.hide_render]
pts=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box]
lo=[min(p[i] for p in pts) for i in range(3)];hi=[max(p[i] for p in pts) for i in range(3)]
for m in bpy.data.materials:
    if m.use_nodes:
        b=m.node_tree.nodes.get('Principled BSDF')
        if b: b.inputs['Roughness'].default_value=1;[m.node_tree.links.remove(l) for l in list(b.inputs['Roughness'].links)+list(b.inputs['Metallic'].links)];b.inputs['Specular IOR Level'].default_value=0;b.inputs['Metallic'].default_value=0
S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.device='CPU';S.cycles.transparent_max_bounces=32;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=512;S.view_settings.view_transform='Standard';S.render.threads_mode='FIXED';S.render.threads=2
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.5
H=hi[2]-lo[2];WW=max(hi[0]-lo[0],(hi[1]-lo[1])*.0);R=max(H,WW)*1.02
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=R;cam.clip_end=R*20;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co)
c=Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]+R/2));e=math.radians(8);d=Vector((0,-math.cos(e),math.sin(e)));co.location=c+d*R*4;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();S.camera=co
S.render.filepath=f'city/cay_{k}.png';bpy.ops.render.render(write_still=True);print('OK',k,H,WW)
