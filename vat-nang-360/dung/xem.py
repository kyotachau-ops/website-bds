import sys,os,numpy as np,cv2;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from mau import *
def phoi(im,yaw,pit,fov,w=880,h=560):
    f=w/2/np.tan(np.radians(fov)/2);X,Y=np.meshgrid(np.arange(w)-w/2,h/2-np.arange(h));v=np.stack([X,np.full_like(X,f,dtype=float),Y],-1);p,y=np.radians([pit,yaw]);c,s=np.cos(p),np.sin(p);v=v@np.array([[1,0,0],[0,c,s],[0,-s,c]]);c,s=np.cos(y),np.sin(y);v=v@np.array([[c,-s,0],[s,c,0],[0,0,1]]);a=np.arctan2(v[...,0],v[...,1]);e=np.arctan2(v[...,2],np.hypot(v[...,0],v[...,1]));H,W=im.shape[:2];return cv2.remap(im,((a/2/np.pi+.5)*W-.5).astype('f'),((.5-e/np.pi)*H-.5).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
if __name__=='__main__':
    ten,ys=sys.argv[1],[float(x) for x in sys.argv[2].split(',')];O=np.load(f'p360/{ten}.npz');R=[]
    for g in GIO:
        im=agx(tron(O,ten,g));a=O['a'].astype('f')[...,None];nen=np.array(dict(sang=(.8,.88,.95),trua=(.75,.86,.97),chieu=(.95,.8,.66),toi=(.05,.08,.16))[g]);im=im*a+nen*(1-a) if 1 else im
        R.append(np.hstack([phoi(im.astype('f'),y,-8,90) for y in ys]))
    cv2.imwrite(f'p360/xem_{ten}.jpg',(np.vstack(R)[...,::-1]*255).astype('u1'))
