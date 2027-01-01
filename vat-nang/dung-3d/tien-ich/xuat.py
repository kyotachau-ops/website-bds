# xuất ti/ti.blend -> site/tep/tien-ich.json + ảnh
import bpy,json,numpy as np,cv2,gzip,base64,math,sys
import os;D=os.path.dirname(os.path.abspath(__file__))+'/../../site/tep/'
bpy.ops.wm.open_mainfile(filepath='ti/ti.blend');BK=np.load('ti/mau.npz');J=json.load(open('ti/dat.json'));W=[cv2.IMWRITE_WEBP_QUALITY,78]
buf=bytearray();idx=[];VLI={}
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
def anh(img,ten,s,srgb=True,mau=(1,1,1)):
    w,h=img.size;a=np.empty(w*h*img.channels,'f');img.pixels.foreach_get(a);a=a.reshape(h,w,img.channels)[::-1];a=np.clip(a,0,1)
    b=a[...,:3][...,::-1]*np.array(mau)[::-1]**(1/2.2) if srgb else a[...,:3][...,::-1]
    co=img.channels==4 and a[...,3].min()<.5 and srgb
    if co: b=np.dstack([b,a[...,3]])
    k=min(1,s/max(w,h));cv2.imwrite(D+ten+'.webp',cv2.resize((np.clip(b,0,1)*255).astype('u1'),(max(1,round(w*k)),max(1,round(h*k))),interpolation=cv2.INTER_AREA),W);return bool(co)
def goc(sock,sau=0):
    if not sock.is_linked or sau>5: return None
    n=sock.links[0].from_node
    if n.type=='TEX_IMAGE': return n.image
    for i in n.inputs:
        r=goc(i,sau+1)
        if r: return r
nho={};N512={'khuchoi','truot','bida','bida2','sofa1','sofa2','banmai','giantap','ngua','dai','bui1','dua','ghe','nuong'}
def vl(m,k):
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if b is None: return dict(c=[.5,.5,.5],r=.6,m=0)
    c=[round(x,3) for x in b.inputs['Base Color'].default_value[:3]];r=dict(c=c,r=round(b.inputs['Roughness'].default_value,2),m=round(b.inputs['Metallic'].default_value,2));i=goc(b.inputs['Base Color'])
    if b.inputs['Metallic'].is_linked: r['m']=0;mm=goc(b.inputs['Metallic'])
    if b.inputs['Roughness'].is_linked: r['r']=.6
    if i and i.size[0]>4:
        if i.name not in nho: nho[i.name]='ti-%d'%len(nho);nho[i.name+'#']=anh(i,nho[i.name],512 if k in N512 else 384)
        r['d']=nho[i.name];r['a']=nho[i.name+'#'];n=goc(b.inputs['Normal'])
        if n and k in N512 and n.size[0]>4:
            if n.name not in nho: nho[n.name]='ti-%d'%len(nho);anh(n,nho[n.name],384,False)
            r['n']=nho[n.name]
    elif i: a=np.empty(i.size[0]*i.size[1]*i.channels,'f');i.pixels.foreach_get(a);r['c']=[round(float(x)**2.2,3) for x in a.reshape(-1,i.channels)[:,:3].mean(0)]
    if m.name.startswith('street_lamp_01_') : r['e']=1;r['c']=[1,.9,.7]
    return r
def luoi(o,lm,k):
    me=o.data;me.calc_loop_triangles();n=len(me.loops);nv=len(me.vertices);g=lambda s,a,w,t='f':(lambda x:(s.foreach_get(a,x),x)[1])(np.empty(n*w if w and s is not me.vertices else nv*3,t))
    co=np.empty(nv*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(n,'i4');me.loops.foreach_get('vertex_index',vi);no=np.empty(n*3,'f');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3)
    uv=np.empty(n*2,'f');me.uv_layers['UVMap'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);l2=None
    if lm: l2=np.empty(n*2,'f');me.uv_layers['LM'].data.foreach_get('uv',l2);l2=l2.reshape(-1,2)
    nt=len(me.loop_triangles);tl=np.empty(nt*3,'i4');me.loop_triangles.foreach_get('loops',tl);tl=tl.reshape(-1,3);tm=np.empty(nt,'i4');me.loop_triangles.foreach_get('material_index',tm)
    ao=None if lm else BK[k];mats=me.materials;tex=[None if lm else vl(m,k) for m in mats]
    nhom=[(m.name,[i]) for i,m in enumerate(mats)] if lm else [(None,[i for i,t in enumerate(tex) if 'd' not in t])]+[(t,[i]) for i,t in enumerate(tex) if 'd' in t]
    for t,ds in nhom:
        q=np.isin(tm,ds);T=tl[q]
        if not len(T): continue
        L=T.ravel();mau=None
        if not lm and t is None: ct=np.array([[*np.power(x['c'],1/2.2),x['m']*.6+(.0 if 'e' not in x else .0)] if 'e' not in x else [1,.93,.78,1] for x in tex]);mau=np.repeat(ct[tm[q]],3,0)
        key=np.concatenate([vi[L][:,None].astype('f8'),np.round(no[L]*60),np.round(uv[L]*4096) if t is not None else np.zeros((len(L),2))]+([np.round(l2[L]*8192)] if lm else [])+([np.round(mau*255)] if mau is not None else []),1)
        _,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();s=L[f];P=co[vi[s]][:,[0,2,1]]*np.array([1,1,-1],'f');N=no[s][:,[0,2,1]]*np.array([1,1,-1]);U=uv[s]
        lo=P.min(0);sz=np.maximum(P.max(0)-lo,1e-5);ul=U.min(0);us=np.maximum(U.max(0)-ul,1e-5);e=dict(k=k,v=len(s),i=len(inv),lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],ulo=[round(float(x),5) for x in ul],usz=[round(float(x),5) for x in us])
        e['p']=put(np.round((P-lo)/sz*65535).astype('<u2'));e['no']=put(np.round(np.clip(N,-1,1)*127).astype('i1'));e['uv']=put(np.round((U-ul)/us*65535).astype('<u2'))
        if lm: e['l']=put(np.round(np.clip(l2[s],0,1)*65535).astype('<u2'));e['n']=t
        else:
            nl=np.clip(ao[vi[s]]/(.72+.28*np.clip(N[:,1],-1,1)),0,1);e['b']=put((nl*255).astype('u1'))
            if mau is not None: e['c']=put(np.round(np.clip(mau[f],0,1)*255).astype('u1'))
            else: e['t']=t
        e['x']=put(inv.astype('<u2'));assert len(s)<65536;idx.append(e)
luoi(bpy.data.objects['nen'],True,'nen')
for k in BK.files: luoi(bpy.data.objects['m_'+k],False,k)
R=lambda a:[[round(p[0],3),round(p[2],3),round(-p[1],3)] for p in a]
idx=dict(m=idx,ds=[[k,x,z,-y,r,s,t,d] for k,x,y,z,r,s,t,d in J['ds']],cay=J['cay'],kinh=[R(a) for a in J['kinh']],luoi=[R(a) for a in J['luoi']])
json.dump(dict(idx=idx,gz=base64.b64encode(gzip.compress(bytes(buf),9)).decode()),open(D+'tien-ich.json','w'),separators=(',',':'))
for c,r in(('sky',1.),('lamp',8.)):
    a=np.load(f'ti/nen_{c}.npy')[::-1];f=np.sqrt(np.clip(a,0,None)/r).astype('f');mk=(f>0).astype('f')
    for _ in range(8):
        k=np.ones((3,3),'f');w=cv2.filter2D(mk,-1,k);v=cv2.filter2D(f*mk,-1,k);q=(mk==0)&(w>0);f[q]=v[q]/w[q];mk[q]=1
    f=np.minimum(f,cv2.medianBlur(f,5)*1.2+.01)
    for sc in((.10,.06) if c=='sky' else(.14,.08)): f=cv2.bilateralFilter(f,9,sc,4)
    cv2.imwrite(D+f'ti-{c}.webp',np.clip(f*255+np.random.default_rng(1).uniform(0,1,f.shape),0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,82])
# ảnh nền lát
def ph(f,ten,q,s=512,sat=1):
    t=cv2.resize(cv2.imread(f'ptex/{f}_d.jpg'),(s,s),interpolation=cv2.INTER_AREA).astype('f');t=t/t.mean()*q;t=t.mean(2,keepdims=True)*(1-sat)+t*sat;cv2.imwrite(D+ten+'.webp',np.clip(t,0,255).astype('u1'),W)
ph('concrete_pavers','ti-lat',175);ph('granite_tile','ti-da',205);ph('wood_floor_deck','ti-go',165,sat=.2);ph('blue_floor_tiles_01','ti-be',190);ph('rubberized_track','ti-chay',150,sat=.25);ph('rubber_tiles','ti-gym',105);ph('wood_planks','ti-nan',175,sat=.35)
# mặt sân bóng rổ 34x20 m (theo số đo FIBA) và pickleball 18x9.6 m
def son(w,h,p,nen): 
    a=np.full((round(h*p),round(w*p),3),nen,'f');g=cv2.cvtColor(cv2.resize(cv2.imread('ptex/clean_asphalt_d.jpg'),(512,512)),cv2.COLOR_BGR2GRAY).astype('f');g=np.tile(g/g.mean(),(a.shape[0]//512+1,a.shape[1]//512+1))[:a.shape[0],:a.shape[1]];return a,.65+.35*g
p=44;a,g=son(34,20,p,(118,84,38));X=lambda x,y:(round((17+x)*p*16),round((10+y)*p*16));LW=round(.05*p*1.4);tr=(238,238,238)
cv2.rectangle(a,*[tuple(v//16 for v in X(*q)) for q in((-14,-7.5),(14,7.5))],(62,104,206),-1)
for s in(-1,1):
    cv2.rectangle(a,*[tuple(v//16 for v in X(*q)) for q in((s*14,-2.45),(s*8.2,2.45))],(118,84,38),-1)
cv2.circle(a,X(0,0),round(1.8*p*16),(118,84,38),-1,cv2.LINE_AA,4)
ln=lambda x0,y0,x1,y1:cv2.line(a,X(x0,y0),X(x1,y1),tr,LW,cv2.LINE_AA,4)
for y in(-7.5,7.5): ln(-14,y,14,y)
for x in(-14,0,14): ln(x,-7.5,x,7.5)
cv2.circle(a,X(0,0),round(1.8*p*16),tr,LW,cv2.LINE_AA,4)
for s in(-1,1):
    for y in(-2.45,2.45): ln(s*14,y,s*8.2,y)
    ln(s*8.2,-2.45,s*8.2,2.45);cv2.ellipse(a,X(s*8.2,0),(round(1.8*p*16),)*2,0,90 if s>0 else -90,270 if s>0 else 90,tr,LW,cv2.LINE_AA,4)
    for y in(-6.6,6.6): ln(s*14,y,s*(14-2.99),y)
    b=math.degrees(math.asin(6.6/6.75));cv2.ellipse(a,X(s*12.425,0),(round(6.75*p*16),)*2,0,*((180-b,180+b) if s>0 else(-b,b)),tr,LW,cv2.LINE_AA,4)
    cv2.ellipse(a,X(s*12.425,0),(round(1.25*p*16),)*2,0,*((90,270) if s>0 else(-90,90)),tr,LW,cv2.LINE_AA,4)
cv2.imwrite(D+'ti-sanro.webp',np.clip(a*g[...,None],0,255).astype('u1'),W)
p=52;a,g=son(18,9.6,p,(74,104,40));X=lambda x,y:(round((9+x)*p*16),round((4.8+y)*p*16));LW=round(.05*p*1.4);px=[tuple(v//16 for v in X(*q)) for q in((-6.7,-3.05),(6.7,3.05),(-2.13,-3.05),(2.13,3.05))]
cv2.rectangle(a,px[0],px[1],(150,92,46),-1);cv2.rectangle(a,px[2],px[3],(120,140,60),-1)
for y in(-3.05,3.05): ln(-6.7,y,6.7,y)
for x in(-6.7,6.7,-2.13,2.13): ln(x,-3.05,x,3.05)
for s in(-1,1): ln(s*6.7,0,s*2.13,0)
cv2.imwrite(D+'ti-sanpic.webp',np.clip(a*g[...,None],0,255).astype('u1'),W)
import os;print('MB thô',len(buf)/1e6,'tệp',os.path.getsize(D+'tien-ich.json')/1e6,'mảnh',len(idx['m']),'ảnh',len([1 for f in os.listdir(D) if f.startswith('ti-')]),sum(os.path.getsize(D+f) for f in os.listdir(D) if f.startswith('ti-'))/1e6)
