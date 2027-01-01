# Ảnh mặt bằng nhìn từ trên: cắt trần bằng khoảng nhìn của máy ảnh, đèn và trời như ảnh phòng. python matbang.py [luồng]
import sys,os,bpy
A=sys.argv[:];sys.argv=['render.py','khach','64','1',A[1] if len(A)>1 else '2'];exec(open(os.path.dirname(os.path.abspath(__file__))+'/render.py').read().split("cam=bpy.data.cameras.new")[0])
cam=bpy.data.cameras.new('t');cam.type='ORTHO';cam.ortho_scale=12.8;co=bpy.data.objects.new('t',cam);co.location=(-.3+6.4,8.3-5.15,12);S.collection.objects.link(co);S.camera=co;cam.clip_start=12-2.25;cam.clip_end=20
S.render.resolution_x=1280;S.render.resolution_y=1030;c.samples=24;V.cycles.denoising_store_passes=True;S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.filepath=os.path.abspath('p360/matbang.exr');
if not os.environ.get('GIU'): bpy.ops.render.render(write_still=True)
# khử nhiễu, trộn đèn với trời rồi lưu
import numpy as np
from khu_nhieu import doc,loc
from mau import agx
from PIL import Image
E_=doc('p360/matbang.exr');q=lambda a:np.ascontiguousarray(a.astype('f'));al=q(E_['Denoising Albedo']);no=q(np.stack([E_['Denoising Normal.'+k] for k in'XYZ'],-1))
t,d,s=[loc(q(E_['Combined_'+k]),al,no) for k in('troi','den','s1')];x=t*3+d*np.array((.94,1,1.14),'f')*1.0+s*np.array((1,.85,.66),'f')*3;a=np.clip(E_['Combined'][...,3:4].astype('f'),0,1)
im=agx(x*1.15)*a+np.array((.93,.95,.95))*(1-a);Image.fromarray((np.clip(im,0,1)*255).astype('u1')).save(os.path.dirname(os.path.abspath(__file__))+'/../site/anh/mat-bang.webp',quality=84)
