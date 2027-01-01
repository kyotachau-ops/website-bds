#!/usr/bin/env python3
"""Đưa các website lên Cloudflare Pages.  CLOUDFLARE_API_TOKEN=... python3 dua-len-mang.py [--thu] [veduta-vn long-team ...]
Ảnh, phim nằm trong kho KV "website-bds" (chỉ tải phần mới), mã nhỏ nằm ngay trong Worker; Veduta có thêm phòng kinh doanh (Durable Object) để các máy nối với nhau.
--thu: đưa lên địa chỉ thử thu.<tên>.pages.dev, không đụng bản chính."""
import json,os,sys,base64,subprocess,time,hashlib,mimetypes,tempfile,shutil
from concurrent.futures import ThreadPoolExecutor
GOC=os.path.dirname(os.path.abspath(__file__));TRANG={'veduta-vn':'veduta','long-team':'web-can-ho','vat-nang':'vat-nang','vat-nang-360':'vat-nang-360'}
NHANH='thu' if '--thu' in sys.argv else 'main';CHON=[a for a in sys.argv[1:] if a in TRANG] or list(TRANG);TAM=tempfile.mkdtemp();NGAY='2026-10-01'
API='https://api.cloudflare.com/client/v4'
def goi(m,u,*a):
  r=subprocess.run(['curl','-s','--max-time','200','-X',m,'-H','Authorization: Bearer '+os.environ.get('CLOUDFLARE_API_TOKEN','x'),*a,API+u],capture_output=True,text=True).stdout
  try:return json.loads(r)
  except ValueError:return{'success':False,'errors':r[:300],'result':None}
def can(r):
  if not r['success']:sys.exit('Cloudflare báo lỗi: '+json.dumps(r['errors'],ensure_ascii=False))
  return r.get('result')
J=['-H','content-type: application/json'];B='/accounts/'+(os.environ.get('CLOUDFLARE_ACCOUNT_ID') or can(goi('GET','/accounts'))[0]['id'])
# ---- gom file
T={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.csv':'text/csv; charset=utf-8'};bang={};kv={};chu={}
for s in CHON:
  g=f'{TAM}/{s}'
  if s=='veduta-vn':
    subprocess.run(['node',GOC+'/veduta/dong-goi.js',g+'-goi'],check=True,stdout=subprocess.DEVNULL);g+='-goi/site';h=open(g+'/index.html',encoding='utf8').read();open(g+'/index.html','w',encoding='utf8').write(h.replace('<title>','<meta name="veduta:phong" content="1"><title>',1))
  else:g=f'{GOC}/{TRANG[s]}/site'
  m=bang[s]={}
  for d,_,fs in os.walk(g):
    for f in fs:
      p=os.path.join(d,f);b=open(p,'rb').read();h=hashlib.sha256(b).hexdigest()[:24];e=os.path.splitext(f)[1];m['/'+os.path.relpath(p,g)]=[h,T.get(e) or mimetypes.guess_type(f)[0] or 'application/octet-stream',len(b)]
      if len(b)<60000 and e in('.js','.css','.html'):chu[h]=b.decode()
      else:kv[h]=p
# ---- kho KV
ns=next((n['id'] for n in can(goi('GET',B+'/storage/kv/namespaces?per_page=100')) if n['title']=='website-bds'),None) or can(goi('POST',B+'/storage/kv/namespaces',*J,'-d','{"title":"website-bds"}'))['id']
co=set();c=''
while 1:
  r=goi('GET',f'{B}/storage/kv/namespaces/{ns}/keys?limit=1000'+(f'&cursor={c}' if c else ''));co|={k['name'] for k in can(r)};c=(r.get('result_info')or{}).get('cursor')
  if not c:break
goi_=[];n=0
for h in [h for h in kv if h not in co]:
  z=os.path.getsize(kv[h])
  if not goi_ or n+z>9e6:goi_.append([]);n=0
  goi_[-1].append(h);n+=z
def tai(i):
  f=f'{TAM}/goi-{i}.json';json.dump([{'key':h,'value':base64.b64encode(open(kv[h],'rb').read()).decode(),'base64':True} for h in goi_[i]],open(f,'w'))
  for _ in range(3):
    r=goi('PUT',f'{B}/storage/kv/namespaces/{ns}/bulk',*J,'--data-binary','@'+f)
    if r['success']:break
    time.sleep(3)
  os.remove(f);can(r)
with ThreadPoolExecutor(4) as e:list(e.map(tai,range(len(goi_))))
print('file mới tải lên:',sum(map(len,goi_)))
def goiMa(meta,tep):
  bd='----bds'+os.urandom(8).hex();o=b''
  for n,t,c in[('metadata','application/json',json.dumps(meta).encode()),*[(n,'application/javascript+module',c.encode()) for n,c in tep.items()]]:o+=(f'--{bd}\r\nContent-Disposition: form-data; name="{n}"'+(f'; filename="{n}"' if n!='metadata' else '')+f'\r\nContent-Type: {t}\r\n\r\n').encode()+c+b'\r\n'
  f=f'{TAM}/{os.urandom(4).hex()}';open(f,'wb').write(o+f'--{bd}--\r\n'.encode());return f,bd
# ---- phòng kinh doanh của Veduta
def phong():
  doc=lambda p:open(f'{GOC}/veduta/{p}',encoding='utf8').read();ten='veduta-phong';dsNs=lambda:next((n['id'] for n in can(goi('GET',B+'/workers/durable_objects/namespaces?per_page=100')) if n.get('script')==ten and n.get('class')=='Phong'),None)
  meta={'main_module':'phong.js','compatibility_date':NGAY,'compatibility_flags':['nodejs_compat'],'bindings':[{'type':'durable_object_namespace','name':'PHONG','class_name':'Phong'}]}
  if not dsNs():meta['migrations']={'new_tag':'v1','new_sqlite_classes':['Phong']}
  f,bd=goiMa(meta,{'phong.js':doc('cloudflare/phong.js'),'loi-kho.mjs':doc('loi-kho.mjs'),'luat-giu.js':doc('site/js/luat-giu.js'),'du-an.js':doc('site/js/du-an.js')})
  can(goi('PUT',f'{B}/workers/scripts/{ten}','-H','content-type: multipart/form-data; boundary='+bd,'--data-binary','@'+f))
  for _ in range(10):
    i=dsNs()
    if i:return i
    time.sleep(1)
  sys.exit('chưa thấy phòng trên Cloudflare')
W='''
import CHU from './chu.js'; import BANG from './bang.js';
const DAU = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-robots-tag': 'noindex' };
export default { async fetch(rq, env) {
  const u = new URL(rq.url); let d; try { d = decodeURIComponent(u.pathname); } catch { d = '/'; }
  if (d.startsWith('/api/') && env.PHONG && /^[0-9a-f]{20}$/.test(u.searchParams.get('p') || '')) return env.PHONG.get(env.PHONG.idFromName(u.searchParams.get('p'))).fetch(rq);
  if (d.startsWith('/api/')) return new Response('{}', { status: 404, headers: { ...DAU, 'content-type': 'text/plain' } });
  if (rq.method !== 'GET' && rq.method !== 'HEAD') return new Response('', { status: 405, headers: DAU });
  if (d.endsWith('/')) d += 'index.html';
  const f = Object.hasOwn(BANG, d) ? BANG[d] : null;
  if (!f) return /\\.[a-z0-9]+$/i.test(d) ? new Response('Không có file này', { status: 404, headers: { ...DAU, 'content-type': 'text/plain; charset=utf-8' } }) : Response.redirect(u.origin + '/', 302);
  const [ma, loai, dai] = f, e = '"' + ma + '"', media = /^(image|video|audio|font|model)/.test(loai);
  const h = { ...DAU, 'content-type': loai, etag: e, 'cache-control': media ? 'public, max-age=86400' : 'no-cache' };
  if ((rq.headers.get('if-none-match') || '').includes(ma)) return new Response(null, { status: 304, headers: h });
  if (Object.hasOwn(CHU, ma)) return new Response(rq.method === 'HEAD' ? null : CHU[ma], { headers: h });
  const phat = /^(video|audio)/.test(loai), r = phat && /^bytes=(\\d*)-(\\d*)$/.exec(rq.headers.get('range') || ''); if (phat) h['accept-ranges'] = 'bytes';
  if (rq.method === 'HEAD') return new Response(null, { headers: { ...h, 'content-length': String(dai) } });
  if (r && (r[1] || r[2])) {
    const a = r[1] ? +r[1] : Math.max(0, dai - +r[2]), b = r[1] && r[2] ? Math.min(+r[2], dai - 1) : dai - 1;
    if (a > b || a >= dai) return new Response('', { status: 416, headers: { ...h, 'content-range': 'bytes */' + dai } });
    const t = await env.KHO.get(ma, { type: 'arrayBuffer', cacheTtl: 86400 }); if (!t) return new Response('', { status: 503, headers: DAU });
    return new Response(t.slice(a, b + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${a}-${b}/${dai}` } });
  }
  const t = await env.KHO.get(ma, { type: 'stream', cacheTtl: 86400 }); if (!t) return new Response('', { status: 503, headers: DAU });
  return new Response(t, { headers: h });
} };
'''
def trien(s):
  cfg={'compatibility_date':NGAY,'kv_namespaces':{'KHO':{'namespace_id':ns}}};b=bang[s]
  if s=='veduta-vn':cfg['durable_object_namespaces']={'PHONG':{'namespace_id':PHONG}}
  if not goi('GET',f'{B}/pages/projects/{s}')['success']:can(goi('POST',B+'/pages/projects',*J,'-d',json.dumps({'name':s,'production_branch':'main'})))
  can(goi('PATCH',f'{B}/pages/projects/{s}',*J,'-d',json.dumps({'deployment_configs':{'production':cfg,'preview':cfg}})))
  f,bd=goiMa({'main_module':'w.js','compatibility_date':NGAY},{'w.js':W,'bang.js':'export default '+json.dumps(b),'chu.js':'export default '+json.dumps({h:chu[h] for h,_,_ in b.values() if h in chu},ensure_ascii=False)})
  can(goi('POST',f'{B}/pages/projects/{s}/deployments','-F','manifest={}','-F','branch='+NHANH,'-F',f'_worker.bundle=@{f};type=multipart/form-data; boundary={bd}'));return 'https://'+('thu.' if NHANH=='thu' else '')+s+'.pages.dev'
PHONG=phong() if 'veduta-vn' in CHON else ''
with ThreadPoolExecutor(4) as e:print(*e.map(trien,CHON),sep='\n')
shutil.rmtree(TAM)
