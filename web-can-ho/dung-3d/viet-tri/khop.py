# Giải máy ảnh hai phối cảnh Nexus Tower từ mặt bằng tầng điển hình (tỉ lệ 0,06 m mỗi điểm, gốc 940,400)
import numpy as np,cv2,glob,json
from scipy.optimize import least_squares
S=.06;M=lambda x,y:((x-940)*S,(y-400)*S)
# ẩn chung: H4 (đáy tầng 4), h (cao tầng); mái R=H4+17h
def cam(p,X):
    y,t,r=p[3:6];cy,sy,ct,st,cr,sr=np.cos(y),np.sin(y),np.cos(t),np.sin(t),np.cos(r),np.sin(r)
    f=np.array([sy*ct,st,-cy*ct]);ri=np.array([cy,0,sy]);u=np.cross(ri,f);ri,u=ri*cr+u*sr,u*cr-ri*sr
    d=X-p[:3];z=d@f;return np.stack([d@ri/z*np.exp(p[6]),d@u/z*np.exp(p[6])],-1),z
W,HH=2048,1152
# (px mặt bằng, cao: '4','R','0', ảnh x,y ; None: bỏ qua)
A={224:[((48,516),'4',478,887),((48,516),'R',468,528),((98,182),'0',398,917),((48,366),'4',434,None),((48,366),'R',420,None),((383,516),'4',548,856),((383,516),'R',540,515),((550,516),'R',574,500),((550,516),'4',584,None),((1413,516),'R',722,473),((1395,880),'R',812,474),((1395,880),'4',814,758),((1395,880),'0',819,841),((1437,595),'R',741,473),((1437,595),'4',746,None),((1541,902),'4',838,750),((940,516),'4',657,802),((980,516),'R',658,488)],
 209:[((98,182),'R',1012,463),((98,182),'4',1012,732),((770,182),'0',876,816),((770,182),'4',875,756),((770,182),'R',870,478),((850,182),'4',853,764),((850,182),'R',850,482),((1370,182),'R',700,498),((1370,182),'4',711,793),((1560,250),'4',645,800),((1560,250),'R',628,None),((1725,450),'4',579,796),((1725,450),'R',564,500),((1763,490),'R',544,490),((1763,490),'4',560,795),((1730,882),'R',509,None),((1730,882),'4',525,None),((1490,206),'R',658,498)]}
def giai():
    def F(q):
        H4,h=q[:2];e=[]
        for i,k in enumerate(A):
            p=q[2+i*8:10+i*8];X=np.array([[*M(*a[0])[:1],{'0':0,'4':H4,'R':H4+17*h}[a[1]],M(*a[0])[1]] for a in A[k]]);uv,z=cam(p,X)
            for a,(u,v),zz in zip(A[k],uv,z):
                x=u*HH/2+W/2;y=HH/2-(v+p[7])*HH/2
                if zz<1:e+=[2e3,2e3];continue
                e.append(x-a[2]);e.append(0 if a[3] is None else y-a[3])
            e+=[p[5]*300,p[7]*6]
        return np.r_[e,(H4-13)*.3,(h-3.2)*10]
    best=None
    for az1 in(-150,-120,-100):
        for d in(200,350,550):
            q=[13,3.2]
            for az,el in((az1,.45),(35,.5)):
                a=np.radians(az);P=np.array([np.sin(a)*d,d*el,-np.cos(a)*d]);t=np.array([0,25,0])-P;q+=[*P,np.arctan2(t[0],-t[2]),np.arctan2(t[1],np.hypot(t[0],t[2])),0,1.2,0]
            s=least_squares(F,q,loss='soft_l1',f_scale=4,max_nfev=300)
            if best is None or s.cost<best.cost:best=s
    return best,F
if __name__=='__main__':
    b,F=giai();q=b.x;print('H4',q[0].round(2),'h',q[1].round(3),'cost',b.cost.round(1));r=F(q);o=0;C={}
    for i,k in enumerate(A):
        p=q[2+i*8:10+i*8];n=len(A[k]);e=r[o:o+2*n].reshape(-1,2);o+=2*n+2;C[k]=p.round(4).tolist();print(k,p[:3].round(1),np.degrees(p[3:6]).round(1),'f',np.exp(p[6]).round(2),'dời',p[7].round(3))
        for a,v in zip(A[k],e):print('  ',a,v.round(1))
        im=cv2.imread(glob.glob(f'../pdf/im/*_{k}.*')[0])
        bien=[(98,182),(770,182),(850,182),(1370,182),(1490,206),(1525,212),(1763,490),(1766,520),(1728,880),(1395,880),(1437,595),(1413,516),(48,516),(48,366),(98,336),(98,182)]
        for y,c in((0,(0,255,255)),(q[0],(0,255,0)),(q[0]+17*q[1],(0,0,255))):
            uv,z=cam(p,np.array([[M(*b_)[0],y,M(*b_)[1]] for b_ in bien]));P=np.stack([uv[:,0]*HH/2+W/2,HH/2-(uv[:,1]+p[7])*HH/2],-1);cv2.polylines(im,[np.int32(P*16)],False,c,1,cv2.LINE_AA,4)
        x0,y0,x1,y1=(340,380,920,980) if k==224 else(480,400,1060,900);cv2.imwrite(f'k{k}.png',cv2.resize(im[y0:y1,x0:x1],None,fx=2.6,fy=2.6,interpolation=2))
    json.dump(dict(H4=q[0],h=q[1],C=C),open('cam.json','w'));print(json.dumps(C))
