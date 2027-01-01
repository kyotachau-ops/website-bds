# Đổi một ảnh render 360° thành ba cỡ web dùng: python doi-anh.py ẢNH ĐIỂM GIỜ [độ xoay để giữa ảnh là hướng bắc]
import sys,os;from PIL import Image,ImageChops
Image.MAX_IMAGE_PIXELS=None;f,d,g=sys.argv[1:4];x=float(sys.argv[4]) if len(sys.argv)>4 else 0;im=Image.open(f).convert('RGB');w,h=im.size
if abs(w/h-2)>.03: sys.exit(f'Ảnh {w}x{h} không phải tỉ lệ 2:1')
if x: im=ImageChops.offset(im,round(x/360*w),0)
R=os.environ.get('RA',os.path.dirname(os.path.abspath(__file__))+'/../site/anh/')
for t,c,q in(('',min(w,6144),84),('-n',4096,80),('-s',2048,72)): im.resize((c,c//2),Image.LANCZOS).save(f'{R}{d}-{g}{t}.webp',quality=q,method=4)
print('xong',d,g)
