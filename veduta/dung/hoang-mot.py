# Mặt A lúc chiều tắt nắng: trời thật (ảnh 6613027), thành phố ảnh 6877732 hạ sáng theo màu trời, sông soi trời, đèn phố lấy từ bản đêm. Chạy trong thư mục có vw/ và lop/: python hoang-mot.py -> vw/n1-hoang.png
import cv2,numpy as np,importlib,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));can=importlib.import_module('canh-net').can
W=4800;rd=lambda f:cv2.imread(f).astype('f')/255
hi=cv2.imread('vw/g6877732.jpg');H=round(W*hi.shape[0]/hi.shape[1]);hr=.300
a=cv2.resize(hi,(W,H),interpolation=cv2.INTER_AREA).astype('f')/255
m=cv2.resize(rd('lop/g6877732-m.png'),(W,H));tr=m[...,2:3];nc=m[...,1];nc=np.maximum(nc,cv2.resize(cv2.morphologyEx(cv2.resize(nc,(1200,900)),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(13,13))),(W,H))*(nc>-1)*(np.arange(H)[:,None]>H*.77)*(np.arange(W)[None]<W*.48))[...,None]
B=lambda x,s:cv2.resize(cv2.GaussianBlur(cv2.resize(x,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),s/8),(W,H))
nc=np.clip((nc-.30)/.45,0,1)
# trời: phần trên đường chân trời của 6613027, khớp chân trời
t=rd('vw/g6613027.jpg');h,w=t.shape[:2];hz=.540
# xoá nhà và toà tháp sẵn có trong ảnh trời: lấp bằng trời hai bên
ms=cv2.resize(rd('lop/g6613027-m.png')[...,2],(w,h))
kt=np.zeros((h,w),'f4');kt[int(h*.468):,int(w*.332):int(w*.372)]=1;kt=cv2.GaussianBlur(kt,(0,0),16)[...,None];t=t*(1-kt)+np.roll(t,-int(w*.055),1)*kt
c=int(h*.52);nen_=cv2.GaussianBlur(t[c-60:c].mean(0,keepdims=True),(0,0),sigmaX=420,sigmaY=.1);v=(ms<.8).astype('f4');v[:int(h*.47)]=0;v=cv2.GaussianBlur(cv2.dilate(v,np.ones((17,17))),(0,0),7)[...,None];v=np.maximum(v,np.clip((np.arange(h)[:,None,None]-h*.525)/(h*.008),0,1));t=t*(1-v)+nen_*v
cat=t[:int(h*hz)];k=max(W/w,H*hr*1.0/(h*hz));S=cv2.resize(cat,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);y=round(H*hr)+12
S=S[-y:] if S.shape[0]>=y else cv2.copyMakeBorder(S,y-S.shape[0],0,0,0,cv2.BORDER_REFLECT)
S=S[:,:W];duoi=np.repeat(B(np.vstack([S,np.repeat(S[-1:],H-y,0)]),60)[y-1:y],H-y,0);T=np.vstack([S,duoi])
# mặt đất: bớt sương, hạ sáng, ngả xanh xám; càng xa càng bắt màu chân trời
K=np.array([.11,.59,.30],'f4');l=(a@K)[...,None];yy=(np.arange(H)/H)[:,None,None]
n=(cv2.imread('vw/n1-ngay.png').astype('f')/255);n=cv2.resize(n,(W,H)) if n.shape[:2]!=(H,W) else n
n=n if abs(n.shape[0]/n.shape[1]-H/W)<.01 else a
l=(n@K)[...,None];g=l+(n-l)*.50;g=np.clip(g,0,1)**1.6*np.array([.74,.58,.49],'f4')
chan=B(T,90)[round(H*hr)-60][None]           # màu trời sát chân trời, theo chiều ngang
chan=chan*.55+np.array([.62,.50,.44],'f4')*.45;d=np.exp(-np.clip(yy-hr,0,1)/.045)*.55*np.clip((yy-hr+.03)/.03,.25,1);o=g*(1-d)+chan*.66*d
o=o*(1+.30*np.clip(l-.45,0,1)*(chan/chan.mean()))
# sông soi trời: lật trời theo chân trời, kéo dài, mờ theo gợn
yi=np.clip(round(H*hr)-20-((np.arange(H)-H*hr)*.40),0,H-1).astype('f4');R=cv2.remap(B(T,26),np.tile(np.arange(W,dtype='f4'),(H,1)),np.tile(yi[:,None],(1,W)),cv2.INTER_LINEAR)
gon=(l-B(np.repeat(l,3,-1),40)[...,:1]);o=o*(1-nc*.80)+np.clip(R*.50+gon*.6,0,1)*nc*.80
# đèn phố
dm=cv2.imread('vw/n1-dem.png');M,s=can(cv2.resize(dm,(1024,round(1024*dm.shape[0]/dm.shape[1])),interpolation=cv2.INTER_AREA),hi) if 0 else (None,0)
if os.path.exists('vw/Mdem.npy'):Q=np.load('vw/Mdem.npy')
else:
    q=cv2.imread('vw/6877732-dem.png');M,s=can(q,hi);r=dm.shape[1]/q.shape[1];Q=np.diag([r,r,1.])@M@np.diag([q.shape[1]/W]*2+[1.]);np.save('vw/Mdem.npy',Q)
D=cv2.warpPerspective(dm,Q,(W,H),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP).astype('f')/255
den=np.clip(D-.30,0,1)*(1-tr);den=den*np.array([.85,1.12,1.10],'f4');o=1-(1-np.clip(o,0,1))*(1-np.clip(den*.80,0,1))
tr2=cv2.GaussianBlur(tr,(0,0),1.6)[...,None] if tr.ndim==3 else tr
o=o*(1-tr2)+T*tr2
o=np.clip(o,0,1);ld=(o@K)[...,None];o=np.clip(ld+(o-ld)*1.04,0,1)
cv2.imwrite(sys.argv[1] if len(sys.argv)>1 else 'vw/n1-hoang.png',(o*255+.5).astype('u1'))
