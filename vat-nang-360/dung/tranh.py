import cv2,numpy as np
r=np.random.default_rng(4)
def hat(a): return np.clip(a+r.normal(0,5,a.shape),0,255).astype('u1')
def bz(p,n=200):
    t=np.linspace(0,1,n)[:,None];p=np.array(p,'f');return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
H=lambda h:tuple(int(h[i:i+2],16) for i in(5,3,1))
w,h=1520,840;a=np.full((h,w,3),H('#efe4cf'),'u1');cv2.circle(a,(int(w*.62),int(h*.44)),240,H('#d9953a'),-1,cv2.LINE_AA)
for c,p in(('#8ea4a0',[(0,h*.60),(w*.3,h*.38),(w*.55,h*.8),(w,h*.5)]),('#2f4f6d',[(0,h*.74),(w*.3,h*.52),(w*.55,h*.96),(w,h*.64)]),('#c8593c',[(0,h*.9),(w*.35,h*.7),(w*.6,h*1.04),(w,h*.82)])): cv2.fillPoly(a,[np.vstack([bz(p),[[w,h],[0,h]]]).astype('i4')],H(c),cv2.LINE_AA)
cv2.imwrite('p360/art1.png',hat(cv2.copyMakeBorder(a[60:-60,60:-60],60,60,60,60,cv2.BORDER_CONSTANT,value=(238,243,246)).astype('f')))
w,h=900,1100;a=np.full((h,w,3),H('#e2e6df'),'u1');cv2.ellipse(a,(380,700),(190,330),14,0,360,H('#6d8a77'),-1,cv2.LINE_AA);cv2.circle(a,(590,330),150,H('#d47650'),-1,cv2.LINE_AA);cv2.rectangle(a,(170,900),(740,930),H('#28425f'),-1)
cv2.imwrite('p360/art2.png',hat(cv2.copyMakeBorder(a[70:-70,70:-70],70,70,70,70,cv2.BORDER_CONSTANT,value=(238,243,246)).astype('f')))

for n,nen,cs in(('art3','#ece5d6',[('#2f4f6d',(450,430),230),('#d9953a',(330,760),150)]),('art4','#dfe5df',[('#c8593c',(470,760),220),('#6d8a77',(400,400),170)])):
    w,h=840,1120;a=np.full((h,w,3),H(nen),'u1')
    for c,p,q in cs: cv2.circle(a,p,q,H(c),-1,cv2.LINE_AA)
    cv2.line(a,(150,980),(690,980),H('#28333c'),7,cv2.LINE_AA);cv2.imwrite('p360/'+n+'.png',hat(cv2.copyMakeBorder(a[70:-70,70:-70],70,70,70,70,cv2.BORDER_CONSTANT,value=(238,243,246)).astype('f')))
