# Đọc quy hoạch từ phối cảnh tổng thể: hồ, lối đi công viên, mái biệt thự, dãy liền kề
import numpy as np,cv2,json
import ortho
ortho.GOC=(78,-34)
from khop import cam
m=2.;x0,z0,x1,z1=-300,-470,960,330
q=np.array([*ortho.p,0]);nx,nz=int((x1-x0)*m),int((z1-z0)*m);X,Z=np.meshgrid(np.arange(nx)/m+x0,np.arange(nz)/m+z0)
uv,_=cam(q,np.stack([X.ravel(),X.ravel()*0,Z.ravel()],-1));u=(uv[:,0]*576+1024).reshape(X.shape);v=(576-uv[:,1]*576).reshape(X.shape)
o=cv2.remap(ortho.im[216],u.astype('f'),v.astype('f'),cv2.INTER_CUBIC);cv2.imwrite('od.png',o)
DX,DZ=6,-20
B,G,R=[o[...,i].astype(int) for i in range(3)]
ho=((G-R>26)&(B-R>20)&(R<75)&(G>42)&(np.abs(G-B)<40)).astype('u1')*255
ho=cv2.morphologyEx(cv2.morphologyEx(ho,cv2.MORPH_OPEN,np.ones((5,5),'u1')),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25)))
n,L,S,_=cv2.connectedComponentsWithStats(ho);ho[np.isin(L,[i for i in range(1,n) if S[i,4]<2500])]=0
ho=cv2.GaussianBlur(ho,(0,0),4);ho=(ho>127).astype('u1')*255
def zone(ds):
    t=np.zeros(o.shape[:2],'u1');[cv2.fillPoly(t,[np.int32((np.array(d)-[x0,z0])*m)],1) for d in ds];return t>0
# biệt thự mái phẳng trắng
sang=np.minimum(np.minimum(R,G),B)
Z1=zone([[(-150,55),(45,70),(38,175),(12,310),(-160,290)],[(130,-400),(1000,-300),(960,-50),(270,-40),(220,-200),(140,-200)]])
a=((sang>(178))&Z1).astype('u1');a|=((B>195)&(G>160)&(R>110)&zone([[(-40,130),(45,130),(30,310),(-40,310)]])).astype('u1')
a=cv2.erode(a,np.ones((3,3),'u1'));n,L,S,CC=cv2.connectedComponentsWithStats(a,connectivity=4);bt=[]
for i in range(1,n):
    if S[i,4]<45*m*m:continue
    r=cv2.minAreaRect(np.argwhere(L==i)[:,::-1].astype('f'));(cx,cy),(w,h),an=r;dt=S[i,4]/m/m;w,h=w/m+1,h/m+1
    if dt>420 or max(w,h)>24 or min(w,h)<7 or dt/(w*h)<.55:continue
    bt.append([cx/m+x0+DX,cy/m+z0+DZ,w,h,an])
print('biệt thự',len(bt))
# lối lát trong công viên
pv=((R>120)&(R-G<30)&(G-R<12)&(np.abs(R-B)<50)).astype('u1')*255;pv=cv2.morphologyEx(pv,cv2.MORPH_OPEN,np.ones((3,3),'u1'));pv=(cv2.GaussianBlur(cv2.morphologyEx(pv,cv2.MORPH_CLOSE,np.ones((5,5),'u1')),(0,0),2.2)>127).astype('u1')*255
la=((G>R+4)&(G>B+12)&(G<120)&(cv2.GaussianBlur(o,(0,0),3)[...,1]<105)).astype('u1')
san=((R>105)&(np.abs(R-G)<22)&(np.abs(R-B)<30)).astype('u1')
np.savez_compressed('qh.npz',ho=ho,la=la,pv=pv,bt=np.array(bt),kh=[x0+DX,z0+DZ,m])
k=o.copy();c=cv2.findContours(ho,0,1)[0];cv2.drawContours(k,c,-1,(0,0,255),2);c=cv2.findContours(pv*(zone([[(-80,-260),(80,-260),(230,-120),(230,-25),(-75,-30)]])),0,1)[0];cv2.drawContours(k,c,-1,(255,0,255),1)
for cx,cy,w,h,an in bt:cv2.drawContours(k,[np.int32(cv2.boxPoints((((cx-DX-x0)*m,(cy-DZ-z0)*m),(w*m,h*m),an)))],-1,(0,165,255),2)
cv2.imwrite('doc.png',cv2.resize(k,None,fx=.78,fy=.78,interpolation=3))
