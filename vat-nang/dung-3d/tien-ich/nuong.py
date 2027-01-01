# nướng sáng: python nuong.py nen sky|lamp CỠ MẪU  |  python nuong.py mau
import bpy,sys,math,json,numpy as np,time
from mathutils import Vector
what=sys.argv[1];bpy.ops.wm.open_mainfile(filepath='ti/ti.blend');S=bpy.context.scene;t0=time.time()
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=4;S.cycles.sample_clamp_indirect=3;S.cycles.transparent_max_bounces=12;S.render.threads_mode='FIXED';S.render.threads=2
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=0
for m in bpy.data.materials:
    m.use_nodes=True
    for n in m.node_tree.nodes:
        if n.type=='BSDF_PRINCIPLED':
            for l in list(n.inputs['Metallic'].links): m.node_tree.links.remove(l)
            n.inputs['Metallic'].default_value=0;n.inputs['Transmission Weight'].default_value=0
def sel(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
if what=='nen':
    ch,N,sp=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);S.cycles.samples=sp
    for o in S.objects:
        if o.name.startswith('m_'): o.hide_render=True
    me=bpy.data.meshes.new('t');me.from_pydata([(sx*a,sy*a,z) for z in(.6,85) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)) for a in[14 if z<1 else 11]],[],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);S.collection.objects.link(bpy.data.objects.new('thap',me))
    if ch=='sky': bg.inputs[1].default_value=1
    else:
        for k,p,e,a in json.load(open('ti/dat.json'))['sp']:
            l=bpy.data.lights.new('l',k);l.energy=e;d=a.pop('_d',None)
            for x,y in a.items(): setattr(l,x,y)
            o=bpy.data.objects.new('l',l);o.location=p;S.collection.objects.link(o)
            if d: o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler()
    o=bpy.data.objects['nen'];img=bpy.data.images.new('lm',N,N,float_buffer=True)
    for m in o.data.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
    o.data.uv_layers['LM'].active=True;sel(o);bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='IMAGE_TEXTURES',margin=4,use_clear=True)
    a=np.empty(N*N*4,'f');img.pixels.foreach_get(a);a=a.reshape(N,N,4)[...,:3].mean(-1);np.save(f'ti/nen_{ch}.npy',a);print('DONE',ch,time.time()-t0,'dùng',(a>0).mean(),np.percentile(a[a>0],[5,50,95,99]))
else:
    S.cycles.samples=48;bg.inputs[1].default_value=1;S.render.threads=4
    bpy.ops.mesh.primitive_plane_add(size=60);O={}
    for o in S.objects: o.hide_render=o.name!='Plane'
    for o in [x for x in S.objects if x.name.startswith('m_')]:
        o.hide_render=False;o.location=(0,0,.002);c=o.data.color_attributes.new('b','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=c;sel(o)
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS');a=np.empty(len(c.data)*4,'f');c.data.foreach_get('color',a);O[o.name[2:]]=a.reshape(-1,4)[:,:3].mean(-1);o.hide_render=True
    np.savez('ti/mau.npz',**O);print('DONE mau',time.time()-t0,{k:round(float(v.mean()),2) for k,v in O.items()})
