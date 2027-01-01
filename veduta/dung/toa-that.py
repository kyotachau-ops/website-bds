# Toà nhà mẫu nhìn từ ngoài, dựng để ghép vào ảnh chụp thật. Chạy ở thư mục nháp:
# python toa-that.py dung <a|b> -> toa/toa-<a|b>.blend + toa/o-<a|b>.json (khung từng căn trên ảnh) | python toa-that.py chup <a|b> <rộng> <mẫu> -> toa/<a|b>.exr
import bpy,bmesh,sys,os,math,random,json,importlib
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);from mathutils import Matrix,Vector
VL=importlib.import_module('vat-lieu-can');V=VL.V
TANG,DAU,CAO,NUA=24,8,3.2,10.6;Y=DAU+TANG*CAO
CAM={'a':dict(az=-52,kc=150,cao=66,f=1.17,x=.60,troi=.247),'b':dict(az=128,kc=150,cao=66,f=1.17,x=.60,troi=.247)}   # az: hướng đứng máy, 0 = đông, -90 = nam
def may(k):
    c=CAM[k];a=math.radians(c['az']);o=Vector((math.cos(a),math.sin(a),0));p=o*c['kc']+Vector((0,0,c['cao']));return p,-o,Vector((-o.y,o.x,0))*-1 if 0 else (-o).cross(Vector((0,0,1)))
def chieu(k,q,W=1.,H=None):  # điểm 3D -> toạ độ ảnh 0..1 (16:9), ống kính dịch nên cạnh đứng luôn thẳng
    c=CAM[k];p,t,r=may(k);v=Vector(q)-p;d=v.dot(t);return c['x']+v.dot(r)/d*c['f']*9/16,c['troi']-v.z/d*c['f']
if sys.argv[1]=='dung':
    KM=sys.argv[2];Z_=math.radians(CAM[KM]['az']);random.seed(8);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;ms={}
    def vl(n):
        if n not in ms:ms[n]=bpy.data.materials.new(n)
        return ms[n]
    def hop(b,x0,y0,z0,x1,y1,z1,m,ds,bev=0):
        g=bmesh.new();bmesh.ops.create_cube(g,size=1);
        for v in g.verts:v.co=((x0+x1)/2+v.co.x*(x1-x0),(y0+y1)/2+v.co.y*(y1-y0),(z0+z1)/2+v.co.z*(z1-z0))
        if bev:bmesh.ops.bevel(g,geom=g.edges[:],offset=bev,segments=2,affect='EDGES',profile=.5)
        if m not in ds:ds.append(m)
        i=ds.index(m)
        for f in g.faces:f.material_index=i
        t=bpy.data.meshes.new('t');g.to_mesh(t);g.free();n=len(b.faces);b.from_mesh(t);bpy.data.meshes.remove(t);b.faces.ensure_lookup_table()
        for f in b.faces[n:]:f.material_index=i
    def uv(b):
        l=b.loops.layers.uv.new('UVMap')
        for f in b.faces:
            a=max(range(3),key=lambda i:abs(f.normal[i]))
            for q in f.loops:c=q.vert.co;q[l].uv=(c.y,c.z) if a==0 else (c.x,c.z) if a==1 else (c.x,c.y)
    def khoi(ten,L,bev=0,lg='den'):
        b=bmesh.new();ds=[]
        for q in L:hop(b,*q[:7],ds,q[7] if len(q)>7 else bev)
        b.normal_update();uv(b);m=bpy.data.meshes.new(ten);b.to_mesh(m);b.free();[m.materials.append(vl(x)) for x in ds];return m
    def dat(ten,m,M=None,lg='den'):
        o=bpy.data.objects.new(ten,m);S.collection.objects.link(o);o.lightgroup=lg
        if M is not None:o.matrix_world=M
        return o
    # ---- một căn: toạ độ căn hộ, mặt trước y=0 quay về -y, mặt hông x=11.6
    def can(k):
        L=[]
        A=lambda *q:L.append(q)
        for a,b in((-.2,.15),(2.72,3.),(6.05,6.3),(11.35,11.8)):A(a,-.2,0,b,0,2.9,'ext')
        for a,b in((-.2,.25),(4.3,4.7),(7.,8.2)):A(11.6,a,0,11.8,b,2.9,'ext')
        A(-.2,-.2,2.66,11.8,0,2.9,'ext');A(11.6,0,2.66,11.8,8.2,2.9,'ext');A(-.2,8,0,11.8,8.2,2.9,'wall');A(-.2,0,0,0,8,2.9,'wall')
        A(0,0,-.02,11.6,8,0,'floor');A(0,0,2.68,11.6,8,2.7,'ceil')
        # sàn ra ngoài, mép mỏng, gờ đồng
        A(-.2,-.95,-.30,6.05,-.2,0,'extT');A(6.05,-1.95,-.30,12.45,-.2,0,'extT');A(11.8,-.2,-.30,12.45,8.2,0,'extT');A(6.05,-1.965,-.07,12.465,-1.95,-.03,'brass');A(12.45,-1.95,-.07,12.465,8.2,-.03,'brass')
        A(6.12,-1.9,0,12.38,-.2,.012,'deck');A(6.05,-1.9,2.87,12.4,-.2,2.9,'soffit');A(11.8,-.2,2.87,12.4,8.2,2.9,'soffit');A(-.2,-.9,2.87,6.05,-.2,2.9,'soffit')
        for q in((6.17,-1.86,.02,12.34,-1.848,1.1),(12.33,-1.85,.02,12.342,8.1,1.1),(6.17,-1.85,.02,6.182,-.2,1.1),(-.1,-.86,.02,6.1,-.848,1.1)):A(*q,'glass')
        for q in((6.15,-1.875,1.1,12.36,-1.83,1.13),(12.315,-1.85,1.1,12.36,8.1,1.13),(-.1,-.875,1.1,6.17,-.83,1.13)):A(*q,'frame')
        for a,b,n in((.15,2.72,2),(3.,6.05,2),(6.3,11.35,3)):
            A(a,-.12,.06,b,-.11,2.6,'glass');A(a,-.15,0,b,-.07,.06,'frame');A(a,-.15,2.6,b,-.07,2.66,'frame')
            for i in range(n+1):x=a+(b-a-.05)*i/n;A(x,-.15,0,x+.05,-.07,2.66,'frame')
        for a,b,n in((.25,4.3,2),(4.7,7.,1)):
            A(11.68,a,.06,11.69,b,2.6,'glass');A(11.65,a,0,11.73,b,.06,'frame');A(11.65,a,2.6,11.73,b,2.66,'frame')
            for i in range(n+1):y=a+(b-a-.05)*i/n;A(11.65,y,0,11.73,y+.05,2.66,'frame')
        for i in range(9):A(12.02,7.05+i*.13,0,12.12,7.10+i*.13,2.87,'slat')      # lam gỗ đứng
        for i in range(7):A(5.62+i*.07,-.5,0,5.655+i*.07,-.4,2.87,'slat')
        # chia phòng và đồ đạc theo từng căn
        w={1:(2.8,6.1),2:(6.1,),3:(2.8,),4:(2.8,6.1)}[k]
        for x in w:A(x,0,0,x+.12,4.2,2.7,'wall')
        A(0,4.2,0,6.1,4.32,2.7,'wall');A(6.4,7.3,0,11.5,8,2.6,'panel');A(7.8,5.8,0,10,6.6,.9,'stone')
        A(6.9,.6,0,10.4,3.8,.02,'rug')
        if k in(1,2,3):A(6.6 if k!=2 else 10.2,.8,.05,7.6 if k!=2 else 11.2,3.6,.42,'sofa',.06);A(6.5 if k!=2 else 11.0,.8,.3,6.8 if k!=2 else 11.3,3.6,.8,'sofa',.06);A(8.3,1.6,0,9.2,2.6,.36,'walnut',.02)
        if k==4:A(6.4,1.1,.1,8.4,3.1,.55,'bed',.08);A(6.24,.6,.0,6.36,3.6,1.3,'sofa',.03)
        x=.2 if k!=1 else 3.1;A(x,1.0,.1,x+2.1,2.9,.55,'bed',.08);A(x+.6,.95,.4,x+2.15,2.95,.62,'duvet',.06)
        A(11.0,.5,0,11.2,.7,1.4,'black');A(10.92,.42,1.4,11.28,.78,1.72,'glow')
        for a in((1.4,.9),(4.5,.9),(7.2,.9),(9.0,.9),(10.7,.9),(4.5,3),(8.,3.),(10.5,3.),(1.4,3)):A(a[0]-.05,a[1]-.05,2.665,a[0]+.05,a[1]+.05,2.679,'glow')
        return khoi(f'Can{k}',L)
    CAN=[can(k) for k in(1,2,3,4)]
    # rèm: 8 kiểu kéo khác nhau
    def rem(i):
        r=random.Random(i);b=bmesh.new();W=[(.2,2.7,'x'),(3.05,6.0,'x'),(6.35,11.3,'x'),(.3,4.25,'y'),(4.75,6.95,'y')]
        for a,c,t in W:
            mo=r.choice((.08,.12,.12,.2,.35,.6 if i%4==0 else .15,.98 if i%5==0 else .1))
            for s in(0,1):
                L_=(c-a)/2*mo+.12;x0=a if s==0 else c-L_;n=int(L_*38)+4;v=[]
                for j in range(n+1):
                    u=x0+L_*j/n;d=.10+.045*math.sin(u*46+r.random()*.4);p=(u,d) if t=='x' else (11.6-d,u);v.append((b.verts.new((*p,.03)),b.verts.new((*p,2.62))))
                for j in range(n):b.faces.new((v[j][0],v[j+1][0],v[j+1][1],v[j][1]))
        b.normal_update();uv(b);m=bpy.data.meshes.new(f'Rem{i}');b.to_mesh(m);b.free();m.materials.append(vl('curtain'));return m
    def khung2(L):return khoi('K',L,.012)
    KA=khung2([(5.95,-2.15,-.36,6.12,-.2,6.16,'extT'),(12.42,-2.15,-.36,12.62,2.6,6.16,'extT'),(5.95,-2.15,6.10,12.62,-.2,6.32,'extT'),(12.42,2.45,-.36,12.62,2.62,6.3,'extT'),(11.8,-2.15,6.10,12.62,2.6,6.32,'extT'),(5.95,-2.17,-.40,12.64,-1.9,-.16,'extT')])
    KB=khung2([(12.42,3.6,-.36,12.62,3.78,6.16,'extT'),(12.42,8.1,-.36,12.62,8.28,6.16,'extT'),(11.8,3.6,6.10,12.62,8.28,6.32,'extT'),(-.2,-1.12,-.36,-.02,-.2,6.16,'extT'),(2.9,-1.12,-.36,3.08,-.2,6.16,'extT'),(-.2,-1.12,6.10,3.08,-.2,6.32,'extT')])
    REM=[rem(i) for i in range(12)];O={'a':{},'b':{}}
    for t in range(1,TANG+1):
        for k in range(4):
            G=Matrix.Rotation(k*math.pi/2,4,'Z')@Matrix.Translation((NUA-11.8,-(NUA-.2),DAU+(t-1)*CAO));ma=f'{t:02d}{k+1:02d}';dat('CAN_'+ma,CAN[k],G);t%2==1 and dat('K_'+ma,(KA,KB)[(t//2)%2],G,'san');dat('REM_'+ma,random.choice(REM),G)
            for c in'ab':
                p,_,_=may(c);ds=[]
                for q,n in((((-.2,-.95,-.05),(6.05,-.95,-.05),(6.05,-1.95,-.05),(12.45,-1.95,-.05),(12.45,-1.95,2.9),(6.05,-1.95,2.9),(6.05,-.95,2.9),(-.2,-.95,2.9)),(0,-1,0)),(((12.45,-1.95,-.05),(12.45,8.2,-.05),(12.45,8.2,2.9),(12.45,-1.95,2.9)),(1,0,0))):
                    w=[G@Vector(x) for x in q];n_=G.to_3x3()@Vector(n)
                    if n_.dot(p-w[0])>8:ds.append([[round(u,5) for u in chieu(c,x)] for x in w])
                if ds:O[c][ma]=ds
    json.dump(O[KM],open(f'toa/o-{KM}.json','w'))
    than=[(-9.6,-9.6,2,9.6,9.6,Y-.3,'ext'),(-12.2,-12.2,Y-.3,12.2,12.2,Y,'extT'),(-6,-6,Y,6,6,Y+3.6,'ext'),(-9,-9,Y+3.6,9,9,Y+3.9,'extT'),(-9.02,-9.02,Y+3.72,9.02,9.02,Y+3.78,'brass'),
      (-15,-15,-.1,15,15,.45,'paving'),(-12,-12,.45,12,12,.47,'stone'),(-8,-8,.45,8,8,6.6,'panel'),(-14.6,-14.6,6.7,14.6,14.6,7.7,'extT'),(-14.5,-14.5,6.66,14.5,14.5,6.7,'soffit'),(-14.62,-14.62,7.05,14.62,14.62,7.12,'brass')]
    m=khoi('Than',than,.02);dat('ThanToa',m,lg='san')
    SA=[(-12.0,-12.02,.5,12.0,-12,6.6,'glass')]+[(-12+i*3,-12.06,.5,-11.92+i*3,-11.98,6.66,'frame') for i in range(9)]+[(-12,-12.06,3.6,12,-11.98,3.68,'frame')]+[(-13.6+i*3.4,-13.9,.45,-13.2+i*3.4,-13.5,6.68,'ext') for i in range(9)]
    SA+=[(-10,-11,3.4,10,-10.6,3.44,'glow') ,(-6,-10.4,6.5,6,-9.6,6.55,'glow')]+[(-14+i*2.0,-14.2,7.7,-12.6+i*2.0,-13.6,8.15,'planter') for i in range(14)]
    M_=khoi('Sanh',SA)
    for k in range(4):dat(f'Sanh{k}',M_,Matrix.Rotation(k*math.pi/2,4,'Z'),lg='san')
    # ---- sân vườn
    c_,s_=math.cos(Z_),math.sin(Z_);tg=lambda t,n:(t*c_-n*s_,t*s_+n*c_)   # t: về phía ống kính, n: ngang khung hình
    from mathutils import noise
    g=bmesh.new();vs=[]
    for i in range(101):
        r=[]
        for j in range(181):
            x,y=tg(-46+i*1.7,-200+j*2.2222);r.append(g.verts.new((x,y,-.05+.10*noise.noise(Vector((x*.12,y*.12,0))))))
        vs.append(r)
    for i in range(100):
        for j in range(180):g.faces.new((vs[i][j],vs[i][j+1],vs[i+1][j+1],vs[i+1][j]))
    g.normal_update();uv(g);m=bpy.data.meshes.new('Co');g.to_mesh(m);g.free();m.materials.append(vl('grass'));dat('Co',m,lg='san')
    B_=Matrix.Rotation(Z_,4,'Z')   # kè và đường dạo sát sông
    dat('Ke',khoi('Ke',[(-52,-200,-1.2,-46,200,.10,'paving'),(-52.6,-200,-1.6,-52,200,.35,'stone'),(-41,-200,-.02,-37.5,200,.09,'paving')]),B_,lg='san')
    # bên A (đông nam): hồ bơi; bên B (tây bắc): sân nước và lối đi
    def san(L,lg='san'):dat('San',khoi('San',L),lg=lg)
    ho=[(16,-44,0,46,-14,.16,'paving'),(16.,-13.9,0,46,-13.2,.6,'planter'),(20,-36,.1,42,-24,.17,'water'),(19.6,-38.4,.12,42.4,-38,.24,'stone'),(19.6,-24,.12,42.4,-23.6,.24,'stone'),(19.6,-38,.12,20,-24,.24,'stone'),(42,-38,.12,42.4,-24,.24,'stone'),(30,-20.5,.1,38,-17,.17,'water')]
    ho+=[(21+i*3.1,-22.6,.16,21.7+i*3.1,-20.7,.46,'sofa',.05) for i in range(3)]+[(21+i*3.1,-41.8,.16,21.7+i*3.1,-39.9,.46,'sofa',.05) for i in range(7)]
    san(ho);san([(-46,14,0,-16,44,.16,'paving'),(-40,20,.1,-22,34,.17,'water'),(-22,20,.1,-21.6,34,.5,'stone'),(-40.4,20,.1,-40,34,.5,'stone'),(-40.4,34,.1,-21.6,34.4,.5,'stone'),(-40.4,19.6,.1,-21.6,20,.5,'stone')])
    san([(-3.5,-95,-.02,3.5,-15,.10,'paving'),(15,-3.5,-.02,95,3.5,.10,'paving'),(-3.5,15,-.02,3.5,95,.10,'paving'),(-95,-3.5,-.02,-15,3.5,.10,'paving')]+[(-60,-52,-.02,60,-49.5,.09,'paving'),(-60,49.5,-.02,60,52,.09,'paving'),(49.5,-52,-.02,52,52,.09,'paving'),(-52,-52,-.02,-49.5,52,.09,'paving')])
    # chòi nghỉ
    san([(24,-12.5,3.0,40,-7,3.15,'extT'),(24.2,-12.3,2.96,39.8,-7.2,3.0,'soffit')]+[(x,y,0,x+.18,y+.18,3,'slat') for x in(24.4,32,39.4) for y in(-12.2,-7.5)]+[(26+i*4.5,-11,.1,28.4+i*4.5,-9.8,.5,'sofa',.08) for i in range(3)]+[(26,-9.9,2.94,38,-9.8,2.955,'glow')])
    # cây Poly Haven: nạp một lần, đặt nhiều chỗ
    def nap(t):
        a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.abspath(f'models/{t}/m.gltf'));n=[o for o in bpy.data.objects if o not in a and o.type=='MESH'];z=[o for o in bpy.data.objects if o not in a]
        bpy.context.view_layer.update();ou=[]
        for o in n:
            o.data.transform(o.matrix_world);xs=[v.co for v in o.data.vertices];ou.append((o.data,(min(x.x for x in xs)+max(x.x for x in xs))/2,(min(x.y for x in xs)+max(x.y for x in xs))/2,min(x.z for x in xs),max(x.z for x in xs)))
        for o in z:bpy.data.objects.remove(o)
        return ou
    def trong(q,x,y,cao,xoay,z=0):
        m,cx,cy,z0,z1=q;s=cao/(z1-z0);dat('Cay',m,Matrix.Translation((x,y,z))@Matrix.Rotation(xoay,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((-cx,-cy,-z0)),lg='san')
    lon=[q for t in('island_tree_01','island_tree_02') for q in nap(t)];nho=[q for t in('tree_small_02',) for q in nap(t)];bui=[q for t in('shrub_02','shrub_03') for q in nap(t)];print([(q[0].name,len(q[0].vertices),round(q[4]-q[3],1)) for q in lon+nho+bui])
    cam=[(-17,-17,17,17),(15,-46,47,-6),(-47,13,-15,45),(-4.5,-95,4.5,95),(-95,-4.5,95,4.5)];cot=[]
    def ok(x,y,d):return all(not(a-1.5<x<c+1.5 and b-1.5<y<e+1.5) for a,b,c,e in cam) and all((x-u)**2+(y-w)**2>d*d for u,w in cot)
    n=0
    while n<420:
        x,y=tg(random.uniform(-35,46),random.uniform(-165,130))
        tr=x*c_+y*s_;ng=-x*s_+y*c_
        if tr>30 and abs(ng)<34 or not ok(x,y,4.6):n+=.05;continue     # chừa khoảng trống trước ống kính
        cot.append((x,y));trong(random.choice(lon) if random.random()<.75 else random.choice(nho),x,y,random.uniform(7.5,12.5),random.random()*6.28);n+=1
    for i in range(58):    # hàng cây dọc bờ sông
        x,y=tg(-43.6+random.uniform(-.5,.5),-175+i*5.6);trong(random.choice(lon),x,y,random.uniform(7,10.5),random.random()*6.28)
    for sd in(-1,1):       # hàng cây chạy dọc lối đi
        for i in range(5):
            for x,y in((sd*6.2,-20-i*8),(20+i*8,sd*6.2),(sd*6.2,20+i*8),(-20-i*8,sd*6.2)):
                if not(15<x<47 and -46<y<-6) and not(-47<x<-15 and 13<y<45):trong(nho[0] if i%2 else lon[1],x,y,random.uniform(5.2,6.6),random.random()*6.28)
    for i in range(1100):
        x,y=random.uniform(-70,70),random.uniform(-70,70)
        if abs(x)<15.4 and abs(y)<15.4 or any(a<x<c and b<y<e for a,b,c,e in cam[1:]):continue
        if noise.noise(Vector((x*.07,y*.07,3)))>.12:trong(random.choice(bui),x,y,random.uniform(.5,1.2),random.random()*6.28)
    for k in range(4):
        for i in range(26):
            q=Matrix.Rotation(k*math.pi/2,4,'Z')@Vector((-14+i*1.1,-13.9,0));trong(random.choice(bui),q.x,q.y,random.uniform(.6,1.0),random.random()*6.28,8.05)
    for x in range(17,46,2):trong(random.choice(bui),x,-13.5,1.0,x,.5)
    # cây chậu trên ban công
    for t in range(1,TANG+1):
        for k in range(4):
            if random.random()<.7:
                G=Matrix.Rotation(k*math.pi/2,4,'Z')@Matrix.Translation((NUA-11.8,-(NUA-.2),DAU+(t-1)*CAO));p=G@Vector((random.choice((6.8,11.6,12.05)),-1.4,0));trong(random.choice(bui),p.x,p.y,random.uniform(.8,1.3),random.random()*6.28,p.z)
    den=[tg(-47,-140+i*14) for i in range(21)]
    for i in range(-5,6):
        for x,y in((i*9,-4.6),(4.6,i*9),(i*9,4.6),(-4.6,i*9),(i*9,-48.6),(48.6,i*9),(i*9,48.6),(-48.6,i*9)):
            if max(abs(x),abs(y))>16 and not(16<x<46 and -44<y<-13):den.append((x,y))
    b=[]
    for x,y in den:b+=[(x-.05,y-.05,0,x+.05,y+.05,3.4,'black'),(x-.16,y-.16,3.4,x+.16,y+.16,3.62,'glow2')]
    dat('Den',khoi('Den',b),lg='san');json.dump(den,open(f'toa/den-{KM}.json','w'))
    for m in bpy.data.materials:
        if m.name not in bpy.data.materials or m.name in ms:continue
        try:
            if 'leaves' in m.name or 'leaf' in m.name:V.la(m)
        except StopIteration:pass
    bpy.ops.wm.save_as_mainfile(filepath=f'toa/toa-{KM}.blend');print('XONG',len(bpy.data.objects),[m.name for m in bpy.data.materials if m.name not in ms])
else:
    k,W,MAU=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);bpy.ops.wm.open_mainfile(filepath=f'toa/toa-{k}.blend');S=bpy.context.scene
    BT={**VL.CH,**VL.BA[1],'soffit':('#a5825c',.55),'slat':('#8a6a4a',.6),'ext':('#8f8578',.7,None,0,'son'),'extT':('#ddd6c8',.65,None,0,'son'),'paving':('#b9b2a4',.75,'terrazzo_tiles',2.4,'xam'),'planter':('#8d8678',.8),'frame':('#3a3330',.35),'brass':('#a88654',.32,None,0,'kl')}
    for m in bpy.data.materials:
        n=m.name.split('.')[0]
        if n=='glass':V.kinh(m)
        elif n in('glow','glow2'):V.sang(m);next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=26 if n=='glow' else 14
        elif n=='ceil':nt,o,b=V.moi(m);b.inputs['Base Color'].default_value=(.8,.78,.74,1);b.inputs['Emission Color'].default_value=(1,.74,.46,1);b.inputs['Emission Strength'].default_value=.55
        elif n=='water':
            nt,o,b=V.moi(m);b.inputs['Base Color'].default_value=(.02,.16,.20,1);b.inputs['Roughness'].default_value=.03;t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.6;t.inputs['Detail'].default_value=3;c=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(c.outputs['Object'],t.inputs[0]);p=nt.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=.12;p.inputs['Distance'].default_value=.2;nt.links.new(t.outputs[0],p.inputs['Height']);nt.links.new(p.outputs[0],b.inputs['Normal'])
        elif n=='grass':
            nt,o,b=V.moi(m);b.inputs['Roughness'].default_value=.95;t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=.9;t.inputs['Detail'].default_value=12;t.inputs['Roughness'].default_value=.75;c=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(c.outputs['Object'],t.inputs[0]);r=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(t.outputs[0],r.inputs[0]);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(.022,.045,.012,1);r.color_ramp.elements[1].position=.75;r.color_ramp.elements[1].color=(.09,.14,.035,1);nt.links.new(r.outputs[0],b.inputs['Base Color'])
        elif n in BT:
            a=list(BT[n]);a[4:]=['' if a[4] in('am','xamgo','oc') else a[4]] if len(a)>4 else [];V.mot(m,*a)
        elif 'leaves' in n or 'leaf' in n or 'shrub' in n or 'island' in n or 'tree' in n: # lá xanh đậm hơn
            q=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None);l=q and q.inputs['Base Color'].links
            if l:
                h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value=.535 if 'bark' not in n and 'trunk' not in n else .5;h.inputs['Saturation'].default_value=1.05;h.inputs['Value'].default_value=.62;m.node_tree.links.new(l[0].from_socket,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],q.inputs['Base Color']);q.inputs['Metallic'].default_value=0
    c=S.cycles;S.render.engine='CYCLES';c.samples=MAU;c.use_adaptive_sampling=False;c.max_bounces=8;c.diffuse_bounces=4;c.glossy_bounces=4;c.transparent_max_bounces=24;c.transmission_bounces=4;c.sample_clamp_indirect=4;c.sample_clamp_direct=0;c.blur_glossy=.5;c.use_denoising=False;c.caustics_reflective=False;c.caustics_refractive=False;c.pixel_filter_type='BLACKMAN_HARRIS'
    S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('LUONG',4));S.render.film_transparent=True;S.render.resolution_x=W;S.render.resolution_y=W*9//16;S.render.resolution_percentage=100
    L=S.view_layers[0];[L.lightgroups.add(name=g) for g in('troi','den','san','s1','s3') if g not in[x.name for x in L.lightgroups]]
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];w.lightgroup='troi';e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(os.path.abspath('toa/moi.exr'));nt.links.new(e.outputs[0],bg.inputs[0])
    p,t,r=may(k);c_=CAM[k]
    for x,y in json.load(open(f'toa/den-{k}.json')):
        l=bpy.data.lights.new('l','POINT');l.energy=95;l.color=(1,.74,.46);l.shadow_soft_size=.15;o=bpy.data.objects.new('l',l);o.location=(x,y,3.2);o.lightgroup='san';S.collection.objects.link(o)
    for q in((31,-31,-.3,240),(-31,27,-.3,150)):
        l=bpy.data.lights.new('h','AREA');l.energy=q[3]*4;l.color=(.45,.85,1.);l.shape='RECTANGLE';l.size=20;l.size_y=12;o=bpy.data.objects.new('h',l);o.location=(q[0],q[1],.35);o.rotation_euler=(0,0,0);o.lightgroup='san';S.collection.objects.link(o)
    for g,dg,cao in(('s1',-68,38),('s3',152,7)): # so với hướng nhìn: s1 từ phía sau lưng lệch trái, s3 ngược sáng bên trái
        a=math.radians(c_['az']+dg);h=math.radians(cao);v=Vector((math.cos(a)*math.cos(h),math.sin(a)*math.cos(h),math.sin(h)));l=bpy.data.lights.new(g,'SUN');l.energy=math.pi;l.angle=.0095;o=bpy.data.objects.new(g,l);o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();o.lightgroup=g;S.collection.objects.link(o)
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);co.location=p;co.rotation_euler=t.to_track_quat('-Z','Y').to_euler();S.collection.objects.link(co);S.camera=co;cam.sensor_width=36;cam.lens=36*c_['f']*9/16;cam.shift_x=.5-c_['x'];cam.shift_y=-(.5-c_['troi'])*9/16;cam.clip_end=2000;cam.clip_start=1
    L.cycles.denoising_store_passes=True;S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.image_settings.color_depth='16';S.render.filepath=os.path.abspath(f'toa/{k}{W}.exr')
    if 'gan' in sys.argv:S.render.use_border=S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=.5,.7,.12,1.;S.render.filepath=os.path.abspath(f'toa/{k}{W}g.exr')   # chỉ khung toà nhà, thật nét
    import time;t0=time.time();bpy.ops.render.render(write_still=True);print('XONG',k,round(time.time()-t0),'giây')
