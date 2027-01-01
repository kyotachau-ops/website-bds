# Ghép toà nhà vào ảnh chụp thật: python ghep-toa.py <a|b> <rộng đã render> [thu|gan]
# -> anh/toa-<a|b>-<giờ>{,-n}.webp là cả khung, toa-...-m.webp là mặt nạ (đỏ: trời, lục: nước); thêm 'gan' -> ...-gan{,-n} (khung toà nhà, đèn tắt) và ...-den{,-n} (đèn sáng). Chạy cả khung trước, 'gan' sau.
import sys,os,numpy as np,cv2;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/../../vat-nang-360/dung');import khu_nhieu as K;from mau import agx
from PIL import Image
k,WR=sys.argv[1],int(sys.argv[2]);thu='thu' in sys.argv;gan='gan' in sys.argv;W=WR;H=W*9//16;KX,KY,W0,H0=(.5,0,W,H) if gan else (0,0,W,H);W,H=(round(W*.2),round(H*.88)) if gan else (W,H);RA=os.environ.get('RA',D+'/../site/anh/')
NEN={'a':dict(goc='vw/n1-ngay.png',ngay='vw/n1-ngay.png',hoang='vw/n1-hoang.png',dem='vw/n1-dem.png',o=(0,.100,1.),ro=1,m=('g6877732','g6877732','n1-dem')),   # o: mép trái, mép trên (theo cạnh ảnh), bề rộng
     'b':dict(goc='vw/g38675170.jpg',ngay='vw/n2-ngay.png',hoang='vw/g38675170.jpg',dem='vw/g6613027.jpg',o=(0,.2196,.8333),o_dem=(0,.13,1.),ro=1,m=('g38675170','g38675170','g6613027'))}[k]
def doc(f,g=''):
    a=cv2.imread(f)[...,::-1].astype('f')/255;h,w=a.shape[:2];x,y,r=NEN.get('o_'+g,NEN['o']);x0,y0=x*w,y*h;s=r*w;M=np.array([[s/W0,0,x0+s*KX],[0,s/W0,y0]],'f')
    if s/W0>1.3:q=s/W0;a=cv2.resize(a,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA);M=M/q
    return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
def nen(g):
    a=doc(NEN[g],g);o=doc(NEN['goc'])
    if NEN[g]!=NEN['goc'] and 'ro' not in NEN: # ảnh đổi buổi có nét thấp hơn: trả lại chi tiết từ ảnh gốc
        s=W0/1024*1.1;l=o.mean(-1,keepdims=True);b=cv2.GaussianBlur(l,(0,0),s)[...,None];a=a*np.clip((l+.06)/(b+.06),.6,1.6)**(.45 if g!='dem' else .3)
    return np.clip(a,0,1)
A=K.doc(f'toa/{k}{WR}{"g" if gan else ""}.exr');f=lambda a:np.ascontiguousarray(a.astype('f'));al=K.loc(f(A['Denoising Albedo']));no=K.loc(f(np.stack([A['Denoising Normal.'+c] for c in'XYZ'],-1)))
O={g:K.loc(f(A['Combined_'+g]),al,no,True) for g in('troi','den','san','s1','s3')};a=np.clip(A['Combined'][...,3:4].astype('f'),0,1)
GIO=dict(ngay=((.95,.98,1.02,1.55),.05,.05,('s1',(1.,.92,.80),2.7)),hoang=((1.,.80,.70,.72),2.0,.9,('s3',(1.,.58,.30),3.2)),dem=((.30,.45,.85,.16 if k=='a' else .3),3.4,2.6,None))
if k=='a':GIO['hoang']=((.62,.72,.95,.46),3.0,1.7,('s3',(1.,.62,.36),.75)) # mặt A là lúc vừa tắt nắng
r=np.random.default_rng(2);Z=cv2.imread
def matna(ten,g): # mặt nạ của ảnh thật, kéo về đúng khung
    m=cv2.imread('lop/'+ten+'-m.png')[...,::-1].astype('f')/255;h,w=m.shape[:2];x,y,r_=NEN.get('o_'+g,NEN['o']);q=r_*w/W0;return cv2.warpAffine(m,np.array([[q,0,x*w+q*KX*W0],[0,q,y*h]],'f'),(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
CHI=os.environ.get('CHI') # CHI=hoang: chỉ làm một buổi
for i,(g,(t,d,sn,s)) in enumerate(GIO.items()):
    if CHI and g!=CHI:continue
    if not gan and not thu:Image.fromarray((np.clip(matna(NEN['m'][i],g)*(1-cv2.dilate(a,np.ones((5,5)))[...,None]),0,1)*255+.5).astype('u1')).resize((1280,720),Image.LANCZOS).save(f'{RA}toa-{k}-{g}-m.webp',quality=82,method=4)
    N=nen(g);yy=(np.arange(H)/H0)[:,None,None]
    for ten,kd in((('-gan',.0),('-den',1.)) if gan else (('',.0),('-den',1.)) if thu else (('',.0),)):
        x=O['troi']*np.array(t[:3],'f')*t[3]+O['san']*np.array((1.,.95,.92),'f')*sn+O['den']*np.array((1.,1.02,1.08),'f')*d*max(kd,.0)
        if s:x=x+O[s[0]]*np.array(s[1],'f')*s[2]
        x=x/np.maximum(a,.02)*(a>.004);b=agx(x)
        hz=dict(ngay=(.80,.84,.86),hoang=(.86,.60,.44) if k=='b' else (.42,.44,.50),dem=(.05,.07,.13))[g];hq=dict(ngay=.045,hoang=.075,dem=.02)[g];b=b*(1-hq)+np.array(hz,'f')*hq   # chút sương cho cùng không khí với ảnh
        im=b*a+N*(1-a);gl=cv2.GaussianBlur(np.clip(im-.78,0,1),(0,0),W0/220);im=im+gl*(.5 if g!='ngay' else .2);im=im+r.normal(0,.006,(H,W,1)).astype('f')
        v=1-.16*np.clip((yy-.72)/.28,0,1)**1.4;im=np.clip(im*v,0,1);I=Image.fromarray((im*255+.5).astype('u1'))
        if thu:I.save(f'toa/thu-{k}-{g}{ten}.jpg',quality=92)
        elif not gan:I.save(f'{RA}toa-{k}-{g}.webp',quality=84,method=4);I.resize((1920,1080),Image.LANCZOS).save(f'{RA}toa-{k}-{g}-n.webp',quality=78,method=4);I.save(f'toa/khung-{k}-{g}.png')
        else:
            if not kd:   # viền hoà vào ảnh cả khung cho khỏi thấy mép
                c=Image.open(f'toa/khung-{k}-{g}.png');w,h=c.size;c=np.asarray(c.crop((round(w*.5),0,round(w*.7),round(h*.88))).resize((W,H),Image.BICUBIC)).astype('f')/255;x_=np.arange(W)[None,:,None];y_=np.arange(H)[:,None,None];e=np.clip(np.minimum(np.minimum(x_,W-1-x_),H-1-y_)/90.,0,1);im=c+(im-c)*e;I=Image.fromarray((im*255+.5).astype('u1'))
            I.save(f'{RA}toa-{k}-{g}{ten}.webp',quality=80,method=4);I.resize((W//2,H//2),Image.LANCZOS).save(f'{RA}toa-{k}-{g}{ten}-n.webp',quality=78,method=4)
print(k,'xong')
