import numpy as np,cv2,glob,json,math
from khop import cam,M
from scipy.optimize import least_squares
C=json.load(open('cam.json'));H4,h=C['H4'],C['h'];R=H4+17*h;W,HH=2048,1152
im={k:cv2.imread(glob.glob(f'../pdf/im/*_{k}.*')[0]) for k in(216,224,209)}
# 216: nhìn thẳng xuống. crop z3 -> ảnh gốc
c=lambda x,y:(x/3+240,y/3+600)
P=[((98,182),R+4,c(268,338)),((48,516),R+4,c(262,400)),((1370,182),R,c(528,326)),((770,182),R+3,c(362,336)),((1395,880),R+3,c(540,455)),((1730,880),R+3,c(603,462)),((1763,490),R+3,c(608,385)),((1413,516),R,c(532,392)),((1565,250),R+4,c(566,332))]
def F(p):
    X=np.array([[M(*a)[0],y,M(*a)[1]] for a,y,_ in P]);uv,z=cam(p,X);T=np.array([t for *_,t in P]);return np.r_[(np.stack([uv[:,0]*HH/2+W/2,HH/2-uv[:,1]*HH/2],-1)-T).ravel(),(p[2]-p0[2])*.0]
best=None
for H in(600,900,1400):
    p0=np.array([400,H,-50,0,-1.45,0,math.log(H/(576*.87))]);s=least_squares(F,p0,loss='soft_l1',f_scale=2,max_nfev=500)
    if best is None or s.cost<best.cost:best=s
p=best.x;print('216',p.round(3),best.cost,np.abs(F(p)[:-1]).reshape(-1,2).round(1).tolist());C['216']=p.tolist();json.dump(C,open('cam2.json','w'))
def chan(k,x0,z0,x1,z1,m=4,y=0):
    q=C['C'][str(k)] if str(k) in C['C'] else [*p,0];nx,nz=int((x1-x0)*m),int((z1-z0)*m);X,Z=np.meshgrid(np.arange(nx)/m+x0,np.arange(nz)/m+z0);uv,z=cam(np.array(q),np.stack([X.ravel(),X.ravel()*0+y,Z.ravel()],-1));u=(uv[:,0]*HH/2+W/2).reshape(X.shape);v=(HH/2-(uv[:,1]+q[7])*HH/2).reshape(X.shape);u[z.reshape(X.shape)<1]=-1
    o=cv2.remap(im[k],u.astype('f'),v.astype('f'),cv2.INTER_CUBIC)
    # bản đồ thật
    LA,LO=21.31868,105.42053;KX=math.cos(math.radians(LA))*111320;KY=110650;a=math.radians(122);b=a-math.pi/2;ox,oz=GOC
    for l in open('map/duong.json'):
        d=json.loads(l);g=d['g'] if isinstance(d['g'],dict) else json.loads(d['g'])
        if d['cl'] not in('tertiary','residential','secondary','primary','unclassified','service'):continue
        e=np.array(g['coordinates'])[:,:2];E=(e[:,0]-LO)*KX;N=(e[:,1]-LA)*KY;mx=E*math.sin(a)+N*math.cos(a)+ox;mz=-(E*math.sin(b)+N*math.cos(b))+oz
        cv2.polylines(o,[np.int32(np.stack([(mx-x0)*m,(mz-z0)*m],-1))],False,(0,0,255) if d['cl']=='tertiary' else (255,0,255),1,cv2.LINE_AA)
    for q in range(math.ceil(x0/20)*20,int(x1),20):cv2.line(o,(int((q-x0)*m),0),(int((q-x0)*m),nz),(255,255,0) if q%100==0 else (190,190,120),1);cv2.putText(o,str(q),(int((q-x0)*m)+2,11),0,.4,(0,255,255),1)
    for q in range(math.ceil(z0/20)*20,int(z1),20):cv2.line(o,(0,int((q-z0)*m)),(nx,int((q-z0)*m)),(255,255,0) if q%100==0 else (190,190,120),1);cv2.putText(o,str(q),(2,int((q-z0)*m)-2),0,.4,(0,255,255),1)
    return o
GOC=(78,-34)
if __name__=='__main__':
    cv2.imwrite('o216.png',chan(216,-160,-160,240,190,4));cv2.imwrite('o224.png',chan(224,-90,-60,150,130,7));cv2.imwrite('o209.png',chan(209,-90,-80,170,60,6));cv2.imwrite('o216x.png',chan(216,-420,-560,900,420,1.4))
