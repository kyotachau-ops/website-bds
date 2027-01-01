# Từ ảnh lấy trong PDF (pdf/im) và bản đồ chiều sâu (pdf/ds) xuất ra site/anh. Chạy: python anh.py THƯ_MỤC_SITE
# Mỗi ảnh: N.webp (lớn), N-n.webp (nhỏ), N-s.webp (đỏ = chiều sâu, lục = mặt nước)
import cv2,numpy as np,glob,os,sys
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]
NUOC={21:[[(0,7.2),(5,7.1),(5.3,8),(4.6,9),(5,10),(0,10)]],39:[[(1.6,3.5),(3.5,3.1),(6,2.8),(10,2.9),(10,6.4),(8,6.4),(4,5.8),(2,4.9)]],46:[[(2.4,7.9),(10,7.9),(10,10),(3.9,10),(3.6,8.9),(2.4,8.4)]],
78:[[(2.9,6.2),(7.2,6.2),(7.6,7),(10,7.6),(10,10),(2.3,10),(2,8.3),(3,6.9)]],118:[[(.8,9.4),(3,7.1),(6.6,7.1),(8.3,9.4)]],160:[[(0,9.6),(0,8.1),(5.5,8),(6.8,8.3),(8,9.5)],[(6.8,6.3),(10,6.2),(10,7.9),(8.5,7.7),(7.2,7)]],
167:[[(7.2,4.3),(8,3.7),(10,3.7),(10,6.5),(9,6),(7.6,5.1)]],12:[[(0,0),(.6,1),(3,5.4),(7,8.2),(9,8.2),(8.2,5),(6.8,1),(6.2,0),(10,0),(10,10),(0,10)]],394:[[(0,7.3),(5,7.2),(10,7.6),(10,10),(0,10)]],
401:[[(0,0),(.9,1),(1.1,4.6),(2.8,6.6),(6,8.1),(9,9.4),(9,10),(0,10)]],408:[[(6.6,5.8),(10,5.8),(10,10),(7.9,10),(7.7,8)]],424:[[(0,8),(10,8),(10,10),(0,10)]],
478:[[(0,4.3),(1,4.7),(1.2,6.2),(3,7),(6,8),(8.1,6.4),(8.2,5),(10,4.3),(10,10),(0,10)]],485:[[(.6,4.1),(3,4.2),(7.5,6.2),(10,8.2),(10,9),(8,8.8),(6.3,6.4),(3,4.8)]]}
def lam(f):
    n=os.path.basename(f).rsplit('.',1)[0];x=int(n.split('_')[1]);im=cv2.imread(glob.glob(f'pdf/im/{n}.*')[0]);h,w=im.shape[:2]
    co=lambda m:cv2.resize(im,(round(w*min(1,m/max(h,w))),round(h*min(1,m/max(h,w)))),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{S}/anh/{x}.webp',co(1800),[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(f'{S}/anh/{x}-n.webp',co(420),[cv2.IMWRITE_WEBP_QUALITY,74])
    d=cv2.imread(f,0);d=cv2.dilate(d,np.ones((3,3),'u1'));d=cv2.GaussianBlur(d,(0,0),1);m=np.zeros_like(d);H,W=d.shape
    for p in NUOC.get(x,[]): cv2.fillPoly(m,[np.round(np.array(p)/10*[W,H]).astype('i4')],255)
    m=cv2.GaussianBlur(m,(0,0),W/110);cv2.imwrite(f'{S}/anh/{x}-s.webp',np.dstack([np.zeros_like(d),m,d]),[cv2.IMWRITE_WEBP_QUALITY,90]);return x,w,h
with ThreadPoolExecutor(4) as e: r=sorted(e.map(lam,glob.glob('pdf/ds/*.png')))
print('{'+','.join(f'{x}:{w/h:.3f}' for x,w,h in r)+'}')
