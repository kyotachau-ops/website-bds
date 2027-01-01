# Đường, sông hồ, nhà, cây, tuyến xe quanh Nexus Tower -> site/tep/vt.json, vt-dat.webp, vt-xa.webp, vt-gan.webp, vt-xe.json
# Chạy trong thư mục có dữ liệu của tai.py và qh.npz của doc.py:  python xuat.py <thư mục site/tep/>
# Hệ mô hình: x theo phố Vũ Thê Lang (phương vị 122 độ), z âm nhìn qua phố (32 độ), mét. Ngã tư Hai Bà Trưng ở (78,-34).
import json,math,sys,os,gzip,base64,numpy as np,cv2
D=sys.argv[1];rs=np.random.RandomState(4)
LA0,LO0=21.31868,105.42053;KX=math.cos(math.radians(LA0))*111320;KY=110650;OX,OZ=78,-34
s,c=math.sin(math.radians(122)),math.cos(math.radians(122));us,uc=math.sin(math.radians(32)),math.cos(math.radians(32))
def P(lo,la):
    E=(np.asarray(lo)-LO0)*KX;N=(np.asarray(la)-LA0)*KY;return np.stack([E*s+N*c+OX,-(E*us+N*uc)+OZ],-1)
def nguoc(x,z):
    x=np.asarray(x)-OX;z=np.asarray(z)-OZ;return (x*s-z*us)/KX+LO0,(x*c-z*uc)/KY+LA0
def geo(f):
    for l in open(f+'.json'):
        d=json.loads(l);yield d,(d['g'] if isinstance(d['g'],dict) else json.loads(d['g']))
Q=np.load('qh.npz');qx,qz,qm=Q['kh'];K=lambda *ds:[(x/1.56-294,y/1.56-490) for x,y in ds]   # điểm đọc trên doc.png -> mét
qo=lambda a,x,z:a[np.clip(((np.asarray(z)-qz)*qm).astype(int),0,a.shape[0]-1),np.clip(((np.asarray(x)-qx)*qm).astype(int),0,a.shape[1]-1)]
# ---- phần quy hoạch chưa xây (đọc từ phối cảnh tổng thể): bỏ nhà và ngõ hiện trạng trong đó
VUNG=[np.float32(v) for v in([(-245,-18),(70,-18),(56,300),(-250,300)],[(-160,-420),(135,-420),(66,-50),(-88,-45),(-165,-200)],[(118,-440),(960,-440),(960,-150),(660,-150),(640,-40),(330,-52),(205,-75),(110,-60)])]
trong=lambda p:any(cv2.pointPolygonTest(v,(float(p[0]),float(p[1])),False)>=0 for v in VUNG)
RONG=dict(motorway=24,trunk=17,primary=15,secondary=12,tertiary=10,residential=5,unclassified=6,living_street=4.5,service=3.5,footway=1.8,pedestrian=5,path=1.5,steps=1.5,cycleway=2)
HANG=dict(motorway=4,trunk=4,primary=4,secondary=3,tertiary=2,unclassified=1,residential=0)
duong=[]
for d,g in geo('duong'):
    if g['type']!='LineString' or d['cl'] not in RONG or d['ham']:continue
    p=P(*np.array(g['coordinates'])[:,:2].T);tam=np.hypot(p[:,0]-OX,p[:,1]-OZ)<9.5;p[tam]=(OX,OZ)
    p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.05]]
    if len(p)<2 or(HANG.get(d['cl'],0)<2 and trong(p.mean(0))):continue
    nm=d['nm'] or '';gan=np.hypot(*p.T).min()<1500
    duong.append((dict(cl=d['cl'],nm=nm,mot=d['mot'],w=20. if 'Hai Bà Trưng' in nm and gan else 17. if 'Vũ Thê Lang' in nm and gan else RONG[d['cl']]*(.62 if d['mot'] and RONG[d['cl']]>10 else 1)),p))
for w,ds in((11,[(200,805),(330,805),(440,818),(530,830),(566,838)]),(9,[(345,720),(335,805),(325,900),(318,960),(270,1165)]),(7,[(95,900),(320,903),(455,920)]),(7,[(95,980),(310,980),(460,1003),(545,1013)]),(7,[(458,825),(455,920),(440,1000),(410,1190)]),(7,[(300,985),(285,1165)]),(7,[(375,995),(345,1180)]),(7,[(250,985),(235,1150)]),(8,[(130,1130),(330,1190),(500,1235)]),
  (8,[(690,137),(620,147),(330,166),(250,190)]),(6,[(320,202),(620,180)]),(6,[(335,236),(615,216)]),(6,[(345,308),(610,288)]),(6,[(648,330),(690,135)]),(6,[(300,190),(345,310)]),
  (10,[(700,240),(850,270),(935,350),(1000,440),(1080,490),(1160,450),(1230,420),(1420,422),(1650,420),(1900,425),(1965,455)]),(10,[(935,350),(1050,245),(1150,215),(1270,232),(1480,236),(1965,238)]),(8,[(740,130),(900,110),(990,130),(1050,245)]),(8,[(1020,155),(1400,156),(1965,162)]),(13,[(920,372),(850,500),(812,640),(800,690)]),(9,[(1003,130),(1001,0)]),
  *[(6,[(x,y0),(x,y1)]) for x,y0,y1 in((1085,490,625),(1240,330,420),(1335,330,420),(1425,330,420),(1512,330,420),(1602,330,420),(1225,420,520),(1335,420,540),(1425,420,605),(1515,420,545),(1605,420,585),(845,190,268),(1000,200,250))]):
    duong.append((dict(cl='residential',nm='',mot=0,w=float(w),qh=1),np.array(K(*ds))))
# ---- địa hình: đồng bằng ở 0, chỉ giữ gò đồi
z=np.load('dem.npz');n=2**int(z['z']);G=384;xs=np.linspace(-7000,7000,G);X,Z=np.meshgrid(xs,xs);lo,la=nguoc(X,Z)
T=cv2.remap(cv2.GaussianBlur(z['h'],(0,0),2),((lo+180)/360*n-z['x0']).astype('f')*256,((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-z['y0']).astype('f')*256,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def poly(g):return [g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
def ve(W,N):
    S=N/W;px=lambda r:np.round((np.asarray(r)+W/2)*S*16).astype('i4');m={k:np.zeros((N,N),'u1') for k in('nuoc','xanh','duong')}
    def do(k,p,v=255):
        r=[px(np.clip(P(*np.array(r)[:,:2].T),-60000,60000)) for r in p]
        if np.abs(np.vstack(r)/S/16-W/2).min(0).max()>W/2:return
        t=np.zeros((N,N),'u1');cv2.fillPoly(t,r,v,cv2.LINE_AA,4);np.maximum(m[k],t,out=m[k])
    for d,g in geo('nuoc'):
        for p in poly(g):
            if not trong(P(*np.array(p[0])[:,:2].T).mean(0)):do('nuoc',p)
        if g['type']=='LineString':
            r=P(*np.array(g['coordinates'])[:,:2].T);cv2.polylines(m['nuoc'],[px(np.clip(r,-60000,60000))],False,255,max(1,round((30 if d['cl']=='canal' and np.hypot(*r.T).min()<2500 else 16 if d['cl']=='canal' else 6)*S)),cv2.LINE_AA,4)
    for f,L in(('dat',('wood','forest','scrub','grassland')),('dung',('grass','park','garden','cemetery','farmland','orchard'))):
        for d,g in geo(f):
            if d['cl'] in L:
                for p in poly(g):do('xanh',p)
    x=(np.arange(N)+.5)/S-W/2;a,b=np.searchsorted(x,[qx+2,qx+1250]);e,f=np.searchsorted(x,[qz+2,-50.])
    if W<9000:
        XX,ZZ=np.meshgrid(x[a:b],x[e:f]);h=qo(Q['ho'],XX,ZZ);t=np.zeros((N,N),'u1');cv2.fillPoly(t,[px(v) for v in VUNG[1:]],1,cv2.LINE_AA,4);m['nuoc'][e:f,a:b]=np.maximum(m['nuoc'][e:f,a:b],h*(t[e:f,a:b]>0));cv2.fillPoly(m['xanh'],[px(v) for v in VUNG],255,cv2.LINE_AA,4)
    for d,p in duong:cv2.polylines(m['duong'],[px(p)],False,255 if d['w']>3 else 90,max(1,round(d['w']*S)),cv2.LINE_AA,4)
    m['nuoc'][m['duong']>200]=0;return m
gan=ve(6400,4096);xa=ve(14000,1024);nuocB=xa['nuoc'].copy()
xa['duong']=np.clip(cv2.distanceTransform((nuocB>127).astype('u1'),cv2.DIST_L2,5)*14000/1024/1500*255,0,255).astype('u1')
def luu(m,f,q):cv2.imwrite(D+f,np.dstack([m['xanh'],m['duong'],cv2.GaussianBlur(m['nuoc'],(0,0),1)]),[cv2.IMWRITE_WEBP_QUALITY,q])
luu(gan,'vt-dat.webp',70);luu(xa,'vt-xa.webp',80)
f=lambda a:cv2.remap(a.astype('f'),((X+7000)/14000*1024).astype('f'),((Z+7000)/14000*1024).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
mm=np.clip((T-19)/14,0,1);H=mm*mm*(3-2*mm)*(T-14);cach=cv2.distanceTransform((nuocB<100).astype('u1'),cv2.DIST_L2,5)*14000/1024;H*=np.clip((f(cach)-30)/200,0,1);R0=np.hypot(X,Z);H*=np.clip((R0-900)/600,0,1);print('đồi cao nhất',H.max())
def cao(x,z):return cv2.remap(H.astype('f'),((np.atleast_1d(x)+7000)/14000*(G-1)).astype('f').reshape(-1,1),((np.atleast_1d(z)+7000)/14000*(G-1)).astype('f').reshape(-1,1),cv2.INTER_LINEAR).ravel() if np.size(x)<30000 else np.concatenate([cao(a,b) for a,b in zip(np.array_split(x,np.size(x)//20000+1),np.array_split(z,np.size(x)//20000+1))])
# ---- nền sát toà nhà, 512 m, 0,25 m mỗi điểm: R nước hoặc vạch sơn, G mặt đường, B cỏ; còn lại lát đá
N=2048;SG=4;CX,CZ=0,20;q=lambda ds:np.round((np.asarray(ds,float)-[CX-256,CZ-256])*SG*16).astype('i4');co=np.zeros((N,N),'u1');dg=co.copy();vach=co.copy();nc=co.copy();hq=co.copy()
xg,zg=np.meshgrid(np.arange(N)/SG+CX-256,np.arange(N)/SG+CZ-256);co[:]=255
tuyen=[(d,p) for d,p in duong if d['w']>4 and np.abs(p-[CX,CZ]).min(0).max()<700 and np.min(np.hypot(*(p-[CX,CZ]).T))<900]
net=lambda im,p,w,v=255:cv2.polylines(im,[q(p)],False,v,max(1,round(w*SG)),cv2.LINE_AA,4)
for d,p in tuyen:net(dg,p,d['w'])
r=19*SG;to=cv2.copyMakeBorder(dg,r,r,r,r,cv2.BORDER_REPLICATE);to=cv2.morphologyEx(cv2.resize(to,None,fx=.5,fy=.5,interpolation=3),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(r//1+1,r//1+1)));dg2=cv2.resize(to,(N+2*r,N+2*r),interpolation=1)[r:-r,r:-r]
gt=cv2.fillPoly(np.zeros((N,N),'u1'),[q([(-110,-90),(170,-90),(170,110),(-110,110)])],255,cv2.LINE_AA,4);dg=np.where(gt>0,np.maximum(dg,np.where(dg2>127,255,0).astype('u1')),dg)
he=cv2.dilate(dg,cv2.getStructuringElement(2,(9*SG//2*2+1,)*2));co[he>127]=0
# công viên hồ bên kia phố: hình hồ và lối dạo đọc từ phối cảnh 224 (ao.py)
AO=[(-56,-58),(-53,-68),(-40,-75),(-29,-86),(-22,-100),(-20,-112),(-4,-116),(8,-124),(17,-134),(22,-148),(23,-162),(25,-174),(25,-187),(35,-196),(43,-205),(50,-213),(59,-212),(67,-204),(70,-193),(65,-183),(56,-180),(48,-170),(43,-158),(42,-143),(45,-130),(40,-123),(31,-124),(22,-116),(19,-106),(24,-97),(23,-83),(14,-76),(3,-71),(-10,-74),(-22,-68),(-27,-58),(-36,-52),(-46,-48),(-53,-48)]
t=np.zeros((N,N),'u1');cv2.fillPoly(t,[q(AO)],255,cv2.LINE_AA,4);AOm=(cv2.GaussianBlur(t,(0,0),7)>127).astype('u1')*255;hq=np.maximum(hq,cv2.GaussianBlur(AOm,(0,0),1.2))
LOI=[([(-63,-45),(-64,-58),(-58,-73),(-42,-84),(-35,-97),(-31,-115),(-22,-126),(-6,-129),(5,-137),(10,-150),(14,-168),(16,-190),(28,-206),(42,-222),(60,-222),(77,-214),(81,-196),(70,-180),(56,-170),(52,-156),(52,-142),(47,-128),(38,-112),(36,-98),(33,-80),(26,-66),(12,-60),(-8,-62),(-22,-50)],2.6),([(-6,-129),(-26,-150),(-34,-180),(-20,-215),(10,-235),(42,-222)],2.2),([(26,-66),(46,-60),(58,-44)],2.4),([(52,-142),(68,-140),(78,-130)],2.4)]
z1=cv2.fillPoly(np.zeros((N,N),'u1'),[q([(108,-130),(222,-110),(215,-42),(98,-42)])],1);pv=qo(Q['pv'],xg,zg);co[(z1>0)&(pv>127)]=0;ld=np.zeros((N,N),'u1')
for p_,w_ in LOI:net(ld,p_,w_)
for x_,z_,r_ in((9,-149,5.5),(30,-108,7.5),(-14,-61,6)):cv2.circle(ld,tuple(int(v)//16 for v in q([(x_,z_)])[0]),int(r_*SG),255,-1)
co[(ld>127)|(AOm>0)]=0;AOm[ld>127]=0
fill=lambda im,ds,v=255:cv2.fillPoly(im,[q(ds)],v,cv2.LINE_AA,4)
KHU=[(-68,-19),(38,-19),(52,-12),(59,8),(56,43),(12,33),(-38,25),(-66,22)] # lô đất toà nhà: lát đá, nền nhà
fill(co,KHU,0);fill(dg,KHU,0)
# sân trước ở góc ngã tư, lối đón khách phía vườn, dốc hầm
fill(dg,[(28,-18.5),(43,-18),(55,-6),(58,8),(56,43),(49,41),(51.5,10),(46,-3),(36,-13.5),(28,-14.5)],0)
net(dg,[(-39,33),(-39.5,19),(-34,15.6),(-14,14.8),(4,17),(12,21.5),(16,29),(18,39)],5.4)
def bon(ds,ban=2):
    t=np.zeros((N,N),'u1');cv2.fillPoly(t,[q(ds)],255,cv2.LINE_AA,4);k=int(ban*SG)*2+1;t=cv2.morphologyEx(t,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(k,k)));np.maximum(co,t,out=co);dg[t>127]=0
BON=[[(-62,11),(-43,12.5),(-43.5,24),(-60,19)],[(-35,19.5),(-17,18.5),(-15,23),(-17,29.5),(-36,25.5)],[(-1,22),(6,21.5),(11,27),(12,33),(3,31)],[(19,24),(24.5,27),(24,36),(21,37)],[(-66,-17),(-61,-17),(-61,5),(-66,5)],[(55.5,14),(58.5,14),(56.5,40),(53.5,40)]]
for b_ in BON:bon(b_,1.5)
bon([(-50,-19.2),(22,-19.2),(22,-16.6),(-50,-16.6)],.6)
fill(nc,[(42.2,-11.6),(44.6,-13.4),(52.6,-3.6),(55.4,4.6),(52.4,5.6),(49.6,-2.2)])                                   # đài phun nước góc phố
net(nc,[(1.5,18.6),(7,15.4),(12.5,17.6),(16.5,23.5),(18.8,31)],1.7)                                                    # suối cá koi trước sảnh A
dg[nc>127]=0;co[nc>127]=0;nc[:]=0  # nước ở hai chỗ này dựng bằng khối thật trong nexus.js, nền chỉ chừa chỗ
nc=np.maximum(nc,hq)
# vạch qua đường
def van(a,b,w=3.4):
    a,b=np.array(a,float),np.array(b,float);L=np.hypot(*(b-a));u=(b-a)/L;v=np.array([-u[1],u[0]])*w/2
    for t in np.arange(.5,L-.4,1.0):p=a+u*t;fill(vach,[p-v,p+v,p+v+u*.5,p-v+u*.5])
for a,b in(((19.5,-40),(19.5,-24)),((-55,-38),(-55,-23)),((-86,-37),(-86,-22)),((121,-42),(121,-27)),((61,14),(83,17)),((59,33),(81,36)),((67,-57),(93,-62)),((-66,27),(-67,38)),((-14,33),(-15,44)),((40,41),(38,52)),((55,58),(78,61))):van(a,b)
for a,b in(((22,-40.4),(22,-32)),((-52,-31),(-52,-23.5)),((63,11.6),(72,12.6)),((118,-34.5),(118,-42))):net(vach,[a,b],.4)
vach[dg<200]=0;dg[(co>127)]=0
gx=np.where(nc>0,nc,vach);cv2.imwrite(D+'vt-gan.webp',np.dstack([co,dg,gx]),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite('xem-gan.png',np.dstack([co,dg,gx]))
# ---- nhà hiện trạng
nha=[];o=lambda a,p:a[int(np.clip((p[1]+3200)*.64,0,4095)),int(np.clip((p[0]+3200)*.64,0,4095))];DEN=np.zeros((4096,4096),'u1')
for e,g in geo('nha'):
    for p in poly(g):
        r=P(*np.array(p[0])[:,:2].T).astype('f')
        if np.abs(r).max()>3150:continue
        (x,y),(w,h),a=cv2.minAreaRect(r);dt=cv2.contourArea(r)
        if dt<18 or trong((x,y)) or o(gan['nuoc'],(x,y))>127 or(o(gan['duong'],(x,y))>200 and math.hypot(x,y)<900):continue
        dy=min(1,dt/(w*h+1)/.92);w*=dy**.5;h*=dy**.5;u=rs.rand();hh=float(e['height'] or 0) or (e['num_floors'] or 0)*3.4
        if not hh:hh=[4.2,4.6,7.2,7.6,10.6,11][int(u*6)] if dt<260 else 6+u*9 if dt<1500 else 9+u*12 if u>.5 else 7+u*6
        if hh>200 or dt>9000:hh=9
        nho=dt<330;nha.append((x,y,w,h,math.radians(a),hh,1 if nho else 0,float(cao(x,y)[0])))
v=np.array([[round(x*10),round(y*10),round(min(w,600)*50),round(min(h,600)*50),round(th*1e4),round(hh*50),k,round(yy*20)] for x,y,w,h,th,hh,k,yy in nha])
# ---- biệt thự và liền kề của khu đô thị
bt=[]
for x,y,w,h,a in Q['bt']:
    a=(a+45)%90-45;
    if abs(a)>30:a=a-90*np.sign(a)
    bt.append((x,y,12.4,12.4,a,0))
def luoi(o_,u,v,m,k):return [(o_[0]+u[0]*i+v[0]*j,o_[1]+u[1]*i+v[1]*j) for i in range(m) for j in range(k)]
co_=[(b[0],b[1]) for b in bt]
for p in luoi(K((489,865))[0],(16.4,1.8),(-1.9,14.3),2,9)[:]:                                                           # dãy ven đường Hai Bà Trưng bị bóng che trong ảnh
    if p[1]<150 and min(math.hypot(p[0]-a,p[1]-b) for a,b in co_)>8:bt.append((*p,12.4,12.4,7,0))
bt=[b for b in bt if not(b[1]<12 and b[1]>-60 and b[0]<70)]
for x,y,L,a in((365,185,95,-6),(466,173,85,-6),(564,162,85,-7),(374,218,85,-7),(468,208,82,-6),(561,197,85,-6),(387,254,85,-6),(549,236,84,-6),(395,290,78,-6),(545,270,76,-6),(388,329,84,-7),(470,319,66,-8),(543,309,76,-7),(606,308,40,8),(629,205,130,-78),(667,190,110,-78),(272,232,70,75),(298,218,62,72),(325,288,65,72),
  *[(x,y,l,1) for y in(111,136) for x,l in((1090,68),(1209,85),(1316,85),(1479,85),(1582,76),(1688,80),(1780,68),(1900,70))],*[(x,y,l,1) for y in(180,206) for x,l in((1310,66),(1397,76),(1485,68),(1582,78),(1688,80),(1790,78),(1892,78))],(1076,175,75,-2),(1204,171,84,0)):
    n_=max(3,round(L/1.56/6));cx,cy=K((x,y))[0];th=math.radians(a)
    for i in range(n_):t=(i-(n_-1)/2)*L/1.56/n_;bt.append((cx+t*math.cos(th),cy+t*math.sin(th),L/1.56/n_,12.5,a,1))
print('biệt thự, liền kề',len(bt),'nhà',len(v));BT=np.array([[round(x*10),round(y*10),round(w*50),round(h*50),round(math.radians(a)*1e4),k] for x,y,w,h,a,k in bt])
for x,y,w,h,th,*_ in nha+[(x,y,w,h,math.radians(a)) for x,y,w,h,a,k in bt]:cv2.fillPoly(DEN,[np.int32((cv2.boxPoints(((x,y),(w+3,h+3),math.degrees(th)))+3200)*.64)],1)
# ---- cây
cay=[];them=lambda x,z,c,k:cay.append((x,z,c,k));goc=lambda x,z:-70<x<60 and -20<z<44
caoao=lambda p:abs(p[0])<250 and -230<p[1]<270 and (nc[int((p[1]-CZ+256)*SG),int((p[0]-CX+256)*SG)]>20 or ld[int((p[1]-CZ+256)*SG),int((p[0]-CX+256)*SG)]>20)
trongduong=lambda p:caoao(p) or o(gan['duong'],p)>50 or(abs(p[0])<250 and -230<p[1]<270 and dg[int((p[1]-CZ+256)*SG),int((p[0]-CX+256)*SG)]>100)
xx=rs.uniform(-294,950,90000);zz=rs.uniform(-480,-45,90000);d0=0;LA=cv2.blur(Q['la']*255,(9,9))
for x,z_ in zip(xx,zz):                                                                                               # khu quy hoạch: cây đúng chỗ trong phối cảnh
    if d0<15000 and qo(LA,x-6+6,z_)>120 and trong((x,z_)) and not trongduong((x,z_)) and not o(DEN,(x,z_)) and o(gan['nuoc'],(x,z_))<30:them(x,z_,rs.uniform(5,10),[0,2,3,1,6][rs.randint(5)]);d0+=1
d1=0;xx=rs.uniform(-230,60,20000);zz=rs.uniform(45,300,20000)
for x,z_ in zip(xx,zz):
    if d1<1500 and qo(LA,x,z_)>140 and not trongduong((x,z_)) and not o(DEN,(x,z_)):them(x,z_,rs.uniform(4.5,8.5),[0,2,3,1,4][rs.randint(5)]);d1+=1
xx=rs.uniform(-2600,2600,150000);zz=rs.uniform(-2600,2600,150000);hh=cao(xx,zz);d2=0
for x,z_,h in zip(xx,zz,hh):                                                                                          # vườn nhà, bờ ao, gò
    if d2<17000 and not trong((x,z_)) and rs.rand()<min(1,520/(math.hypot(x,z_)+60)) and not trongduong((x,z_)) and not o(DEN,(x,z_)) and o(gan['nuoc'],(x,z_))<20:them(x,z_,rs.uniform(5,11),[0,2,3,2,1,4][rs.randint(6)]);d2+=1
# thảm xanh gần toà nhà: cây mọc thành cụm, chừa hồ, lối và đường
from numpy.random import RandomState
r2=RandomState(8);tam=np.column_stack([r2.uniform(-256,256,420),r2.uniform(-236,276,420)]);d3=0
XA=[(150,-75,34),(-60,5,0)]
for x0_,z0_ in tam:
    k=r2.randint(2,8);l=[0,2,3,1][r2.randint(4)]
    for _ in range(k):
        x,z_=x0_+r2.normal()*7,z0_+r2.normal()*7
        if abs(x)>250 or not -230<z_<270 or goc(x,z_):continue
        i,j=int((z_-CZ+256)*SG),int((x-CX+256)*SG)
        if co[i,j]<250 or trongduong((x,z_)) or o(DEN,(x,z_)):continue
        them(x,z_,r2.uniform(5,10.5),l if r2.rand()<.7 else [0,6,3,1][r2.randint(4)]);d3+=1
print('cây gần',d3)
for d,p in duong:
    if d['w']<5 or HANG.get(d['cl'],0)>2 and d['w']<12:continue
    w=d['w']/2+2.2;L=np.hypot(*np.diff(p,axis=0).T)
    for a,b_,l in zip(p,p[1:],L):
        if l<3 or np.abs(a).max()>1900:continue
        u=(b_-a)/l;t=rs.uniform(0,9)
        while t<l:
            for e in(-1,1):
                m=a+u*t+np.array([-u[1],u[0]])*w*e
                if rs.rand()<(.85 if w>7 else .5 if d.get('qh') else .22) and not trongduong(m) and not o(DEN,m) and o(gan['nuoc'],m)<20 and not goc(*m):them(m[0],m[1],rs.uniform(6,9.5),[0,2,3,0,1][rs.randint(5)])
            t+=rs.uniform(8,13)
ck=np.array(cay);ck=ck[np.argsort(np.hypot(ck[:,0],ck[:,1]))];ty=cao(ck[:,0],ck[:,1]);print('cây',len(ck),d0,d1,d2)
C=np.stack([ck[:,0]*10,ck[:,1]*10,ck[:,2]*100,ck[:,3],ty*20],-1).round()
to=[];tv=[]
for d,p in duong:
    if d['w']>=9.5 and np.abs(p).max()<3200 and abs(float(cao(*p.mean(0))[0]))<2:to+=[round(d['w']*10),len(p)];tv+=np.round(p*10).astype(int).ravel().tolist()
b64=lambda a:base64.b64encode(np.asarray(a,'<i2').tobytes()).decode()
goi=lambda o_,f_:(json.dump(dict(gz=base64.b64encode(gzip.compress(json.dumps(o_).encode(),9)).decode()),open(D+f_,'w')),print(f_,os.path.getsize(D+f_)//1000,'KB'))
goi(dict(bt=b64(BT.ravel()),nha=b64(v.ravel()),cay=b64(C.ravel()),toH=b64(to),toV=b64(tv),cao=b64((H*20).round().ravel())),'vt.json')
# ---- tuyến xe: nối đoạn cùng chiều
CA=[];KK=lambda p:(round(p[0]),round(p[1]))
for d,p in duong:
    if d['cl'] not in HANG or np.hypot(*p.T).min()>(700 if d['cl']=='residential' else 2300):continue
    y=cao(*p.T);w=d['w'];r=np.column_stack([p[:,0],y,p[:,1],np.full(len(p),w/2),np.full(len(p),-w/2 if d['mot'] else 0)]);h=3 if w>=17 and HANG[d['cl']]==2 else HANG[d['cl']]
    CA.append(dict(a=KK(p[0]),b=KK(p[-1]),p=r,h=h,t=d['nm']))
    if not d['mot']:CA.append(dict(a=KK(p[-1]),b=KK(p[0]),p=r[::-1],h=h,t=d['nm']))
ra={};vao={}
for i,e in enumerate(CA):ra.setdefault(e['a'],[]).append(i);vao.setdefault(e['b'],[]).append(i)
def hg(e,d):
    r=e['p'][:2] if d else e['p'][-2:];u=(r[1]-r[0])[[0,2]];return u/(np.hypot(*u) or 1)
xong=set()
def ke(i,t):
    e=CA[i];r=[]
    for j in(ra if t else vao).get(e['b' if t else 'a'],[]):
        k=CA[j]
        if j in xong or(k['a'],k['b'])==(e['b'],e['a']):continue
        x=hg(e,not t)@hg(k,t)
        if x>.35 and abs(k['h']-e['h'])<3:r.append((x+.25*(k['t']==e['t'])-.1*abs(k['h']-e['h']),j))
    return max(r)[1] if r else None
hh=[];vv=[];km=0
for i in sorted(range(len(CA)),key=lambda i:-CA[i]['h']):
    if i in xong:continue
    xong.add(i);ch=[i]
    while(j:=ke(ch[-1],1)) is not None:xong.add(j);ch.append(j)
    while(j:=ke(ch[0],0)) is not None:xong.add(j);ch.insert(0,j)
    r=np.concatenate([CA[j]['p'][(1 if n_ else 0):] for n_,j in enumerate(ch)]);r=r[np.hypot(r[:,0],r[:,2])<2600]
    if len(r)<2:continue
    L=np.hypot(np.diff(r[:,0]),np.diff(r[:,2])).sum()
    if L<130 or np.hypot(np.diff(r[:,0]),np.diff(r[:,2])).max()>900:continue
    km+=L/1000;hh+=[max(CA[j]['h'] for j in ch),len(r)];vv+=np.round(r*[10,20,10,10,10]).astype(int).ravel().tolist()
print('tuyến',len(hh)//2,'km',round(km));goi(dict(h=b64(hh),v=b64(vv)),'vt-xe.json')
