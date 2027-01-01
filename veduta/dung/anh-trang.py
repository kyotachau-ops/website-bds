"""Ảnh phẳng cho trang chủ, thư viện và phiếu căn, cắt từ ảnh 360 đã ghép cảnh ngoài (day/, do ghep-can.py làm ra): python anh-trang.py [số ảnh...]  -> site/anh/nha-<n>.webp (1920x1080)"""
import cv2,numpy as np,os,sys
A=os.path.dirname(os.path.abspath(__file__))+'/../site/anh/'
ANH={1:('can1-khach-hoang',162,-6,64),2:('can2-khach-hoang',106,-6,64),3:('can3-khach-dem',116,-6,64),4:('can4-ngu-ngay',232,-8,66),5:('can1-bep-ngay',88,-7,66),6:('can2-ngu-hoang',288,-8,66),7:('can3-bep-dem',118,-8,66),8:('can2-hien-hoang',110,-4,66)}
def phang(f,yaw,pitch,fov,W=1920,H=1080):
    im=cv2.imread(f);h,w=im.shape[:2];t=np.tan(np.radians(fov/2));x,y=np.meshgrid((np.arange(W)+.5-W/2)/(H/2)*t,-(np.arange(H)+.5-H/2)/(H/2)*t);p=np.radians(pitch);y2=y*np.cos(p)+np.sin(p);z=np.cos(p)-y*np.sin(p);a=np.arctan2(x,z)+np.radians(yaw);e=np.arctan2(y2,np.hypot(x,z))
    return cv2.remap(im,((a/2/np.pi+.5)%1*w).astype('f'),((.5-e/np.pi)*h).astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def toa(phia,gio):
    """toà nhà lúc mọi căn sáng đèn"""
    im=cv2.resize(cv2.imread(f'{A}toa-{phia}-{gio}.webp'),(1920,1080),interpolation=cv2.INTER_AREA);d=cv2.resize(cv2.imread(f'{A}toa-{phia}-{gio}-den.webp'),(384,950),interpolation=cv2.INTER_AREA);im[:950,960:1344]=d;return im
NGAY=('1-khach',161,-3,62) # mục một ngày trong căn nhà: cùng một chỗ đứng, ba buổi
KET=('3-khach-dem',112,-5,70) # nền màn cuối trang chủ
if __name__=='__main__':
    if sys.argv[1:] in([],['ket']): cv2.imwrite(A+'ket.webp',phang(f'day/{KET[0]}.jpg',*KET[1:],2240,1260),[cv2.IMWRITE_WEBP_QUALITY,82])
    if sys.argv[1:] in([],['buoi']):
        for g in('ngay','hoang','dem'): cv2.imwrite(f'{A}buoi-{g}.webp',phang(f'day/{NGAY[0]}-{g}.jpg',*NGAY[1:],2240,1260),[cv2.IMWRITE_WEBP_QUALITY,80])
    if sys.argv[1:] in(['ket'],['buoi']): sys.exit()
    for n in map(int,sys.argv[1:]) if len(sys.argv)>1 else [*ANH,9,10]:
        if n>8: cv2.imwrite(f'{A}nha-{n}.webp',toa(*(('a','hoang') if n==9 else ('b','dem'))),[cv2.IMWRITE_WEBP_QUALITY,86]);continue
        f,*g=ANH[n];cv2.imwrite(f'{A}nha-{n}.webp',phang(f'day/{f[3:]}.jpg',*g),[cv2.IMWRITE_WEBP_QUALITY,84])
