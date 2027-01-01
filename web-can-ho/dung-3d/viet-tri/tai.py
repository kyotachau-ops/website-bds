# Tải bản đồ thật quanh Nexus Tower từ Overture: python tai.py duong|nuoc|dat|dung|nha|dem
import sys
k=sys.argv[1]
if k=='dem':
    import urllib.request,numpy as np,cv2,math
    from concurrent.futures import ThreadPoolExecutor
    z=13;n=2**z;f=lambda lo,la:((lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    x0,y0=map(int,f(105.34,21.39));x1,y1=map(int,f(105.50,21.245));I=[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    def g(t):
        b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{t[0]}/{t[1]}.png',timeout=40).read();a=cv2.imdecode(np.frombuffer(b,'u1'),1).astype('f');return a[...,2]*256+a[...,1]+a[...,0]/256-32768
    T=dict(zip(I,ThreadPoolExecutor(8).map(g,I)));h=np.vstack([np.hstack([T[x,y] for x in range(x0,x1+1)]) for y in range(y0,y1+1)]);np.savez('dem.npz',h=h,x0=x0,y0=y0,z=z);print(h.shape,h.min(),h.max());sys.exit()
import duckdb
c=duckdb.connect();c.execute("set threads=2;install httpfs;load httpfs;install spatial;load spatial;create secret (type s3, provider config, key_id '', secret '', region 'us-west-2')")
R='s3://overturemaps-us-west-2/release/2026-12-16.0/';B="bbox.xmin<105.49 and bbox.xmax>105.35 and bbox.ymin<21.384 and bbox.ymax>21.254"
if k=='nha':B="bbox.xmin<105.453 and bbox.xmax>105.388 and bbox.ymin<21.349 and bbox.ymax>21.288";s="height,num_floors,names.primary nm";q='theme=buildings/type=building'
else:
    q=dict(duong="theme=transportation/type=segment",nuoc="theme=base/type=water",dat="theme=base/type=land",dung="theme=base/type=land_use")[k]
    s="class cl,names.primary nm,subtype st"+(",(access_restrictions::varchar like '%denied%backward%')::int mot,(road_flags::varchar like '%tunnel%')::int ham" if k=='duong' else '')
c.execute(f"copy (select {s},ST_AsGeoJSON(geometry) g from read_parquet('{R}{q}/*',hive_partitioning=1) where {B}) to '{k}.json' (format json)")
print(k,c.execute(f"select count(*) from '{k}.json'").fetchone())
