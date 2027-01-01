import json,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
def t(m):
    d=json.loads(get('https://api.polyhaven.com/files/'+m)); r=[]
    for k,s in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
        if k in d: open(f'tex/{m}_{s}.jpg','wb').write(get(d[k]['1k']['jpg']['url'])); r.append(k)
    return m,r
with ThreadPoolExecutor(8) as e:
    for r in e.map(t,'herringbone_parquet white_oak_veneer walnut_veneer wool_boucle rough_linen marble_01 poly_wool_herringbone terrazzo_tiles laminate_floor_02 diagonal_parquet rectangular_parquet quatrefoil_jacquard_fabric'.split()): print(r)
