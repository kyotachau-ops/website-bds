# Làm trong ảnh ban ngày bị mù: bớt sương theo độ sâu, trời xanh dần lên cao, nắng ấm ở nhà cửa. python trong-ngay.py  (vw/g6877732.jpg -> vw/n1-ngay.png)
import cv2,numpy as np
a=cv2.imread('vw/g6877732.jpg').astype('f4')/255;h,w=a.shape[:2];tr=cv2.resize(cv2.imread('lop/g6877732-m.png')[...,2],(w,h)).astype('f4')/255
mo=lambda x,s:cv2.resize(cv2.GaussianBlur(cv2.resize(x,(w//8,h//8),interpolation=cv2.INTER_AREA),(0,0),s/8),(w,h))
# sương: kênh tối nhất quanh mỗi điểm; màu sương lấy ở chân trời
nen=np.array([.80,.76,.73],'f4');toi=mo(cv2.erode(cv2.resize((a/nen).min(-1),(w//4,h//4),interpolation=cv2.INTER_AREA),np.ones((9,9),'u1')),60)
t=np.clip(1-.80*toi,.34,1)[...,None];d=(a-nen)/t+nen;d=np.clip(d,0,1.2)
l=d@np.array([.11,.59,.30],'f4');d=l[...,None]+(d-l[...,None])*1.12
d=np.clip(d,0,1)**.86;s=np.clip((l-.35)/.5,0,1)[...,None];d=d*(1+s*(np.array([.95,1.02,1.09],'f4')-1))  # BGR: chỗ sáng ngả nắng
# màu ấm chỉ được đậm hơn ảnh gốc một chút, để sông không ngả cam
K=np.array([.11,.59,.30],'f4');ld=(d@K)[...,None];la=(a@K)[...,None];cg=(a-la)*ld/np.maximum(la,.08);am=np.clip((d[...,2:3]-d[...,:1]-.04)/.12,0,1);d=d*(1-am)+(ld+cg*.92+np.array([.018,.004,-.012],'f4'))*am;d=d*.85+np.clip(a*1.08,0,1)*.15
# trời: xanh trong phía trên, sáng ấm sát chân trời, giữ nguyên vân mây của ảnh
y=(np.arange(h)/h/.285).clip(0,1)[:,None,None];cao=np.array([.83,.68,.52],'f4');thap=np.array([.90,.92,.93],'f4');g=cao+(thap-cao)*y**1.25;v=(a-mo(a,420)).mean(-1,keepdims=True)
tr=tr[...,None];o=d*(1-tr)+np.clip(g+v*.95,0,1)*tr
# lớp sương mỏng còn lại ở chân trời cho liền
z=np.exp(-((np.arange(h)/h-.285)/.045)**2)[:,None,None]*.42*(1-tr*.5);o=o*(1-z)+np.array([.89,.90,.90],'f4')*z
cv2.imwrite('vw/n1-ngay.png',(np.clip(o,0,1)*255+.5).astype('u1'))
