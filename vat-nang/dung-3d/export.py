# xuất out/apt.blend + các lớp sáng -> site/tep
import bpy,json,numpy as np,cv2,os,sys,base64
D='site/tep/'
bpy.ops.wm.open_mainfile(filepath='out/apt.blend')
CH=['sky','lamp','front','side']; buf=bytearray(); idx=[]
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(a.tobytes()); return o
def enc(x,r): return np.clip(np.sqrt(np.clip(x,0,None)/r)*255+.5,0,255).astype('u1')
R=dict(sky=1.0,lamp=6.0,front=.6,side=.6)
have=all(os.path.exists(f'out/prop_{c}.npy') for c in CH)
AO=None
def mesh(name,lm):
    o=bpy.data.objects[name]; me=o.data; me.calc_loop_triangles()
    n=len(me.loops); nv=len(me.vertices)
    co=np.empty(nv*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    vi=np.empty(n,'i4');me.loops.foreach_get('vertex_index',vi)
    no=np.empty(n*3,'f');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3)
    uv=np.empty(n*2,'f');me.uv_layers['UVMap'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    l2=None
    if lm: l2=np.empty(n*2,'f');me.uv_layers['LM'].data.foreach_get('uv',l2);l2=l2.reshape(-1,2)
    nt=len(me.loop_triangles);tl=np.empty(nt*3,'i4');me.loop_triangles.foreach_get('loops',tl);tm=np.empty(nt,'i4');me.loop_triangles.foreach_get('material_index',tm)
    bk=None
    if name=='prop' and have: bk=np.stack([enc(np.load(f'out/prop_{c}.npy'),R[c]) for c in CH],1)
    tl=tl.reshape(-1,3)
    for mi,m in enumerate(me.materials):
        t=tl[tm==mi]
        if not len(t): continue
        L=t.ravel(); key=np.concatenate([vi[L][:,None].astype('f8'),np.round(no[L]*100),np.round(uv[L]*4096)]+([np.round(l2[L]*8192)] if lm else []),1)
        _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); s=L[first]
        P=co[vi[s]][:,[0,2,1]]*np.array([1,1,-1],'f'); N=no[s][:,[0,2,1]]*np.array([1,1,-1]); U=uv[s]
        lo=P.min(0);hi=P.max(0);sz=np.maximum(hi-lo,1e-5); ulo=U.min(0);usz=np.maximum(U.max(0)-ulo,1e-5)
        e=dict(n=m.name,g=name,v=len(s),i=len(inv),lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],ulo=[round(float(x),5) for x in ulo],usz=[round(float(x),5) for x in usz])
        e['p']=put(np.round((P-lo)/sz*65535).astype('<u2'));e['no']=put(np.round(np.clip(N,-1,1)*127).astype('i1'));e['uv']=put(np.round((U-ulo)/usz*65535).astype('<u2'))
        if lm: e['l']=put(np.round(np.clip(l2[s],0,1)*65535).astype('<u2'))
        elif bk is not None: e['b']=put(bk[vi[s]])
        big=len(s)>65535; e['big']=big; e['x']=put(inv.astype('<u4' if big else '<u2')); idx.append(e)
mesh('shell',True);mesh('prop',False);mesh('glass',False)
import gzip,base64; json.dump({'gz':base64.b64encode(gzip.compress(bytes(buf),9)).decode()},open(D+'khoi.json','w'),separators=(',',':')); json.dump(idx,open(D+'can-ho.json','w'),separators=(',',':'))
print(len(buf)/1e6,'MB')
for c in CH:
    f=f'out/shell_{c}.npy'
    if not os.path.exists(f): continue
    a=np.load(f); 
    g=enc(a[::-1],R[c]); 
    f=np.sqrt(np.clip(a[::-1],0,None)/R[c]).astype('f'); mk=(f>0).astype('f')
    for _ in range(14):  # nới viền các mảnh để không lem đen
        k=np.ones((3,3),'f'); w=cv2.filter2D(mk,-1,k); v=cv2.filter2D(f*mk,-1,k); new=(mk==0)&(w>0); f[new]=v[new]/w[new]; mk[new]=1
    f=np.minimum(f,cv2.medianBlur(f,5)*1.25+.01); f=np.maximum(f,cv2.medianBlur(f,5)*.8)
    for sc in (.16,.10,.07): f=cv2.bilateralFilter(f,17,sc,6)
    f=cv2.GaussianBlur(f,(0,0),1.2); g=np.clip(f*255+np.random.default_rng(1).uniform(0,1,f.shape),0,255).astype('u1')
    cv2.imwrite(D+f'sang-{c}.webp',g,[cv2.IMWRITE_WEBP_QUALITY,86])
# vật liệu ảnh
def tex(src,dst,s,q=80,f=None):
    im=cv2.imread(src,cv2.IMREAD_UNCHANGED)
    if im is None: print('thiếu',src);return
    im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA)
    if f: im=f(im)
    cv2.imwrite(D+dst+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
for m,a,s in (('laminate_floor_02','san',1024),('white_oak_veneer','soi',1024),('walnut_veneer','oc-cho',512),('marble_01','da',512)):
    tex(f'tex/{m}_d.jpg',a+'-d',s,84,lambda i:np.clip(i.astype('f')/i.reshape(-1,3).mean(0)*205,0,255).astype('u1'));tex(f'tex/{m}_n.jpg',a+'-n',512,82)
tex('tex/wool_boucle_n.jpg','vai-n',512,82);tex('tex/rough_linen_n.jpg','lanh-n',512,82)
import glob
big={'mid_century_lounge_chair','potted_plant_02','outdoor_table_chair_set_01'}
M={}
for g in glob.glob('models/*/m.gltf'):
    d=g.split('/')[1]; J=json.load(open(g))
    for m in J['materials']:
        r=dict()
        im=lambda t:os.path.join('models',d,J['images'][J['textures'][t['index']]['source']]['uri'])
        p=m['pbrMetallicRoughness']; s=1024 if d in big else 512
        k=m['name'].replace('_01','').replace('_','-')
        if 'baseColorTexture' in p: tex(im(p['baseColorTexture']),k+'-d',s); r['d']=k+'-d'
        if 'normalTexture' in m: tex(im(m['normalTexture']),k+'-n',512,80); r['n']=k+'-n'
        if 'metallicRoughnessTexture' in p: tex(im(p['metallicRoughnessTexture']),k+'-r',256,80); r['r']=k+'-r'
        r['a']=m.get('alphaMode','OPAQUE'); M[m['name']]=r
used={e['n'] for e in idx}; M={k:v for k,v in M.items() if k in used}
keep={x+'.webp' for v in M.values() for x in (v.get('d'),v.get('n'),v.get('r')) if x}|{a+b+'.webp' for a in('san','soi','oc-cho','da') for b in('-d','-n')}|{'vai-n.webp','lanh-n.webp'}|{f'sang-{c}.webp' for c in CH}
for f in os.listdir(D):
    if f.endswith('.webp') and f not in keep: os.remove(D+f)
json.dump(M,open(D+'vat-lieu.json','w')); print(json.dumps(M)[:1500])
