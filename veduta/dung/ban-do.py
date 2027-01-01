# Bản đồ vị trí: python ban-do.py <thư mục nháp có city/{raw.json,mask.npz}>
import json,sys,os,math,numpy as np,cv2
from PIL import Image
os.chdir(sys.argv[1]);O=os.path.dirname(os.path.abspath(__file__))+'/../site/'
BK=2700;N=4096;Wm=6400.;m=np.load('city/mask.npz');R=json.load(open('city/raw.json'));nha=np.zeros((N,N),'u1');q=lambda g:np.round((np.array(g)+Wm/2)*N/Wm*16).astype('i4')
for n in R['nho']:cv2.fillPoly(nha,[q(cv2.boxPoints(((n[0],n[1]),(n[2],n[3]),math.degrees(n[4]))))],255,cv2.LINE_AA,4)
for l in R['lon']:cv2.fillPoly(nha,[q(l['g'])],255,cv2.LINE_AA,4)
o=int(N/2-BK*N/Wm);c=slice(o,N-o);g=lambda a:cv2.resize(a[c,c],(2600,2600),interpolation=cv2.INTER_CUBIC).astype('f')/255;nuoc,duong,xanh,nh=g(m['nuoc']),g(m['duong']),g(m['xanh']),g(nha);bg=np.roll(cv2.GaussianBlur(nh,(0,0),2),(3,3),(0,1))
im=np.full((2600,2600,3),(232,236,239),'f');mix=lambda a,k,t:a+(np.array(k,'f')-a)*np.clip(t,0,1)[...,None]
im=mix(im,(205,221,196),xanh*.9);im=mix(im,(255,255,255),duong);im=mix(im,(176,188,200),bg*.6);im=mix(im,(213,219,226),nh);im=mix(im,(132,184,210),np.clip((cv2.GaussianBlur(nuoc,(0,0),1.6)-.5)*4+.5,0,1))
Image.fromarray(np.clip(im,0,255).astype('u1')).save(O+'anh/ban-do.webp',quality=80,method=5)
ds=[]
for w,cau,p in R['to']:
    if w>=10 and any(max(abs(a),abs(b))<BK for a,b in p):
        p=cv2.approxPolyDP(np.array(p,'f')[:,None],2,False)[:,0];ds.append(np.round(p).astype(int).tolist())
for k in R['cau']:
    if k['w']>=7 and any(max(abs(a),abs(b))<BK for a,b in k['g']):ds.append(np.round(np.array(k['g'])).astype(int).tolist())
json.dump(ds,open(O+'tep/duong.json','w'),separators=(',',':'));print(len(ds),'đường')
