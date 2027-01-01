import bpy,bmesh,math,random,sys
from mathutils import Vector,Matrix,noise
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
mats={}
ALB=dict(wall=(.86,.85,.82),wallA=(.42,.52,.55),ceil=(.9,.9,.89),floor=(.50,.38,.27),tile=(.62,.60,.56),deck=(.45,.33,.24),frame=(.06,.06,.07),ext=(.85,.84,.8),extT=(.85,.84,.8),
 oak=(.52,.38,.26),walnut=(.27,.16,.10),white=(.82,.81,.78),stone=(.80,.79,.77),metal=(.6,.6,.6),brass=(.7,.5,.25),black=(.04,.04,.045),
 sofa=(.80,.77,.71),coral=(.80,.25,.16),ochre=(.80,.52,.12),blue=(.12,.22,.42),bed=(.85,.84,.81),duvet=(.62,.72,.76),rug=(.78,.72,.62),curtain=(.88,.86,.82),
 leaf=(.12,.25,.07),mirror=(.6,.65,.68),porc=(.88,.88,.88),glow=(1,.8,.55),art1=(.6,.5,.4),art2=(.5,.6,.6),art3=(.7,.5,.3),art4=(.7,.5,.3),book=(.5,.3,.2),glass=(.8,.9,.9),wtile=(.75,.79,.78),door=(.46,.33,.22))
def mat(n):
    if n in mats: return mats[n]
    m=bpy.data.materials.new(n); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF'); c=ALB[n]; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.8
    mats[n]=m; return m
G={'shell':[],'prop':[],'glass':[]}
def reg(o,grp): G[grp].append(o); return o
def obj(name,bm,m,grp):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    me.materials.append(mat(m)); return reg(o,grp)
def boxuv(me,mw=Matrix()):
    uv=me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n=p.normal; a=max(range(3),key=lambda i:abs(n[i]))
        for li in p.loop_indices:
            v=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v.y,v.z) if a==0 else (v.x,v.z) if a==1 else (v.x,v.y))
def box(x0,y0,z0,x1,y1,z1,m,grp='prop',bev=0,seg=2,tess=None,rot=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    s=Vector((x1-x0,y1-y0,z1-z0)); c=Vector((x0+x1,y0+y1,z0+z1))/2
    for v in bm.verts: v.co=Vector((v.co.x*s.x,v.co.y*s.y,v.co.z*s.z))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.5,affect='EDGES')
    t=0
    if t:
        for ax in range(3):
            n=int(s[ax]/t)
            for i in range(1,n+1):
                no=[0,0,0];no[ax]=1;co=[0,0,0];co[ax]=-s[ax]/2+s[ax]*i/(n+1)
                bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no)
    M=Matrix.Translation(c)@Matrix.Rotation(rot,4,'Z')
    o=obj('b',bm,m,grp); boxuv(o.data); o.data.transform(M); 
    if bev: 
        o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(50 if seg>1 else 30))
    return o
def cyl(x,y,z0,z1,r0,r1,m,seg=24,grp='prop',ax=None,cap=True,rings=1):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=cap,segments=seg,radius1=r0,radius2=r1,depth=z1-z0)
    for i in range(1,rings):
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,-(z1-z0)/2+(z1-z0)*i/rings),plane_no=(0,0,1))
    o=obj('c',bm,m,grp); boxuv(o.data)
    M=Matrix.Translation((x,y,(z0+z1)/2))
    if ax: M=M@ax
    o.data.transform(M); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(40)); return o
def rod(a,b,r,m,seg=10):
    a,b=Vector(a),Vector(b); d=b-a
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=d.length)
    o=obj('r',bm,m,'prop'); boxuv(o.data); o.data.transform(Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7); return o
def soft(x,y,z,sx,sy,sz,m,rot=(0,0,0),e=4.,puff=0,n=14,wr=0):
    """superellipsoid cushion"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=n+10,use_grid_fill=True)
    for v in bm.verts:
        p=v.co.copy(); l=(abs(p.x)**e+abs(p.y)**e+abs(p.z)**e)**(1/e); q=p/l
        if puff: q.z*=1+puff*(1-q.x**2)*(1-q.y**2)-puff*.5
        if wr: q.z+=wr*noise.noise(Vector((q.x*3+x*7,q.y*3+y*5,q.z)))
        v.co=Vector((q.x*sx/2,q.y*sy/2,q.z*sz/2))
    o=obj('s',bm,m,'prop'); boxuv(o.data)
    from mathutils import Euler
    o.data.transform(Matrix.Translation((x,y,z))@Euler(rot).to_matrix().to_4x4()); o.data.shade_smooth(); return o
H=2.9
def W(x0,y0,x1,y1,z0=0,z1=H,m='wall'): return box(x0,y0,z0,x1,y1,z1,m,'shell')
# ---------- shell
box(0,0,-.02,11.6,8,0,'floor','shell'); box(-.2,-.2,-.3,11.8,8.2,-.021,'ext','shell')
ceil=box(0,0,H,11.6,8,H+.02,'ceil','shell'); 
W(-.2,-.2,0,8.2); W(0,8,11.8,8.2)
def wallh(y0,y1,x0,x1,doors,m='wall'):
    x=x0
    for a,b in doors: W(x,y0,a,y1,m=m); W(a,y0,b,y1,2.25,H,m); x=b
    W(x,y0,x1,y1,m=m)
def wallv(x0,x1,y0,y1,doors=[],m='wall'):
    y=y0
    for a,b in doors: W(x0,y,x1,a,m=m); W(x0,a,x1,b,2.25,H,m); y=b
    W(x0,y,x1,y1,m=m)
# facade south
for a,b in ((0,.15),(2.72,3.0),(6.05,6.3),(11.35,11.8)): W(a,-.2,b,0)
for a,b in ((.15,2.72),(3.0,6.05),(6.3,11.35)): W(a,-.2,b,0,2.62,H)
W(11.6,0,11.8,.25); W(11.6,4.3,11.8,4.7); W(11.6,7.0,11.8,8)
for a,b in ((.25,4.3),(4.7,7.0)): W(11.6,a,11.8,b,2.62,H)
wallv(2.8,2.92,0,4.2); wallv(6.1,6.22,0,4.32)
wallh(4.2,4.32,0,6.1,[(1.8,2.65),(4.9,5.75)])
wallh(5.4,5.52,0,4.6,[(1.3,2.05),(3.4,4.15)]); wallv(2.3,2.42,5.52,8); wallv(4.6,4.72,5.4,8); wallv(6.22,6.34,6.1,8)
box(.0,5.52,0,2.3,8,.012,'tile','shell'); box(2.42,5.52,0,4.6,8,.012,'tile','shell')
# headboard feature wall master / bath tiles
box(2.921,.02,0,2.945,4.18,1.25,'wallA','shell'); 
box(.001,7.975,0,2.3,7.999,2.4,'wtile','shell'); box(.001,5.53,0,.02,7.98,2.4,'wtile','shell')
box(0,0,0,11.6,.015,.08,'white','shell') if 0 else None
# balcony + eaves
box(6.05,-1.9,-.3,11.8,-.2,-.03,'ext','shell'); box(6.15,-1.8,-.03,11.7,-.2,0,'deck','shell')
box(6.05,-1.9,H,11.8,-.2,H+.3,'extT','shell'); box(-.2,-.9,-.3,6.05,-.2,0,'ext','shell'); box(-.2,-.9,H,6.05,-.2,H+.3,'extT','shell')
box(11.8,-1.9,H,12.4,8.2,H+.3,'extT','shell'); box(11.8,-1.9,-.3,12.4,8.2,0,'ext','shell')
# baseboards
def base(x0,y0,x1,y1): box(x0,y0,0,x1,y1,.07,'white','prop')
base(0,4.185,1.8,4.2);base(2.92,4.185,4.9,4.2);base(6.22,.05,6.235,4.32);base(2.786,.05,2.8,4.2);base(0,.05,.014,4.2);base(6.085,.05,6.1,4.2);base(6.205,6.1,6.22,8)
# ---------- windows
def win(p0,p1,n,horizontal,z1=2.6,z0=0.0):
    f=.05
    ax=0 if horizontal else 1
    def bb(a0,a1,z0,z1,t=.07):
        if horizontal: box(a0,-.1-t/2,z0,a1,-.1+t/2,z1,'frame')
        else: box(11.7-t/2,a0,z0,11.7+t/2,a1,z1,'frame')
    bb(p0,p1,z0,z0+f);bb(p0,p1,z1-f,z1+.02)
    for i in range(n+1):
        c=p0+(p1-p0)*i/n; bb(max(p0,c-f/2),min(p1,c+f/2),z0,z1)
    if horizontal: box(p0,-.105,z0,p1,-.095,z1,'glass','glass')
    else: box(11.695,p0,z0,11.705,p1,z1,'glass','glass')
win(.15,2.72,2,True);win(3.0,6.05,3,True);win(6.3,11.35,4,True);win(.25,4.3,3,False);win(4.7,7.0,2,False)
# railing
box(6.17,-1.78,.05,11.68,-1.765,1.08,'glass','glass');box(6.17,-1.78,.05,6.185,-.2,1.08,'glass','glass');box(11.665,-1.78,.05,11.68,-.2,1.08,'glass','glass')
rod((6.17,-1.77,1.1),(11.68,-1.77,1.1),.022,'frame');rod((6.18,-1.77,1.1),(6.18,-.2,1.1),.022,'frame');rod((11.67,-1.77,1.1),(11.67,-.2,1.1),.022,'frame')
# curtains
def curtain(a0,a1,horizontal,off,z1=2.72):
    bm=bmesh.new(); n=int((a1-a0)/.018); rows=9; g=[]
    for j in range(rows+1):
        r=[]
        for i in range(n+1):
            a=a0+(a1-a0)*i/n; w=math.sin(i*.018/.115*math.pi*2+noise.noise(Vector((a*3,0,1)))*1.2)*.045*(.75+.25*j/rows)
            z=.02+(z1-.02)*(1-j/rows); r.append(bm.verts.new((a,off+w,z) if horizontal else (off+w,a,z)))
        g.append(r)
    for j in range(rows):
        for i in range(n): bm.faces.new((g[j][i],g[j+1][i],g[j+1][i+1],g[j][i+1]))
    o=obj('cur',bm,'curtain','prop'); boxuv(o.data); o.data.shade_smooth()
    if horizontal: rod((a0-.02,off,z1+.02),(a1+.02,off,z1+.02),.012,'black')
curtain(6.28,6.95,True,.14);curtain(10.9,11.36,True,.14);curtain(.2,.62,False,11.46);curtain(3.85,4.42,False,11.46)
curtain(3.0,3.55,True,.14);curtain(5.5,6.05,True,.14);curtain(.08,.45,True,.14);curtain(2.35,2.75,True,.14)
# doors
def door(x0,x1,y,rot=0): 
    box(x0,y-.02,0.01,x1,y+.02,2.23,'door',bev=.004,seg=1); rod((x1-.08,y-.07,1.0),(x1-.08,y+.07,1.0),.012,'brass'); 
def dooropen(hx,hy,w,ang):
    c=Vector((math.cos(ang),math.sin(ang),0))*w/2
    box(hx+c.x-w/2,hy+c.y-.02,.01,hx+c.x+w/2,hy+c.y+.02,2.23,'door',bev=.004,seg=1,rot=ang)
dooropen(2.66,4.16,.82,math.radians(-88));dooropen(5.75,4.18,.84,math.radians(-85));dooropen(1.3,5.53,.74,math.radians(95));door(3.41,4.14,5.46);
box(4.95,7.94,0,5.95,7.99,2.25,'walnut',bev=.004,seg=1);rod((5.8,7.9,.9),(5.8,7.9,1.35),.012,'brass')
# ---------- living
def sofa(x,y,L,rot=0):
    # back along -x , facing +x ; centre y
    box(x,y-L/2,.12,x+.98,y+L/2,.30,'sofa',bev=.05,seg=3)
    n=3; w=(L-.36)/n
    for i in range(n):
        c=y-L/2+.18+w*(i+.5)
        soft(x+.60,c,.385,.80,w*1.01,.22,'sofa',e=7,puff=.12)
        soft(x+.24,c,.64,.62,w*.99,.24,'sofa',rot=(0,math.radians(-76),0),e=5,puff=.25)
    for s in (-1,1): soft(x+.48,y+s*(L/2-.08),.38,.98,.2,.56,'sofa',e=7)
    soft(x+.07,y,.45,.2,L-.05,.66,'sofa',e=8)
    for a in (.1,.88):
        for s in (-1,1): cyl(x+a,y+s*(L/2-.12),0,.13,.018,.024,'black',10)
sofa(6.32,2.0,2.75)
soft(6.78,1.05,.66,.46,.46,.17,'coral',rot=(math.radians(8),math.radians(-68),0),e=3.2,puff=.5)
soft(6.84,2.95,.66,.46,.46,.17,'blue',rot=(math.radians(-10),math.radians(-66),0),e=3.2,puff=.5)
soft(6.92,2.62,.62,.38,.38,.15,'ochre',rot=(math.radians(6),math.radians(-60),0),e=3.2,puff=.5)
box(6.75,.45,.0,10.15,3.5,.018,'rug',bev=.006,seg=1,tess=.14)
# side table + floor lamp
cyl(6.75,3.72,.0,.02,.16,.16,'brass',28);cyl(6.75,3.72,.02,.48,.014,.014,'brass',10);cyl(6.75,3.72,.48,.505,.24,.24,'stone',36)
cyl(6.5,.32,0,.025,.15,.15,'black',28);rod((6.5,.32,.02),(6.5,.32,1.45),.011,'black');cyl(6.5,.32,1.4,1.72,.2,.15,'glow',32,cap=False,rings=3)
# art above sofa (on wall x=6.22)
def art(x,y0,z0,y1,z1,m,face=1):
    box(x,y0-.02,z0-.02,x+.025*face if face>0 else x,y1+.02,z1+.02,'oak') if face>0 else box(x-.025,y0-.02,z0-.02,x,y1+.02,z1+.02,'oak')
    bm=bmesh.new(); xx=x+.028*face; ys=(y0,y1) if face>0 else (y1,y0)
    vs=[bm.verts.new(p) for p in ((xx,ys[0],z0),(xx,ys[1],z0),(xx,ys[1],z1),(xx,ys[0],z1))]; bm.faces.new(vs)
    o=obj('art',bm,m,'prop'); uv=o.data.uv_layers.new(name='UVMap')
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
art(6.22,1.05,1.3,2.95,2.35,'art1')
# ---------- dining chairs + kitchen
def chair(x,y,rot,col='ochre'):
    st=len(G['prop'])
    soft(0,0,.45,.47,.46,.07,col,e=5,puff=.1,n=8)
    for sx in(-1,1):
        rod((sx*.2,-.19,.43),(sx*.22,-.22,0),.014,'walnut',8); rod((sx*.2,.17,.0),(sx*.19,.21,.78),.014,'walnut',8)
    bm=bmesh.new(); n=14; g=[]
    for j in range(5):
        r=[]
        for i in range(n+1):
            a=(i/n-.5)*2.3; r.append(bm.verts.new((math.sin(a)*.25,.06+math.cos(a)*.18,.62+j*.05)))
        g.append(r)
    for j in range(4):
        for i in range(n): bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
    ret=bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.022)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    o=obj('bk',bm,'walnut','prop');boxuv(o.data);o.data.shade_smooth();o.data.set_sharp_from_angle(angle=.8)
    for o in G['prop'][st:]: o.data.transform(Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z'))
box(8.2,4.12,.72,10.2,5.0,.76,'oak',bev=.012,seg=3)
for sx in (8.45,9.95):
    for sy in(4.3,4.82): rod((sx,sy,.72),(sx+(.12 if sx>9 else -.12),sy+(.06 if sy>4.5 else -.06),0),.024,'oak',12)
for x in (8.78,9.62): chair(x,3.93,math.pi,'ochre');chair(x,5.18,0,'ochre')
# island
box(7.7,5.98,.08,9.9,6.62,.87,'oak',bev=.004,seg=1);box(7.6,5.82,.87,10.0,6.72,.91,'stone',bev=.006);box(7.75,6.03,0,9.85,6.57,.08,'black')
for i in range(27): box(7.705+i*.0812,5.945,.09,7.705+i*.0812+.055,5.972,.865,'oak',bev=.003,seg=1)
# back run
box(6.36,7.38,.0,7.62,8,2.45,'white',bev=.004,seg=1)
for x in(6.36,6.99): box(x+.003,7.352,.02,x+.627,7.374,2.448,'white',bev=.002,seg=1)
box(7.06,7.335,.75,7.58,7.385,1.32,'black',bev=.01);rod((7.1,7.31,1.27),(7.54,7.31,1.27),.009,'metal');box(7.06,7.335,1.36,7.58,7.385,1.76,'black',bev=.01)
rod((6.93,7.325,.7),(6.93,7.325,1.5),.009,'brass')
box(7.62,7.42,.08,11.58,8,.86,'white',tess=.25);box(7.62,7.36,.86,11.6,8,.9,'stone',bev=.005);box(7.66,7.48,0,11.58,7.5,.08,'black')
for i in range(8): 
    x=7.62+i*.495; box(x+.004,7.40,.09,x+.491,7.422,.62,'white',bev=.003,seg=1);box(x+.004,7.40,.63,x+.491,7.422,.85,'white',bev=.003,seg=1)
    rod((x+.12,7.385,.74),(x+.37,7.385,.74),.007,'brass',8)
box(7.62,7.975,.9,11.6,7.995,1.5,'stone')
box(7.62,7.66,1.5,11.6,8,2.45,'oak',tess=.25)
for i in range(8): x=7.62+i*.4975; box(x+.003,7.632,1.503,x+.4945,7.655,2.448,'oak',bev=.002,seg=1)
box(7.7,7.7,1.488,11.5,7.73,1.499,'glow')
box(8.2,7.5,.901,8.8,7.88,.908,'black',bev=.003,seg=1)  # hob
box(10.0,7.5,.80,10.6,7.86,.902,'metal') ; box(10.03,7.53,.9,10.57,7.83,.9035,'black')
rod((10.3,7.9,.9),(10.3,7.9,1.2),.012,'brass')
for i in range(8):
    a=math.pi*i/8;b=math.pi*(i+1)/8; rod((10.3,7.81+.09*math.cos(a),1.2+.09*math.sin(a)),(10.3,7.81+.09*math.cos(b),1.2+.09*math.sin(b)),.012,'brass')
def stool(x,y):
    soft(x,y,.66,.38,.38,.08,'coral',e=2.6,n=8);cyl(x,y,.60,.63,.13,.13,'walnut',24)
    for a in range(4): t=a*math.pi/2+.78; rod((x+.11*math.cos(t),y+.11*math.sin(t),.61),(x+.2*math.cos(t),y+.2*math.sin(t),0),.012,'walnut',8)
    for a in range(16): t=a/16*2*math.pi;u=(a+1)/16*2*math.pi; rod((x+.175*math.cos(t),y+.175*math.sin(t),.22),(x+.175*math.cos(u),y+.175*math.sin(u),.22),.007,'brass',6)
# ---------- master bed : headboard on wall x=2.92 facing east? place head at west wall
def bed(x,y,L,Wd,hx=1,du='duvet'):
    box(x+.06,y-Wd/2-.04,.1,x+L+.04,y+Wd/2+.04,.30,'oak',bev=.02,seg=3)
    soft(x+L/2+.04,y,.42,L-.04,Wd,.26,'bed',e=9,n=12)
    # duvet
    bm=bmesh.new(); nx,ny=46,46; g=[]; x0=x+.62;x1=x+L+.03
    for i in range(nx+1):
        r=[]
        for j in range(ny+1):
            u=i/nx;v=(j/ny-.5)*2; px=x0+(x1-x0)*u; py=y+v*(Wd/2+.05); e=max(0,(abs(v)-.86)/.14); f=max(0,(u-.93)/.07)
            z=.585+.03*noise.noise(Vector((px*2.2,py*2.2,0)))+.018*noise.noise(Vector((px*6,py*5,3)))
            z-=.30*(e**2)+.30*f**2 - .1*min(e,f); 
            if u<.06: z-=.03*(1-u/.06)
            r.append(bm.verts.new((px,py+(.03*noise.noise(Vector((px*5,z*4,v)))*e),z)))
        g.append(r)
    for i in range(nx):
        for j in range(ny): bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
    o=obj('duv',bm,du,'prop');boxuv(o.data);o.data.shade_smooth()
    k=2 if Wd>1.3 else 1
    for i in range(k):
        yy=y+(i-(k-1)/2)*Wd*.48
        soft(x+.24,yy,.69,.46,.68,.17,'bed',rot=(0,math.radians(-38),0),e=3.4,puff=.45,wr=.05); 
        soft(x+.42,yy,.68,.42,.62,.16,du,rot=(0,math.radians(-34),0),e=3.4,puff=.45,wr=.05)
    if k==2: soft(x+.62,y,.68,.3,.55,.14,'coral',rot=(0,math.radians(-34),0),e=3.2,puff=.45)
bed(2.99,1.95,2.05,1.7)
for i in range(6): soft(2.985,.75+i*.48,.78,.09,.475,.95,'sofa',e=9,n=8)
for y in(.72,3.2):
    cyl(3.2,y,1.42,1.62,.12,.09,'glow',24,cap=False,rings=2);rod((3.2,y,1.62),(3.2,y,2.9),.004,'black',6)
box(3.4,.7,0,5.5,3.3,.016,'rug',bev=.005,seg=1,tess=.16)
art(6.1,1.5,1.2,2.4,2.3,'art2',-1)
def artY(x0,z0,x1,z1,m,y=4.2):
    box(x0-.02,y-.025,z0-.02,x1+.02,y,z1+.02,'walnut')
    bm=bmesh.new();vs=[bm.verts.new(p) for p in((x0,y-.028,z0),(x1,y-.028,z0),(x1,y-.028,z1),(x0,y-.028,z1))];bm.faces.new(vs);o=obj('art',bm,m,'prop');uv=o.data.uv_layers.new(name='UVMap')
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
artY(.55,1.25,1.0,1.85,'art3');artY(1.12,1.25,1.57,1.85,'art4')
# wardrobe master at y wall 4.2 x3..4.75
box(2.96,3.62,0,4.75,4.19,2.5,'oak',tess=.25)
for i in range(3): x=2.96+i*.597; box(x+.003,3.592,.02,x+.594,3.615,2.498,'oak',bev=.002,seg=1)
for i in range(3): x=2.96+i*.597; rod((x+.54,3.575,1.0),(x+.54,3.575,1.3),.007,'brass',8)
# ---------- bed2: study/kid
bed(.05,3.55,2.0,1.0,du='ochre'); 
box(.25,.42,.72,.86,2.1,.75,'oak',bev=.006)
for p in((.29,.46),(.82,.46),(.29,2.06),(.82,2.06)): rod((*p,.72),(*p,0),.016,'black')
chair(1.12,1.3,-math.pi/2,'blue')
for i,z in enumerate((1.45,1.8)):
    box(.0,.6,z,.24,2.0,z+.025,'oak')
    y=.68
    while y<1.6-i*.3: w=random.uniform(.02,.045);h=random.uniform(.17,.25);box(.04,y,z+.025,.2,y+w*.92,z+.025+h,random.choice(['book','coral','blue','ochre','white','sofa']),tess=1);y+=w
box(.9,2.2,0,2.6,3.0,.014,'rug',bev=.004,seg=1,tess=.2) if 0 else None
# ---------- bath
box(1.2,7.45,.35,2.28,7.97,.62,'oak',tess=.2);box(1.18,7.43,.62,2.29,7.98,.65,'stone');soft(1.72,7.68,.70,.46,.36,.13,'porc',e=3,n=8)
box(1.25,7.96,1.05,2.2,7.974,2.0,'mirror');box(1.25,7.95,2.02,2.2,7.974,2.045,'glow')
rod((1.72,7.92,.65),(1.72,7.92,.9),.011,'brass');rod((1.72,7.92,.9),(1.72,7.78,.9),.009,'brass')
soft(1.9,6.6,.22,.5,.36,.4,'porc',e=3.4,n=10);soft(1.88,6.6,.43,.48,.37,.04,'porc',e=5,n=8);box(2.13,6.38,.3,2.29,6.82,.82,'porc',bev=.03,seg=3)
box(.9,6.2,.02,.91,7.97,2.1,'glass','glass');rod((.15,7.93,2.1),(.45,7.93,2.1),.01,'brass');cyl(.45,7.75,2.08,2.1,.12,.12,'brass',24);rod((.45,7.93,2.1),(.45,7.75,2.1),.01,'brass')
# wc2 minimal
soft(4.2,7.3,.22,.5,.36,.4,'porc',e=3.4,n=8);box(4.43,7.08,.3,4.59,7.52,.82,'porc',bev=.03);box(2.45,7.45,.4,3.4,7.97,.7,'white')
# foyer: shoe cabinet bench + hall art
box(4.73,5.6,0,5.05,7.2,2.4,'oak',tess=.25)
art(6.22,5.6-.35+.35,1.1,6.05,1.9,'art3',-1) if 0 else None
# downlights
DL=[(7.4,3.8),(10.6,3.6),(7.4,1.),(10.6,1.),(8.8,6.3),(5.4,6.6),(1.2,4.86),(3.6,4.86),(5.4,4.86),(1.6,1.2),(1.6,3),(1.2,6.6),(3.5,6.6),(4.5,2.),(5.2,3.4),(5.2,.8),(8.0,7.0),(10.0,7.0)]
for x,y in DL: cyl(x,y,H-.012,H-.001,.05,.05,'glow',16)
# ---------- imported models
def imp(name,places,scale=1,dec=1,keep=None,drop=None):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'models/{name}/m.gltf')
    new=[o for o in bpy.data.objects if o not in before]; ms=[o for o in new if o.type=='MESH' and (not keep or any(k in o.name for k in keep)) and not(drop and any(k in o.name for k in drop))]
    out=[]
    for o in ms:
        me=o.data; me.transform(o.matrix_world); 
        dec=min(1,dec*4) if dec<1 else 1
        if dec<1:
            t=bpy.data.objects.new('t',me);S.collection.objects.link(t);md=t.modifiers.new('d','DECIMATE');md.ratio=dec;dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(t.evaluated_get(dg));bpy.data.objects.remove(t)
        out.append(me)
    for o in new: bpy.data.objects.remove(o)
    for x,y,z,r,*s in places:
        s=(s[0] if s else scale)
        for me in out:
            c=me.copy(); c.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(s,4)); o=bpy.data.objects.new(name,c); S.collection.objects.link(o); reg(o,'prop')
pi=math.pi
imp('mid_century_lounge_chair',[(9.95,2.75,.018,-pi/2-.5)],.95)
imp('modern_arm_chair_01',[(9.95,1.05,.018,-pi/2+.45),(5.35,.75,0,-pi/2-.6,.92)],.95)
imp('modern_coffee_table_01',[(8.35,1.95,.018,0)],1.1)
imp('modern_ceiling_lamp_01',[(8.75,4.56,1.73,0),(9.65,4.56,1.73,0)])
imp('modern_wooden_cabinet',[(11.25-9.6+1.0,5.1,0,0,.85)],1,.35)
imp('drawer_cabinet',[(2.5,1.2,0,-pi/2,.85)],1,.3)
imp('side_table_01',[(3.22,.72,0,pi/2,.8),(3.22,3.2,0,pi/2,.8)])
imp('outdoor_table_chair_set_01',[(8.6,-1.0,0,pi/2+.1)],.95)
imp('potted_plant_02',[(11.1,.5,0,1,1.15),(6.55,-.55,0,2,1.2)],1,.22)
imp('potted_plant_01',[(11.2,-1.35,0,.4,.95),(5.75,3.2,0,.4,.9)],1,.09)
imp('potted_plant_04',[(9.2,4.56,.76,0,1.),(.55,.7,.75,0,1.),(2.0,5.05,.58,0,1.2)],1,.5)
imp('pachira_aquatica_01',[(11.0-4.06*1.25,3.95,.3,0,1.25)],1,.25,keep=['_d'])
cyl(11.02,4.02,0,.36,.17,.22,'white',32)
cyl(11.02,4.02,.33,.345,.2,.2,'black',24)
imp('ceramic_vase_01',[(8.35,2.3,.45,0,.7),(1.3,5.1,.58,0,.8)],1,.3)
imp('ceramic_vase_03',[(6.72,3.76,.505,0,.7)],1,.2)
imp('wooden_bowl_01',[(8.9,6.25,.91,0,1.3)],1,.4)
for x in(8.05,8.75,9.45): stool(x,5.62)
bpy.ops.wm.save_as_mainfile(filepath='p360/raw.blend')
# ---------- join
def join(lst,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in lst:
        if o.data.uv_layers:
            o.data.uv_layers[0].name='UVMap'
            while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
        else: o.data.uv_layers.new(name='UVMap')
        o.select_set(True)
    bpy.context.view_layer.objects.active=lst[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=name; return o
sh=join(G['shell'],'shell'); pr=join(G['prop'],'prop'); gl=join(G['glass'],'glass')
for o in(sh,pr,gl): print(o.name,len(o.data.vertices),sum(len(p.vertices)-2 for p in o.data.polygons),[m.name for m in o.data.materials])
sh.data.uv_layers.new(name='LM'); sh.data.uv_layers['LM'].active=True
bpy.ops.object.select_all(action='DESELECT'); sh.select_set(True); bpy.context.view_layer.objects.active=sh
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.1,island_margin=.003,area_weight=0,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.wm.save_as_mainfile(filepath='p360/apt.blend')
