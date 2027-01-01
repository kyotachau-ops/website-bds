# tách lớp: trời (R) và mặt nước (G) cho từng ảnh thật
import cv2,numpy as np
W=2400
# chân trời (tỉ lệ cao), đa giác nước thô
D={'g6877732':(.295,[[(.66,.47),(.8,.55),(.88,.72),(.86,.97),(.3,.99),(.3,.93),(.52,.84),(.58,.72),(.70,.62)]]),
'g38675170':(.43,[[(.72,.70),(.86,.80),(.99,.90),(.99,.99),(.84,.93),(.66,.79)],[(.62,.50),(.66,.495),(.75,.53),(.72,.54)]]),
'g7999857':(.60,[]),
'g12741813':(.475,[[(.41,.60),(.47,.58),(.50,.67),(.49,.76),(.45,.73),(.43,.66)],[(.52,.80),(.60,.82),(.84,.72),(.80,.63),(.88,.63),(.92,.70),(.85,.84),(.66,.93),(.50,.88)]]),
'g34145391':(.36,[]),'g6613027':(.60,[]),'n1-dem':(.28,[[(.66,.50),(.80,.55),(.88,.70),(.88,.9),(.7,.84),(.55,.78),(.66,.66)]])}
def lam(n,hz,nuoc):
    a=cv2.imread(f'vw/{n}'+('.png' if n[0]=='n' else '.jpg'));H=round(W*a.shape[0]/a.shape[1]);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA);s=cv2.resize(a,(1200,H//2),interpolation=cv2.INTER_AREA);h=H//2
    m=np.full((h,1200),cv2.GC_PR_FGD,'u1');y=int(hz*h);m[:y]=cv2.GC_PR_BGD;m[:int(h*.04)]=cv2.GC_BGD;m[y+int(h*.015):]=cv2.GC_FGD
    # chỗ trời chắc chắn: phẳng, không nét
    e=cv2.Canny(cv2.GaussianBlur(s,(0,0),1.2),25,60);e=cv2.dilate(e,np.ones((3,3)),iterations=2)
    d=np.cumsum(e>0,0)==0;m[(d)&(np.arange(h)[:,None]<y-4)]=cv2.GC_BGD
    b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(s,m,None,b,f,6,cv2.GC_INIT_WITH_MASK);sk=((m==0)|(m==2)).astype('u1')
    # giữ vùng liền với mép trên, lấp lỗ
    _,l=cv2.connectedComponents(sk);sk=(l==l[2,600]).astype('u1')|d.astype('u1')*(np.arange(h)[:,None]<y-4);c=1-sk;_,l,st,_=cv2.connectedComponentsWithStats(c);big=[i for i in range(1,len(st)) if st[i,1]+st[i,3]>=h-2];sk=1-np.isin(l,big).astype('u1')
    sk=cv2.resize(sk.astype('f'),(W,H),interpolation=cv2.INTER_LINEAR);g=a.astype('f')/255;g=cv2.cvtColor(g,cv2.COLOR_BGR2GRAY);B=lambda x,r:cv2.blur(x,(2*r+1,)*2);r=7;mg=B(g,r);mp=B(sk,r);A=(B(g*sk,r)-mg*mp)/(B(g*g,r)-mg*mg+2e-4);bb=mp-A*mg;q=B(A,r)*g+B(bb,r);q=np.clip((q-.25)/.5,0,1)
    wa=np.zeros((h,1200),'u1')
    if nuoc:
        for p in nuoc:cv2.fillPoly(wa,[np.int32([(u*1200,v*h) for u,v in p])],1)
        m=np.where(cv2.dilate(wa,np.ones((25,25)))>0,cv2.GC_PR_BGD,cv2.GC_BGD).astype('u1');m[cv2.erode(wa,np.ones((21,21)))>0]=cv2.GC_PR_FGD;m[cv2.erode(wa,np.ones((45,45)))>0]=cv2.GC_FGD
        b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(s,m,None,b,f,5,cv2.GC_INIT_WITH_MASK);wa=((m==1)|(m==3)).astype('u1');wa=cv2.morphologyEx(wa,cv2.MORPH_OPEN,np.ones((5,5)))
    wa=cv2.resize(cv2.GaussianBlur(wa.astype('f'),(0,0),1.5),(W,H))
    o=np.dstack([0*q,wa,q]);cv2.imwrite(f'lop/{n}-m.png',(o*255).astype('u1'));v=a*.55;v[...,2]+=q*110;v[...,0]+=wa*160;return cv2.resize(np.clip(v,0,255).astype('u1'),(950,950*H//W))
v=[lam(n,*x) for n,x in D.items()];h=max(x.shape[0] for x in v);v=[cv2.copyMakeBorder(x,0,h-x.shape[0],0,0,0) for x in v]
if len(v)%2:v.append(v[0]*0)
cv2.imwrite('x2.jpg',np.vstack([np.hstack(v[i:i+2]) for i in range(0,len(v),2)]))
