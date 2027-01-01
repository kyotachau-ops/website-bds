import json,re,math,base64,numpy as np,cv2,sys,random
random.seed(3)
LA,LO=float(sys.argv[1]),float(sys.argv[2]);RMAX=3150
KX=math.cos(math.radians(LA))*111320;KZ=110574
P=lambda lo,la:((lo-LO)*KX,-(la-LA)*KZ)
def num(s):
    m=re.search(r'[\d.]+',str(s or '').replace(',','.'));return float(m[0]) if m else None
osm=json.load(open('osm/osm.json'))['elements']
def ngoai(x,vai='outer'):
    if x['type']=='way': return [[P(p['lon'],p['lat']) for p in x['geometry']]] if vai=='outer' else []
    # nối các đoạn của quan hệ thành vòng
    S=[[P(p['lon'],p['lat']) for p in m['geometry'] if p] for m in x.get('members',[]) if m.get('role')==vai and 'geometry' in m];R=[]
    while S:
        a=S.pop()
        while math.dist(a[0],a[-1])>.5:
            for i,b in enumerate(S):
                if math.dist(a[-1],b[0])<.5: a+=b[1:];S.pop(i);break
                if math.dist(a[-1],b[-1])<.5: a+=b[::-1][1:];S.pop(i);break
            else: break
        R.append(a)
    return R
def area(p): 
    p=np.asarray(p);x,z=p[:,0],p[:,1];return abs(np.dot(x,np.roll(z,-1))-np.dot(z,np.roll(x,-1)))/2
W=6400;N=4096;S=N/W;px=lambda r:np.round((np.asarray(r)+W/2)*S*16).astype('i4')
# ---- mặt nạ xa: R nước, G đường, B xanh
nuoc=np.zeros((N,N),'u1');duong=nuoc.copy();xanh=nuoc.copy()
nz=600;Nn=2048;Sn=Nn/nz;pn=lambda r:np.round((np.asarray(r)+nz/2)*Sn*16).astype('i4');n2=np.zeros((Nn,Nn,3),'u1')
fill=lambda im,rs,v,f=px:cv2.fillPoly(im,[f(r) for r in rs if len(r)>2],v,cv2.LINE_AA,4)
RONG=dict(motorway=24,trunk=22,primary=17,secondary=13,tertiary=10,residential=5.5,unclassified=6.5,living_street=4.5,service=4,motorway_link=8,trunk_link=8,primary_link=7,secondary_link=7,tertiary_link=6,pedestrian=6,footway=2.2,path=1.8,cycleway=2.2)
to=[];cau=[]
for x in osm:
    t=x.get('tags',{})
    if x['type']=='node':continue
    if t.get('natural')=='water' or t.get('waterway')=='riverbank':
        fill(nuoc,ngoai(x),255);fill(nuoc,ngoai(x,'inner'),0)
for x in osm:
    t=x.get('tags',{})
    if x['type']=='node':continue
    if t.get('leisure') in('park','garden','golf_course','pitch') or t.get('landuse') in('grass','forest','meadow','cemetery','recreation_ground','farmland','greenfield') or t.get('natural') in('wood','scrub','grassland','wetland','heath'): fill(xanh,ngoai(x),255)
for x in osm:
    t=x.get('tags',{})
    if x['type']!='way' or 'highway' not in t:continue
    w=RONG.get(t['highway']);
    if not w or t.get('tunnel')=='yes':continue
    g=[P(p['lon'],p['lat']) for p in x['geometry']]
    if t.get('lanes') and w>8: w=max(7,num(t['lanes'])*3.4)
    elif t.get('oneway')=='yes' and w>12: w*=.62
    if min(math.hypot(*p) for p in g)>RMAX:continue
    br=t.get('bridge') not in(None,'no') and w>6
    if br: cau.append(dict(n=t.get('name'),w=w,l=int(num(t.get('layer')) or 1),g=g,h=t['highway']))
    else:
        cv2.polylines(duong,[px(g)],False,255,max(1,round(w*S)),cv2.LINE_AA,4)
    if t['highway'] in('motorway','trunk','primary','secondary','tertiary'): to.append((w,br,g))
print('to',len(to),'cau',len(cau))
# ---- nhà
nho=[];lon=[]
parts=[x for x in osm if 'building:part' in x.get('tags',{}) and x['type']=='way']
pc=[]
for x in parts:
    t=x['tags'];h=num(t.get('height')) or (num(t.get('building:levels')) or 3)*3.5;m=num(t.get('min_height')) or (num(t.get('building:min_level')) or 0)*3.5
    g=ngoai(x)[0];pc.append((np.mean(g,0),h));lon.append(dict(h=h,m=m,g=g,k='kinh' if h>120 else 'to',n=t.get('name')))
pxy=np.array([c for c,_ in pc])
la0=lambda p:cv2.pointPolygonTest
cnt=0
for line in open('osm/ov.json'):
    b=json.loads(line);G=b['g'] if isinstance(b['g'],dict) else json.loads(b['g'])
    for poly in ([G['coordinates']] if G['type']=='Polygon' else G['coordinates']):
        r=[P(*p[:2]) for p in poly[0]]
        c=np.mean(r[:-1],0);d=math.hypot(*c)
        if d>RMAX:continue
        A=area(r);osmb=b['src']=='OpenStreetMap'
        h=b['height'] or (b['num_floors'] and b['num_floors']*3.4)
        ct=np.float32(r)
        if len(pxy) and A>300:
            ins=[hh for (cc,hh) in pc if abs(cc[0]-c[0])<150 and abs(cc[1]-c[1])<150 and cv2.pointPolygonTest(ct,(float(cc[0]),float(cc[1])),False)>=0]
            if ins and (h or 0)>=max(ins)*.8:continue
            if ins and max(ins)>50: h=min(h or 12,16)
        if A<18:continue
        (cx,cz),(w,dd),an=cv2.minAreaRect(ct);fr=A/max(1,w*dd)
        if w<dd: w,dd,an=dd,w,an+90          # w cạnh dài
        an=math.radians(an)
        if (h and h>24) or (A>420 and (fr<.8 or osmb)) or A>900:
            if not h: h=random.choice([9,11,14,18]) if A<1500 else random.choice([10,12,15,20])
            lon.append(dict(h=h,m=0,g=r[:-1],k='cao' if h>24 else 'thap',n=b['nm']));continue
        if d>2300 and A<70 or d>2700 and A<110:continue
        # tách mảng lớn thành dãy nhà phố
        if d<1900 and A>85 and not h:
            n=max(1,round(w/random.uniform(4.2,5.6)));u=w/n;ca,sa=math.cos(an),math.sin(an)
            hai=dd>19
            for i in range(n):
                for q in range(2 if hai else 1):
                    ex=-w/2+(i+.5)*u;ez=(q-.5)*dd/2 if hai else 0
                    nho.append((cx+ex*ca-ez*sa,cz+ex*sa+ez*ca,u*.99,(dd/2 if hai else dd)*random.uniform(.88,1),an+(math.pi if q else 0),random.choice([1,2,2,3,3,3,4,4,5,6])*3.4+random.uniform(0,1),1))
        else:
            hh=h or random.choice([1,1,2,2,3,3,4,5])*3.4+random.uniform(0,1);nho.append((cx,cz,w,dd,an,hh,0 if w>7.5 else 1))
nho=[n for n in nho if not(abs(n[0])<130 and abs(n[1])<130)]
lon=[l for l in lon if min(max(abs(a),abs(b)) for a,b in l['g'])>95]
print('nho',len(nho),'lon',len(lon),'dinh',sum(len(l['g']) for l in lon))
json.dump(dict(nho=nho,lon=lon,to=to,cau=cau),open('city/raw.json','w'))
np.savez_compressed('city/mask.npz',nuoc=nuoc,duong=duong,xanh=xanh)
if __name__=='__main__':
    im=np.full((N,N,3),205,'u1');im[xanh>99]=(120,190,120);im[duong>99]=(120,120,120);im[nuoc>99]=(190,140,80)
    for n in nho: cv2.fillPoly(im,[np.round((cv2.boxPoints(((n[0],n[1]),(n[2],n[3]),math.degrees(n[4])))+W/2)*S).astype('i4')],(150,180,230))
    for l in lon: cv2.fillPoly(im,[np.round((np.array(l['g'])+W/2)*S).astype('i4')],(60,60,230) if l['h']>50 else (90,130,200))
    cv2.rectangle(im,(N//2-int(75*S),N//2-int(75*S)),(N//2+int(75*S),N//2+int(75*S)),(255,0,255),4)
    c=900;cv2.imwrite('city/xem.png',im[N//2-c:N//2+c,N//2-c:N//2+c]);cv2.imwrite('city/xa.png',cv2.resize(im,(1400,1400),interpolation=cv2.INTER_AREA))
