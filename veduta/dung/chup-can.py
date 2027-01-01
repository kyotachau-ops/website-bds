# Ảnh 360 một điểm của căn mẫu: python chup-can.py <căn> <điểm> <rộng> <mẫu> [thu]  -> p360/c<căn>-<điểm>.exr (mỗi nguồn sáng một lớp)
# thu: ảnh nhỏ để xem bố cục. phang=<hướng>,<ngẩng>,<góc mở dọc>[,x,y,z]: máy quay thường, khung 16:9 -> p360/phang<căn>-<điểm>.exr
import bpy,sys,os,math,time,json,importlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));VL=importlib.import_module('vat-lieu-can')
from mathutils import Vector
n,ten,RONG,MAU=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);thu='thu' in sys.argv;PH=next(([float(x) for x in a[6:].split(',')] for a in sys.argv if a.startswith('phang=')),None)
DIEM={1:dict(khach=(9.05,3.35,1.45),bep=(7.15,5.25,1.5),ngu=(5.25,2.6,1.45),hien=(7.5,-.95,1.55)),2:dict(khach=(7.2,3.1,1.45),ngu=(3.55,1.35,1.45),hien=(7.5,-.95,1.55)),3:dict(khach=(5.9,3.2,1.45),bep=(8.1,3.6,1.5),ngu=(2.2,.85,1.45),hien=(7.5,-.95,1.55)),4:dict(khach=(5.15,3.35,1.45),bep=(7.3,5.1,1.5),ngu=(9.55,2.75,1.45),hien=(7.5,-.95,1.55))}
bpy.ops.wm.open_mainfile(filepath=f'p360/can{n}.blend');S=bpy.context.scene;VL.ap(n)
c=S.cycles;S.render.engine='CYCLES';c.samples=MAU;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=1.3;c.use_adaptive_sampling=False;c.max_bounces=10;c.diffuse_bounces=6;c.glossy_bounces=4;c.transparent_max_bounces=16;c.transmission_bounces=4;c.sample_clamp_indirect=5;c.blur_glossy=.7;c.use_denoising=False;c.caustics_reflective=False;c.caustics_refractive=False
S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('LUONG',4));S.render.film_transparent=True;S.render.resolution_x=RONG;S.render.resolution_y=RONG*9//16 if PH else RONG//2;S.render.resolution_percentage=100
L=S.view_layers[0];[L.lightgroups.add(name=g) for g in('troi','den','s1','s3')]
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];w.lightgroup='troi'
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(.16,.16,.15,1);e[1].position=1;e[1].color=(.5,.68,1,1)
for p,k in((.485,(.30,.31,.30,1)),(.505,(1,1.02,1.05,1)),(.62,(.78,.9,1.05,1))):x=e.new(p);x.color=k
for o in S.objects:o.lightgroup='den'
def den(t,p,e,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=(1,.79,.57)
    for a,b in k.items():setattr(l,a,b)
    o=bpy.data.objects.new('l',l);o.location=p;o.lightgroup='den';S.collection.objects.link(o)
for x,y in json.load(open(f'p360/can{n}.json')):den('SPOT',(x,y,2.87),34,spot_size=1.5,spot_blend=.95,shadow_soft_size=.04)
def tim(m,z0,z1): # đặt đèn vào từng chao đèn
    out=[]
    for o in S.objects:
        if o.type=='MESH' and o.name=='prop':
            i=o.data.materials.find(m)
            for p in o.data.polygons:
                if p.material_index==i and z0<p.center.z<z1:
                    c_=p.center
                    if all((c_-q).length>.45 for q in out):out.append(c_.copy())
    return out
for q in tim('glow',.6,2.4):den('POINT',(q.x,q.y,q.z),9,shadow_soft_size=.08)
den('AREA',(9.6,7.72,1.52),14,shape='RECTANGLE',size=3.6,size_y=.04);den('POINT',(9,-1.0,2.7),7,shadow_soft_size=.1)
v=lambda az,cao:Vector((math.sin(az)*math.cos(cao),-math.cos(az)*math.cos(cao),math.sin(cao)))  # az: 0 = mặt trước, dương = về phía đông
for k,az,cao in(('s1',math.radians({1:68,2:75,3:-52,4:-48}[n]),math.radians(34)),('s3',math.radians({1:-38,2:22,3:34,4:-30}[n]),math.radians(9))):
    l=bpy.data.lights.new(k,'SUN');l.energy=math.pi;l.angle=.02 if k=='s3' else .0095;o=bpy.data.objects.new(k,l);o.rotation_euler=(-v(az,cao)).to_track_quat('-Z','Y').to_euler();o.lightgroup=k;S.collection.objects.link(o)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);co.location=DIEM[n][ten];S.collection.objects.link(co);S.camera=co;cam.clip_start=.02
if PH:cam.sensor_fit='VERTICAL';cam.angle=math.radians(PH[2]);co.rotation_euler=(math.radians(90+PH[1]),0,-math.radians(PH[0]));co.location=PH[3:6] if len(PH)>5 else co.location
elif thu:cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';co.rotation_euler=(pi:=math.pi/2,0,0);c.use_denoising=True
else:cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';co.rotation_euler=(math.pi/2,0,0)
L.cycles.denoising_store_passes=True;L.use_pass_z=True;S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.image_settings.color_depth='16';S.render.filepath=os.path.abspath(f'p360/{"phang" if PH else "thu" if thu else "c"}{n}-{ten}.exr')
t=time.time();bpy.ops.render.render(write_still=True);print('XONG',n,ten,round(time.time()-t),'giây',flush=True)
