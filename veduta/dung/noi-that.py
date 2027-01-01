# Bốn căn mẫu, mỗi căn một cách chia phòng, một bộ vật liệu. Chạy ở thư mục nháp: python noi-that.py <1..4> -> p360/can<n>.blend
# 1: hai phòng ngủ, khách ở góc | 2: một phòng ngủ lớn | 3: không gian mở | 4: phòng ngủ chính ở góc
import ast,sys,os,math,random
D=os.path.dirname(os.path.abspath(__file__));n=int(sys.argv[1]);G4=D+'/../../vat-nang-360/dung/apt360.py';src=open(G4).read();cay=ast.parse(src);NS=globals();H=2.9
for i,x in enumerate(cay.body):                       # mượn các hàm dựng đồ đạc của căn cũ
    if isinstance(x,ast.FunctionDef) or i<8 and not isinstance(x,ast.FunctionDef): exec(compile(ast.Module([x],[]),G4,'exec'),NS)
G={'shell':[],'prop':[],'glass':[]};H=2.9;pi=math.pi;random.seed(n);import numpy as np
ALB.update({k:(.5,.5,.5) for k in('panel','tv','feat','pot','ceramic','leather','cane','linen','art1a','art1b')});ALB.update({f'artc{n}{c}':(.6,.55,.5) for c in'ab'})
import contextlib
@contextlib.contextmanager
def nhom(x,y,r=0,s=1):
    a={k:len(v) for k,v in G.items()};yield
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(s,4)
    for k,v in G.items():
        for o in v[a[k]:]:o.data.transform(M)
def tuong(x0,y0,x1,y1,cua=(),m='wall'):
    if x1-x0>y1-y0: wallh(y0,y1,x0,x1,cua,m)
    else: wallv(x0,x1,y0,y1,cua,m)
# ---- vỏ chung
box(0,0,-.02,11.6,8,0,'floor','shell');box(-.2,-.2,-.3,11.8,8.2,-.021,'ext','shell');box(0,0,H,11.6,8,H+.02,'ceil','shell');W(-.2,-.2,0,8.2);W(0,8,11.8,8.2)
for a,b in((0,.15),(2.72,3.),(6.05,6.3),(11.35,11.8)):W(a,-.2,b,0)
for a,b in((.15,2.72),(3.,6.05),(6.3,11.35)):W(a,-.2,b,0,2.66,H)
W(11.6,0,11.8,.25);W(11.6,4.3,11.8,4.7);W(11.6,7.,11.8,8)
for a,b in((.25,4.3),(4.7,7.)):W(11.6,a,11.8,b,2.66,H)
box(6.05,-1.9,-.3,11.8,-.2,-.03,'ext','shell');box(6.15,-1.8,-.03,11.7,-.2,0,'deck','shell');box(6.05,-1.9,H,11.8,-.2,H+.3,'extT','shell');box(-.2,-.9,-.3,6.05,-.2,0,'ext','shell');box(-.2,-.9,H,6.05,-.2,H+.3,'extT','shell');box(11.8,-1.9,H,12.4,8.2,H+.3,'extT','shell');box(11.8,-1.9,-.3,12.4,8.2,0,'ext','shell')
win(.15,2.72,1,True,2.64);win(3.,6.05,2,True,2.64);win(6.3,11.35,3,True,2.64);win(.25,4.3,2,False,2.64);win(4.7,7.,1,False,2.64)
for q in((6.17,-1.78,.05,11.68,-1.765,1.08),(6.17,-1.78,.05,6.185,-.2,1.08),(11.665,-1.78,.05,11.68,-.2,1.08)):box(*q,'glass','glass')
for a,b in(((6.17,-1.77,1.1),(11.68,-1.77,1.1)),((6.18,-1.77,1.1),(6.18,-.2,1.1)),((11.67,-1.77,1.1),(11.67,-.2,1.1))):rod(a,b,.018,'frame')
tuong(0,5.4,4.6,5.52);wallv(4.6,4.72,5.4,8);wallv(6.22,6.34,6.1,8)
for a,b in((1.3,2.05),(3.4,4.15)):box(a-.05,5.385,0,b+.05,5.4,2.3,'panel');box(a,5.375,0.01,b,5.392,2.25,'door',bev=.004,seg=1);rod((b-.07,5.33,.95),(b-.07,5.33,1.1),.008,'brass')
box(4.95,7.94,0,5.95,7.99,2.35,'door',bev=.004,seg=1);rod((5.8,7.9,.9),(5.8,7.9,1.4),.012,'brass');box(4.73,5.6,0,5.05,7.2,2.4,'panel')
# ---- mảnh dùng lại
def tran(x0,y0,x1,y1,w=.45,h=.13): # trần giật cấp có đèn hắt
    z=H-h
    for q in((x0,y0,x1,y0+w),(x0,y1-w,x1,y1),(x0,y0+w,x0+w,y1-w),(x1-w,y0+w,x1,y1-w)):box(q[0],q[1],z,q[2],q[3],z+.025,'ceil','shell')
    a=w-.05
    for q in((x0+a,y0+a,x1-a,y0+w-.02),(x0+a,y1-w+.02,x1-a,y1-a),(x0+a,y0+w,x0+w-.02,y1-w),(x1-w+.02,y0+w,x1-a,y1-w)):box(*q[:2],z+.026,*q[2:],z+.034,'glow')
def chan(*ds):
    for q in ds:box(*q[:2],0,*q[2:],.075,'white')
def nan(x0,x1,y,z1=2.75,mt='panel',truc='x',d=-.03,b=.034,k=.052): # vách lam gỗ
    i=x0
    while i<x1-b:
        (box(i,min(y,y+d),0,i+b,max(y,y+d),z1,mt) if truc=='x' else box(min(y,y+d),i,0,max(y,y+d),i+b,z1,mt));i+=k
def goi(x,y,z,m,s=.46,r=0,ng=-1.2):soft(x,y,z,s,s,.16,m,rot=(r,ng,0),e=3.1,puff=.55,wr=.03)
def sofaT(L,R=0,sau=1.02,mt='sofa'): # sofa thấp, tay dày; lưng ở -x, tâm y=0; R>0: có ghế dài bên phải
    box(.04,-L/2+.04,.05,sau-.04,L/2-.04,.2,mt,bev=.03,seg=3);k=max(2,round((L-.4)/.95));w=(L-.4)/k
    for i in range(k):
        c=-L/2+.2+w*(i+.5);soft(.62,c,.33,.86,w*1.012,.25,mt,e=6,puff=.10,wr=.012);soft(.27,c,.60,.52,w*.98,.24,mt,rot=(0,math.radians(-78),0),e=4.4,puff=.3,wr=.03)
    for s in(-1,1):soft(sau/2,s*(L/2-.1),.31,sau,.24,.54,mt,e=8,wr=.01)
    soft(.09,0,.38,.22,L-.02,.66,mt,e=9,wr=.01)
    if R:box(sau-.1,L/2-1.05,.05,sau+R-.05,L/2-.03,.2,mt,bev=.03,seg=3);soft(sau+R/2-.1,L/2-.54,.33,R+.35,1.03,.25,mt,e=7,puff=.08,wr=.012)
def ban_tron(x,y,r,h,m='stone',ch='brass'):cyl(x,y,h-.03,h,r,r,m,64);cyl(x,y,.02,h-.03,r*.16,r*.12,ch,28);cyl(x,y,0,.02,r*.55,r*.55,ch,48)
def den_dung(x,y):cyl(x,y,0,.025,.15,.15,'black',32);rod((x,y,.02),(x,y,1.5),.01,'black');cyl(x,y,1.42,1.76,.21,.19,'glow',48,cap=False,rings=3)
def tha(x,y,z=1.75,r=.2,h=.22):cyl(x,y,z,z+h,r,r*.35,'black',48,cap=False,rings=2);cyl(x,y,z+.03,z+.05,r*.7,r*.7,'glow',32);rod((x,y,z+h),(x,y,H),.004,'black',6)
def tham(x0,y0,x1,y1):box(x0,y0,0,x1,y1,.02,'rug',bev=.008,seg=2)
def ghe(x,y,r,m='linen'): # ghế ăn lưng cong bọc vải
    with nhom(x,y,r):
        soft(0,0,.46,.5,.48,.09,m,e=5,puff=.1,n=8)
        bm=bmesh.new();K=22;g=[]
        for j in range(7):
            v=[]
            for i in range(K+1):a=(i/K-.5)*2.7;v.append(bm.verts.new((math.sin(a)*(.255+.012*j/6),.02+math.cos(a)*(.215+.03*j/6),.47+j*.052-(.05*(abs(i/K-.5)*2)**3*j/6))))
            g.append(v)
        for j in range(6):
            for i in range(K):bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
        bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.035);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);o=obj('lg',bm,m,'prop');boxuv(o.data);o.data.shade_smooth()
        for sx in(-1,1):rod((sx*.18,-.17,.43),(sx*.21,-.21,0),.013,'black',10);rod((sx*.18,.17,.43),(sx*.21,.22,0),.013,'black',10)
def tv(x,y0,y1,z0=.95,face=-1):h=(y1-y0)*.5625;box(min(x,x+face*.035),y0,z0,max(x,x+face*.035),y1,z0+h,'tv',bev=.004,seg=1)
def ke(x0,y0,x1,y1,z=.38,h=.3,m='oak'):box(x0,y0,z-h+.12,x1,y1,z+.12,m,bev=.005,seg=1)
def tranhT(q,m,truc='x',face=1): # khung tranh mảnh
    if truc=='x':art(q[0],q[1],q[2],q[3],q[4],m,face)
    else:artY(q[0],q[1],q[2],q[3],m,q[4])
def bep(dao=True,dai=(7.75,9.95),quay='linen'):
    box(6.36,7.36,0,7.62,8,2.55,'panel')
    for x in(6.36,6.99):box(x+.002,7.335,.02,x+.628,7.358,2.545,'panel',bev=.0015,seg=1)
    box(7.05,7.322,.78,7.57,7.342,1.36,'tv',bev=.004);box(7.05,7.322,1.40,7.57,7.342,1.84,'tv',bev=.004);rod((7.1,7.30,1.32),(7.52,7.30,1.32),.008,'metal')
    box(7.62,7.42,.08,11.58,8,.86,'feat');box(7.62,7.36,.86,11.6,8,.885,'stone',bev=.003);box(7.62,7.965,.885,11.6,7.99,1.55,'stone');box(7.66,7.48,0,11.58,7.5,.08,'black')
    for i in range(7):x=7.62+i*.566;box(x+.002,7.40,.09,x+.564,7.422,.84,'feat',bev=.0015,seg=1);box(x+.002,7.632,1.553,x+.564,7.655,2.548,'panel',bev=.0015,seg=1)
    box(7.62,7.66,1.55,11.6,8,2.55,'panel');box(7.7,7.72,1.54,11.5,7.745,1.549,'glow');box(8.2,7.5,.886,8.85,7.9,.892,'tv',bev=.002,seg=1);box(10.05,7.5,.8,10.65,7.86,.8865,'metal');box(10.08,7.53,.886,10.62,7.83,.888,'black')
    rod((10.35,7.9,.885),(10.35,7.9,1.22),.011,'brass');rod((10.35,7.9,1.215),(10.35,7.7,1.215),.011,'brass');rod((10.35,7.7,1.22),(10.35,7.7,1.16),.012,'brass')
    if dao:
        a,b=dai;box(a+.12,5.98,.06,b-.02,6.6,.86,'feat');box(a,5.72,.86,b,6.7,.9,'stone',bev=.003);box(a,5.72,0,a+.04,6.7,.88,'stone',bev=.003);box(b-.04,5.72,0,b,6.7,.88,'stone',bev=.003);nan(a+.14,b-.06,5.98,.86,'panel',d=-.02)
        for i in range(3):
            x=a+(b-a)*(i+.5)/3;soft(x,5.55,.68,.4,.38,.09,quay,e=3,n=8)
            for s in(-1,1):
                for t in(-1,1):rod((x+s*.13,5.55+t*.12,.64),(x+s*.18,5.55+t*.17,0),.01,'black',8)
            rod((x-.165,5.4,.22),(x+.165,5.4,.22),.008,'black',8)
def giuong(Wd=1.8,L=2.08,du='duvet',go='coral'): # đầu giường ở -x
    box(.08,-Wd/2-.08,.08,L+.1,Wd/2+.08,.27,'panel',bev=.01,seg=2);soft(L/2+.06,0,.41,L-.02,Wd,.28,'bed',e=11,n=12)
    bm=bmesh.new();nx,ny=84,84;g=[];x0=.72;x1=L+.09
    for i in range(nx+1):
        r=[]
        for j in range(ny+1):
            u=i/nx;v=(j/ny-.5)*2;e=max(0,(abs(v)-.88)/.12);f=max(0,(u-.95)/.05);px=x0+(x1-x0)*u;py=v*(Wd/2+.07);N_=lambda a,b,c:noise.noise(Vector((px*a+n*5,py*a*b,c)))
            z=.625+.03*N_(1.7,1,0)+.016*N_(4.5,.6,3)+.007*N_(11,.5,7);z-=.34*e**2+.36*f**2-.12*min(e,f);z+=.05*math.exp(-((u-.03)/.035)**2)
            r.append(bm.verts.new((px+.03*N_(5,1,9)*f,py+.035*N_(6,1,5)*e,z)))
        g.append(r)
    for i in range(nx):
        for j in range(ny):bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
    o=obj('duv',bm,du,'prop');boxuv(o.data);o.data.shade_smooth();k=2 if Wd>1.4 else 1
    for i in range(k):
        yy=(i-(k-1)/2)*Wd*.49;soft(.27,yy,.72,.48,.72,.19,'bed',rot=(0,math.radians(-58),0),e=3.2,puff=.5,wr=.06);soft(.44,yy,.70,.44,.66,.17,'linen',rot=(0,math.radians(-52),0),e=3.2,puff=.5,wr=.05)
    if k==2:soft(.62,0,.70,.32,.62,.15,go,rot=(0,math.radians(-50),0),e=3.,puff=.5,wr=.04)
def dau_giuong(Wt,z=1.15,o=5,m='sofa'):
    w=Wt/o
    for i in range(o):soft(.045,-Wt/2+w*(i+.5),z/2+.12,.1,w*.985,z-.2,m,e=12,n=8)
def tab(y):box(.02,y-.24,.34,.46,y+.24,.5,'panel',bev=.004,seg=1)
def denban(x,y,z):cyl(x,y,z,z+.02,.07,.07,'brass',28);rod((x,y,z),(x,y,z+.24),.008,'brass');cyl(x,y,z+.2,z+.42,.13,.1,'glow',36,cap=False,rings=2)
def rem(ds):
    for a,b,ng,o in ds:curtain(a,b,ng,o,2.8)
DS=[]   # mẫu Poly Haven xếp sau cùng
R=lambda t,*a,**k:DS.append((t,a,k))
def cay(x,y,s=1.2):cyl(x,y,0,.38,.19,.23,'pot',48);cyl(x,y,.35,.365,.215,.215,'black',32);R('pachira_aquatica_01',[(x-4.06*s,y,.31,0,s)],1,.25,keep=['_d'])
def hien(ghe_=True):
    R('outdoor_table_chair_set_01',[(8.7,-1.02,0,pi/2+.12)],.95);R('potted_plant_02',[(6.62,-.62,0,2,1.2)],1,.22);R('potted_plant_01',[(11.2,-1.35,0,.4,.95)],1,.09)
rem([(6.28,6.9,True,.13),(10.95,11.36,True,.13),(.16,.55,False,11.47),(3.92,4.45,False,11.47),(.06,.5,True,.13),(2.3,2.76,True,.13) if n!=2 else (5.6,6.06,True,.13)])
DL=[(5.4,6.6),(1.2,4.86),(3.6,4.86),(5.4,4.86),(7.4,6.9),(9.0,6.9),(10.8,6.9)]
def khach_goc(sx=6.30): # phòng khách ở góc nhìn hai hướng
    with nhom(sx,2.1):sofaT(2.95,.62);goi(.52,-1.05,.62,'blue',.48,.12);goi(.60,-.62,.58,'coral',.4,-.1);goi(.52,.95,.62,'linen',.5,-.1)
    tham(6.85,.42,10.3,3.75);ban_tron(8.45,1.85,.46,.36);ban_tron(8.95,2.42,.3,.46,'walnut','black');den_dung(6.55,.33)
    R('mid_century_lounge_chair',[(10.05,2.95,.02,-pi/2-.55)],.95);R('decorative_book_set_01',[(8.4,1.7,.36,.6,.8)]);R('ceramic_vase_04',[(8.6,2.02,.36,0,.75)]);cay(10.95,.62,1.05)
if n==1:
    tuong(2.8,0,2.92,4.2);tuong(6.1,0,6.22,4.32);tuong(0,4.2,6.1,4.32,[(1.8,2.65),(4.9,5.75)]);dooropen(2.66,4.16,.82,math.radians(-88));dooropen(5.75,4.18,.84,math.radians(-85));khach_goc();tran(6.22,0,11.6,4.32);tran(2.92,0,6.1,4.2)
    tranhT((6.22,1.2,1.25,3.0,2.3),'artc1a');bep();box(7.95,4.32,.71,10.15,5.18,.745,'oak',bev=.012,seg=3);[box(x,4.5,0,x+.05,5.0,.71,'black') for x in(8.4,9.65)]
    for x in(8.55,9.55):ghe(x,4.12,pi);ghe(x,5.38,0)
    for x in(8.55,9.05,9.55):tha(x,4.75,1.72,.13,.2)
    R('ceramic_vase_02',[(9.05,4.75,.745,0,.55)])
    with nhom(2.93,1.95):dau_giuong(3.9,1.3,7,'linen');giuong(1.8);tab(-1.28);tab(1.28);[denban(.24,y,.5) for y in(-1.28,1.28)]
    tham(3.75,.55,5.7,3.35);tranhT((6.1,1.4,1.2,2.5,2.0),'artc1b',face=-1);box(2.96,3.58,0,4.75,4.19,2.75,'panel');[box(2.96+i*.597+.002,3.555,.02,2.96+i*.597+.594,3.58,2.745,'panel',bev=.0015,seg=1) for i in range(3)]
    with nhom(.03,2.6):dau_giuong(1.5,1.05,3,'blue');giuong(1.2,du='linen');tab(-.92);denban(.24,-.92,.5)
    R('modern_arm_chair_01',[(5.4,.72,0,-pi/2-.7,.95)]);R('drawer_cabinet',[(2.52,1.1,0,-pi/2,.85)],1,.3);DL+=[(7.0,3.5),(10.9,3.6),(7.0,.8),(10.9,.8),(4.,.8),(5.4,3.2),(1.6,.8),(1.6,3.6)]
if n==2: # phòng ngủ chính rộng 6 m, kính suốt hai ô cửa
    tuong(6.1,0,6.22,4.32);tuong(0,4.2,6.1,4.32,[(4.9,5.75)]);dooropen(5.75,4.18,.84,math.radians(-85));tran(6.22,0,11.6,4.32,.6);tran(0,0,6.1,4.2,.55)
    nan(.02,4.28,6.22,2.78,truc='y',d=.028);box(6.225,.9,.3,6.55,3.6,.62,'feat',bev=.004,seg=1);box(6.225,1.0,.85,6.262,3.3,2.15,'tv',bev=.004)
    with nhom(11.2,2.35,pi):sofaT(3.1,0);goi(.52,-1.1,.62,'coral',.5,.1);goi(.6,-.66,.58,'linen',.42,-.1);goi(.52,1.05,.62,'blue',.5,-.1)
    tham(7.4,.45,10.75,4.05);box(8.55,1.55,.0,9.45,2.95,.3,'stone',bev=.006);box(8.35,2.35,.0,8.85,3.25,.4,'walnut',bev=.006);den_dung(11.2,.42);R('modern_arm_chair_01',[(8.2,.95,.02,.5,.98),(9.4,.85,.02,-.35,.98)]);R('brass_vase_01',[(8.6,2.8,.4,0,.9)]);R('decorative_book_set_01',[(9.05,2.0,.3,1.2,.85)])
    bep(dai=(7.75,10.35));ban_tron(9.0,4.75,.62,.74,'stone','black')
    for a in(.6,2.2,3.7,5.3):ghe(9.0+.82*math.cos(a),4.72+.6*math.sin(a),a-pi/2)
    tha(9.0,4.75,1.6,.32,.26)
    with nhom(1.95,4.18,-pi/2):dau_giuong(3.8,1.35,5,'leather');giuong(2.0);tab(-1.42);tab(1.42);[denban(.24,y,.5) for y in(-1.42,1.42)]
    tham(.55,.9,3.35,3.3);R('mid_century_lounge_chair',[(5.0,1.2,0,-pi/2+.5)],.95);ban_tron(4.35,1.0,.24,.5,'walnut','brass');cay(5.35,3.0,1.05);box(0.0,.7,.0,.5,3.2,.52,'feat',bev=.004,seg=1);tranhT((0.0,1.3,1.1,2.6,2.0),'artc2a')
    DL+=[(6.9,3.9),(11.1,3.9),(6.9,.5),(11.1,.5),(.5,3.7),(5.5,3.7),(4.3,.6),(1.,.5)]
if n==3: # không gian mở, khách nối bàn ăn dài gần 9 m
    tuong(2.8,0,2.92,4.2);tuong(0,4.2,2.8,4.32,[(1.8,2.65)]);dooropen(2.66,4.16,.82,math.radians(-88))
    box(2.92,.02,0,2.95,4.32,2.9,'feat','shell');box(2.95,.8,.28,3.3,3.9,.56,'panel',bev=.004,seg=1);tv(2.953,1.35,3.35,.85,1);R('ceramic_vase_02',[(3.12,3.7,.56,0,.8)]);R('decorative_book_set_01',[(3.12,1.0,.56,pi/2,.9)])
    tham(3.7,.35,7.25,4.1)
    with nhom(7.0,2.15,pi):sofaT(3.2,0);goi(.52,-1.15,.62,'coral',.5,.1);goi(.52,1.1,.62,'ochre',.5,-.1);goi(.62,.68,.58,'linen',.42,.1)
    R('coffee_table_round_01',[(5.0,2.1,.02,0,1.15)]);R('Ottoman_01',[(5.0,3.6,.02,.1,.9)]);R('modern_arm_chair_01',[(4.4,.8,.02,.35,.98)]);den_dung(7.15,.35)
    box(8.3,1.3,.71,10.9,2.3,.75,'walnut',bev=.01,seg=3);[box(x,1.45,0,x+.06,2.15,.71,'black') for x in(8.75,10.4)]
    for x in(8.85,9.6,10.35):ghe(x,1.08,pi,'leather');ghe(x,2.52,0,'leather')
    for x in(8.9,9.6,10.3):tha(x,1.8,1.7,.17,.22)
    R('ceramic_vase_04',[(9.6,1.8,.75,0,.9)]);R('wooden_bowl_01',[(9.05,1.8,.75,0,1.2)],1,.4);bep(dai=(7.6,10.6),quay='leather');cay(11.05,3.6,1.25);cay(3.45,4.75,1.1)
    with nhom(.03,1.95):dau_giuong(3.6,1.2,5,'leather');giuong(1.6);tab(-1.12);tab(1.12);[denban(.24,y,.5) for y in(-1.12,1.12)]
    tranhT((2.8,1.2,1.2,2.6,2.1),'artc3a',face=-1);DL+=[(4.,.6),(4.,3.8),(6.,3.8),(6.,.6),(8.2,3.9),(10.6,3.9),(8.2,.6),(10.8,.6),(1.6,.8),(1.6,3.5)]
if n==4: # phòng ngủ chính nằm ở góc, khách ở giữa
    tuong(2.8,0,2.92,4.2);tuong(0,4.2,2.92,4.32,[(1.8,2.65)]);tuong(6.1,0,6.22,4.32);tuong(6.1,4.32,11.6,4.44,[(6.5,7.35)]);dooropen(2.66,4.16,.82,math.radians(-88));dooropen(6.5,4.30,.84,math.radians(-92));tran(6.22,0,11.6,4.32,.6)
    box(6.221,.02,0,6.25,4.3,2.9,'feat','shell')
    for y in np.arange(.3,4.2,.78):box(6.25,y,.1,6.262,y+.7,2.72,'feat',bev=.006,seg=1)
    with nhom(6.27,2.1):dau_giuong(3.4,1.2,4,'linen');giuong(2.0);tab(-1.42);tab(1.42);[denban(.24,y,.5) for y in(-1.42,1.42)]
    tham(7.2,.6,9.6,3.7);R('modern_arm_chair_01',[(10.6,1.15,0,-pi/2+.5,1),(10.75,2.75,0,-pi/2-.35,1)]);ban_tron(10.85,1.95,.25,.48,'stone','brass');R('ceramic_vase_04',[(10.85,1.95,.48,0,.5)]);cay(11.05,3.75,1.15)
    box(8.6,3.75,0,10.4,4.31,.78,'panel',bev=.004,seg=1);R('ceramic_vase_02',[(10.0,4.0,.78,0,.7)]);tranhT((8.8,1.1,9.8,2.2,4.31),'artc4a','y')
    with nhom(2.94,2.0):sofaT(2.7,0);goi(.52,-.95,.62,'blue',.48,.1);goi(.52,.9,.62,'ochre',.48,-.1)
    tranhT((2.92,1.2,1.25,2.8,2.25),'artc4b');tham(3.6,.6,5.6,3.6);R('coffee_table_round_01',[(4.65,2.0,.02,0,1.0)]);tv(6.1,1.2,3.0,.95,-1);box(5.72,.9,.22,6.09,3.4,.5,'panel',bev=.004,seg=1);den_dung(3.2,.33);R('decorative_book_set_01',[(4.6,1.95,.43,.3,.7)]);cay(5.6,.45,1.05)
    bep(dai=(7.75,9.95));ban_tron(10.6,5.65,.55,.74,'oak','black')
    for a in(2.7,4.7,.6):ghe(10.6+.62*math.cos(a),5.65+.68*math.sin(a),a-pi/2)
    tha(10.6,5.65,1.65,.28,.24)
    with nhom(.03,2.4):dau_giuong(1.6,1.05,3,'linen');giuong(1.2,du='linen');tab(-.95);denban(.24,-.95,.5)
    DL+=[(6.9,.6),(6.9,3.6),(11.,3.6),(11.,.6),(9.,3.4),(9.,.7),(4.5,.6),(4.5,3.6),(1.6,.8),(1.6,3.6),(8.,5.),(9.6,5.)]
hien();R('wooden_bowl_01',[(8.9,6.2,.9,0,1.2)],1,.4) if n!=3 else None;R('potted_plant_04',[(9.6,6.25,.9,0,.9)],1,.5)
for x,y in DL:cyl(x,y,H-.012,H-.001,.045,.045,'glow',20)
import json;json.dump(DL,open(f'p360/can{n}.json','w'))
def sach(x,y,z,r,s=1): # chồng sách
    for i in range(3):
        with nhom(x,y,r+random.uniform(-.25,.25),s):
            a,b=.30-i*.03,.22-i*.015;box(-a/2,-b/2,z+i*.034,a/2,b/2,z+i*.034+.03,['linen','blue','book'][i],bev=.002,seg=1);box(-a/2+.004,-b/2-.001,z+i*.034+.004,a/2+.001,b/2-.006,z+i*.034+.026,'white')
for t,a,k in DS:
    if t=='decorative_book_set_01':[sach(*q) for q in a[0]]
    elif os.path.exists(f'models/{t}/m.gltf'):imp(t,*a,**k)
    else:print('thiếu mẫu',t)
# ---- tranh: mảng màu lặng, mép xé, hạt giấy
from PIL import Image,ImageFilter
rg=np.random.default_rng(n*7);BM={1:['#e9e3d8','#8fa3a8','#c9b79c','#5b6f77','#b98a6b'],2:['#d8cbbb','#7a5a48','#3a302b','#b7825c','#a99684'],3:['#dcdad4','#4c5048','#8c8f84','#2b2d2a','#b9a27f'],4:['#ece7da','#7f8f78','#c4b48f','#4f5f50','#a9b39b']}[n]
C=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],'f')
def on(w,h,k):return np.asarray(Image.fromarray((rg.random((k,max(2,int(k*w/h))))*255).astype('u1')).resize((w,h),Image.BICUBIC),'f')/255
for c in'ab':
    w,h=(1500,900) if c=='a' or n==1 else (1300,820);im=np.ones((h,w,3),'f')*C(BM[0]);yy,xx=np.mgrid[0:h,0:w]
    for i,mau in enumerate(rg.permutation(BM[1:])):
        cx,cy,rx,ry=rg.uniform(.15,.85)*w,rg.uniform(.3,.9)*h,rg.uniform(.18,.42)*w,rg.uniform(.2,.5)*h;d=((xx-cx)/rx)**2+((yy-cy)/ry)**2 if c=='a' else np.abs(yy-cy)/ry*1.6+(xx-cx)/w*.6;d=d+(on(w,h,5)-.5)*.5+(on(w,h,60)-.5)*.05;t=np.clip((1-d)*26,0,1)*(.72+.28*on(w,h,240));im=im*(1-t[...,None])+C(mau)*t[...,None]
    im*=(.965+.07*rg.random((h,w)))[...,None];Image.fromarray(np.clip(im,0,255).astype('u1')).save(f'p360/artc{n}{c}.png')
sh=join(G['shell'],'shell');pr=join(G['prop'],'prop');gl=join(G['glass'],'glass')
for o in(sh,pr,gl):print(o.name,len(o.data.vertices),[m.name for m in o.data.materials])
bpy.ops.wm.save_as_mainfile(filepath=f'p360/can{n}.blend')
