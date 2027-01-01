import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='out/apt.blend'); S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.render.resolution_x=800;S.render.resolution_y=500
bpy.data.objects['glass'].hide_render=True
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.7,.85,1,1)
l=bpy.data.lights.new('s','SUN');l.energy=5;l.angle=.01;o=bpy.data.objects.new('s',l);o.rotation_euler=Vector((-1,.45,-.45)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
V={'top':((9.5,-9,13),(6,3.6,0),32),'live':((10.9,4.3,1.6),(6.6,1.2,.9),18),'kit':((7.0,3.6,1.6),(10,7.5,1.0),18),'bed':((5.8,3.7,1.7),(3.2,1.2,.7),18),'bed2':((2.5,.5,1.6),(.6,3.0,.8),16),'bath':((.6,5.8,1.6),(1.9,7.6,1.0),16)}
import numpy as np
for n in sys.argv[1:]:
    a,b,f=V[n]; co.location=a; co.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler(); c.lens=f; c.clip_start=5.0 if 0 else .1
    if n=='top':
        import bmesh
        me=bpy.data.objects['shell'].data; idx=[i for i,m in enumerate(me.materials) if m.name=='ceil'][0]
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[x for x in bm.faces if x.material_index==idx or x.calc_center_median().z>2.95],context='FACES');bm.to_mesh(me)
    S.render.filepath=f'//out/p_{n}.png';bpy.ops.render.render(write_still=True)
