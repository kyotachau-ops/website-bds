# Mặt bằng nội thất nhìn từ trên: LUONG=2 python mat-bang.py <1..4>  (chạy trong thư mục nháp có p360/can<n>.blend) -> site/anh/mb-<n>.webp
import sys,os
N=sys.argv[1];D=os.path.dirname(os.path.abspath(__file__));sys.argv=['x',N,'khach','64',os.environ.get('MAU','20')];__file__=D+'/chup-can.py';exec(open(__file__).read().split("cam=bpy.data.cameras.new('c')")[0])
cam=bpy.data.cameras.new('t');cam.type='ORTHO';cam.ortho_scale=12.8;co=bpy.data.objects.new('t',cam);co.location=(-.3+6.4,8.3-5.15,12);S.collection.objects.link(co);S.camera=co;cam.clip_start=12-2.25;cam.clip_end=20
S.render.resolution_x=2560;S.render.resolution_y=2060;S.render.resolution_percentage=int(os.environ.get('TILE',100))
# phòng tắm, giặt, kho: các căn dựng ảnh 360 để kín, ở mặt bằng thì mở ra và đặt đồ
def _vl(t,c,r=.5):
    m=bpy.data.materials.new(t);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;return m
SU,DA,GO,DEN,KL,NUOC,TH=_vl('su',(.82,.82,.80),.25),_vl('da',(.50,.48,.44),.6),_vl('go',(.30,.19,.11)),_vl('dn',(.03,.03,.035),.3),_vl('kl',(.55,.46,.32),.35),_vl('nc',(.45,.58,.62),.1),_vl('th',(.66,.60,.50),.9)
def hop(x0,y0,z0,x1,y1,z1,m,b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);o.lightgroup='den'
    if b:k=o.modifiers.new('b','BEVEL');k.width=b;k.segments=4
    return o
def tru(x,y,z0,z1,rx,ry,m,b=.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=1,depth=z1-z0,location=(x,y,(z0+z1)/2));o=bpy.context.object;o.scale=(rx,ry,1);bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);o.lightgroup='den';bpy.ops.object.shade_auto_smooth()
    if b:k=o.modifiers.new('b','BEVEL');k.width=b;k.segments=4
def xi(x,y,q): # bệt treo tường; q=1 lưng tựa bên phải, -1 bên trái
    hop(min(x,x-q*.16),y-.2,0,max(x,x-q*.16),y+.2,.95,GO);tru(x-q*.44,y,.1,.42,.29,.19,SU);tru(x-q*.45,y,.415,.43,.21,.125,DA,0)
def bon(x0,y0,x1,y1): # lavabo đặt trên tủ gỗ
    hop(x0,y0,.25,x1,y1,.8,GO);hop(x0-.005,y0-.005,.8,x1+.005,y1+.005,.83,SU,.004);a,b=(x0+x1)/2,(y0+y1)/2;tru(a,b,.83,.93,.2,.2,SU);tru(a,b,.925,.932,.165,.165,DA,0)
def tam(x0,y0,x1,y1): # buồng tắm đứng
    hop(x0,y0,.005,x1,y1,.02,TH,0);tru((x0+x1)/2,y1-.3,1.9,1.93,.14,.14,KL,0);tru((x0+x1)/2,(y0+y1)/2,.02,.026,.05,.05,KL,0);hop(x0,y0-.012,0,x1,y0+.012,2.1,NUOC,0)
hop(0,5.52,.001,4.6,8,.006,DA,0);hop(2.72,5.5,0,2.8,8,2.9,DEN,0)
hop(.05,7.17,0,1.72,7.95,.56,SU,.05);tru(.885,7.56,.555,.566,.74,.29,NUOC,0);hop(1.55,7.5,.56,1.62,7.62,.72,KL,.004);tam(1.8,7.02,2.72,8);bon(.02,5.75,.52,6.85);xi(2.72,6.4,1);hop(.75,6.35,.006,1.55,6.95,.03,TH,.01)
def may_giat(x,y):hop(x,y,0,x+.6,y+.6,.86,SU,.02);tru(x+.3,y+.3,.862,.868,.2,.2,DEN,0);hop(x+.06,y+.5,.86,x+.54,y+.57,.875,KL,.003)
if N in'14':tam(2.8,7.05,3.7,8);may_giat(3.95,7.36);xi(2.8,6.35,-1);bon(4.12,6.1,4.6,6.9)
else:
    may_giat(2.88,7.36);may_giat(3.52,7.36);hop(4.2,5.7,0,4.6,7.25,2.1,GO)
    for i,m in enumerate((TH,SU,DA,TH)):hop(4.24,5.78+i*.36,2.1,4.56,6.08+i*.36,2.22,m,.02)
    hop(2.86,5.75,.0,3.16,6.5,.62,TH,.05)
for x,y in((.7,6.9),(1.9,6.2),(3.3,6.9),(3.9,6.1)):den('AREA',(x,y,2.2),16,shape='DISK',size=.5)
L.cycles.denoising_store_passes=True;S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.filepath=os.path.abspath(f'p360/mb{N}.exr');GIU=os.environ.get('GIU') or bpy.ops.render.render(write_still=True)
import numpy as np
sys.path.insert(0,D+'/../../vat-nang-360/dung')
from khu_nhieu import doc,loc
from mau import agx
from PIL import Image
E_=doc(f'p360/mb{N}.exr');q=lambda a:np.ascontiguousarray(a.astype('f'));al=q(E_['Denoising Albedo']);no=q(np.stack([E_['Denoising Normal.'+k] for k in'XYZ'],-1))
t,d,s=[loc(q(E_['Combined_'+k]),al,no) for k in('troi','den','s1')];x=t*2.2+d*np.array((.94,1,1.14),'f')*1.0+s*np.array((1,.85,.66),'f')*1.6;a=np.clip(E_['Combined'][...,3:4].astype('f'),0,1)
x=x*.42/max(.05,float(np.median((x.mean(-1))[a[...,0]>.5])))*.62;im=agx(x)*a+np.array((.93,.95,.95))*(1-a);im=np.clip(im,0,1).astype('f4')
# tường và hộp kỹ thuật bị cắt ngang hiện màu đen: khối lớn tô màu đá, tường giữ màu mực
import cv2
KT=lambda k:round(k*im.shape[1]/1280)|1
den_=((x.mean(-1)<.004)&(a[...,0]>.5)).astype('u1');den_=cv2.morphologyEx(den_,cv2.MORPH_CLOSE,np.ones((KT(5),)*2,'u1'));khoi=cv2.morphologyEx(den_,cv2.MORPH_OPEN,np.ones((KT(61),)*2,'u1'));khoi=cv2.erode(khoi,np.ones((KT(21),)*2,'u1'));w1=cv2.GaussianBlur(den_.astype('f4'),(0,0),.8*im.shape[1]/1280)[...,None];w2=cv2.GaussianBlur(khoi.astype('f4'),(0,0),.8*im.shape[1]/1280)[...,None]
im=im*(1-w1)+np.float32((.13,.16,.20))*w1;im=im*(1-w2)+np.float32((.80,.79,.76))*w2;Image.fromarray((np.clip(im,0,1)*255).astype('u1')).resize((2560,2060)).save(f'{D}/../site/anh/mb-{N}-l.webp',quality=82);Image.open(f'{D}/../site/anh/mb-{N}-l.webp').resize((1280,1030),Image.LANCZOS).save(f'{D}/../site/anh/mb-{N}.webp',quality=86)
