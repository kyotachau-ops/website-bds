# Render ảnh 360° từng điểm đứng. python render.py ĐIỂM RỘNG MẪU [luồng]  -> p360/<điểm>.npz (mỗi nguồn sáng một lớp, hệ tuyến tính)
import bpy,sys,os,math,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import vatlieu
from mathutils import Vector
ten,RONG,MAU=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
DIEM=dict(sanh=(5.4,6.35,1.55),khach=(8.7,2.95,1.5),bep=(8.75,5.32,1.55),ngu1=(5.0,2.75,1.5),ngu2=(1.75,2.35,1.5),tam=(1.05,6.55,1.5),hien=(7.6,-1.0,1.55))
bpy.ops.wm.open_mainfile(filepath='p360/apt.blend');S=bpy.context.scene;vatlieu.ap()
c=S.cycles;S.render.engine='CYCLES';c.samples=MAU;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=1.3;c.use_adaptive_sampling=False;c.max_bounces=10;c.diffuse_bounces=6;c.glossy_bounces=5;c.transparent_max_bounces=16;c.transmission_bounces=4;c.sample_clamp_indirect=6;c.blur_glossy=.6;c.use_denoising=False;c.caustics_reflective=False;c.caustics_refractive=False
S.render.threads_mode='FIXED';S.render.threads=int(sys.argv[4]) if len(sys.argv)>4 else 4;S.render.film_transparent=True;S.render.resolution_x=RONG;S.render.resolution_y=RONG//2;S.render.resolution_percentage=100;S.render.use_persistent_data=False
V=S.view_layers[0]
for g in('troi','den','s1','s2','s3'): V.lightgroups.add(name=g)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];w.lightgroup='troi'
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.20,.20,.18,1);e[1].position=1;e[1].color=(.42,.62,1,1)
for p,k in((.485,(.30,.31,.30,1)),(.505,(1,1.02,1.05,1)),(.62,(.72,.86,1.05,1))): x=e.new(p);x.color=k
for o in S.objects: o.lightgroup='den'   # vật phát sáng thuộc nhóm đèn
def den(t,p,e,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=(1,.78,.55)
    for a,b in k.items(): setattr(l,a,b)
    o=bpy.data.objects.new('l',l);o.location=p;o.lightgroup='den';S.collection.objects.link(o);return o
for x,y in [(7.4,3.8),(10.6,3.6),(7.4,1.),(10.6,1.),(8.8,6.3),(5.4,6.6),(1.2,4.86),(3.6,4.86),(5.4,4.86),(1.6,1.2),(1.6,3),(1.2,6.6),(3.5,6.6),(4.5,2.),(5.2,3.4),(5.2,.8),(8.0,7.0),(10.0,7.0)]: den('SPOT',(x,y,2.87),42,spot_size=2.0,spot_blend=.9,shadow_soft_size=.05)
for x in(8.75,9.65): den('POINT',(x,4.56,1.80),14,shadow_soft_size=.10)
den('POINT',(6.5,.32,1.56),20,shadow_soft_size=.07)
for y in(.72,3.2): den('POINT',(3.2,y,1.5),10,shadow_soft_size=.05)
den('AREA',(9.6,7.7,1.47),20,shape='RECTANGLE',size=3.6,size_y=.05);den('POINT',(9,-1.0,2.7),10,shadow_soft_size=.1)
R=math.pi/180
def huong(gio,ngay=355,vd=10.785,kd=106.7237): # khớp site/js/nang.js, ngày 21/12
    g=2*math.pi/365*(ngay-1+(gio-12)/24);eot=229.18*(.000075+.001868*math.cos(g)-.032077*math.sin(g)-.014615*math.cos(2*g)-.040849*math.sin(2*g))
    d=.006918-.399912*math.cos(g)+.070257*math.sin(g)-.006758*math.cos(2*g)+.000907*math.sin(2*g)-.002697*math.cos(3*g)+.00148*math.sin(3*g)
    h=((gio*60+eot+4*kd-420)/4-180)*R;f=vd*R;cao=math.asin(math.sin(f)*math.sin(d)+math.cos(f)*math.cos(d)*math.cos(h));az=math.atan2(-math.sin(h),math.tan(d)*math.cos(f)-math.sin(f)*math.cos(h));return Vector((math.sin(az)*math.cos(cao),math.cos(az)*math.cos(cao),math.sin(cao)))
for k,g in(('s1',7.75),('s2',11.5),('s3',16.25)):
    v=huong(g);l=bpy.data.lights.new(k,'SUN');l.energy=math.pi;l.angle=.0095;o=bpy.data.objects.new(k,l);o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();o.lightgroup=k;S.collection.objects.link(o);print(k,g,[round(x,2) for x in v])
cam=bpy.data.cameras.new('c');cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';cam.clip_start=.02;co=bpy.data.objects.new('c',cam);co.location=DIEM[ten];co.rotation_euler=(math.pi/2,0,0);S.collection.objects.link(co);S.camera=co
V.cycles.denoising_store_passes=True;V.use_pass_z=True
f=f'p360/{ten}';S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.image_settings.color_depth='16';S.render.filepath=os.path.abspath(f+'.exr')
t=time.time();bpy.ops.render.render(write_still=True);print('XONG',ten,round(time.time()-t),'giây')
