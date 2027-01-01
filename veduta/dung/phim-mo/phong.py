import cv2,numpy as np
F=1100.;ZT=6.;R=lambda f,fl=1:cv2.imread(f,fl)
MAU=np.array([.86,.88,1.16],'f')
T=R('L_tuong.png').astype('f')*MAU;A=R('L_kinh.png',0).astype('f')/255;G=R('L_ghe.png',-1).astype('f');Q=R('L_truoc.png',-1).astype('f')
T=T*.45+T.mean(2,keepdims=True)*np.array([.86,.96,1.10],'f')*.55;G[...,:3]*=MAU;Q[...,:3]*=MAU
P=R('p38675170.jpg').astype('f')
CT,CS,CP=(450-155)*ZT/F,(690-450)*ZT/F,(1270-800)*ZT/F
S=2500/P.shape[1]
def lay(im,u,v,b=cv2.BORDER_REPLICATE):return cv2.remap(im,u.astype('f'),v.astype('f'),cv2.INTER_LINEAR,borderMode=b)
VX,VY=.47*P.shape[1],.475*P.shape[0]
def canh(X,Y,tien=0.,zoom=1.,dx=0.,dy=0.):
    u=(X/zoom+dx-200)/S+.405*P.shape[1];v=(Y/zoom+dy)/S+.43*P.shape[0]
    a,b=u,v
    if tien:   # mat dat lai gan, chan troi dung yen, may troi cham
        y=(v-VY)/P.shape[0];g=np.where(y>0,.26+.16*y,.26-.22*np.minimum(-y,.45));k=1-tien*g;a,b=VX+(u-VX)*k,VY+(v-VY)*k
    return lay(P,a,b,cv2.BORDER_REFLECT)
def ve(cam,W=1920,H=1080,yaw=0.,pit=0.,fov=1.,tien=0.,zoom=1.,sang=1.5,guong=1.,dx=0.,dy=0.):
    cx,cy,cz=cam;k=900/H;nh=lambda X,Y:canh(X,Y,tien,zoom,dx,dy)
    X,Y=np.meshgrid((np.arange(W)+.5)*k-W*k/2,(np.arange(H)+.5)*k-450);X=X/fov+yaw;Y=Y/fov+pit
    X=X.astype('f');Y=Y.astype('f');ng=nh(X,Y)
    if cz>=ZT-.02:return ng
    dx_,dy_=X/F,Y/F;big=1e9
    with np.errstate(divide='ignore',invalid='ignore'):
        zb=np.full_like(X,ZT-cz);zc=np.where(dy_<0,(-CT-cy)/dy_,big);zs=np.where(dy_>0,(CS-cy)/dy_,big);zp=np.where(dx_>0,(CP-cx)/dx_,big)
    for z in(zc,zs,zp):z[z<=0]=big
    z=np.minimum(np.minimum(zb,zc),np.minimum(zs,zp));Z=cz+z
    u=((cx+dx_*z)/Z*F+800)*2.4;v=((cy+dy_*z)/Z*F+450)*2.4
    v=np.maximum(v,40);t=lay(T,u,v);a=lay(A,u,v)[...,None];ra=t*sang*(1-a)+ng*a
    # san da bong: soi kinh va troi chieu
    sa=(z==zs)
    if sa.any() and guong:
        y0=int(np.argmax(sa.any(1)));sl=slice(y0,H);Xs,Ys,zz=X[sl],Y[sl],np.minimum(z[sl],ZT-cz)
        xw=cx+dx_[sl]*(ZT-cz);yw=CS-dy_[sl]*np.maximum(ZT-cz-zz,0)
        ur=(xw/ZT*F+800)*2.4;vr=(yw/ZT*F+450)*2.4;ar=lay(A,ur,vr)[...,None]*(ur<1272*2.4)[...,None]
        rf=nh(Xs,-Ys+2*pit)*ar+lay(T,ur,vr)*sang*(1-ar);rf=cv2.GaussianBlur(rf,(0,0),H/260,sigmaY=H/90)
        fr=.20+.34*np.exp(-np.abs(dy_[sl])/.16)[...,None];m=cv2.GaussianBlur(sa[sl].astype('f'),(0,0),1)[...,None]
        ra[sl]=ra[sl]*(1-m*fr*.5)+rf*m*fr*guong
    gl=cv2.GaussianBlur(cv2.resize((ng*a).astype('f'),(W//8,H//8)),(0,0),H/70);ra+=cv2.resize(gl,(W,H))*.20*(1-a)
    for im,d in((G,4.3),(Q,2.1)):
        q=d-cz
        if q<.1:continue
        uu=((cx+dx_*q)/d*F+800)*2.4;vv=((cy+dy_*q)/d*F+450)*2.4
        p=lay(im,uu,vv,cv2.BORDER_CONSTANT if im is G else cv2.BORDER_REPLICATE)
        if d<3:
            s=float(np.clip(H/1080*3.2/max(q,.3),1,16));p=cv2.GaussianBlur(np.dstack([p[...,:3]*p[...,3:]/255,p[...,3]]),(0,0),s);al=p[...,3:]/255*min(1,(q-.1)/.3);ra=ra*(1-al)+p[...,:3]*sang*min(1,(q-.1)/.3)
        else:
            al=p[...,3:]/255*min(1,(q-.1)/.3);ra=ra*(1-al)+p[...,:3]*sang*al
    return ra
def phim_mau(r):  # duong cong phim: bong am, vung sang mem
    x=np.clip(r/255,0,2);x=x*(1+x*.16)/(1+x*.30);x=np.clip(x*1.06,0,1);l=x.mean(2,keepdims=True)
    x=x+(1-l)**3*np.array([.012,.004,.0],'f')+l*(1-l)*np.array([-.02,.0,.03],'f');return np.clip(x,0,1)*255
if __name__=='__main__':
    L=[dict(cam=(0,0,.05)),dict(cam=(.1,-.1,1.4)),dict(cam=(.35,-.35,2.7)),dict(cam=(.75,-.4,4.4)),dict(cam=(.9,-.3,6),tien=.1),dict(cam=(.9,-.3,7),tien=.38)]
    o=[np.clip(phim_mau(ve(W=960,H=540,**c)),0,255).astype('u1') for c in L]
    cv2.imwrite('thu.jpg',np.vstack([np.hstack(o[i:i+2]) for i in(0,2,4)]))
