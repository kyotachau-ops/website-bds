# Tuyến xe chạy: nối các đoạn đường OSM (đúng chiều, đi bên phải, có cao độ cầu) -> tep/xe.json
import json,re,math,base64,gzip,heapq,numpy as np,cv2,sys
LA,LO=float(sys.argv[1]),float(sys.argv[2]);D=sys.argv[3]
KX=math.cos(math.radians(LA))*111320;KZ=110574;P=lambda p:((p['lon']-LO)*KX,-(p['lat']-LA)*KZ)
num=lambda s:float(re.search(r'[\d.]+',str(s))[0]) if re.search(r'[\d.]+',str(s or '')) else None
RONG=dict(trunk=22,primary=17,secondary=13,tertiary=10,residential=5.5,trunk_link=8,primary_link=7,secondary_link=7,tertiary_link=6)
HANG=dict(trunk=4,primary=4,secondary=3,tertiary=2,residential=0)
R=json.load(open('city/raw.json'));K=lambda p:(round(p[0]),round(p[1]))
# cao độ cầu: cùng công thức với xuat.py
C=R['cau'];E={}
for i,c in enumerate(C):
    c['L']=sum(math.dist(a,b) for a,b in zip(c['g'],c['g'][1:]))
    for e in(0,-1):E.setdefault(K(c['g'][e]),[]).append((i,e))
com=list(range(len(C)))
def f(i):
    while com[i]!=i:i=com[i]
    return i
for v in E.values():
    for a in v[1:]:com[f(a[0])]=f(v[0][0])
dist={k:(0 if len(v)==1 else 1e9) for k,v in E.items()};q=[(0,k) for k,d in dist.items() if d==0];heapq.heapify(q)
while q:
    d,k=heapq.heappop(q)
    if d>dist[k]:continue
    for i,e in E[k]:
        o=K(C[i]['g'][-1 if e==0 else 0])
        if d+C[i]['L']<dist[o]:dist[o]=d+C[i]['L'];heapq.heappush(q,(dist[o],o))
tong={}
for i,c in enumerate(C):tong[f(i)]=tong.get(f(i),0)+c['L']
CAO={}
for i,c in enumerate(C):
    if c['L']<18:continue
    H=(15 if tong[f(i)]>380 else 6.5 if tong[f(i)]>90 else 2.5)+max(0,c['l']-1)*3
    CAO[(K(c['g'][0]),K(c['g'][-1]))]=(H,dist[K(c['g'][0])],dist[K(c['g'][-1])],c['L'])
W=[];dem={}
for x in json.load(open('osm/osm.json'))['elements']:
    t=x.get('tags',{});h=t.get('highway')
    if x['type']!='way' or h not in RONG or t.get('tunnel')=='yes':continue
    g=[P(p) for p in x['geometry']];n=x['nodes']
    if h=='residential' and min(math.hypot(*p) for p in g)>900:continue
    if min(math.hypot(*p) for p in g)>2300:continue
    w=RONG[h];mot=t.get('oneway') in('yes','-1') or t.get('junction')=='roundabout' or h.endswith('_link') and t.get('oneway')!='no'
    if t.get('lanes') and w>8:w=max(7,num(t['lanes'])*3.4)
    elif t.get('oneway')=='yes' and w>12:w*=.62
    y=[0.]*len(g);b=CAO.get((K(g[0]),K(g[-1])))
    # chèn điểm dọc cầu để leo dốc mượt
    if b:
        H,a,z,L=b;gg=[];nn=[];y=[];s=0
        for i,(p,qq) in enumerate(zip(g,g[1:])):
            l=math.dist(p,qq);m=max(1,int(l/12))
            for j in range(m):gg.append((p[0]+(qq[0]-p[0])*j/m,p[1]+(qq[1]-p[1])*j/m));nn.append(n[i] if j==0 else None);y.append(s+l*j/m)
            s+=l
        gg.append(g[-1]);nn.append(n[-1]);y.append(s);u=[min(1,min(a+v,z+L-v)/(170 if H>8 else 60)) for v in y];y=[v*v*(3-2*v)*H+.25 for v in u];g,n=gg,nn
    if t.get('oneway')=='-1':g,n,y=g[::-1],n[::-1],y[::-1]
    W.append((w,mot,HANG.get(h.replace('_link',''),1),g,n,y,t.get('name')))
    for k in set(v for v in n if v):dem[k]=dem.get(k,0)+1
# cạnh có hướng
CA=[]
for w,mot,hg,g,n,y,ten in W:
    c=[0]+[i for i in range(1,len(n)-1) if n[i] and dem[n[i]]>1]+[len(n)-1]
    for a,b in zip(c,c[1:]):
        p=[(g[i][0],y[i],g[i][1],w/2,-w/2 if mot else 0) for i in range(a,b+1)]
        if n[a]==n[b]:continue
        CA.append(dict(a=n[a],b=n[b],p=p,h=hg,t=ten,w=w))
        if not mot:CA.append(dict(a=n[b],b=n[a],p=p[::-1],h=hg,t=ten,w=w))
ra={};vao={}
for i,e in enumerate(CA):ra.setdefault(e['a'],[]).append(i);vao.setdefault(e['b'],[]).append(i)
def huong(e,dau):
    p=e['p'];q=(p[0],p[1]) if dau else (p[-2],p[-1]);v=(q[1][0]-q[0][0],q[1][2]-q[0][2]);l=math.hypot(*v) or 1;return v[0]/l,v[1]/l
dung=set()
def ke(i,toi):
    e=CA[i];u=huong(e,not toi);o=[]
    for j in (ra if toi else vao).get(e['b'] if toi else e['a'],[]):
        k=CA[j]
        if j in dung or (k['a'],k['b'])==(e['b'],e['a']):continue
        v=huong(k,toi);c=u[0]*v[0]+u[1]*v[1]
        if c<.35 or abs(k['h']-e['h'])>2:continue
        o.append((c+(.25 if k['t']==e['t'] and e['t'] else 0)-.12*abs(k['h']-e['h']),j))
    return max(o)[1] if o else None
T=[]
for i in sorted(range(len(CA)),key=lambda i:-CA[i]['h']*1000-CA[i]['w']):
    if i in dung:continue
    dung.add(i);ch=[i]
    while (j:=ke(ch[-1],1)) is not None:dung.add(j);ch.append(j)
    while (j:=ke(ch[0],0)) is not None:dung.add(j);ch.insert(0,j)
    p=list(CA[ch[0]]['p'])
    for j in ch[1:]:p+=CA[j]['p'][1:]
    # bỏ phần ngoài tầm nhìn và phần nằm trong khu đất dự án
    doan=[[]]
    for v in p:
        if math.hypot(v[0],v[2])<2050 and not(abs(v[0])<84 and abs(v[2])<70):doan[-1].append(v)
        elif doan[-1]:doan.append([])
    for d in doan:
        if len(d)<2:continue
        d=np.array(d);L=np.hypot(np.diff(d[:,0]),np.diff(d[:,2])).sum()
        if L<130:continue
        # rút gọn điểm thẳng hàng
        giu=[0]
        for a in range(1,len(d)-1):
            u=d[a]-d[giu[-1]];v=d[a+1]-d[a];s=abs(u[0]*v[2]-u[2]*v[0])/(math.hypot(u[0],u[2])*math.hypot(v[0],v[2])+1e-6)
            if s>.03 or abs(d[a][1]-d[giu[-1]][1])>.35 or abs(d[a][3]-d[giu[-1]][3])>.5:giu.append(a)
        giu.append(len(d)-1);T.append((max(CA[j]['h'] for j in ch),L,d[giu]))
h=[];v=[]
for hg,L,d in T:h+=[hg,len(d)];v+=np.round(d*[10,20,10,10,10]).astype(int).ravel().tolist()
b=lambda a:base64.b64encode(np.array(a,'<i2').tobytes()).decode()
json.dump(dict(gz=base64.b64encode(gzip.compress(json.dumps(dict(h=b(h),v=b(v))).encode(),9)).decode()),open(D+'xe.json','w'))
print('tuyến',len(T),'km',round(sum(t[1] for t in T)/1000,1),'dài nhất',sorted((round(t[1]) for t in T),reverse=True)[:6],'điểm',len(v)//5,'cao nhất',max(t[2][:,1].max() for t in T))
import os;print('KB',os.path.getsize(D+'xe.json')//1000)
im=np.full((1400,1400,3),255,'u1')
for i,(hg,L,d) in enumerate(T):cv2.polylines(im,[np.round((d[:,[0,2]]+2100)/3).astype('i4')],False,tuple(int(x) for x in np.random.RandomState(i).randint(0,200,3)),2 if hg>1 else 1,cv2.LINE_AA)
cv2.imwrite('shot/tuyen.png',im)
