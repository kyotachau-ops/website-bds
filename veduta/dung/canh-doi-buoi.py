import cv2,numpy as np
import importlib,os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));can=importlib.import_module("canh-net").can
rd=lambda f:cv2.imread(f)
# ---- nước: lan từ vùng chắc chắn, theo màu và độ phẳng
def nuoc(n,moi,ky=3.2,tx=4.5,cam=()):
    a=rd(f'vw/{n}'+('.png' if n[0]=='n' else '.jpg'));m=rd(f'lop/{n}-m.png').astype('f')/255;H,W=m.shape[:2];s=cv2.resize(a,(1200,H//2),interpolation=cv2.INTER_AREA);h=H//2;L=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype('f');g=L[...,0]
    sd=np.sqrt(np.maximum(0,cv2.blur(g*g,(7,7))-cv2.blur(g,(7,7))**2));o=np.zeros((h,1200),'u1');Lb=cv2.GaussianBlur(L,(0,0),2)
    for x,y in moi:
        X,Y=int(x*1200),int(y*h);p=Lb[max(0,Y-7):Y+8,max(0,X-7):X+8].reshape(-1,3).mean(0);d=np.abs(Lb-p)/np.array([9,4,4],'f')/ky*3;c=((d.max(-1)<3)&(sd<tx)).astype('u1');c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3)));_,l=cv2.connectedComponents(c)
        if l[Y,X]:o|=(l==l[Y,X]).astype('u1')
    o[m[::2,::2,2][:h,:1200]>.3]=0
    for x0,y0,x1,y1 in cam:o[int(y0*h):int(y1*h),int(x0*1200):int(x1*1200)]=0
    o=cv2.morphologyEx(o,cv2.MORPH_CLOSE,np.ones((5,5)));m[...,1]=cv2.resize(cv2.GaussianBlur(o.astype('f'),(0,0),1.4),(W,H));return a,m
V=[]
def luu(n,a,m):
    cv2.imwrite(f'lop/{n}-m.png',(m*255).astype('u1'));H,W=m.shape[:2];v=cv2.resize(a,(W,H)).astype('f')*.55;v[...,2]+=m[...,2]*90;v[...,0]+=m[...,1]*170;V.append(cv2.resize(np.clip(v,0,255).astype('u1'),(800,800*H//W))[:600])
luu('g6877732',*nuoc('g6877732',[(.8,.65),(.62,.75),(.5,.95),(.35,.95),(.72,.9),(.2,.95),(.72,.50),(.25,.35)],4))
a,m=nuoc('g38675170',[],4);H,W=m.shape[:2];po=np.zeros((H,W),'u1')
for q in([(.655,.68),(.74,.70),(.865,.765),(.80,.80),(.66,.845)],[(.80,.83),(.90,.79),(1,.845),(1,1),(.88,.935),(.80,.88)],[(.60,.485),(.72,.475),(.72,.525),(.60,.505)],[(.515,.615),(.56,.615),(.56,.70),(.515,.70)]):cv2.fillPoly(po,[np.int32([(x*W,y*H) for x,y in q])],1)
gg=cv2.GaussianBlur(cv2.cvtColor(cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2LAB).astype('f'),(0,0),2.5);c=((gg[...,0]>72)&(gg[...,2]>124)&(po>0)).astype('u1');c=cv2.morphologyEx(cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((9,9))),cv2.MORPH_CLOSE,np.ones((11,11)));m[...,1]=cv2.GaussianBlur(c.astype('f'),(0,0),2);luu('g38675170',a,m)
luu('g12741813',*nuoc('g12741813',[(.45,.68),(.44,.62),(.62,.85),(.8,.75),(.82,.66),(.52,.80),(.88,.8)],4.5,cam=[(.50,.5,.56,.72)]))
a,m=nuoc('n1-dem',[(.8,.72),(.72,.9),(.4,.97),(.7,.62),(.66,.55),(.3,.95)],3,6);H,W=m.shape[:2];m[int(.07*H):,int(.447*W):int(.485*W),2]=0;luu('n1-dem',a,m)
for n in('g7999857','g34145391','g6613027'):
    m=rd(f'lop/{n}-m.png').astype('f')/255;luu(n,rd(f'vw/{n}.jpg'),m)
# ---- đổi buổi: thành phố giữ nét ảnh gốc, màu theo ảnh đổi buổi; trời lấy trời mới
def phoi(goc,lo,ra,W=4800,r=34,eps=6e-3):
    hi=rd(f'vw/{goc}.jpg');l=rd(f'vw/{lo}.png');M,s=can(l,hi);h0=round(1024*hi.shape[0]/hi.shape[1]);Hh=round(W*hi.shape[0]/hi.shape[1]);p=cv2.warpPerspective(l,M,(1024,h0),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype('f')/255
    ok=cv2.warpPerspective(np.ones(l.shape[:2],'f'),M,(1024,h0),flags=cv2.WARP_INVERSE_MAP);G=cv2.resize(hi,(W,Hh),interpolation=cv2.INTER_AREA).astype('f')/255;g=cv2.resize(G,(1024,h0),interpolation=cv2.INTER_AREA);m=rd(f'lop/{goc}-m.png')[...,2].astype('f')/255;ms=cv2.resize(m,(1024,h0),interpolation=cv2.INTER_AREA);w=(cv2.erode(1-ms,np.ones((5,5)))*ok+1e-4)
    B=lambda x:cv2.GaussianBlur(x,(0,0),r/2);bw=B(w);E=lambda x:B(x*w)/bw;mg=np.stack([E(g[...,i]) for i in range(3)],-1);C=np.zeros((h0,1024,3,3),'f')
    for i in range(3):
        for j in range(3):C[...,i,j]=E(g[...,i]*g[...,j])-mg[...,i]*mg[...,j]
    I=np.linalg.inv(C+np.eye(3,dtype='f')*eps);o=np.empty_like(G);R=lambda x:cv2.resize(x,(W,Hh),interpolation=cv2.INTER_CUBIC)
    wf=w.reshape(-1,1);X=np.c_[g.reshape(-1,3),np.ones(g.shape[0]*g.shape[1],'f')];T=(X*wf).T@X+np.eye(4)*50;gl=np.linalg.solve(T,(X*wf).T@p.reshape(-1,3));tr=np.clip((cv2.GaussianBlur(ok,(0,0),70)-.55)/.42,0,1)*(ok>.99)*np.clip(bw/.12,0,1)
    for c in range(3):
        mp=E(p[...,c]);cv=np.stack([E(g[...,i]*p[...,c])-mg[...,i]*mp for i in range(3)],-1);A=np.einsum('hwij,hwj->hwi',I,cv).astype('f');b=(mp-(A*mg).sum(-1)).astype('f');A=A*tr[...,None]+gl[:3,c].astype('f')*(1-tr[...,None]);b=(b*tr+gl[3,c]*(1-tr)).astype('f');o[...,c]=(R(A)*G).sum(-1)+R(b)
    # trời: xoá nhà khỏi trời mới rồi trải nốt phần ngoài khung
    bad=((cv2.dilate(1-ms,np.ones((23,23)))>.25)|(ok<.99)).astype('u1');cut=int(h0*.5);sk=(np.clip(p,0,1)*255).astype('u1');half=cv2.resize(sk[:cut],(512,cut//2));hb=cv2.resize(bad[:cut],(512,cut//2),interpolation=cv2.INTER_NEAREST);sf=cv2.inpaint(half,hb,9,cv2.INPAINT_TELEA);sf=cv2.resize(cv2.GaussianBlur(sf,(0,0),4),(1024,cut));k=cv2.GaussianBlur(bad[:cut].astype('f'),(0,0),4)[...,None];k=np.clip(k*1.6,0,1);ro=np.clip((1-cv2.GaussianBlur(ok,(0,0),45)[:cut,:,None])*2.2,0,1);sf=cv2.GaussianBlur(sf,(0,0),14)*(ro[...,0:1]>.02)+sf*(ro[...,0:1]<=.02);k=np.maximum(k,ro);sky=p.copy();sky[:cut]=p[:cut]*(1-k)+sf.astype('f')/255*k
    mm=R(cv2.resize(m,(W//2,Hh//2)))[...,None]
    if goc=='g6877732': # bớt sương: tối sâu hơn, trời đậm hơn
        l=o.mean(-1,keepdims=True);o=np.clip((o-.13)/.80,0,1)**1.22;o=o*np.array([1.10,.98,.93],'f')*(1-l)+o*l;sky=np.clip((sky-.06)/.96,0,1)**1.5
    o=o*(1-mm)+R(sky)*mm+(np.random.default_rng(1).normal(0,.006,(Hh,W,1)).astype('f'));cv2.imwrite(f'vw/{ra}.png',(np.clip(o,0,1)*255+.5).astype('u1'));v=cv2.imread(f'vw/{ra}.png');V.append(cv2.resize(v,(800,800*Hh//W))[:600]);V.append(v[int(Hh*.12):int(Hh*.12)+600,int(W*(.40 if goc[1]=='6' else .08)):][:,:800])
phoi('g6877732','6877732-hoang','n1-hoang');phoi('g38675170','38675170-ngay','n2-ngay')
def xanh(goc='g38675170',ra='n2-dem',W=4800): # giờ xanh: trời còn chút lửa ở chân mây, nhà lên đèn theo ô cửa thật
    hi=rd(f'vw/{goc}.jpg');Hh=round(W*hi.shape[0]/hi.shape[1]);G=(cv2.resize(hi,(W,Hh),interpolation=cv2.INTER_AREA).astype('f')/255)**2.2;m=cv2.resize(rd(f'lop/{goc}-m.png').astype('f')/255,(W,Hh));sk=m[...,2:3];wa=m[...,1:2];l=G@np.array([.11,.59,.30],'f')
    yy=(np.arange(Hh)/Hh)[:,None,None].astype('f');hz=np.exp(-((yy-.425)/.055)**2);T=np.array([.62,.34,.20],'f');sky=G*.10+l[...,None]*T*.30;sky=sky+G*np.array([.25,.42,.60],'f')*hz*.34
    city=l[...,None]**.9*np.array([.44,.27,.17],'f')*.55;city=city+np.array([.040,.022,.014],'f')*np.clip(1-(yy-.43)/.22,0,1)*.9;wt=l[...,None]*np.array([.55,.34,.24],'f')*.42
    o=city*(1-wa)+wt*wa;o=o*(1-sk)+sky*sk
    # đèn: bám vào cấu trúc mặt dựng thật (chỗ sáng cục bộ), mật độ giảm dần theo cây xanh và sông
    r=np.random.default_rng(7);lp=l**.45;d=lp-cv2.GaussianBlur(lp,(0,0),5);tx=cv2.GaussianBlur(np.abs(d),(0,0),16);green=cv2.GaussianBlur((G[...,1]>G[...,2]*1.06).astype('f'),(0,0),8);ok=(1-sk[...,0])*(1-wa[...,0]);far=np.clip(((yy[...,0]-.44)/.5),0.05,1)
    L=np.zeros_like(o)
    n=150000;y=r.integers(int(.435*Hh),Hh-3,n);x=r.integers(3,W-3,n);pk=d[y,x]*9+tx[y,x]*16;keep=(r.random(n)<np.clip(pk-.55,0,.55)*(1-.7*green[y,x]))&(ok[y,x]>.95);y=y[keep];x=x[keep];col=np.array([[.30,.62,1.],[.42,.72,1.],[.62,.84,1.],[.95,.95,1.]],'f')[r.choice(4,len(y),p=[.42,.33,.17,.08])];pw=(r.gamma(1.3,.55,len(y))*.9).astype('f')
    for (a,b,c,p) in zip(y,x,col,pw):
        f=far[a,0];h_=1+int(f*5);w_=2+int(f*5+r.integers(0,2));L[a:a+h_,b:b+w_]+=c*p*(.55 if f<.3 else .42)
    L=L*np.clip(l[...,None]**.45*2.2,.25,1.3);print('đèn',len(y));o=o+L+cv2.GaussianBlur(L,(0,0),1.6)*.5+cv2.GaussianBlur(L,(0,0),14)*.45+cv2.GaussianBlur(L,(0,0),60)*.9*(1-sk)
    o=1-np.exp(-o*3.0);o=np.clip(o,0,1)**(1/2.2)+r.normal(0,.006,(Hh,W,1)).astype('f');v=(np.clip(o,0,1)*255+.5).astype('u1');cv2.imwrite(f'vw/{ra}.png',v);V.append(cv2.resize(v,(800,800*Hh//W),interpolation=cv2.INTER_AREA));V.append(v[int(Hh*.5):int(Hh*.5)+600,int(W*.3):][:,:800])
xanh()
V=V[1:2]+V[7:]
V=[cv2.copyMakeBorder(x,0,600-x.shape[0],0,0,0) for x in V]
while len(V)%3:V.append(V[0]*0)
cv2.imwrite('x2.jpg',np.vstack([np.hstack(V[i:i+3]) for i in range(0,len(V),3)]))
