# Dựng toà nhà mẫu trong Blender và xuất GLB. Mỗi căn là một vật thể tên CAN_<tầng><căn>, mỗi tiện ích là TIEN_<tên>.
# Đây chỉ là file mẫu: team 3D xuất file của họ từ 3ds Max / Unreal / Blender với cùng cách đặt tên là web tự nhận.
# Chạy: python toa.py ../site/tep/toa-nha.glb
import bpy,sys,math,random
from mathutils import Matrix
random.seed(3);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
TANG,DAU,CAO,NUA=24,8,3.2,10.6
def vl(ten,mau,nham=.8,kl=0,phat=None):
    m=bpy.data.materials.new(ten);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*mau,1);b.inputs['Roughness'].default_value=nham;b.inputs['Metallic'].default_value=kl
    if phat: b.inputs['Emission Color'].default_value=(*phat,1);b.inputs['Emission Strength'].default_value=1
    return m
V=dict(sango=vl('SanGo',(.50,.33,.19),.55),sango2=vl('TuGo',(.36,.22,.13),.6),vai=vl('Vai',(.62,.55,.45),.95),tham=vl('Tham',(.20,.33,.38),1),dam=vl('GoDam',(.12,.08,.05),.5),ga=vl('Ga',(.85,.83,.79),.95),tuong=vl('Tuong',(.86,.84,.80)),kinh=vl('Kinh',(.045,.06,.07),.08),go=vl('Go',(.42,.24,.12),.6),lan=vl('LanCan',(.62,.76,.78),.1),la=vl('La',(.16,.28,.12),.95),san=vl('San',(.72,.70,.66),.9),nuoc=vl('Nuoc',(.02,.30,.36),.05),cam=vl('SanBong',(.55,.13,.05),.8),lam=vl('VienSan',(.03,.10,.22),.8),su=vl('SanChoi',(.62,.36,.06),.9),chay=vl('DuongChay',(.42,.14,.09),.9))
def luoi(ten,hop):  # hop: (vật liệu, x0,y0,z0,x1,y1,z1) theo trục web: x đông, y cao, z nam
    P,F,I=[],[],[];ds=[]
    for h in hop:
        k,x0,y0,z0,x1,y1,z1=h
        if k not in ds:ds.append(k)
        n=len(P);P+=[(x,-z,y) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
        for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):F.append([n+i for i in f]);I.append(ds.index(k))
    m=bpy.data.meshes.new(ten);m.from_pydata(P,[],F);[m.materials.append(V[k]) for k in ds];m.polygons.foreach_set('material_index',I);m.update()
    import bmesh;b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(m);b.free();return m
def dat(ten,m,M=None,cha=None):
    o=bpy.data.objects.new(ten,m);S.collection.objects.link(o)
    if M is not None:o.matrix_world=M
    return o
can=[]
for a,b in((-.2,.15),(2.72,3),(6.05,6.3),(11.35,11.8)):can.append(('tuong',a,0,0,b,2.9,.2))
for a,b in((-.2,.25),(4.3,4.7),(7,8.2)):can.append(('tuong',11.6,0,-b,11.8,2.9,-a))
can+=[('tuong',0,2.62,0,11.8,2.9,.2),('tuong',11.6,2.62,-8,11.8,2.9,0),('tuong',-.2,0,-8.2,0,2.9,0),('tuong',0,0,-8.2,11.8,2.9,-8),
 ('tuong',6.05,-.3,-.3,12.4,0,1.9),('tuong',-.2,-.3,-.3,6.05,0,.9),('tuong',11.6,-.3,-8.2,12.4,0,1.0),('tuong',.4,0,.42,5.8,.3,.82)]
can+=[('go',11.86,0,-7.1-i*.24,12.3,2.9,-7.0-i*.24) for i in range(5)]
can+=[('kinh',a,0,.02,b,2.62,.1) for a,b in((.15,2.72),(3,6.05),(6.3,11.35))]+[('kinh',11.62,0,-b,11.7,2.62,-a) for a,b in((.25,4.3),(4.7,7))]
for a0,a1,n in((3,6.05,2),(6.3,11.35,3)):can+=[('go',a0+(a1-a0)*i/n-.03,0,.09,a0+(a1-a0)*i/n+.03,2.62,.16) for i in range(1,n)]
can+=[('lan',6.17,.05,1.76,11.68,1.08,1.79),('go',6.15,1.08,1.74,11.7,1.13,1.80)]
can+=[('la',x-s,.25,z-s*.7,x+s,.3+s*1.7,z+s*.7) for x,z,s in((1.2,.62,.28),(2.3,.62,.3),(4.4,.62,.32),(11.1,1.35,.42))]
# trong nhà: thấy khi kéo căn ra (x, y, z) với z âm là vào trong
can+=[('sango',.02,0,-7.98,11.58,.04,-.02)]
T=lambda x0,z0,x1,z1:('tuong',x0,0,z0,x1,2.55,z1)
can+=[T(2.8,-4.2,2.92,-.02),T(6.1,-4.2,6.22,-.9),T(0,-4.32,2.0,-4.2),T(2.92,-4.32,5.2,-4.2),T(2.1,-8,2.22,-5.4),T(3.9,-8,4.02,-5.4),T(6.1,-8,6.22,-6.6)]
can+=[('vai',9.4,.04,-1.0,11.3,.45,-3.9),('vai',10.9,.45,-1.0,11.35,.85,-3.9),('tham',7.2,.04,-3.8,9.5,.06,-1.1),('dam',7.9,.06,-3.0,8.9,.4,-1.9),('dam',6.3,.04,-3.7,6.65,.5,-1.2),
 ('dam',8.0,.68,-6.4,10.2,.75,-5.3),('dam',8.9,.04,-6.0,9.3,.68,-5.7),('sango2',6.3,.04,-7.95,11.5,.9,-7.35)]+[('vai',x,.04,z,x+.45,.46,z+.45) for x in(8.2,9.4) for z in(-6.95,-5.2)]
can+=[('ga',3.5,.04,-3.9,5.3,.5,-1.8),('sango2',3.2,.04,-4.15,5.6,1.0,-3.95),('tham',3.6,.5,-3.0,5.2,.56,-1.8),('ga',.5,.04,-3.9,2.0,.5,-1.8),('sango2',.2,.04,-4.15,2.4,1.0,-3.95),('tham',.55,.5,-3.0,1.95,.56,-1.8),('ga',.1,.04,-7.9,.9,.55,-6.3),('ga',2.4,.04,-7.9,3.7,.8,-7.4)]
M=luoi('Can',can)
for t in range(1,TANG+1):
    for k in range(4):
        G=Matrix.Rotation(k*math.pi/2,4,'Z')@Matrix.Translation((NUA-11.8,-(NUA-.2),DAU+(t-1)*CAO));dat(f'CAN_{t:02d}{k+1:02d}',M,G)
Y=DAU+TANG*CAO
than=[('tuong',-9.5,2,-9.5,9.5,Y-.3,9.5),('kinh',-12.5,.6,-12.5,12.5,6.8,12.5),('san',-15,0,-15,15,.6,15),('tuong',-14.5,6.7,-14.5,14.5,7.7,14.5),('tuong',-11.5,Y-.3,-11.5,11.5,Y+.05,11.5),('tuong',-5.5,Y,-5.5,5.5,Y+3.9,5.5),('go',-8.5,Y+3.9,-8.5,8.5,Y+4.25,8.5)]
for j in range(9):
    a=-13+j*3.25
    for x,z in((a,13.4),(13.4,-a),(-a,-13.4),(-13.4,a)):than.append(('tuong',x-.35,.6,z-.35,x+.35,6.8,z+.35))
dat('ThanToa',luoi('ThanToa',than))
# tiện ích quanh chân toà
dat('TIEN_hoboi',luoi('hb',[('san',24,0,7,62,.35,38),('nuoc',28,.3,13.2,53,.42,25.7),('nuoc',50,.3,28.5,56,.42,35.5)]+[('tuong',28+i*3.4,.35,9,29+i*3.4,.75,11) for i in range(8)]+[('tuong',28+i*6.8,2.4,8.6,30.6+i*6.8,2.55,11.2) for i in range(4)]))
dat('TIEN_gym',luoi('gy',[('san',-3,0,33,20,.35,49),('kinh',-1.5,.35,34.5,18.5,3.7,47),('go',-2.8,3.7,33.2,19.8,4.2,48.6)]+[('tuong',x,.35,z,x+.3,3.7,z+.3) for x in(-1.7,5,11.6,18.3) for z in(34.3,46.9)]))
dat('TIEN_bongro',luoi('br',[('lam',32,0,-36,64,.12,-17),('cam',34,.1,-34,62,.2,-19),('lam',34,.18,-29,39.8,.26,-24),('lam',56.2,.18,-29,62,.26,-24)]+[('tuong',x,0,-26.8,x+.3,3.9,-26.4) for x in(33,62.7)]+[('tuong',x,2.9,-27.5,x+.15,4,-25.7) for x in(34,61.8)]))
dat('TIEN_treem',luoi('te',[('su',-60,0,15,-40,.15,33),('chay',-54,.15,20,-46,.22,28),('tuong',-52,.2,22,-50,2.6,24),('lam',-50,.2,22.6,-46,1.4,23.4)]))
def tron(ten,n,k):  # đường chạy: vành bầu dục
    import bmesh;b=bmesh.new();a=[]
    for i in range(n):
        g=i/n*2*math.pi;c,s=math.cos(g),math.sin(g);q=lambda r:(math.copysign(abs(c)**.45,c)*r,math.copysign(abs(s)**.45,s)*r*.86);a.append([b.verts.new((*q(r),.08)) for r in(70,73.5)])
    for i in range(n):b.faces.new((a[i][0],a[i][1],a[(i+1)%n][1],a[(i+1)%n][0]))
    m=bpy.data.meshes.new(ten);b.to_mesh(m);b.free();m.materials.append(V[k]);return m
dat('TIEN_chay',tron('ch',72,'chay'))
import bmesh
def cay():
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)
    for v in b.verts:v.co*=1+random.uniform(-.14,.14);v.co.z=v.co.z*1.05+1.6
    bmesh.ops.create_cone(b,segments=6,radius1=.13,radius2=.1,depth=1.4,cap_ends=False,matrix=Matrix.Translation((0,0,.4)));m=bpy.data.meshes.new('Cay');b.to_mesh(m);b.free();m.materials.append(V['la']);[setattr(p,'use_smooth',True) for p in m.polygons];return m
C=[cay() for _ in range(3)];n=0
cam=[(20,3,66,42),(-6,30,23,51),(29,-39,67,-14),(-63,12,-37,36),(-18,-18,18,18)]
while n<120:
    x,z=random.uniform(-80,80),random.uniform(-70,70)
    if any(a<x<c and b<z<d for a,b,c,d in cam):continue
    r=random.uniform(1.8,3.6);dat(f'Cay_{n}',C[n%3],Matrix.Translation((x,-z,0))@Matrix.Rotation(random.random()*6,4,'Z')@Matrix.Scale(r,4));n+=1
bpy.ops.export_scene.gltf(filepath=sys.argv[1],export_format='GLB',export_yup=True,export_apply=False,export_texcoords=False,export_animations=False)
print('căn',sum(o.name.startswith('CAN_') for o in S.objects))
