import json,math,numpy as np,cv2,random,gzip,base64,heapq
random.seed(5);rng=np.random.default_rng(5)
import os;D=os.path.dirname(os.path.abspath(__file__))+'/../../site/tep/'
R=json.load(open('city/raw.json'));m=np.load('city/mask.npz');nuoc,duong,xanh=m['nuoc'],m['duong'],m['xanh'];N=4096;W=6400;S=N/W
P=lambda r:np.round((np.asarray(r)+W/2)*S*16).astype('i4')
# ---- bỏ nhà nằm trong lòng đường (dữ liệu nhà cũ hơn dữ liệu đường)
ld=np.zeros((8192,8192),'u1');qd=8192/W
for w,br,gg in R['to']:
    if not br: cv2.polylines(ld,[np.round((np.array(gg)+W/2)*qd*16).astype('i4')],False,255,max(1,round((w-1)*qd)),cv2.LINE_8,4)
def tren(p):
    p=np.asarray(p,'f');c=p.mean(0);n=max(2,int(max(np.ptp(p[:,0]),np.ptp(p[:,1]))/2));q=[c]+[a+(b-a)*t for a,b in zip(p,np.roll(p,-1,0)) for t in np.linspace(0,1,n,endpoint=False)]
    q=np.round((np.array(q)+W/2)*qd).astype(int);q=q[(q>=0).all(1)&(q<8192).all(1)];return len(q) and (ld[q[:,1],q[:,0]]>0).mean()
def goc(n):
    x,z,a,b,r=n[:5];c,s=math.cos(r),math.sin(r);return [(x+u*a/2*c+v*b/2*s,z-u*a/2*s+v*b/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
n0,l0=len(R['nho']),len(R['lon']);R['nho']=[n for n in R['nho'] if tren(goc(n))<.12];R['lon']=[l for l in R['lon'] if tren(l['g'])<.25]
print('bỏ nhà trên đường',n0-len(R['nho']),l0-len(R['lon']))
nha=np.zeros((N,N),'u1')
for n in R['nho']: cv2.fillPoly(nha,[P(cv2.boxPoints(((n[0],n[1]),(n[2],n[3]),math.degrees(n[4]))))],255,cv2.LINE_AA,4)
for l in R['lon']: cv2.fillPoly(nha,[P(l['g'])],255,cv2.LINE_AA,4)
# đất trống: xa nhà, xa đường lớn -> cỏ
gan=cv2.GaussianBlur(((nha>60)|(duong>200)).astype('f'),(0,0),16)
yy,xx=np.mgrid[0:N,0:N];rad=np.hypot(xx-N/2,yy-N/2)/S
trong=np.clip((.16-gan)/.08,0,1)*np.clip((3000-rad)/200,0,1)
g=np.maximum(xanh/255.,trong*.85);
nz=cv2.resize(rng.random((160,160)).astype('f'),(N,N),interpolation=cv2.INTER_CUBIC);g=np.where(rad>3000,np.maximum(g,np.clip(nz*1.6-.6,0,.8)),g)
# nền dự án
cv2.rectangle(duong,(int((-84+W/2)*S),int((-70+W/2)*S)),(int((84+W/2)*S),int((70+W/2)*S)),0,-1);c0=(slice(int((-112+W/2)*S),int((112+W/2)*S)),)*2;g[c0]=1
px0,pz0,pz1=[int((v+W/2)*S) for v in(-4,60,128)];cv2.rectangle(duong,(px0,pz0),(int((4+W/2)*S),pz1),255,-1)
ao=np.clip(cv2.GaussianBlur(nha.astype('f'),(0,0),1.6*S)/255*.75+cv2.GaussianBlur(nha.astype('f'),(0,0),6*S)/255*.55,0,1);ao[c0]=0
cv2.imwrite(D+'bong.webp',cv2.resize((ao*255).astype('u1'),(2560,2560),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,60])
im=np.dstack([np.clip(g*255,0,255).astype('u1'),duong,nuoc])  # BGR: xanh,đường,nước
im[nuoc>128,1]=0
cv2.imwrite(D+'dat.webp',cv2.resize(im,(3072,3072),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,62])
# ---- cầu: độ cao theo khoảng cách tới đầu cầu
K=lambda p:(round(p[0]),round(p[1]))
E={}
for i,c in enumerate(R['cau']):
    L=sum(math.dist(a,b) for a,b in zip(c['g'],c['g'][1:]));c['L']=L;E.setdefault(K(c['g'][0]),[]).append((i,0));E.setdefault(K(c['g'][-1]),[]).append((i,1))
comp=list(range(len(R['cau'])))
def f(i):
    while comp[i]!=i:i=comp[i]
    return i
for v in E.values():
    for a in v[1:]: comp[f(a[0])]=f(v[0][0])
dist={k:(0 if len(v)==1 else 1e9) for k,v in E.items()};q=[(d,k) for k,d in dist.items() if d==0];heapq.heapify(q)
while q:
    d,k=heapq.heappop(q)
    if d>dist[k]:continue
    for i,e in E[k]:
        c=R['cau'][i];o=K(c['g'][-1 if e==0 else 0])
        if d+c['L']<dist[o]: dist[o]=d+c['L'];heapq.heappush(q,(dist[o],o))
tong={}
for i,c in enumerate(R['cau']): tong[f(i)]=tong.get(f(i),0)+c['L']
CAU=[]
for i,c in enumerate(R['cau']):
    if c['L']<18:continue
    H=15 if tong[f(i)]>380 else 6.5 if tong[f(i)]>90 else 2.5;H+=max(0,c['l']-1)*3
    a,b=dist[K(c['g'][0])],dist[K(c['g'][-1])];pts=[];s=0
    for p,qq in zip(c['g'],c['g'][1:]):
        n=max(1,int(math.dist(p,qq)/25));
        for j in range(n): pts.append((p[0]+(qq[0]-p[0])*j/n,p[1]+(qq[1]-p[1])*j/n,s+math.dist(p,qq)*j/n))
        s+=math.dist(p,qq)
    pts.append((*c['g'][-1],s));o=[]
    for x,z,t in pts:
        d=min(a+t,b+s-t);u=min(1,d/(170 if H>8 else 60));o.append((x,(u*u*(3-2*u))*H+.25,z))
    CAU.append((c['w'],o));
    if 'Ba Son' in (c['n'] or '') or 'Thủ Thiêm' in (c['n'] or ''): print(c['n'],c['h'],round(c['w']),[tuple(round(v) for v in p) for p in (o[0],o[len(o)//2],o[-1])])
# ---- nhà lớn: chọn mặt tiền
LOP=dict(n0=0,n1=1,n2=2,n3=3,n4=4,n5=5,n6=6,n7=7,n8=8,n9=9,t0=10,t1=11,t2=12,t3=13,t4=14,t5=15,t6=16,t7=17)
LON=[];ten={}
for l in R['lon']:
    p=np.array(l['g']);c=p.mean(0);d=math.hypot(*c);h=l['h'];q1=c[0]<-1150 and c[1]>-350
    pp=cv2.approxPolyDP(np.float32(p).reshape(-1,1,2),.7,True).reshape(-1,2)
    if len(pp)<3:continue
    if h>200: s=14 if 0 else 16
    elif h>24 and q1: s=random.choice([10,12,13,14,14,16,16,17])
    elif h>45: s=random.choice([15,17,17,8,17,15])
    elif h>24: s=random.choice([15,17,8,14,16])
    elif q1: s=random.choice([11,11,9,16,14,7])
    else: s=random.choice([9,8,11,16,7,17])
    if np.dot(pp[:,0],np.roll(pp[:,1],-1))-np.dot(pp[:,1],np.roll(pp[:,0],-1))<0: pp=pp[::-1]
    if np.abs(pp).max()>3270:continue
    LON.append((h,l['m'],s,random.randrange(256),pp));
    if l['n'] and h>100: print(l['n'],round(c[0]),round(c[1]),h)
# ---- cây
rong=(np.maximum.reduce([nha,duong,nuoc])<40);lv=cv2.erode(rong.astype('u1'),np.ones((5,5),'u1'));CAY=[]
def ok(x,z): 
    i,j=int((x+W/2)*S),int((z+W/2)*S);return 0<=i<N and 0<=j<N and lv[j,i]
def day(x,z): return not(abs(x)<82 and abs(z)<68)
thu=0
while thu<160000 and len(CAY)<5200:
    thu+=1;r=1750*random.random()**.8*(.25+.75*random.random());a=random.random()*6.283;x,z=r*math.cos(a),r*math.sin(a)
    i,j=int((x+W/2)*S),int((z+W/2)*S);pr=xanh[j,i]/255*.75+trong[j,i]*.30
    if random.random()<pr*(.35+nz[j,i]) and ok(x,z) and day(x,z): CAY.append((x,z,random.uniform(5,12),random.choice([0,0,1,1,2,3,3])))
for w,br,gg in R['to']:
    if br or w<9:continue
    off=w/2+2.6;s=0
    for a,b in zip(gg,gg[1:]):
        L=math.dist(a,b);
        if L<1:continue
        dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L;t=-s%13
        while t<L:
            for sd in(-1,1):
                x,z=a[0]+dx*t-dz*off*sd,a[1]+dz*t+dx*off*sd;r=math.hypot(x,z)
                if r<1700 and random.random()<.72 and ok(x,z) and day(x,z): CAY.append((x+random.uniform(-1,1),z+random.uniform(-1,1),random.uniform(6,10.5),random.choice([0,1,1,2])))
            t+=13
        s+=L
print('cây',len(CAY),'lớn',len(LON),'cầu',len(CAU))
# ---- đóng gói
B={}
def put(k,a): B[k]=[a.dtype.str,base64.b64encode(a.tobytes()).decode(),len(a)]
no=np.array(R['nho']);put('nho',np.round(np.stack([no[:,0]*10,no[:,1]*10,no[:,2]*50,no[:,3]*50,((no[:,4]+math.pi)%(2*math.pi)-math.pi)*10000,no[:,5]*50,no[:,6]],1)).astype('<i2').ravel())
h=[];v=[]
for a,mn,s,rr,pp in LON: h+=[round(a*10),round(mn*10),s,rr,len(pp)];v+=np.round(pp*10).astype(int).ravel().tolist()
put('lonH',np.array(h,'<i2'));put('lonV',np.array(v,'<i2'))
h=[];v=[]
for w,o in CAU: h+=[round(w*10),len(o)];v+=np.round(np.array(o)*10).astype(int).ravel().tolist()
put('cauH',np.array(h,'<i2'));put('cauV',np.array(v,'<i2'))
c=np.array(CAY);put('cay',np.round(np.stack([c[:,0]*10,c[:,1]*10,c[:,2]*100,c[:,3]],1)).astype('<i2').ravel())
h=[];v=[]
for w,br,gg in R['to']:
    if br: continue
    pp=cv2.approxPolyDP(np.float32(gg).reshape(-1,1,2),.8,False).reshape(-1,2);pp=pp[np.abs(pp).max(1)<3270]
    if len(pp)<2:continue
    h+=[round(w*10),len(pp)];v+=np.round(pp*10).astype(int).ravel().tolist()
put('toH',np.array(h,'<i2'));put('toV',np.array(v,'<i2'))
z=base64.b64encode(gzip.compress(json.dumps(B).encode(),9)).decode();json.dump(dict(gz=z),open(D+'thanh-pho.json','w'))
print('MB',len(z)/1e6)
# ---- ảnh mặt tiền
L=json.load(open('mt/lop.json'));T=[]
MO=dict(n1=[(0,295,330,345)],n2=[(0,395,512,440)],n3=[(0,415,512,465)],n4=[(0,400,512,455)],n9=[(210,440,512,512)],n0=[(0,340,512,385),(440,275,512,330)])
for k in L:
    t=cv2.imread(f'mt/{k}.png')
    for x0,y0,x1,y1 in MO.get(k,[]): t[y0:y1,x0:x1]=cv2.GaussianBlur(t[y0:y1,x0:x1],(0,0),5)
    if k=='t2': h=cv2.cvtColor(t,cv2.COLOR_BGR2HSV).astype('f');h[...,1]*=.55;t=cv2.cvtColor(np.clip(h,0,255).astype('u1'),cv2.COLOR_HSV2BGR)
    T.append(t)
def ph(f,q=205):
    t=cv2.resize(cv2.imread(f'ptex/{f}_d.jpg'),(512,512),interpolation=cv2.INTER_AREA).astype('f');lo=cv2.GaussianBlur(np.pad(t,((256,256),(256,256),(0,0)),mode='wrap'),(0,0),90)[256:768,256:768].mean(2);t*=(lo.mean()/lo)[...,None];return np.clip(t/t.mean()*q,0,255).astype('u1')
T+=[ph('plastered_wall'),ph('corrugated_iron_02',200),ph('gravel_concrete',185),ph('clay_roof_tiles_02',120)]
while len(T)<24:T.append(T[-1])
cv2.imwrite(D+'mat-tien.webp',np.vstack([np.hstack(T[i:i+4]) for i in range(0,24,4)]),[cv2.IMWRITE_WEBP_QUALITY,80])
for f,o in(('leafy_grass','co-d'),('asphalt_04','nhua-d'),('concrete_pavers_03' if 0 else 'gravel_concrete','nen-d')): 
    t=ph(f,150 if f!='leafy_grass' else 120);cv2.imwrite(D+o+'.webp',t,[cv2.IMWRITE_WEBP_QUALITY,80])

G=[('ts',1.2),('ja',2.5),('i1',1.2),('i2',1.2),('dua',.95),('co2',1.5),('i3',1.2),('co1',1.1)];C=[]
for k,q in G:
    a=cv2.imread(f'city/cay_{k}.png',-1).astype('f');al=a[...,3:]/255;c=a[...,:3]*q;mk=(al>.5).astype('f');w=cv2.GaussianBlur(mk,(0,0),12)[...,None]+1e-4;nen=cv2.GaussianBlur(c*mk,(0,0),12)/w
    if k=='ja' or k=='ts': c=c*np.array([.8,1,1.1]) ;nen=nen*np.array([.8,1,1.1])
    c=c*mk+np.where(w>.01,nen,(60,95,75))*(1-mk);a=np.dstack([np.clip(c,0,255),a[...,3]]).astype('u1');a[:3]=a[...,:][:3]*0;C.append(a)
cv2.imwrite(D+'cay.webp',np.vstack([np.hstack(C[:4]),np.hstack(C[4:])]),[cv2.IMWRITE_WEBP_QUALITY,82])
