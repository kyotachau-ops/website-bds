import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
def model(m):
    d=json.loads(get('https://api.polyhaven.com/files/'+m))['gltf']['1k']['gltf']
    os.makedirs('models/'+m,exist_ok=True)
    open(f'models/{m}/m.gltf','wb').write(get(d['url']))
    for p,i in d['include'].items():
        os.makedirs(os.path.dirname(f'models/{m}/{p}') or '.',exist_ok=True);open(f'models/{m}/{p}','wb').write(get(i['url']))
    g=json.load(open(f'models/{m}/m.gltf'))
    tri=sum(g['accessors'][p['indices']]['count']//3 for x in g['meshes'] for p in x['primitives'])
    return m,tri,[x.get('name') for x in g['nodes']][:14],[x['name'] for x in g['materials']]
M='modern_arm_chair_01 mid_century_lounge_chair modern_ceiling_lamp_01 modern_wooden_cabinet modern_coffee_table_01 outdoor_table_chair_set_01 potted_plant_01 potted_plant_02 potted_plant_04 pachira_aquatica_01 ceramic_vase_01 ceramic_vase_03 side_table_01 drawer_cabinet wooden_table_02 decorative_book_set_01 jacaranda_tree wooden_bowl_01'.split()
with ThreadPoolExecutor(8) as e:
    for r in e.map(model,M): print(r)
