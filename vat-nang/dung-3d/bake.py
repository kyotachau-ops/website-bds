import bpy,sys,math,numpy as np,time
from mathutils import Vector
what,ch=sys.argv[1:3]
bpy.ops.wm.open_mainfile(filepath='out/apt.blend'); S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.cycles.max_bounces=8;S.cycles.diffuse_bounces=6;S.cycles.sample_clamp_indirect=4;S.render.threads_mode='FIXED';S.render.threads=4
bpy.data.objects['glass'].hide_render=True
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[1].default_value=0
for m in bpy.data.materials:
    m.use_nodes=True
g=bpy.data.materials['glow'].node_tree.nodes['Principled BSDF']
direct=True
if ch=='sky':
    nt=w.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.05;mr.inputs[2].default_value=.05;mr.inputs[3].default_value=.4;mr.inputs[4].default_value=1
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
elif ch=='lamp':
    g.inputs['Emission Color'].default_value=(1,1,1,1);g.inputs['Emission Strength'].default_value=2.5
    def L(t,p,e,**k):
        l=bpy.data.lights.new('l',t);l.energy=e
        for a,b in k.items(): setattr(l,a,b)
        o=bpy.data.objects.new('l',l);o.location=p;S.collection.objects.link(o)
    for x,y in [(7.4,3.8),(10.6,3.6),(7.4,1.),(10.6,1.),(8.8,6.3),(5.4,6.6),(1.2,4.86),(3.6,4.86),(5.4,4.86),(1.6,1.2),(1.6,3),(1.2,6.6),(3.5,6.6),(4.5,2.),(5.2,3.4),(5.2,.8),(8.0,7.0),(10.0,7.0)]:
        L('SPOT',(x,y,2.87),42,spot_size=2.2,spot_blend=.9,shadow_soft_size=.06)
    for x in(8.75,9.65): L('POINT',(x,4.56,1.80),16,shadow_soft_size=.12)
    L('POINT',(6.5,.32,1.56),22,shadow_soft_size=.08)
    for y in(.72,3.2): L('POINT',(3.2,y,1.5),11,shadow_soft_size=.06)
    L('AREA',(9.6,7.7,1.47),22,shape='RECTANGLE',size=3.6,size_y=.05)
    L('POINT',(9,-1.0,2.7),14,shadow_soft_size=.1)
else:
    l=bpy.data.lights.new('s','SUN');l.energy=math.pi;l.angle=.02;o=bpy.data.objects.new('s',l);S.collection.objects.link(o)
    d=Vector((-.25,1,-.62)) if ch=='front' else Vector((-1,.3,-.5))
    o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();direct=False
t=time.time()
def sel(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
pf={'DIRECT','INDIRECT'} if direct else {'INDIRECT'}
if what=='shell':
    N=int(sys.argv[3]);S.cycles.samples=int(sys.argv[4]);o=bpy.data.objects['shell'];img=bpy.data.images.new('lm',N,N,float_buffer=True)
    for m in o.data.materials:
        n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
    o.data.uv_layers['LM'].active=True;sel(o)
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=pf,target='IMAGE_TEXTURES',margin=6,use_clear=True)
    a=np.empty(N*N*4,'f');img.pixels.foreach_get(a);np.save(f'out/shell_{ch}.npy',a.reshape(N,N,4)[...,:3].mean(-1).astype('f'))
else:
    S.cycles.samples=int(sys.argv[3]);o=bpy.data.objects['prop'];c=o.data.color_attributes.new('b','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=c;sel(o)
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=pf,target='VERTEX_COLORS')
    a=np.empty(len(c.data)*4,'f');c.data.foreach_get('color',a);np.save(f'out/prop_{ch}.npy',a.reshape(-1,4)[:,:3].mean(-1))
print('DONE',what,ch,time.time()-t,float(np.load(f'out/{what}_{ch}.npy').mean()))
