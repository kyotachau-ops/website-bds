# ao và lối dạo bên kia phố, đọc từ phối cảnh 224
import numpy as np,cv2,json,glob
from khop import cam
im=cv2.imread(glob.glob('../pdf/im/*_224.*')[0]);k=np.array(json.load(open('cam.json'))['C']['224'])
m=4;x0,z0,x1,z1=-90,-260,140,-25
X,Z=np.meshgrid(np.arange((x1-x0)*m)/m+x0,np.arange((z1-z0)*m)/m+z0);uv,z=cam(k,np.stack([X.ravel(),X.ravel()*0,Z.ravel()],-1));u=(uv[:,0]*576+1024).reshape(X.shape);v=(576-(uv[:,1]+k[7])*576).reshape(X.shape)
o=cv2.remap(im,u.astype('f'),v.astype('f'),cv2.INTER_LINEAR);B,G,R=[o[...,i].astype(int) for i in range(3)]
cv2.imwrite('ao0.png',o);a=((B-R>25)&(B>95)).astype('u1')*255;a=cv2.morphologyEx(cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),'u1')),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(31,31)))
n,L,S,_=cv2.connectedComponentsWithStats(a)
for i in np.argsort(-S[1:,4])[:4]+1:print(S[i][:2]/m+[x0,z0],S[i][2:4]/m,S[i][4]/m/m)
k_=o.copy();cv2.drawContours(k_,cv2.findContours(a,0,1)[0],-1,(0,0,255),2);[cv2.putText(k_,str(q),(int((q-x0)*m),14),0,.5,(0,255,255),1) for q in range(-80,140,20)];[cv2.putText(k_,str(q),(2,int((q-z0)*m)),0,.5,(0,255,255),1) for q in range(-240,-25,20)];cv2.imwrite('ao.png',k_)
