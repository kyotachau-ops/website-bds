# tach canh phong khach thanh cac lop: tuong kinh, ghe sau, ghe truoc (don vi 1600x900, anh 3840x2160)
import cv2,numpy as np
K=2.4;a=cv2.imread('l_dau.png');H,W=a.shape[:2]
def poly(ps,bl=1.2):
    m=np.zeros((H,W),np.uint8)
    for p in ps:cv2.fillPoly(m,[np.round(np.array(p)*K*16).astype(int)],255,cv2.LINE_AA,4)
    return cv2.GaussianBlur(m,(0,0),bl)
# ---- ghe truoc + hai ghe banh
truoc=[[(-5,905),(-5,905)],[(365,716),(405,717),(455,717),(530,722),(600,727),(700,735),(800,741),(900,743),(1000,740),(1100,732),(1180,722),(1240,713),(1300,703),(1360,695),(1395,692),(1420,694),(1438,703),(1444,718),(1444,760),(1438,820),(1428,905),(360,905),(362,800)],
 [(201,612),(206,604),(222,603),(245,594),(268,584),(277,585),(283,596),(288,640),(294,676),(302,692),(345,697),(400,686),(420,684),(436,690),(446,704),(451,720),(440,740),(365,905),(245,905),(236,830),(222,750),(208,690)],
 [(1221,722),(1224,700),(1232,686),(1246,679),(1270,678),(1325,686),(1340,668),(1360,672),(1378,672),(1384,630),(1387,590),(1391,574),(1398,569),(1410,572),(1454,594),(1465,586),(1474,590),(1479,600),(1478,640),(1470,710),(1458,760),(1446,800),(1440,830),(1420,740)]]
# ghe sau: nua trai that, nua phai lay doi xung qua x=827
g=[(564.5,592),(567,584),(573,578),(585,574.5),(600,573),(650,571.5),(700,569.5),(760,565),(800,562),(827,561),(827,738),(760,736),(700,732),(640,728),(598,725),(592,720),(580,712),(570,690),(566,650)]
m_ghe=poly([g]);c=int(827*K)
ghe=a.copy();ghe[:,c:2*c]=ghe[:,c-1::-1][:,:min(c,W-c)] if 2*c<=W else ghe[:,c:]
w=min(c,W-c);ghe[:,c:c+w]=a[:,c-w:c][:,::-1];m_ghe[:,c:c+w]=m_ghe[:,c-w:c][:,::-1]
# ghe o giua hoi toi: bien doi sang nhe cho hai nua khong giong het
x=np.linspace(0,1,W)[None,:,None];ghe=np.clip(ghe*(1+.10*(x>.517)*np.minimum(1,(x-.517)*9)),0,255).astype('u1')
# ---- tuong: xoa ghe, lap san va chan kinh
t=a.copy().astype('f')
bo=np.maximum(cv2.dilate(poly(truoc),np.ones((25,25))),cv2.dilate(m_ghe,np.ones((25,25))))
ng=poly([[(985,535),(1040,535),(1100,600),(1100,750),(850,750),(850,620),(980,600)]]);bo=np.maximum(bo,cv2.dilate(ng,np.ones((15,15))))
san=np.array([26,27,24],'f')  # BGR san go toi
yy=np.arange(H)[:,None]/K
nen=np.repeat((san*(1+.55*np.clip((yy-700)/200,0,1))).reshape(H,1,3),W,1)
nen+=np.random.default_rng(3).normal(0,1.2,(H,W,1))
b=(bo/255.)[...,None];t=t*(1-b)+nen*b
# ke chan kinh + do keo xuong sau ghe
def doc(x0,x1,y0,y1,ymau):
    for X in range(int(x0*K),int(x1*K)):
        t[int(y0*K):int(y1*K),X]=a[int((ymau-6)*K):int(ymau*K),X].mean(0)
for x0,x1 in((628,650),(752,773),(852,871),(1065,1087)):doc(x0,x1,530,682,545 if x0!=1065 else 530)
doc(410,436,655,682,655);t[int(678*K):int(684*K),int(408*K):int(1156*K)]=np.array([78,92,92]);t[int(684*K):int(700*K),int(408*K):int(1156*K)]=np.array([22,24,22])
doc(220,340,560,690,560);doc(1155,1272,660,690,655)
for x0,x1 in((1346,1396),(1276,1310),(1455,1518)):doc(x0,x1,540,690,540)
q=poly([[(-5,690),(1285,690),(1545,905),(-5,905)]])[...,None]/255.;t=t*(1-q)+nen*q
# ---- o kinh
o=[[(-5,171),(41,170.5),(44,678),(-5,678)],[(70.5,169.5),(220,166),(226,678),(74,678)],[(338,170),(411,160),(414,678),(344,678)],[(426,160),(628,157),(633,678),(439,678)],[(644,157),(752,155),(762,678),(650,678)],[(771,155),(852,153),(857,678),(774,678)],[(868,153),(1064,152),(1070,678),(871,678)],[(1083,152),(1151,152),(1157,678),(1089,678)],
 [(1307,110),(1344,84),(1351,692),(1313,690)],[(1391,51),(1455,9),(1464,705),(1399,697)],[(1513,-5),(1605,-5),(1605,830),(1522,765)]]
k=poly(o,1.0).astype('f')/255
# rem rua phia tren: giu vai, che mot phan
L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype('f')
mep=np.interp(np.arange(W)/K,[335,380,410,450,500,600,680,760,850,900,1000,1060,1110,1150],[165,183,187,195,203,210,213,214,212,209,202,193,184,175],left=0,right=0)
rem=np.clip((mep[None]-np.arange(H)[:,None]/K)/1.5,0,1)
soi=cv2.GaussianBlur(L,(0,0),1.2);soi=np.clip((soi-cv2.GaussianBlur(L,(0,0),14))/18+.42,.12,.75)
rg=np.random.default_rng(5);n1=cv2.GaussianBlur(np.repeat(rg.random((1,W)).astype('f'),8,0),(0,0),5)[0];n1=(n1-n1.min())/np.ptp(n1);k=k*(1-rem*(.72+.16*n1[None]))
rv=np.array([20,26,34],'f');t=t*(1-rem[...,None]*(k>.01)[...,None])+rv*(rem[...,None]*(k>.01)[...,None])
cv2.imwrite('L_tuong.png',np.clip(t,0,255).astype('u1'));cv2.imwrite('L_kinh.png',(k*255).astype('u1'))

r=slice(int(566*K),int(757*K));gl=ghe[r].astype('f')
tb=cv2.GaussianBlur(gl.mean(2),(0,0),40);ref=np.median(tb[:,int(640*K):int(1010*K)],1,keepdims=True)
xx=np.arange(W)[None]/K;wt=np.exp(-((xx-827)/85)**2);gain=1+np.clip(ref/np.maximum(tb,4)-1,-.3,1.6)*wt
ghe=ghe.astype('f');ghe[r]=gl*gain[...,None];ghe=np.clip(ghe,0,255).astype('u1')

de=poly([[(606,722),(1048,722),(1040,768),(1030,779),(624,779),(614,768)]],3).astype('f')/255
bg=cv2.GaussianBlur(poly([[(575,776),(1080,776),(1100,792),(555,792)]]).astype('f'),(0,0),14)/255*.75
mg=m_ghe.astype('f')/255;sm=np.maximum(de*.97,bg);al=mg+(1-mg)*sm
ghe=(ghe.astype('f')*mg[...,None]+np.array([8,8,8])*((1-mg)*sm)[...,None])/np.maximum(al,1e-3)[...,None];ghe=np.clip(ghe,0,255).astype('u1');m_ghe=np.round(al*255).astype('u1')
cv2.imwrite('L_ghe.png',np.dstack([ghe,m_ghe]));cv2.imwrite('L_truoc.png',np.dstack([a,poly(truoc,1.8)]))
