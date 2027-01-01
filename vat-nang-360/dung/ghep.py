# Ghép ảnh cuối: python ghep.py cao|<điểm>...  -> site/anh/<id>-<giờ>{,-n,-s}.webp và <id>-sau.png (chiều sâu)
import sys,os,numpy as np,cv2;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);from mau import *
from PIL import Image
RA=os.environ.get('RA',D+'/../site/anh/');cv2.setNumThreads(2)
F=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,-1),(0,0,1)];U=[(0,1,0)]*2+[(0,0,1),(0,0,-1)]+[(0,1,0)]*2
def cau(ten,W):  # 6 mặt -> ảnh 360
    H=W//2;out=np.zeros((H,W,3),'u1');M=[cv2.imread(f'p360/mat/{ten}-{i}.png')[...,::-1] for i in range(6)];N=M[0].shape[0]
    a=((np.arange(W)+.5)/W-.5)*2*np.pi;e=(.5-(np.arange(H)+.5)/H)*np.pi
    d=np.stack([np.cos(e)[:,None]*np.sin(a),np.repeat(np.sin(e)[:,None],W,1),-np.cos(e)[:,None]*np.cos(a)],-1).astype('f');k=np.argmax(np.stack([d@np.array(f,'f') for f in F],-1),-1)
    for i in range(6):
        f,u=np.array(F[i],'f'),np.array(U[i],'f');r=np.cross(f,u);y,x=np.where(k==i);v=d[y,x];w=v@f;mx=((v@r)/w*.5+.5)*N-.5;my=(.5-(v@u)/w*.5)*N-.5
        n=int(np.ceil(len(y)/30000));q=np.full(n*30000,0,'f');q2=q.copy();q[:len(y)]=mx;q2[:len(y)]=my
        out[y,x]=cv2.remap(M[i],q.reshape(n,-1),q2.reshape(n,-1),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:len(y)]
    return out
def luu(im,ten):
    im=Image.fromarray(im);W=im.width
    im.save(f'{RA}{ten}.webp',quality=84,method=4)
    for h,w,q in(('-n',int(os.environ.get('CO_N',4096)),80),('-s',2048,72)): im.resize((w,w//2),Image.LANCZOS).save(f'{RA}{ten}{h}.webp',quality=q,method=4)
def luu_sau(z,a,ten):  # trời, phố ngoài kính coi như ở xa; lọc nhiễu qua kính
    z=np.clip(np.nan_to_num(z,posinf=40),.05,40).astype('f');z=cv2.resize(z,(1152,576),interpolation=cv2.INTER_NEAREST)
    z[cv2.resize(a[...,0],(1152,576),interpolation=cv2.INTER_AREA)<.6]=40;z=cv2.medianBlur(z,5)[1::3,1::3]
    q=(z*1000).astype('u2');Image.fromarray(np.stack([q>>8,q&255,q*0],-1).astype('u1')).save(f'{RA}{ten}-sau.png',optimize=True)
def phong(ten):
    O=np.load(f'p360/{ten}.npz');H,W=O['a'].shape;a=O['a'].astype('f')[...,None];a=np.clip((a-.02)/.96,0,1)

    luu_sau(O['z'],a,ten)
    if os.environ.get('CHI_SAU'): return
    r=np.random.default_rng(1)
    for g in GIO:
        d=np.empty((H,W,3),'f')
        for y in range(0,H,512): d[y:y+512]=agx(tron({k:O[k][y:y+512] for k in('troi','den','s1','s2','s3')},ten,g))
        n=cau('ngoai-'+g,W).astype('f')/255;l=dict(sang=1.06,trua=1.08,chieu=1.05,toi=1.0)[g];n=np.clip(n*l,0,1)*(1-a);im=d+n*(1-d) ;im+=r.normal(0,.0035,(H,W,1)).astype('f')
        luu((np.clip(im,0,1)*255+.5).astype('u1'),f'{ten}-{g}')
    print(ten,'xong',flush=True)
if __name__=='__main__':
    for t in sys.argv[1:]:
        if t.startswith('cao'): 
            for g in(t.split(':')[1].split(',') if ':' in t else GIO): luu(cau('cao-'+g,6144),'cao-'+g);print('cao',g,flush=True)
        else: phong(t)
