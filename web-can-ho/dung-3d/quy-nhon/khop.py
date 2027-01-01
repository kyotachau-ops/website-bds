# Giải vị trí máy ảnh từng phối cảnh từ mặt bằng thật
import numpy as np,cv2,glob,json,sys
from scipy.optimize import least_squares
M=lambda x,y:((x-600)/11.75,(y-1250)/11.75)
def bo(a,b,c,r): # đỉnh cung bo tại b giữa a và c
    a,b,c=map(np.array,(a,b,c));u=(a-b)/np.linalg.norm(a-b);v=(c-b)/np.linalg.norm(c-b);w=(u+v)/np.linalg.norm(u+v);th=np.arccos(u@v)/2;return b+w*(r/np.sin(th)-r)
QTL,QTR,NO,PTL,PTR,PBR,QBL=[M(*p) for p in((257,898),(568,898),(568,1312),(629,1194),(1208,1127),(1236,1440),(257,1545))]
C=dict(QTL=bo(QBL,QTL,QTR,2.8),QTR=bo(QTL,QTR,NO,2.8),NO=np.array(NO),PTL=bo(M(635,1310),PTL,PTR,2.),PTR=bo(PTL,PTR,PBR,2.8),PBR=bo(PTR,PBR,QBL,2.8),QBL=bo(PBR,QBL,QTL,2.2))
H=dict(mai=169.2,t35=128.2,t21=77.9,de=16.)
A={
30:((1638,2048),lambda x,y:(x/.9337,y/.9337+61.4),dict(PTR_mai=(468,16),QTR_mai=(905,185),QTL_mai=(1024,285),PTR_t21=(258,383),QTR_t35=(905,325),QTR_t21=(985,630),QTR_de=(1062,1480),NO_t21=(712,790))),
31:((1638,2048),lambda x,y:((x-900)/.5469,y/.5469),dict(PTR_mai=(1218,97),PBR_mai=(1142,203),QTR_mai=(1468,328),QTL_mai=(1510,404),PTR_t35=(1218,303),PTR_t21=(1216,578),PBR_t35=(1142,388),PBR_t21=(1142,626),QTR_t35=(1467,482),QTR_t21=(1465,690),PTR_de=(1212,948),QTR_de=(1474,955))),
46:((2048,1152),lambda x,y:(x/2.4414+1187.84,y/2.4414+288),dict(PTR_mai=(292,128),PBR_mai=(203,165),PTL_mai=(640,154),QTR_mai=(776,113),QTL_mai=(963,124),PTR_t21=(294,832),QTR_t21=(776,822),QTL_t21=(961,828),PTR_t35=(292,437),QTR_t35=(776,427),PTR_de=(296,1345),QTR_de=(778,1343),PBR_de=(204,1345))),
21:((2048,1152),lambda x,y:(x*1.08/2.0547+1290,y*1.08/2.0547+414),dict(PTR_mai=(130,130),PTL_mai=(325,127),QTR_mai=(349,106),QTL_mai=(457,108),PTR_t21=(130,472),QTR_t21=(349,459),QTL_t21=(456,455),PTR_t35=(130,285),QTR_t35=(349,262),PTR_de=(130,712),QTR_de=(349,690))),
39:((2048,1152),lambda x,y:((x*1.08-630)/2.4457+1269,y*1.08/2.4457+576),dict(QTL_mai=(683,131),QBL_mai=(826,160),PBR_mai=(984,121),QTL_de=(684,640),QBL_de=(828,712),PBR_de=(983,630),QTL_t21=(683,432),PBR_t21=(984,411))),
69:((1638,2048),lambda x,y:(x/1.1447+327.6,y/1.1447+819.2),dict(QTL_mai=(532,1040),QTR_mai=(150,612),QBL_mai=(1350,412),PTL_mai=(565,385),PTR_mai=(92,178))),
}
def cam(p,X): # p: vị trí 3, yaw,pitch,roll, log f
    y,t,r=p[3:6];cy,sy,ct,st,cr,sr=np.cos(y),np.sin(y),np.cos(t),np.sin(t),np.cos(r),np.sin(r)
    f=np.array([sy*ct,st,-cy*ct]);ri=np.array([cy,0,sy]);u=np.cross(ri,f);ri,u=ri*cr+u*sr,u*cr-ri*sr
    d=X-p[:3];z=d@f;return np.stack([d@ri/z*np.exp(p[6]),d@u/z*np.exp(p[6])],-1),z
def giai(k,shift=False):
    (W,Hh),fn,pt=A[k];X=[];Y=[]
    for n,v in pt.items():
        a,b=n.split('_');X.append([C[a][0],H[b],C[a][1]]);x,y=fn(*v);Y.append([(x-W/2)/(Hh/2),(Hh/2-y)/(Hh/2)])
    X=np.array(X);Y=np.array(Y)
    lo=2 if k in(46,21) else 1
    def F(p):
        q,z=cam(p,X);e=(q+(np.array([0,p[7]]) if shift else 0)-Y)*Hh/2;return np.r_[np.where(z[:,None]>1,e,1e3).ravel(),p[5]*200,(p[6]-1)*2,min(0,p[1]-lo)*60]
    best=None;n0={30:(95,6),31:(150,6),46:(700,6),69:(150,300),21:(700,3),39:(900,350)}[k]
    for az in np.radians(np.arange(-90,120,20)):
        for d in(.6,1,1.8):
            pos=np.array([n0[0]*d*np.sin(az),n0[1],-n0[0]*d*np.cos(az)]);tg=np.array([0,85,0])-pos
            p0=np.r_[pos,np.arctan2(tg[0],-tg[2]),np.arctan2(tg[1],np.hypot(tg[0],tg[2])),0,.8,[0]*shift]
            try:s=least_squares(F,p0,loss='soft_l1',f_scale=8,max_nfev=200)
            except Exception:continue
            if best is None or s.cost<best.cost:best=s
    r=F(best.x)[:-3].reshape(-1,2);print(k,'vị trí',best.x[:3].round(1),'fov',round(np.degrees(2*np.arctan(np.exp(-best.x[6]))),1),'góc',np.degrees(best.x[3:6]).round(1),'sai px',np.hypot(*r.T).round(0),[*pt] if '-v' in sys.argv else '');return best.x
if __name__=='__main__':
    for k in C:print(k,C[k].round(1),end=' ')
    print()
    out={}
    for k in A:
        p=giai(k,k in(31,46,30,21));out[k]=p.tolist()
        (W,Hh),fn,pt=A[k];im=cv2.imread(glob.glob(f'../pdf/im/*_{k}.*')[0]);L=['QTL','QTR','NO','PTL','PTR','PBR','QBL','QTL']
        for h in H.values():
            q,z=cam(p,np.array([[C[a][0],h,C[a][1]] for a in L]));q=q+(np.array([0,p[7]]) if len(p)>7 else 0);q=np.int32(np.stack([q[:,0]*Hh/2+W/2,Hh/2-q[:,1]*Hh/2],-1))
            for a,b,za,zb in zip(q,q[1:],z,z[1:]):
                if za>1 and zb>1:cv2.line(im,tuple(map(int,a)),tuple(map(int,b)),(0,0,255),3)
        cv2.imwrite(f'k{k}.jpg',cv2.resize(im,None,fx=900/Hh if Hh>W else .7,fy=900/Hh if Hh>W else .7,interpolation=3))
    json.dump(out,open('cam.json','w'))
