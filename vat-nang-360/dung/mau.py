# Trộn các lớp sáng thành bốn thời điểm và chuyển về màu màn hình.
import numpy as np
#        trời            đèn   nắng (màu, độ mạnh)
GIO=dict(sang=((.86,.945,1.06,2.7),.0,('s1',(1.,.82,.60),5.2)),trua=((.97,1.,1.03,6.5),.0,('s2',(1.,.95,.87),6.5)),chieu=((1.,.93,.95,2.6),.12,('s3',(1.,.68,.40),4.6)),toi=((.30,.45,.95,.035),1.,None))
SANG=dict(khach=(1,1,1.05,1),bep=(1.1,1.1,1.25,1),ngu1=(1.55,1.1,1.1,1),ngu2=(1.05,1,1.15,2.1),tam=(3.9,3.9,3.9,3.1),sanh=(1.0,1.25,1.3,1.2),hien=(.72,.62,.8,1.3))   # chỉnh độ sáng từng điểm: sáng, trưa, chiều, tối
DEN=dict(tam=.8,sanh=.35)                             # phòng trong bật đèn cả ban ngày
A=np.array([[.842479,.0784336,.0792237],[.0423283,.878469,.0791661],[.0423757,.0784336,.879142]]).T
B=np.linalg.inv(A)
def agx(x):
    v=np.maximum(x@A.T.T,1e-10) if 0 else np.maximum(x@A,1e-10);v=np.clip((np.log2(v)+12.47393)/(4.026069+12.47393),0,1);v2=v*v;v4=v2*v2
    v=15.5*v4*v2-40.14*v4*v+31.96*v4-6.868*v2*v+.4298*v2+.1191*v-.00232
    l=(v@np.array([.2126,.7152,.0722]))[...,None];v=np.clip(v,0,None)**1.16;l=np.clip(l,0,None)**1.16;v=l+1.28*(v-l)   # thêm tương phản, độ tươi
    return np.clip(v@B,0,1)
def tron(O,ten,gio):
    t,d,s=GIO[gio];d=max(d,DEN.get(ten,0));x=O['troi'].astype('f')*np.array(t[:3],'f')*t[3]+O['den'].astype('f')*np.array((.94,1.,1.14),'f')*d
    if s: x=x+O[s[0]].astype('f')*np.array(s[1],'f')*s[2]
    return x*SANG.get(ten,(1,1,1,1))[list(GIO).index(gio)]
