# Bảng vật liệu của bốn căn. ap(n) phủ vật liệu lên file đang mở.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../vat-nang-360/dung')
import bpy,vatlieu as V
CH=dict(ceil=('#f6f4ef',.95,None,0,'son'),frame=('#232528',.35),black=('#191a1c',.4),metal=('#cfd2d3',.22,None,0,'kl'),brass=('#b08a55',.3,None,0,'kl'),white=('#f1efe9',.5),tv=('#08090a',.06),pot=('#d9d4ca',.8,None,0,'son'),
 ext=('#dcd7cc',.85,None,0,'son'),extT=('#e4e0d6',.85,None,0,'son'),deck=('#a98c6f',.7,'white_oak_veneer',1.2,'nan'),bed=('#f1eee8',.95,'rough_linen',.45,'vai'),curtain=('#f2ede3',.95,'rough_linen',.4,'rem'),porc=('#fafaf8',.08,None,0,'su'),book=('#7d6a58',.8),oak=(None,.5,'white_oak_veneer',1.1,''),walnut=(None,.45,'walnut_veneer',1.,''))
BA={1:dict(wall=('#ebe6dc',.92,None,0,'son'),floor=(None,.42,'laminate_floor_02',2.2,''),panel=(None,.5,'white_oak_veneer',1.1,''),door=(None,.5,'white_oak_veneer',1.3,''),feat=('#e6e1d7',.5),stone=(None,.12,'marble_01',1.6,'da'),sofa=('#ddd5c6',.95,'wool_boucle',.35,'vai'),linen=('#cfc5b4',.95,'rough_linen',.45,'vai'),coral=('#b0846a',.95,'rough_linen',.4,'vai'),ochre=('#c0a67e',.95,'poly_wool_herringbone',.3,'vai'),blue=('#5d7480',.95,'poly_wool_herringbone',.3,'vai'),duvet=('#b9c4c5',.95,'rough_linen',.5,'vai'),rug=('#d6ccba',1.,'wool_boucle',.5,'tham'),leather=('#8a6a4f',.5)),
 2:dict(wall=('#cfc4b5',.92,None,0,'son'),floor=(None,.38,'herringbone_parquet',2.0,'am'),panel=(None,.42,'walnut_veneer',1.0,'oc'),door=(None,.42,'walnut_veneer',1.2,'oc'),feat=('#3a3532',.45),stone=('#2a2826',.1,None,0,'da'),sofa=('#a89a89',.95,'wool_boucle',.35,'vai'),linen=('#d8cdbd',.95,'rough_linen',.45,'vai'),coral=('#8a5540',.95,'poly_wool_herringbone',.3,'vai'),ochre=('#b08d5f',.95,'rough_linen',.3,'vai'),blue=('#4a4541',.95,'poly_wool_herringbone',.3,'vai'),duvet=('#8f7f70',.95,'rough_linen',.5,'vai'),rug=('#b9ad9c',1.,'wool_boucle',.5,'tham'),leather=('#5a4336',.42)),
 3:dict(wall=('#dedbd4',.92,None,0,'son'),floor=(None,.5,'laminate_floor_02',2.6,'xamgo'),panel=(None,.48,'white_oak_veneer',1.0,'xamgo'),door=('#3b3c3b',.5),feat=('#8d8a83',.8,None,0,'son'),stone=('#6f6d69',.28,None,0,'da'),sofa=('#5b5f55',.95,'wool_boucle',.35,'vai'),linen=('#cdc7ba',.95,'rough_linen',.45,'vai'),coral=('#a8825c',.95,'poly_wool_herringbone',.3,'vai'),ochre=('#b9a27f',.95,'rough_linen',.3,'vai'),blue=('#3c423f',.95,'poly_wool_herringbone',.3,'vai'),duvet=('#6f746a',.95,'rough_linen',.5,'vai'),rug=('#c4beb2',1.,'wool_boucle',.5,'tham'),leather=('#6b4a34',.42)),
 4:dict(wall=('#ece8dc',.92,None,0,'son'),floor=(None,.42,'herringbone_parquet',2.2,''),panel=(None,.5,'white_oak_veneer',1.1,'am'),door=('#ece8dc',.5),feat=('#8f9a86',.7,None,0,'son'),stone=(None,.12,'marble_01',1.4,'da'),sofa=('#e3dccd',.95,'wool_boucle',.35,'vai'),linen=('#d2cab8',.95,'rough_linen',.45,'vai'),coral=('#a9825f',.95,'rough_linen',.4,'vai'),ochre=('#c4b48f',.95,'poly_wool_herringbone',.3,'vai'),blue=('#5f7060',.95,'poly_wool_herringbone',.3,'vai'),duvet=('#a7b19e',.95,'rough_linen',.5,'vai'),rug=('#dcd3c0',1.,'wool_boucle',.5,'tham'),leather=('#a07f5e',.5))}
def ap(n):
    M={**CH,**BA[n]}
    for m in bpy.data.materials:
        k=m.name.split('.')[0]
        if k in M:
            a=[*M[k],None,0,''][:5] if len(M[k])<5 else list(M[k]);k5=a[4];a[4]='' if k5 in('am','xamgo','oc') else k5;V.mot(m,*a)
            if k5 in('am','xamgo','oc'):
                for x in m.node_tree.nodes:
                    if x.type=='HUE_SAT':x.inputs['Saturation'].default_value=.8 if k5=='am' else .7 if k5=='oc' else .62;x.inputs['Value'].default_value=.62 if k5=='am' and n==2 else .5 if k5=='oc' else 1.02
        elif k=='glass':V.kinh(m)
        elif k=='glow':V.sang(m)
        elif k.startswith('art'):V.tranh(m)
        elif 'leaves' in k:V.la(m)
