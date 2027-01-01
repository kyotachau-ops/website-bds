# mot cu bay: qua toa thap -> lao vao o cua sang den -> luot qua phong khach -> xuyen kinh ra Sai Gon
import cv2,numpy as np,sys,os,glob
from phong import ve,phim_mau
cv2.setNumThreads(1)
FPS=24;DAI=16.;TH=sorted(glob.glob('th/*.jpg'));N1=len(TH)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
T0=2.2;T1=4.1   # lao vao cua so
def herm(K,t):
    ts=[k[0] for k in K];i=max(0,min(len(K)-2,np.searchsorted(ts,t,'right')-1));(a,p,m),(b,q,n)=K[i],K[i+1];h=b-a;x=min(1,max(0,(t-a)/h))
    return (2*x**3-3*x*x+1)*p+(x**3-2*x*x+x)*h*m+(-2*x**3+3*x*x)*q+(x**3-x*x)*h*n
CZ=[(3.2,.0,.0),(4.1,.28,.62),(6.2,1.75,.75),(8.0,3.2,.95),(9.5,5.1,1.7),(10.2,6.6,2.2)]
CX=[(3.2,0,0),(5.,.05,.05),(8.,.62,.2),(9.4,.90,0),(10.2,.90,0)]
CY=[(3.2,-.05,0),(5.4,-.44,0),(8.,-.42,0),(10.2,-.25,.1)]
_c={}
def thap(t):
    i=min(N1-1,int(t*FPS))
    if i not in _c:_c.clear();_c[i]=cv2.imread(TH[i]).astype('f')
    return _c[i]
def khung(t,W,H):
    doc=W<H;wv=900*W/H
    ra=None
    if t<T1:
        e=ss(T0,T1+.35,t)/ss(T0,T1+.35,T1);z=(1.0+.05*t/T0)*np.exp(np.log(900/50/1.05)*max(0,e));z=max(z,1)
        cx,cy=1395,404.;w=1-(1/z-1/18)/(1-1/18) if t>T0 else 0
        x0=(1010 if doc else 800);X=x0+(cx-x0)*max(0,w);Y=450+(cy-450)*max(0,w)
        k=z*H/900;M=np.array([[k/2,0,W/2-k*X],[0,k/2,H/2-k*Y]],'f')
        im=thap(t);ra=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR if z<2.4 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT);ra=np.clip(ra,0,255)
        g=(ra/255)**1.28*255*np.array([.80,.88,1.03],'f');ra=g
        al=ss(2.9,3.85,t)
        if al<=0:return phim_mau(ra)
    tt=max(t,3.2);cam=(herm(CX,tt),herm(CY,tt),herm(CZ,tt)) if tt<10.2 else (.9,-.25,9)
    f=(.80-.12*ss(8.6,12.5,t) if doc else 1.);q=max(0,tt-9.2);tien=.62*(1-np.exp(-q/3.6)) if q else 0
    r=ve(cam,W,H,fov=f,yaw=(-130*ss(6.2,10.5,t) if doc else 0),pit=14*ss(9,13,t),tien=tien,zoom=1+.0*t,sang=1.55)
    if ra is None:return phim_mau(r)
    s=z*50/900;  # khung phong trong o cua
    w_=W*s;ox=W/2+(cx-X)*k-w_/2;oy=H/2+(cy-Y)*k-H*s/2
    M=np.array([[s,0,ox],[0,s,oy]],'f');r2=cv2.warpAffine(r,M,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT)
    m=np.zeros((H,W),'f');cv2.rectangle(m,(int(ox-w_*1.2),int(oy)),(int(ox+w_*2.2),int(oy+H*s)),1.,-1);m=cv2.GaussianBlur(m,(0,0),max(.8,H*s*.035))
    if s>.97:m=np.maximum(m,ss(.97,1.,s))
    m=(m*al)[...,None];return phim_mau(ra*(1-m)+(r2*1.0+ra*.10*(1-al))*m)
def mau_khung(n,W,H):
    t=n/FPS;k=5 if 2.9<t<4.1 else 3 if 8.7<t<10. or 2.4<t<=2.9 else 1
    o=0
    for j in range(k):o=o+khung(t+(j/k)*.55/FPS,W,H)
    o=o/k
    if t>DAI-1.1:
        a=ss(DAI-1.1,DAI-.04,t);o=o*(1-a)+khung(0,W,H)*a
    y,x=np.mgrid[-1:1:H*1j,-1:1:W*1j];o=o*(1-.20*np.clip((x*x+y*y)/2,0,1)**1.3)[...,None]
    o+=np.random.default_rng(n).normal(0,1.3,(H,W,1));return np.clip(o,0,255).astype('u1')
if __name__=='__main__':
    c,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    if c=='xem':
        L=[float(x) for x in sys.argv[4].split(',')];from multiprocessing import Pool
        with Pool(4) as p:o=p.starmap(mau_khung,[(int(t*FPS),W,H) for t in L])
        k=int(sys.argv[5]);cv2.imwrite('xem.jpg',np.vstack([np.hstack(o[i:i+k]) for i in range(0,len(o),k)]))
    else:
        i,n=int(sys.argv[4]),int(sys.argv[5]);os.makedirs(c,exist_ok=True)
        for f in range(i,int(FPS*DAI),n):
            if not os.path.exists(f'{c}/{f:04d}.jpg'):cv2.imwrite(f'{c}/{f:04d}.jpg',mau_khung(f,W,H),[1,96])
