# Vật liệu render cho căn hộ mẫu: màu và cỡ ảnh khớp với bản web, thêm vân nổi, kính, gương, vải.
import bpy
T='tex/%s_%s.jpg'
# tên: màu, nhám, ảnh, cỡ ảnh (m), kiểu
ML=dict(wall=('#efebe3',.92,None,0,'son'),wallA=('#7c979a',.92,None,0,'son'),ceil=('#f7f6f2',.95,None,0,'son'),floor=(None,.45,'laminate_floor_02',2.2,''),tile=('#cfccc4',.35,'terrazzo_tiles',1.6,'xam'),
 deck=('#b08d6c',.7,'white_oak_veneer',1.2,'nan'),ext=('#e9e4d9',.85,None,0,'son'),extT=('#efebe1',.85,None,0,'son'),wtile=('#d5dfdc',.12,None,0,'gach'),frame=('#26282b',.4),
 oak=(None,.5,'white_oak_veneer',1.1,''),walnut=(None,.45,'walnut_veneer',1.,''),door=(None,.5,'white_oak_veneer',1.3,''),white=('#f0eee8',.42),stone=(None,.14,'marble_01',1.6,'da'),metal=('#cfd2d3',.22,None,0,'kl'),brass=('#c0914c',.28,None,0,'kl'),black=('#1b1c1f',.38),
 sofa=('#e3dccd',.95,'wool_boucle',.35,'vai'),coral=('#d9573c',.95,'wool_boucle',.3,'vai'),ochre=('#d99a30',.95,'poly_wool_herringbone',.3,'vai'),blue=('#33527f',.95,'poly_wool_herringbone',.3,'vai'),
 bed=('#f3f0ea',.95,'rough_linen',.5,'vai'),duvet=('#a3bac1',.95,'rough_linen',.5,'vai'),rug=('#dccfb7',1.,'wool_boucle',.5,'tham'),curtain=('#f4efe5',.95,'rough_linen',.4,'rem'),
 book=('#8a5a3c',.8),porc=('#fafaf8',.08,None,0,'su'),mirror=('#e6eaeb',.015,None,0,'kl'))
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(1,3,5))
def ap():
    for m in bpy.data.materials:
        if m.name in ML: mot(m,*ML[m.name],*[None,0,''][len(ML[m.name])-2:])
        elif m.name=='glass': kinh(m)
        elif m.name=='glow': sang(m)
        elif m.name.startswith('art'): tranh(m)
        elif 'leaves' in m.name: la(m)
        elif m.name=='modern_ceiling_globe': bong(m)
def moi(m):
    m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');nt.links.new(b.outputs[0],o.inputs[0]);return nt,o,b
def anh(nt,f,vec,mau=False):
    n=nt.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(bpy.path.abspath(f) if f.startswith('/') else __import__('os').path.abspath(f),check_existing=True);n.image.colorspace_settings.name='sRGB' if mau else 'Non-Color'
    if vec: nt.links.new(vec,n.inputs[0])
    return n
def mot(m,mau,nham,tex=None,co=0,kieu='',*_):
    nt,o,b=moi(m);L=nt.links.new;N=nt.nodes.new;b.inputs['Roughness'].default_value=nham
    if mau: b.inputs['Base Color'].default_value=(*lin(mau),1)
    uv=N('ShaderNodeUVMap');uv.uv_map='UVMap'
    if tex:
        mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/co,)*3;L(uv.outputs[0],mp.inputs[0]);v=mp.outputs[0]
        d=anh(nt,T%(tex,'d'),v,True);n=anh(nt,T%(tex,'n'),v);r=anh(nt,T%(tex,'r'),v)
        nm=N('ShaderNodeNormalMap');L(n.outputs[0],nm.inputs[1]);nm.inputs[0].default_value=1.2 if kieu in('vai','tham') else .7;L(nm.outputs[0],b.inputs['Normal'])
        if kieu in('vai','tham','rem','xam'):  # lấy sắc độ của vải, giữ màu đã chọn
            bw=N('ShaderNodeRGBToBW');L(d.outputs[0],bw.inputs[0]);mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=.05;mr.inputs[2].default_value=.75;mr.inputs[3].default_value=.62;mr.inputs[4].default_value=1.12;mr.clamp=False;L(bw.outputs[0],mr.inputs[0])
            x=N('ShaderNodeVectorMath');x.operation='SCALE';x.inputs[0].default_value=lin(mau);L(mr.outputs[0],x.inputs['Scale']);L(x.outputs[0],b.inputs['Base Color'])
            if kieu!='xam': b.inputs['Sheen Weight'].default_value=.25
        else:
            h=N('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.88;h.inputs['Value'].default_value=1.15 if tex!='marble_01' else 1.45;h.inputs['Saturation'].default_value=.88 if tex!='marble_01' else .12;L(d.outputs[0],h.inputs['Color']);L(h.outputs[0],b.inputs['Base Color'])
            if kieu!='da':
                mr=N('ShaderNodeMapRange');mr.inputs[3].default_value=nham-.14;mr.inputs[4].default_value=nham+.16;L(r.outputs[0],mr.inputs[0]);L(mr.outputs[0],b.inputs['Roughness'])
        if kieu=='nan':
            g=N('ShaderNodeTexBrick');g.inputs['Scale'].default_value=1;g.inputs['Brick Width'].default_value=2.4;g.inputs['Row Height'].default_value=.13;g.inputs['Mortar Size'].default_value=.004;L(uv.outputs[0],g.inputs[0]);mx=N('ShaderNodeMix');mx.data_type='RGBA';L(g.outputs[1],mx.inputs[0]);L(h.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.02,.015,.01,1);L(mx.outputs[2],b.inputs['Base Color'])
        if kieu=='rem':  # rèm mỏng cho sáng lọt qua
            t=N('ShaderNodeBsdfTranslucent');L(x.outputs[0],t.inputs[0]);tr=N('ShaderNodeBsdfTransparent');a=N('ShaderNodeMixShader');a.inputs[0].default_value=.42;L(b.outputs[0],a.inputs[1]);L(t.outputs[0],a.inputs[2]);c=N('ShaderNodeMixShader');c.inputs[0].default_value=.10;L(a.outputs[0],c.inputs[1]);L(tr.outputs[0],c.inputs[2]);L(c.outputs[0],o.inputs[0])
    if kieu=='son':
        n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=140;L(uv.outputs[0],n.inputs[0]);bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=.05;bp.inputs['Distance'].default_value=.002;L(n.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
    if kieu=='gach':
        g=N('ShaderNodeTexBrick');g.offset=0;g.inputs['Scale'].default_value=1;g.inputs['Brick Width'].default_value=.075;g.inputs['Row Height'].default_value=.225;g.inputs['Mortar Size'].default_value=.0022;g.inputs['Color1'].default_value=(*lin(mau),1);g.inputs['Color2'].default_value=(*[c*.86 for c in lin(mau)],1);g.inputs['Mortar'].default_value=(.62,.62,.6,1);L(uv.outputs[0],g.inputs[0]);L(g.outputs[0],b.inputs['Base Color'])
        bp=N('ShaderNodeBump');bp.invert=True;bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.002;L(g.outputs[1],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
    if kieu=='kl': b.inputs['Metallic'].default_value=1
    if kieu in('su','da'): b.inputs['Coat Weight'].default_value=.4;b.inputs['Coat Roughness'].default_value=.04
def kinh(m):
    nt,o,b=moi(m);N=nt.nodes.new;L=nt.links.new;t=N('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(.95,.975,.97,1);g=N('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=0;f=N('ShaderNodeFresnel');f.inputs[0].default_value=1.45;x=N('ShaderNodeMixShader');ge=N('ShaderNodeNewGeometry');mt=N('ShaderNodeMath');mt.operation='MULTIPLY';iv=N('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;L(ge.outputs['Backfacing'],iv.inputs[1]);L(f.outputs[0],mt.inputs[0]);L(iv.outputs[0],mt.inputs[1]);L(mt.outputs[0],x.inputs[0]);L(t.outputs[0],x.inputs[1]);L(g.outputs[0],x.inputs[2])
    lp=N('ShaderNodeLightPath');y=N('ShaderNodeMixShader');L(lp.outputs['Is Shadow Ray'],y.inputs[0]);L(x.outputs[0],y.inputs[1]);L(t.outputs[0],y.inputs[2]);L(y.outputs[0],o.inputs[0])
def sang(m):
    nt,o,b=moi(m);b.inputs['Base Color'].default_value=(.9,.86,.78,1);b.inputs['Emission Color'].default_value=(1,.78,.52,1);b.inputs['Emission Strength'].default_value=9
def bong(m):
    nt,o,b=moi(m);b.inputs['Base Color'].default_value=(.95,.93,.88,1);b.inputs['Emission Color'].default_value=(1,.78,.52,1);b.inputs['Emission Strength'].default_value=6
def tranh(m):
    nt,o,b=moi(m);b.inputs['Roughness'].default_value=.6;uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UVMap';i=anh(nt,'p360/%s.png'%m.name,uv.outputs[0],True);nt.links.new(i.outputs[0],b.inputs['Base Color'])
def la(m):
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Metallic'].default_value=0;b.inputs['Subsurface Weight'].default_value=0
