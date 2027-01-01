# Tải đường, nước, cây xanh quanh dự án từ Overture Maps: python tai.py duong|nuoc|dat|dung  (nhà: ov.json, địa hình: dem.npz)
import duckdb,sys
k=sys.argv[1];c=duckdb.connect();c.execute("install httpfs;load httpfs;install spatial;load spatial;create secret (type s3, provider config, key_id '', secret '', region 'us-west-2')")
R='s3://overturemaps-us-west-2/release/2026-12-16.0/';B="bbox.xmin<109.27 and bbox.xmax>109.16 and bbox.ymin<13.81 and bbox.ymax>13.715"
q=dict(duong="theme=transportation/type=segment",nuoc="theme=base/type=water",dat="theme=base/type=land",dung="theme=base/type=land_use")[k]
mot=",(access_restrictions::varchar like '%denied%backward%')::int mot,(road_flags::varchar like '%tunnel%')::int ham" if k=='duong' else ''
c.execute(f"copy (select class cl,names.primary nm,subtype st{mot},ST_AsGeoJSON(geometry) g from read_parquet('{R}{q}/*',hive_partitioning=1) where {B}) to '{k}.json' (format json)")
