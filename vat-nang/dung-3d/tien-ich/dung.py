# Dựng khu tiện ích quanh chân toà nhà (Blender: x đông, y bắc, z lên). Lưu ti/ti.blend + ti/dat.json
import bpy,bmesh,json,math,random,sys
from mathutils import Vector,Matrix
random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
PX,PY=78,64
# ---------- mẫu đồ vật: tệp, trục cỡ, cỡ thật (m), xoay (độ), số mặt tối đa
G='obj/glb/%s.glb'
M=dict(chay1=(G,'x',1.95,(0,0,-90),6000),chay2=(G,'y',1.95,(0,0,0),6000),ellip=(G,'z',1.75,(0,0,0),7000),giantap=(G,'z',2.15,(0,0,0),11000),khung=(G,'z',2.25,(0,0,0),5000),ta=(G,'y',.36,(0,0,0),500),taam=(G,'z',.27,(0,0,0),700),tham=(G,'z',.62,(90,0,0),900),
 ro=(G,'z',3.95,(0,0,0),6500),ghe=(G,'y',1.95,(0,0,0),2000),du=(G,'z',2.55,(0,0,0),2600),truot=(G,'z',3.7,(0,0,0),5000),khuchoi=(G,'z',4.2,(0,0,0),12000),ngua=(G,'z',.85,(0,0,0),5000),bacnho=(G,'z',1.9,(0,0,0),1400),
 nuong=(G,'z',1.18,(0,0,0),6000),banmai=(G,'z',2.75,(0,0,0),3200),bida=(G,'x',2.75,(0,0,0),6000),bida2=(G,'x',2.7,(-90,0,0),7000),sofa1=(G,'x',2.1,(0,0,0),4500),sofa2=(G,'x',2.7,(0,0,0),7000),dua=(G,'z',8.6,(0,0,0),1500),
 bui1=('models/shrub_02/m.gltf','z',1.25,(0,0,0),2600,'shrub_02_b'),bui2=('models/shrub_02/m.gltf','z',1.3,(0,0,0),2400,'shrub_02_d'),
 den=('models/street_lamp_01/m.gltf','z',3.9,(0,0,0),3000),ghecao=('models/bar_chair_round_01/m.gltf','z',.75,(0,0,0),1800),bantron=('models/round_wooden_table_02/m.gltf','z',.75,(0,0,0),1500),ngoai=('models/outdoor_table_chair_set_01/m.gltf','z',.86,(0,0,0),6000),dai=('models/wooden_picnic_table/m.gltf','z',.75,(0,0,0),3500))
MAU={}
for k,a in M.items():
    cu=set(S.objects);bpy.ops.import_scene.gltf(filepath=a[0]%k if '%s' in a[0] else a[0]);moi=[o for o in S.objects if o not in cu];ms=[o for o in moi if o.type=='MESH' and (len(a)<6 or o.name.startswith(a[5]))]
    bm=bmesh.new();mats=[]
    for o in ms:
        me=o.data.copy();me.transform(o.matrix_world);idx=[]
        for m in me.materials:
            if m not in mats: mats.append(m)
            idx.append(mats.index(m))
        for p in me.polygons: p.material_index=idx[p.material_index] if idx else 0
        while len(me.uv_layers)>1: me.uv_layers.remove(me.uv_layers[-1])
        if not me.uv_layers: me.uv_layers.new(name='UVMap')
        me.uv_layers[0].name='UVMap';bm.from_mesh(me)
    R=Matrix.Rotation(math.radians(a[3][2]),4,'Z')@Matrix.Rotation(math.radians(a[3][0]),4,'X');c=[v.co for v in bm.verts];i='xyz'.index(a[1]);L=max(p[i] for p in c)-min(p[i] for p in c);bm.transform(R@Matrix.Scale(a[2]/L,4))
    c=[v.co for v in bm.verts];lo=[min(p[j] for p in c) for j in range(3)];hi=[max(p[j] for p in c) for j in range(3)];bm.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=a[2]*2e-4);me=bpy.data.meshes.new('m_'+k);bm.to_mesh(me);bm.free()
    for m in mats: me.materials.append(m)
    for o in moi: bpy.data.objects.remove(o)
    o=bpy.data.objects.new('m_'+k,me);S.collection.objects.link(o);n=sum(len(p.vertices)-2 for p in me.polygons)
    bpy.context.view_layer.objects.active=o;[x.select_set(False) for x in S.objects];o.select_set(True)
    if n>a[4]: d=o.modifiers.new('d','DECIMATE');d.ratio=a[4]/n;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38));MAU[k]=o;print('MẪU',k,n,'->',sum(len(p.vertices)-2 for p in o.data.polygons),[round(v,2) for v in o.dimensions],[m.name for m in mats][:3])
# ---------- đặt đồ: (mẫu, x, y, z, xoay độ, cỡ, trời, đèn)
DS=[]
def dat(k,x,y,z=0,r=0,s=1,t=1.,d=.12): DS.append([k,round(x,3),round(y,3),round(z,3),r%360,round(s,3),t,d])
V=[];F=[];FM=[];FU=[];VL=[]
def quad(p,m,uv=None):
    i=len(V);V.extend(p);F.append(tuple(range(i,i+len(p))));VL.append(m)
    if uv is None:
        n=(Vector(p[1])-Vector(p[0])).cross(Vector(p[2])-Vector(p[0]));a=max(range(3),key=lambda j:abs(n[j]));uv=[(q[0],q[1]) if a==2 else (q[1],q[2]) if a==0 else (q[0],q[2]) for q in p]
    FU.append(uv)
def tam(x0,y0,x1,y1,z,m,lo=()):  # mặt phẳng ngang, chừa các lỗ chữ nhật
    if x1-x0<.01 or y1-y0<.01:return
    for h in lo:
        a,b,c,d=max(x0,h[0]),max(y0,h[1]),min(x1,h[2]),min(y1,h[3])
        if a<c-.001 and b<d-.001:
            r=[q for q in lo if q is not h];tam(x0,y0,x1,b,z,m,r);tam(x0,d,x1,y1,z,m,r);tam(x0,b,a,d,z,m,r);tam(c,b,x1,d,z,m,r);return
    quad([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],m)
def hop(x0,y0,z0,x1,y1,z1,m,tren=None,day=False,mat='NSEWT'):
    if 'T' in mat: tam(x0,y0,x1,y1,z1,tren or m)
    if day: quad([(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0)],m)
    if 'S' in mat: quad([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],m)
    if 'N' in mat: quad([(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)],m)
    if 'E' in mat: quad([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],m)
    if 'W' in mat: quad([(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)],m)
KINH=[];LUOI=[];SP=[]  # kính, lưới, đèn
def den_(x,y,z,e,kieu='SPOT',**k): SP.append((kieu,(x,y,z),e,k))
def loi(x0,y0,x1,y1,z,m='lat'): # lối đi
    tam(x0,y0,x1,y1,z,m)
# ---- hồ bơi: lòng x 32..57, y -30..-17.5 ; hồ trẻ em x 60..66
B=(32,-30,57,-17.5);T=(60,-27.5,66,-20.5);Z=.5
tam(-PX,-PY,PX,PY,0,'co',[(31.9,-30.1,57.1,-17.4),(59.9,-27.6,66.1,-20.4)])
tam(24,-36,71,-10,Z,'da',[B,T]);hop(24,-36,0,71,-10,Z,'da',mat='NSEW')
for (x0,y0,x1,y1),d in((B,-1.0),(T,.02)):
    tam(x0,y0,x1,y1,d,'be')
    for p in ([(x0,y1),(x1,y1)],[(x1,y1),(x1,y0)],[(x1,y0),(x0,y0)],[(x0,y0),(x0,y1)]): (a,b),(c,e)=p;quad([(a,b,d),(c,e,d),(c,e,Z),(a,b,Z)],'be')
for i in range(4): hop(32,-30+0+i*0,-1.0,32+1.6-i*.4,-26,-1.0+.32*(i+1),'be',mat='ET')
for i in range(9):
    x=33.4+i*2.75;dat('ghe',x,-14.2,Z,180,1,1,.25)
    if i%2==0: dat('du',x+1.37,-13.6,Z,0,1,1,.25);hop(x+1.17,-14.9,Z,x+1.57,-14.5,Z+.38,'go')
for i in range(5): dat('ghe',26.6,-29+i*2.4,Z,90,1,1,.25)
for y in(-26.6,-21.8): dat('du',26.0,y,Z,0,1,1,.25)
for x,y,s in((29.2,-33.4,1),(35.5,-33.9,.86),(43,-33.6,1.05),(50.5,-34,.92),(58.5,-33.6,1),(68.3,-33.5,.9),(69,-12.2,1.02),(60.6,-12.3,.9),(25.6,-12.2,.95)):
    hop(x-.9,y-.9,Z,x+.9,y+.9,Z+.42,'da','dat',mat='NSEWT');dat('dua',x,y,Z+.38,random.randrange(360),s)
for i in range(6): den_(34+i*4.2,-29.7,-.2,45,'POINT',shadow_soft_size=.15);den_(34+i*4.2,-17.8,-.2,45,'POINT',shadow_soft_size=.15)
for y in(-25.5,-22.5): den_(63,y,.3,10,'POINT',shadow_soft_size=.1)
hop(24,-36.3,Z,71,-36,Z+.7,'da');
# ---- phòng gym: x -4..18, y -48..-35 nhìn ra hồ
def nha(x0,y0,x1,y1,H,san,tuong,kinh):
    hop(x0-.3,y0-.3,0,x1+.3,y1+.3,.12,'da',san)
    hop(x0-1.4,y0-1.4,H,x1+1.4,y1+1.4,H+.4,'vua',day=False);quad([(x0-1.4,y1+1.4,H),(x1+1.4,y1+1.4,H),(x1+1.4,y0-1.4,H),(x0-1.4,y0-1.4,H)],'nan')
    for c in tuong:
        a={'S':(x0,y0,x1,y0+.2),'N':(x0,y1-.2,x1,y1),'W':(x0,y0,x0+.2,y1),'E':(x1-.2,y0,x1,y1)}[c];hop(a[0],a[1],.12,a[2],a[3],H,'vua',mat='NSEW')
    for c in kinh:
        doc=c in'EW';L0,L1=(y0,y1) if doc else (x0,x1);q={'S':y0+.05,'N':y1-.05,'W':x0+.05,'E':x1-.05}[c];n=round((L1-L0)/2.2)
        for i in range(n+1):
            t=L0+(L1-L0)*i/n;t=min(max(t,L0+.05),L1-.05);hop(*((q-.05,t-.035,.12,q+.05,t+.035,H) if doc else (t-.035,q-.05,.12,t+.035,q+.05,H)),'khung',mat='NSEW')
        KINH.append([(q,L0,.12),(q,L1,.12),(q,L1,H),(q,L0,H)] if doc else [(L0,q,.12),(L1,q,.12),(L1,q,H),(L0,q,H)])
gx0,gy0,gx1,gy1=-4,-48,18,-35;nha(gx0,gy0,gx1,gy1,3.9,'gym','W','NES')
hop(gx0+.2,gy0+.3,.12,gx0+.26,gy1-.3,3.0,'nan',mat='E')
K=dict(t=.42,d=.62)
for i in range(5): dat('chay1' if i%2 else 'chay2',15.9,-46+i*2.05,.12,-90 if 1 else 0,1,**K)
for i in range(3): dat('ellip',11.9,-46+i*1.75,.12,-90,1,**K)
dat('giantap',6.6,-38.2,.12,180,1,**K);dat('khung',1.2,-37.4,.12,0,1,**K);dat('khung',-1.6,-37.4,.12,0,1,**K)
for r in range(3): # giá tạ
    z=.12+.35+r*.38;hop(-3.7,-46.6,z-.05,-3.2,-42.4,z,'khung',day=True)
    for i in range(9): dat('ta',-3.45,-46.3+i*.46,z,90,.75+.25*(2-r),**K)
for y in(-46.6,-42.4): hop(-3.72,y-.03,.12,-3.66,y+.03,1.4,'khung')
for i in range(6): dat('taam',-2.6,-41.6+i*.42,.12,20,.8+i*.08,**K)
for i in range(4):
    x=2.2+i*2.1;hop(x,-46.6,.12,x+.68,-44.75,.13,'tham');dat('tham',x+.34,-47.2,.12,90,1,**K)
for i in range(4):
    for j in range(3): x,y=-1+i*5.4,-45.8+j*4.3;quad([(x-1.3,y+.06,3.86),(x+1.3,y+.06,3.86),(x+1.3,y-.06,3.86),(x-1.3,y-.06,3.86)],'den');den_(x,y,3.7,55,'AREA',size=1.2)
# ---- sân bóng rổ: tâm (50,26), 28x15
bx,by=50,26;hop(bx-17,by-10,0,bx+17,by+10,.06,'da',mat='NSEW');x0,y0,x1,y1=bx-17,by-10,bx+17,by+10;quad([(x0,y0,.06),(x1,y0,.06),(x1,y1,.06),(x0,y1,.06)],'sanro',[(0,0),(1,0),(1,1),(0,1)])
dat('ro',bx-13.95,by,.06,-90,1,1,.5);dat('ro',bx+13.95,by,.06,90,1,1,.5)
def rao(x0,y0,x1,y1,z,H,buoc=3.4,bo=()):
    for a,b in(((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0))):
        L=math.dist(a,b);n=round(L/buoc);d=((b[0]-a[0])/L,(b[1]-a[1])/L)
        for i in range(n):
            p=[a[k]+(b[k]-a[k])*i/n for k in(0,1)];q=[a[k]+(b[k]-a[k])*(i+1)/n for k in(0,1)];hop(p[0]-.035,p[1]-.035,z,p[0]+.035,p[1]+.035,z+H,'khung')
            if (a,i) in bo: continue
            LUOI.append([(*p,z+.05),(*q,z+.05),(*q,z+H),(*p,z+H)])
        for h in(.06,H/2,H): hop(min(a[0],b[0])-.02,min(a[1],b[1])-.02,z+h-.02,max(a[0],b[0])+.02,max(a[1],b[1])+.02,z+h+.02,'khung',day=True) if h>.1 else None
rao(x0,y0,x1,y1,.06,4,3.4,bo=(((x0,y0),4),((x0,y0),5)))
for sx in(-1,1):
    for sy in(-1,1):
        p,q=bx+sx*11,by+sy*10.4;hop(p-.07,q-.07,0,p+.07,q+.07,7.5,'khung');hop(p-.45,q-sy*.5-.12,7.35,p+.45,q-sy*.5+.12,7.6,'khung');quad([(p-.4,q-sy*.5+.1,7.34),(p+.4,q-sy*.5+.1,7.34),(p+.4,q-sy*.5-.1,7.34),(p-.4,q-sy*.5-.1,7.34)],'den');den_(p,q-sy*.6,7.2,1500,'SPOT',spot_size=2.2,spot_blend=.8,shadow_soft_size=.2,_d=(0,-sy*.75,-1))
# ---- pickleball: 2 sân, mỗi sân 18x9
for i in(0,1):
    cx,cy=4,28+i*11.5;a,b,c,d=cx-9,cy-4.8,cx+9,cy+4.8;hop(a,b,0,c,d,.05,'da',mat='NSEW');quad([(a,b,.05),(c,b,.05),(c,d,.05),(a,d,.05)],'sanpic',[(0,0),(1,0),(1,1),(0,1)])
    for s in(-1,1): hop(cx-.04,cy+s*3.35-.04,.05,cx+.04,cy+s*3.35+.04,.96,'khung')
    LUOI.append([(cx,cy-3.35,.1),(cx,cy+3.35,.1),(cx,cy+3.35,.88),(cx,cy-3.35,.88)]);hop(cx-.02,cy-3.35,.86,cx+.02,cy+3.35,.92,'vua',day=True)
    for s in(-1,1): q=cy+s*5.1;hop(cx-.06,q-.06,0,cx+.06,q+.06,6,'khung');quad([(cx-.3,q-s*.1+.1,5.95),(cx+.3,q-s*.1+.1,5.95),(cx+.3,q-s*.1-.1,5.95),(cx-.3,q-s*.1-.1,5.95)],'den');den_(cx,q-s*.2,5.8,700,'SPOT',spot_size=2.4,spot_blend=.8,shadow_soft_size=.2,_d=(0,-s*.7,-1))
# ---- nhà sinh hoạt: x -46..-24, y 26..38, mở về phía nam
nx0,ny0,nx1,ny1=-48,26,-24,38;nha(nx0,ny0,nx1,ny1,3.6,'go','NW','E');K=dict(t=.5,d=.7)
for x in(-48+.2,-40,-32,-24.2): hop(x-.12,26,.12,x+.12,26.24,3.6,'khung',mat='NSEW')
hop(-47.7,37.74,.12,-24.3,37.8,3.4,'nan',mat='S')
dat('bida2',-28.6,34.2,.12,0,1,**K);dat('bida',-28.6,29.6,.12,0,1,**K)
tam(-41.4,28.0,-35.6,32.6,.135,'tham2');dat('sofa2',-38.5,32.6,.12,0,1,**K);dat('sofa1',-41.3,30,.12,90,1,**K);dat('sofa1',-35.6,30,.12,-90,1,**K);dat('bantron',-38.5,30.2,.12,0,.66,**K)
hop(-46.6,33.6,.12,-46,37.2,1.12,'nan','go');hop(-46.7,33.5,1.12,-45.7,37.3,1.17,'da',day=True)
for i in range(4): dat('ghecao',-45.2,34.1+i*.85,.12,90,1,**K)
for x,y in((-45.4,28.4),(-45.4,31)): dat('bantron',x,y,.12,0,1,**K);[dat('ghecao',x+.8*math.cos(a),y+.8*math.sin(a),.12,0,.8,**K) for a in(.6,2.7,4.8)]
for x,y,h in((-28.6,34.2,1.9),(-28.6,29.6,1.9),(-38.5,30.2,2.3),(-46,34.4,2.1),(-46,36.3,2.1),(-45.4,28.4,2.2),(-45.4,31,2.2)):
    hop(x-.01,y-.01,h+.25,x+.01,y+.01,3.6,'khung');hop(x-.24,y-.24,h,x+.24,y+.24,h+.26,'khung',mat='NSEWT');quad([(x-.22,y+.22,h+.02),(x+.22,y+.22,h+.02),(x+.22,y-.22,h+.02),(x-.22,y-.22,h+.02)],'den');den_(x,y,h-.05,75,'SPOT',spot_size=2.5,spot_blend=.8,shadow_soft_size=.15)
for i in range(4): den_(-45+i*6,29.5,3.4,30,'AREA',size=.8);den_(-45+i*6,35,3.4,30,'AREA',size=.8)
hop(-50,20.5,0,-22,25.7,.1,'da','go')
for i in range(4): dat('ngoai',-46+i*7,23,.1,90*i,1.05,1,.3)
# ---- sân chơi trẻ em: nền cao su bo tròn quanh (-50,-24)
def tron(cx,cy,rx,ry,z,m,n=40): p=[(cx+rx*math.cos(i*math.tau/n),cy+ry*math.sin(i*math.tau/n),z) for i in range(n)];[quad([(cx,cy,z),p[i],p[(i+1)%n]],m) for i in range(n)]
tron(-50,-24,17,12.5,.04,'suxanh');tron(-54,-23,8,7.2,.055,'sucam');tron(-39.5,-25.5,4.6,5.2,.055,'suvang')
dat('khuchoi',-54,-23,.05,20,1.12);dat('truot',-40,-23.5,.05,150);dat('ngua',-45.4,-31.2,.05,30);dat('ngua',-43.2,-32,.05,70);dat('ngua',-41.2,-31.2,.05,110);dat('bacnho',-45,-16.4,.05,0)
for a in(-160,-20,75): x,y=-50+15.6*math.cos(math.radians(a)),-24+11.4*math.sin(math.radians(a));hop(x-1,y-.25,.04,x+1,y+.25,.48,'go')
# ---- vườn nướng: x -64..-36, y -6..14
tam(-64,-5,-34,13,.05,'lat');hop(-64,-5,0,-34,13,.05,'lat',mat='NSEW')
for x in(-60,-53,-46): dat('banmai',x,8.6,.05,0,1.1,1,.4)
for x in(-58,-49.5,-41): dat('dai',x,0,.05,90,1,1,.4)
for x in(-55.5,-47): dat('nuong',x,11.7,.05,180,1,1,.4)
hop(-41.5,10.4,.05,-36,11.3,.95,'da','da');
for x in(-39.6,-38): dat('ghecao',x,9.8,.05,0,.95,1,.4)
# giàn gỗ
for x in(-43.5,-34.5):
    for y in(-3.8,3.8): hop(x-.09,y-.09,.05,x+.09,y+.09,2.8,'go')
for y in(-3.8,3.8): hop(-44.1,y-.06,2.8,-33.9,y+.06,3.0,'go',day=True)
for i in range(21): x=-44+i*.5;hop(x-.03,-4.4,3.0,x+.03,4.4,3.14,'go',day=True)
def day_den(a,b,n):
    for i in range(n+1):
        t=i/n;x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;z=a[2]+(b[2]-a[2])*t-math.sin(math.pi*t)*.55;hop(x-.05,y-.05,z-.12,x+.05,y+.05,z,'den',day=True)
        if i<n: t=(i+1)/n;x2,y2=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;z2=a[2]+(b[2]-a[2])*t-math.sin(math.pi*t)*.55;quad([(x,y,z),(x2,y2,z2),(x2,y2,z2+.015),(x,y,z+.015)],'khung')
        if i%3==1: den_(x,y,z-.15,14,'POINT',shadow_soft_size=.05)
for x in(-63.5,-53.5,-44): hop(x-.05,-4.6,.05,x+.05,-4.5,3.4,'khung');hop(x-.05,12.5,.05,x+.05,12.6,3.4,'khung')
day_den((-63.5,-4.5,3.4),(-53.5,12.5,3.4),12);day_den((-53.5,12.5,3.4),(-44,-4.5,3.4),12);day_den((-63.5,12.5,3.4),(-53.5,-4.5,3.4),12);day_den((-53.5,-4.5,3.4),(-44,12.5,3.4),12)
# ---- đường chạy: vòng bo góc, rộng 3 m
def vong(ax,ay,r,w,z,m):
    P=[]
    for cx,cy,a0 in((ax-r,ay-r,0),(-ax+r,ay-r,90),(-ax+r,-ay+r,180),(ax-r,-ay+r,270)):
        for i in range(13): a=math.radians(a0+i*7.5);P.append(((cx+r*math.cos(a),cy+r*math.sin(a)),(cx+(r-w)*math.cos(a),cy+(r-w)*math.sin(a))))
    n=len(P)
    for i in range(n):
        (o1,i1),(o2,i2)=P[i],P[(i+1)%n];L=math.dist(o1,o2);k=max(1,round(L/8))
        for j in range(k):
            f=lambda p,q,t:(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,z);quad([f(i1,i2,j/k),f(o1,o2,j/k),f(o1,o2,(j+1)/k),f(i1,i2,(j+1)/k)],m)
vong(75.4,60.4,22,3.2,.035,'chay');
for w0 in(74.35,73.27): vong(w0,w0-15,22-(75.4-w0),.06,.042,'vach')
# ---- lối đi
Zp=.045
for a in((-19,-19,19,19),): tam(*a,Zp,'lat',[(-15,-15,15,15)])
loi(-3,-35,3,-19,Zp);loi(19,-16,24,-11,Zp);loi(18.3,-40,24,-36.2,Zp);loi(-34,-3,-19,3,Zp);loi(-36,14.5,-33,20.5,Zp);loi(-36,13,-19,14.5,Zp);loi(19,12,33,16,Zp);loi(3,19,6,23.2,Zp);loi(-35,-20,-19,-17,Zp);loi(-4,-72,4,-48.4,Zp);loi(3,-35.2,3.01,-35,Zp)
loi(-14,-48,-9,-19,Zp);loi(-14,-52,-4,-48,Zp)
for x,y in((-21,-21),(21,-21),(21,20.5),(-21,21),(-16,-33),(-16,-50),(27,-41),(48,-41),(68,-41),(-32,-34),(-66,-34),(-68,5),(-54,42),(-18,33),(16.5,22),(28,38),(72,10),(24,4),(-26,6)): dat('den',x,y,0,random.choice((0,90)),1,1,.2);den_(x,y,3.55,120,'POINT',shadow_soft_size=.2)
# bồn cây, hàng rào cây
def hang(x0,y0,x1,y1,b=1.05):
    L=math.dist((x0,y0),(x1,y1));n=int(L/b)
    for i in range(n+1): t=i/max(1,n);dat(random.choice(('bui1','bui2')),x0+(x1-x0)*t+random.uniform(-.12,.12),y0+(y1-y0)*t+random.uniform(-.12,.12),-.05,random.randrange(360),random.uniform(.75,1.05),1,.1)
hang(24.5,-37.1,70.5,-37.1);hang(-20.5,-14,-20.5,-5);hang(20.5,-9,20.5,10);hang(33,14.7,66,14.7);hang(-23,27,-23,37.5);hang(-33,-14,-33,-6);hang(-6,-50,17,-50);hang(-20,19.8,-6,19.8);hang(8,19.8,19,19.8)
CAY=[]
def cay(x,y,h,l): CAY.append((round(x,2),round(-y,2),h,l))
CAM=[(22,-38,73,-8),(-7,-51,21,-33),(31,14,69,38),(-7,21,15,46),(-51,19,-22,40),(-68,-38,-32,-11),(-65,-6,-32,14),(-21,-21,21,21),(-5,-64,5,-48),(-16,-53,-7,-17),(-37,12,-17,16),(-36,-21,-17,-15),(-36,-4,-17,4),(17,10,34,17),(17,-17,26,-9)]
t=0
while len(CAY)<105 and t<9000:
    t+=1;x,y=random.uniform(-PX,PX),random.uniform(-PY,PY)
    if any(a-1.5<x<c+1.5 and b-1.5<y<d+1.5 for a,b,c,d in CAM) or any(math.dist((x,-y),(q[0],q[1]))<6.2 for q in CAY): continue
    ax,ay=abs(x),abs(y)
    if (ax>70.5 or ay>55.5) and ax<77.2 and ay<62: continue
    cay(x,y,round(random.uniform(6.5,10.5),1),random.choice((0,1,1,2,3,0)))
# ---------- lưới tĩnh
me=bpy.data.meshes.new('nen');me.from_pydata(V,[],F);ten=sorted(set(VL));o=bpy.data.objects.new('nen',me);S.collection.objects.link(o)
COL=dict(co=(.10,.17,.05),da=(.55,.52,.47),be=(.10,.40,.50),dat=(.12,.08,.05),go=(.42,.26,.15),vua=(.80,.78,.73),nan=(.50,.32,.18),khung=(.05,.05,.06),gym=(.06,.06,.065),tham=(.25,.20,.45),tham2=(.55,.5,.42),den=(1,1,1),sanro=(.12,.22,.40),sanpic=(.10,.32,.30),lat=(.48,.46,.43),suxanh=(.12,.36,.34),sucam=(.75,.30,.10),suvang=(.80,.55,.12),chay=(.45,.14,.09),vach=(.8,.8,.8))
for n in ten:
    m=bpy.data.materials.new(n);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*COL[n],1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;me.materials.append(m)
uv=me.uv_layers.new(name='UVMap').data;li=0
for p,n,u in zip(me.polygons,VL,FU):
    p.material_index=ten.index(n)
    for k,l in enumerate(p.loop_indices): uv[l].uv=u[k]
# lightmap: gộp mặt kề nhau theo hướng, xếp đảo
me.uv_layers.new(name='LM');me.uv_layers['LM'].active=True;bpy.context.view_layer.objects.active=o;[x.select_set(False) for x in S.objects];o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0005);bpy.ops.uv.smart_project(angle_limit=.6,island_margin=.0004,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
for p in me.polygons: # cỏ, đường chạy cần ít điểm ảnh hơn; trong nhà cần nhiều hơn
    k={'co':.4,'chay':.55,'vach':.4,'lat':.8,'sanro':.8,'sanpic':.8,'gym':1.8,'nan':1.3}.get(ten[p.material_index],1)
    for l in p.loop_indices: me.uv_layers['LM'].data[l].uv*=k
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.0009,rotate=True,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
json.dump(dict(ds=DS,cay=CAY,kinh=KINH,luoi=LUOI,sp=SP),open('ti/dat.json','w'))
for k,*a in DS:
    q=bpy.data.objects.new('i_'+k,MAU[k].data);q.location=a[:3];q.rotation_euler=(0,0,math.radians(a[3]));q.scale=(a[4],)*3;S.collection.objects.link(q)
bpy.ops.wm.save_as_mainfile(filepath='ti/ti.blend')
a=sum((me.uv_layers['LM'].data[p.loop_indices[0]].uv-me.uv_layers['LM'].data[p.loop_indices[1]].uv).length for p in me.polygons if False)
print('XONG mặt',len(F),'đồ',len(DS),'cây',len(CAY),'đèn',len(SP))
