# Khử nhiễu, trộn sáng, tách lớp. python ghep-can.py <căn>-<điểm> [thu]
# -> anh/can<căn>-<điểm>-<giờ>{,-n,-s}.webp chỉ có trong nhà (ngoài kính để đen), can<căn>-<điểm>-m.webp mặt nạ (đỏ: nhìn ra ngoài, lục: tán lá).
# Cảnh ngoài là lớp riêng, trình xem tự ghép: python ghep-can.py canh -> anh/nhin-<căn>-<giờ>{,-n}.webp và nhin-...-m.webp (đỏ: trời, lục: nước)
import sys,os,json,numpy as np,cv2
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/../../vat-nang-360/dung');import khu_nhieu as K;from mau import agx
from PIL import Image
RA=os.environ.get('RA',D+'/../site/anh/');cv2.setNumThreads(4)
# ảnh view: file theo giờ, hàng chân trời (0..1), tâm ảnh nằm ở hướng nào (độ), ảnh phủ bao nhiêu độ
VIEW=json.load(open('vw/view.json'))
GIO=dict(ngay=((.93,.98,1.05,3.1),.10,('s1',(1.,.90,.76),4.2)),hoang=((1.,.90,.90,1.25),.42,('s3',(1.,.62,.34),2.7)),dem=((.35,.5,.95,.045),1.,None))
SANG=json.load(open(D+'/sang.json')) if os.path.exists(D+'/sang.json') else {}
def anhview(n,g):
    v=VIEW[n];im=cv2.imread('vw/'+v[g])[...,::-1].astype('f')/255;c=v.get('cat_'+g,v.get('cat',0));return im[:,int(c*im.shape[1]):]
def ngoai(n,g,W,hien=False): # trụ quanh nhà: giữa là ảnh thật, hai mép soi gương, trên dưới kéo dài
    v=VIEW[n];im=anhview(n,g);h,w=im.shape[:2];H=W//2;ro,tam=(200,172) if hien else (v.get('rong_'+g,v['rong']),v.get('tam_'+g,v['tam']));px=w/ro
    az=((np.arange(W)+.5)/W*360-180);az=(az-tam+180)%360-180;u=(az/ro+.5)*w;u=np.abs(u);u=np.where(u>w-1,2*(w-1)-u,u);u=np.clip(u,0,w-1)
    el=90-(np.arange(H)+.5)/H*180;y=v.get('troi_'+g,v['troi'])*h-el*px;y=np.where(y<0,-y*.6,y);y=np.where(y>h-1,2*(h-1)-y,y);y=np.clip(y,0,h-1)
    s=max(1,px/(W/360));
    if s>1.3:im=cv2.resize(im,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA);u=u/s;y=y/s
    o=cv2.remap(im,np.repeat(u[None].astype('f'),H,0),np.repeat(y[:,None].astype('f'),W,1),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return np.clip(o,0,1)
def chay(t,thu):
    n,ten=t.split('-');A=K.doc(f'p360/{"thu" if thu else "c"}{t}.exr');q=96;Q=lambda a:np.ascontiguousarray(np.concatenate([a[:,-q:],a,a[:,:q]],1).astype('f'))
    al=K.loc(Q(A['Denoising Albedo']));no=K.loc(Q(np.stack([A['Denoising Normal.'+c] for c in'XYZ'],-1)))
    O={k:K.loc(Q(A['Combined_'+k]),al,no,True)[:,q:-q] for k in('troi','den','s1','s3')};a=np.repeat(np.clip(A['Combined'][...,3:4],0,1),3,-1);a=np.clip((K.loc(Q(a),al,no,True)[:,q:-q,:1]-.02)/.96,0,1);H,W=a.shape[:2]
    r=np.random.default_rng(1)
    if not thu:
        la=((al[...,1]>al[...,0]*1.08)&(al[...,1]>al[...,2]*1.25)&(al[...,1]>.03))[:,q:-q].astype('f');la=cv2.GaussianBlur(la,(0,0),W/900);mk=np.dstack([1-a[...,0],la,0*la]);Image.fromarray((np.clip(mk,0,1)*255+.5).astype('u1')).resize((4096,2048),Image.LANCZOS).save(f'{RA}can{t}-m.webp',quality=82,method=4)
    for i,(g,(tr,d,s)) in enumerate(GIO.items()):
        if g not in os.environ.get('CHI',g):continue
        x=O['troi']*np.array(tr[:3],'f')*tr[3]+O['den']*np.array((.98,1.,1.08),'f')*d
        if n=='1' and g=='hoang':x=O['troi']*np.array((.66,.78,1.,1.15),'f')[:3]*1.15+O['den']*np.array((1.,.97,.92),'f')*1.05+O['s3']*np.array((1.,.66,.42),'f')*.35;s=None # căn 1: vừa tắt nắng, đèn nhà đã bật
        if s:x=x+O[s[0]]*np.array(s[1],'f')*s[2]
        k=SANG.get(t,[0,0,0])[i]
        if not k: # đo sáng: lấy trung vị phần trong nhà
            l=(x@np.array([.2126,.7152,.0722],'f'))[H//4:3*H//4][a[H//4:3*H//4,:,0]>.9];k=dict(ngay=.44,hoang=.34,dem=.25)[g]/np.median(l);k=np.clip(k,.5,3)
        b=np.empty((H,W,3),'f')
        for y in range(0,H,512):b[y:y+512]=agx(x[y:y+512]*k)
        n_=ngoai(n,g,W,ten=='hien');im=b+n_*(1-a)*(1-b*.6);gl=cv2.GaussianBlur(np.clip(im-.82,0,1),(0,0),W/180);im=im+gl*.35;im=im+r.normal(0,.004,(H,W,1)).astype('f');im=(np.clip(im,0,1)*255+.5).astype('u1');I=Image.fromarray(im)
        if not thu:
            os.makedirs('day',exist_ok=True);I.save(f'day/{t}-{g}.jpg',quality=95);x_=b+(b-cv2.GaussianBlur(b,(0,0),1.3))*.55*a+gl*.35;I=Image.fromarray((np.clip(x_,0,1)*255+.5).astype('u1'))
        if thu:I.save(f'vw/thu{t}-{g}.jpg',quality=90);continue
        W2=5632;J=I.resize((W2,W2//2),Image.LANCZOS) if W!=W2 else I;J.save(f'{RA}can{t}-{g}.webp',quality=80,method=4);I.resize((4096,2048),Image.LANCZOS).save(f'{RA}can{t}-{g}-n.webp',quality=76,method=4);I.resize((1536,768),Image.LANCZOS).save(f'{RA}can{t}-{g}-s.webp',quality=70,method=4)
    print(t,'xong',flush=True)
def canh():
    for n,v in VIEW.items():
        for g in GIO:
            im=anhview(n,g);h,w=im.shape[:2];c=v.get('cat_'+g,v.get('cat',0));m=cv2.imread('lop/'+v['lop'][g]+'-m.png')[...,::-1];m=m[:,int(c*m.shape[1]):]
            for d,W,q in(('',4096,80),('-n',2048,76)):
                x=cv2.resize(im,(W,round(W*h/w)),interpolation=cv2.INTER_AREA if w>W else cv2.INTER_CUBIC);x=x+(x-cv2.GaussianBlur(x,(0,0),1.1))*.35;Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(f'{RA}nhin-{n}-{g}{d}.webp',quality=q,method=4)
            Image.fromarray(cv2.resize(m,(1024,round(1024*h/w)),interpolation=cv2.INTER_AREA)).save(f'{RA}nhin-{n}-{g}-m.webp',quality=80,method=4)
if __name__=='__main__':
    if 'canh' in sys.argv:canh();sys.exit()
    thu='thu' in sys.argv
    for t in sys.argv[1:]:
        if t!='thu':chay(t,thu)
