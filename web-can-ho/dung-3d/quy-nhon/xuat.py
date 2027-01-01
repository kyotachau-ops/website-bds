# Địa hình, biển, đường, nhà, tuyến xe quanh dự án -> site/tep/qn.json, qn-dat.webp, qn-xa.webp, qn-xe.json
# Hệ mô hình: gốc giữa toà nhà, x theo phố Tây Sơn (phương vị 137 độ), z âm nhìn ra biển (47 độ), mét.
import json,math,sys,os,gzip,base64,heapq,numpy as np,cv2
D=sys.argv[1];rs=np.random.RandomState(4)
LA0,LO0=13.74846,109.21284;KX=math.cos(math.radians(LA0))*111320;KY=110574
s,c=math.sin(math.radians(137)),math.cos(math.radians(137));us,uc=math.sin(math.radians(47)),math.cos(math.radians(47));OX,OZ=-42,-53
def P(lo,la):
    E=(np.asarray(lo)-LO0)*KX;N=(np.asarray(la)-LA0)*KY;return np.stack([E*s+N*c+OX,-(E*us+N*uc)+OZ],-1)
def nguoc(x,z):
    x=np.asarray(x)-OX;z=np.asarray(z)-OZ;return (x*s-z*us)/KX+LO0,(x*c-z*uc)/KY+LA0
def geo(f):
    for l in open(f):
        d=json.loads(l);yield d,(d['g'] if isinstance(d['g'],dict) else json.loads(d['g']))
RONG=dict(trunk=15,primary=15,secondary=11,tertiary=9,residential=5.5,unclassified=6,living_street=4.5,service=3.5,footway=1.8,pedestrian=5,path=1.5,steps=1.5)
HANG=dict(trunk=4,primary=4,secondary=3,tertiary=2,unclassified=1,residential=0)
duong=[(d,P(*np.array(g['coordinates'])[:,:2].T)) for d,g in geo('duong.json') if g['type']=='LineString' and d['cl'] in RONG and not d['ham']]
rong=lambda d:RONG[d['cl']]*(.62 if d['mot'] and RONG[d['cl']]>10 else 1)
# địa hình
z=np.load('dem.npz');n=2**int(z['z']);G=384;xs=np.linspace(-7000,7000,G);X,Z=np.meshgrid(xs,xs);lo,la=nguoc(X,Z)
T=cv2.remap(cv2.GaussianBlur(z['h'],(0,0),1),((lo+180)/360*n-z['x0']).astype('f')*256,((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-z['y0']).astype('f')*256,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def ve(W,N): # biển, bãi cát, cây xanh, đường
    S=N/W;px=lambda r:np.round((np.asarray(r)+W/2)*S*16).astype('i4');m={k:np.zeros((N,N),'u1') for k in('bien','cat','xanh','duong')}
    def do(k,g):
        for p in([g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []):
            t=np.zeros((N,N),'u1');cv2.fillPoly(t,[px(np.clip(P(*np.array(r)[:,:2].T),-60000,60000)) for r in p],255,cv2.LINE_AA,4);np.maximum(m[k],t,out=m[k])
    for d,g in geo('nuoc.json'):do('bien',g)
    for d,g in geo('dat.json'):
        if d['cl'] in('sand','beach'):do('cat',g)
        if d['cl'] in('wood','forest','scrub','grass'):do('xanh',g)
    for d,g in geo('dung.json'):
        if d['cl'] in('grass','park','garden','cemetery','farmland','allotments'):do('xanh',g)
    for d,p in duong:cv2.polylines(m['duong'],[px(p)],False,255 if d['cl'] not in('footway','path','steps','pedestrian') else 90,max(1,round(rong(d)*S)),cv2.LINE_AA,4)
    return m
gan=ve(6400,4096);xa=ve(14000,1024)
v=np.full((1024,1024),1,'u1');t=cv2.resize(T,(1024,1024));xa['bien'][(t<.6)&(cv2.erode((t<.6).astype('u1'),np.ones((9,9)))>0)]=255
doi=cv2.GaussianBlur(np.clip((t-14)*12,0,255).astype('u1'),(0,0),1.5);xa['xanh']=np.maximum(xa['xanh'],doi)
def luu(m,f,q):
    r=np.maximum(m['bien'].astype(int),np.where(m['cat']>100,130,0)).astype('u1');cv2.imwrite(D+f,np.dstack([m['xanh'],m['duong'],cv2.GaussianBlur(r,(0,0),1)]),[cv2.IMWRITE_WEBP_QUALITY,q])
xa['duong']=np.clip(cv2.distanceTransform((xa['bien']>127).astype('u1'),cv2.DIST_L2,5)*14000/1024/1500*255,0,255).astype('u1') # bản xa: kênh này là quãng cách bờ, 0..1500 m
luu(gan,'qn-dat.webp',72);luu(xa,'qn-xa.webp',80)
# cao độ: phố bằng phẳng ở 0, đồi giữ nguyên, thoải xuống mặt biển -3.2
bien=xa['bien']>127;cach=cv2.distanceTransform((~bien).astype('u1'),cv2.DIST_L2,5)*14000/1024
f=lambda a:cv2.remap(a.astype('f'),((X+7000)/14000*1024).astype('f'),((Z+7000)/14000*1024).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
ca=f(cach);mm=np.clip((T-11)/16,0,1);H=mm*mm*(3-2*mm)*(T-7);b=np.clip(ca/75,0,1);H=H*np.clip(ca/60,0,1)+-3.2*(1-b*b*(3-2*b));H[f(bien.astype('f'))>.5]=-3.2
H[np.hypot(X,Z)<260]=0
def cao(x,z):
    if np.size(x)>9000:return np.concatenate([cao(a,b) for a,b in zip(np.array_split(x,np.size(x)//9000+1),np.array_split(z,np.size(x)//9000+1))])
    return cv2.remap(H.astype('f'),((np.atleast_1d(x)+7000)/14000*(G-1)).astype('f')[None],((np.atleast_1d(z)+7000)/14000*(G-1)).astype('f')[None],cv2.INTER_LINEAR)[0]
# nhà: mặt bằng thật, chiều cao ước theo cỡ nhà trừ khi bản đồ có ghi
nha=[];bo=[]
db=cv2.distanceTransform((gan['bien']<127).astype('u1'),cv2.DIST_L2,5)*6400/4096;o=lambda a,p:a[int(np.clip((p[1]+3200)*.64,0,4095)),int(np.clip((p[0]+3200)*.64,0,4095))]
DEN=np.zeros((4096,4096),'u1')
for l in open('ov.json'):
    e=json.loads(l);g=e['g'] if isinstance(e['g'],dict) else json.loads(e['g'])
    for p in([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
        r=P(*np.array(p[0])[:,:2].T).astype('f')
        if np.abs(r).max()>3150:continue
        (x,y),(w,h),a=cv2.minAreaRect(r);dt=cv2.contourArea(r)
        if dt<18 or(-40<x<76 and -46<y<52) or o(gan['bien'],(x,y))>127:continue
        dy=min(1,dt/(w*h+1)/.92);w*=dy**.5;h*=dy**.5
        db_=o(db,(x,y));u=rs.rand()
        hh=float(e['height'] or 0) or (e['num_floors'] or 0)*3.4
        ganda=math.hypot(x-13,y)<520
        if not hh:hh=[4.2,7,7.4,10.4,10.8,13.8][int(u*(4.6 if ganda else 6))] if dt<260 else (7+u*8 if ganda else 28+u*22 if u>.8 and db_<420 and 380<dt<1500 else 8+u*13) if dt<1500 else 7+u*8
        if hh>200 or dt>9000:hh=9
        cx,cy=x,y
        # mặt tiền quay ra đường gần nhất
        th=math.radians(a);nho=dt<330;nha.append((x,y,w,h,th,hh,1 if nho else 0,float(cao(x,y)[0])))
A=np.array(nha);v=np.array([[round(x*10),round(y*10),round(min(w,600)*50),round(min(h,600)*50),round(th*1e4),round(hh*50),k,round(yy*20)] for x,y,w,h,th,hh,k,yy in nha])
for x,y,w,h,th,*_ in nha:cv2.fillPoly(DEN,[np.int32((cv2.boxPoints(((x,y),(w+5,h+5),math.degrees(th)))+3200)*.64)],1)
# cây: rừng trên đồi, cây phố, dừa ven biển
cay=[]
def them(x,z,c,k):cay.append((x,z,c,k))
S_=26000;xx=rs.uniform(-2300,2300,S_*4);zz=rs.uniform(-2300,2600,S_*4);hh=cao(xx,zz);dem=0
for x,z_,h in zip(xx,zz,hh):
    if h>4 and o(gan['bien'],(x,z_))<60 and o(gan['duong'],(x,z_))<60 and not o(DEN,(x,z_)) and rs.rand()<min(1,900/(math.hypot(x,z_)+200)):them(x,z_,rs.uniform(7,14),[0,2,3,2][rs.randint(4)]);dem+=1
print('cây rừng',dem)
for d,p in duong:
    if RONG[d['cl']]<5:continue
    w=rong(d)/2+2;L=np.hypot(*np.diff(p,axis=0).T)
    for a,b_,l in zip(p,p[1:],L):
        if l<3 or np.abs(a).max()>1900:continue
        u=(b_-a)/l;q=rs.uniform(0,9)
        while q<l:
            for e in(-1,1):
                m=a+u*q+np.array([-u[1],u[0]])*w*e
                if rs.rand()<(.75 if w>5 else .28) and o(gan['duong'],m)<60 and not o(DEN,m) and o(gan['bien'],m)<20 and not(-46<m[0]<74 and -50<m[1]<46):them(m[0],m[1],rs.uniform(5.5,10),[0,2,3,0,4][rs.randint(5)])
            q+=rs.uniform(9,17)
xx=rs.uniform(-1700,1500,60000);zz=rs.uniform(-1900,1700,60000);dem=0
for x,z_,h in zip(xx,zz,cao(xx,zz)): # cây trong vườn nhà
    if dem<9000 and h<4 and rs.rand()<min(1,500/(math.hypot(x,z_)+60)) and o(gan['duong'],(x,z_))<60 and not o(DEN,(x,z_)) and o(gan['bien'],(x,z_))<20 and not(-46<x<74 and -50<z_<46):them(x,z_,rs.uniform(4.5,9),[0,2,3,2,4][rs.randint(5)]);dem+=1
xx=rs.uniform(-1400,700,26000);zz=rs.uniform(-3100,700,26000)
for x,z_ in zip(xx,zz):
    if 14<o(db,(x,z_))<75 and o(gan['duong'],(x,z_))<50 and not o(DEN,(x,z_)) and o(gan['bien'],(x,z_))<20:them(x,z_,rs.uniform(7,12.5),[5,4,7,5][rs.randint(4)])
ck=np.array(cay);ck=ck[np.argsort(np.hypot(ck[:,0],ck[:,1]))];ty=cao(ck[:,0],ck[:,1]);print('cây',len(ck),'nhà',len(v))
C=np.stack([ck[:,0]*10,ck[:,1]*10,ck[:,2]*100,ck[:,3],ty*20],-1).round()
to=[];tv=[]
for d,p in duong:
    if RONG[d['cl']]>=9 and np.abs(p).max()<3200 and abs(float(cao(*p.mean(0))[0]))<2:to+=[round(rong(d)*10),len(p)];tv+=np.round(p*10).astype(int).ravel().tolist()
b64=lambda a:base64.b64encode(np.asarray(a,'<i2').tobytes()).decode()
goi=lambda o,f:(json.dump(dict(gz=base64.b64encode(gzip.compress(json.dumps(o).encode(),9)).decode()),open(D+f,'w')),print(f,os.path.getsize(D+f)//1000,'KB'))
da=[]
xx=rs.uniform(120,3100,160000);zz=rs.uniform(-150,2900,160000);dc=cv2.distanceTransform((gan['bien']<127).astype('u1'),cv2.DIST_L2,5)*6400/4096;dn=cv2.distanceTransform((gan['bien']>127).astype('u1'),cv2.DIST_L2,5)*6400/4096
for x,z_ in zip(xx,zz):
    if len(da)<2600 and max(o(dc,(x,z_)),o(dn,(x,z_)))<16 and cv2.minMaxLoc(gan['cat'][max(0,int((z_+3170)*.64)):int((z_+3230)*.64),int((x+3170)*.64):int((x+3230)*.64)])[1]<100:da.append((round(x*10),round(z_*10),round(rs.uniform(2,8.5)*(1.3 if rs.rand()<.1 else 1)*100)))
print('đá',len(da));goi(dict(da=b64(np.array(da).ravel()),nha=b64(v.ravel()),cay=b64(C.ravel()),toH=b64(to),toV=b64(tv),cao=b64((H*20).round().ravel())),'qn.json')
# tuyến xe: nối đoạn cùng chiều
CA=[]
K=lambda p:(round(p[0]),round(p[1]))
for d,p in duong:
    if d['cl'] not in HANG or np.hypot(*p.T).min()>(700 if d['cl']=='residential' else 2300):continue
    y=cao(*p.T);w=rong(d);q=np.column_stack([p[:,0],y,p[:,1],np.full(len(p),w/2),np.full(len(p),-w/2 if d['mot'] else 0)])
    CA.append(dict(a=K(p[0]),b=K(p[-1]),p=q,h=HANG[d['cl']],t=d['nm']))
    if not d['mot']:CA.append(dict(a=K(p[-1]),b=K(p[0]),p=q[::-1],h=HANG[d['cl']],t=d['nm']))
ra={};vao={}
for i,e in enumerate(CA):ra.setdefault(e['a'],[]).append(i);vao.setdefault(e['b'],[]).append(i)
def hg(e,d):
    q=e['p'][:2] if d else e['p'][-2:];u=(q[1]-q[0])[[0,2]];return u/(np.hypot(*u) or 1)
dg=set()
def ke(i,t):
    e=CA[i];r=[]
    for j in(ra if t else vao).get(e['b' if t else 'a'],[]):
        k=CA[j]
        if j in dg or(k['a'],k['b'])==(e['b'],e['a']):continue
        q=hg(e,not t)@hg(k,t)
        if q>.35 and abs(k['h']-e['h'])<3:r.append((q+.25*(k['t']==e['t'])-.1*abs(k['h']-e['h']),j))
    return max(r)[1] if r else None
hh=[];vv=[];km=0
for i in sorted(range(len(CA)),key=lambda i:-CA[i]['h']):
    if i in dg:continue
    dg.add(i);ch=[i]
    while(j:=ke(ch[-1],1)) is not None:dg.add(j);ch.append(j)
    while(j:=ke(ch[0],0)) is not None:dg.add(j);ch.insert(0,j)
    q=np.concatenate([CA[j]['p'][(1 if n else 0):] for n,j in enumerate(ch)]);q=q[np.hypot(q[:,0],q[:,2])<2600]
    if len(q)<2:continue
    L=np.hypot(np.diff(q[:,0]),np.diff(q[:,2])).sum()
    if L<130 or np.hypot(np.diff(q[:,0]),np.diff(q[:,2])).max()>600:continue
    km+=L/1000;hh+=[max(CA[j]['h'] for j in ch),len(q)];vv+=np.round(q*[10,20,10,10,10]).astype(int).ravel().tolist()
print('tuyến',len(hh)//2,'km',round(km));goi(dict(h=b64(hh),v=b64(vv)),'qn-xe.json')
