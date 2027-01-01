# nâng nét: ảnh đổi buổi 1024 + ảnh gốc 6000 -> 4096 (căn khung rồi khớp màu cục bộ theo ảnh gốc, phần không khớp (đèn) cộng thêm)
import cv2,numpy as np,sys
def can(lo,hi):
    h,w=lo.shape[:2];H=cv2.resize(hi,(w,round(w*hi.shape[0]/hi.shape[1])),interpolation=cv2.INTER_AREA);s=cv2.SIFT_create(8000,contrastThreshold=.01);cl=cv2.createCLAHE(4,(8,8));g=lambda a:cl.apply(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY))
    ka,da=s.detectAndCompute(g(H),None);kb,db=s.detectAndCompute(g(lo),None);m=[a for a,b in cv2.BFMatcher().knnMatch(da,db,k=2) if a.distance<.8*b.distance]
    M,i=cv2.findHomography(np.float32([ka[x.queryIdx].pt for x in m]),np.float32([kb[x.trainIdx].pt for x in m]),cv2.RANSAC,2.5);print(len(m),int(i.sum()),M.round(3).tolist());return M,H.shape[1]/hi.shape[1]
net=lambda x,du:x*du if du<1 else np.maximum(0,x+2.2*(x-cv2.GaussianBlur(x,(0,0),3.2)))*.95+np.minimum(0,x)*.5
def khop(lo,hi,W=4096,r=10,eps=2e-3,du=1.):
    M,s=can(lo,hi);h,w=lo.shape[:2];k=W/w;Hh=round(h*k);S_=np.diag([k,k,1.]);T=S_@M@np.diag([s,s,1.])
    G=cv2.warpPerspective(hi,T,(W,Hh),flags=cv2.INTER_AREA if s*k>1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype('f')/255
    # nắn nốt phần lệch nhỏ bằng dòng quang học, chỉ lấy độ lệch mượt
    cl=cv2.createCLAHE(4,(8,8));q=2;gr=lambda a:cl.apply(cv2.cvtColor((np.clip(a,0,1)*255).astype('u1'),cv2.COLOR_BGR2GRAY));A=gr(cv2.resize(p0:=lo.astype('f')/255,(w*q,h*q),interpolation=cv2.INTER_CUBIC));Bq=gr(cv2.resize(G,(w*q,h*q),interpolation=cv2.INTER_AREA))
    d=cv2.DISOpticalFlow_create(2);f=d.calc(A,Bq,None);f=np.stack([cv2.medianBlur(f[...,i].astype('f'),5) for i in(0,1)],-1);ww=cv2.GaussianBlur(np.abs(cv2.Laplacian(A,cv2.CV_32F))*(np.hypot(f[...,0],f[...,1])<6),(0,0),3)+.5;ww=ww[...,None];f=cv2.GaussianBlur(f*ww,(0,0),45)/cv2.GaussianBlur(ww,(0,0),45)[...,None];f=cv2.resize(f,(W,Hh))*(W/(w*q));yy,xx=np.mgrid[:Hh,:W].astype('f');G=cv2.remap(G,xx+f[...,0],yy+f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    g=cv2.resize(G,(w,h),interpolation=cv2.INTER_AREA);p=p0;B=lambda a:cv2.blur(a,(2*r+1,2*r+1))
    mg=B(g);C=np.zeros((h,w,3,3),'f')
    for i in range(3):
        for j in range(3):C[...,i,j]=B(g[...,i]*g[...,j])-mg[...,i]*mg[...,j]
    C+=np.eye(3,dtype='f')*eps;I=np.linalg.inv(C);o=np.empty_like(G)
    for c in range(3):
        mp=B(p[...,c]);cv=np.stack([B(g[...,i]*p[...,c])-mg[...,i]*mp for i in range(3)],-1);a=np.einsum('hwij,hwj->hwi',I,cv).astype('f');b=(mp-(a*mg).sum(-1)).astype('f');a=B(a);b=B(b);lowf=(a*g).sum(-1)+b
        R=lambda x:cv2.resize(x,(W,Hh),interpolation=cv2.INTER_CUBIC);o[...,c]=(R(a)*G).sum(-1)+R(b)+net(R((p[...,c]-lowf).astype('f')),du)
    return np.clip(o,0,1)
if __name__=='__main__':
    for lo,hi,ra,r,du in (('6877732-hoang.png','g6877732.jpg','n1-hoang',8,.25),('6877732-dem.png','g6877732.jpg','n1-dem',8,1.),('38675170-ngay.png','g38675170.jpg','n2-ngay',8,.2)):
        o=khop(cv2.imread('vw/'+lo),cv2.imread('vw/'+hi),r=r,du=du);cv2.imwrite(f'vw/{ra}.png',(o*255+.5).astype('u1'))
