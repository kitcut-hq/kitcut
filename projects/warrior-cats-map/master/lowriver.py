"lower river source: RiverClan's reed island with willows in a wider bend, and the Owl Tree on the bare bank. Run after: areas.py cut lowriver"
import cv2,numpy as np
rng=np.random.default_rng(5); A=cv2.LINE_AA; I=(36,34,22); f='master/areas/lowriver-src.png'; t=cv2.imread(f)
def blob(cx,cy,rx,ry,k=.08,n=60):
    a=np.linspace(0,2*np.pi,n,endpoint=False); r=1+k*np.sin(3*a+1)+k*.7*np.sin(5*a+2.2)+rng.normal(0,.012,n); return np.stack([cx+rx*r*np.cos(a),cy+ry*r*np.sin(a)],1).astype(np.int32)
water=t[520:540,190:250].reshape(-1,3).mean(0)
w=np.array([(196,470),(150,520),(128,575),(92,612),(84,662),(108,712),(122,770),(270,770),(296,722),(352,690),(362,646),(330,606),(306,560),(312,500)],np.int32); m=np.zeros(t.shape[:2],np.uint8); cv2.fillPoly(m,[w],255); riv=np.zeros_like(m); cv2.fillPoly(riv,[np.array([(165,500),(300,500),(290,600),(285,700),(275,790),(118,790),(150,650)],np.int32)],255)
u=cv2.bitwise_or(m,riv); g=cv2.GaussianBlur(u,(0,0),16); u=((g>118)*255).astype(np.uint8); m=u.copy(); m[:530]=0; u[:500]=0; e=cv2.GaussianBlur(u,(0,0),2)
a=(cv2.GaussianBlur(m,(0,0),1)/255.)[...,None]; t=(t*(1-a)+water*a).astype(np.uint8)
c,_=cv2.findContours(u,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); l=t.copy(); cv2.polylines(l,c,True,I,2,A); z=np.zeros_like(m); z[548:756]=1; t[z>0]=l[z>0]
for _ in range(16):
    x,y=rng.uniform(95,350),rng.uniform(565,720)
    if u[int(y),int(x)]: cv2.line(t,(int(x),int(y)),(int(x+rng.uniform(10,24)),int(y+rng.uniform(-3,3))),(150,140,104),1,A)
isl=blob(222,650,80,44,.16); cv2.fillPoly(t,[isl+[0,6]],(58,66,52),A); cv2.fillPoly(t,[isl],(74,118,98),A); cv2.polylines(t,[isl],True,I,2,A)
def tree(n,x,y,h,g=(.9,.9,.9),fl=False):
    p=cv2.imread(f'assets/trees/key/{n}.png',-1); ys,xs=np.where(p[...,3]>60); p=p[ys.min():ys.max()+1,xs.min():xs.max()+1]; p=p[:,::-1] if fl else p; w=int(p.shape[1]*h/p.shape[0]); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); al=p[...,3:]/255.
    q=t[y-h:y,x-w//2:x-w//2+w]; q[:]=np.clip(q*(1-al)+p[...,:3]*np.array(g)*al,0,255)
def reeds(x,y,n,h):
    for _ in range(n):
        a=x+rng.uniform(-14,14); b=a+rng.uniform(-5,5); k=h*rng.uniform(.7,1.1); cv2.line(t,(int(a),int(y)),(int(b),int(y-k)),(70,128,120),2,A)
        if rng.random()<.5: cv2.line(t,(int(b),int(y-k)),(int(b),int(y-k+9)),(44,84,140),4,A)
for x,y in ((150,640),(175,622),(262,618),(292,640)): reeds(x,y,9,30)
tree('s3-willow',252,672,118); tree('s3-willow',186,668,92,(.85,.95,.85),True)
for x,y in ((160,690),(215,702),(268,692),(300,668)): reeds(x,y,9,28)
for x in (205,228): cv2.ellipse(t,(x,684),(13,9),0,180,360,(70,104,112),-1,A); cv2.ellipse(t,(x,684),(13,9),0,180,360,I,2,A)
cv2.ellipse(t,(618,500),(80,12),0,0,360,(58,62,40),-1,A); tree('s3-olive',610,505,175,(.95,1.02,1.05))
x,y=655,392; cv2.ellipse(t,(x,y),(7,10),0,0,360,(120,150,176),-1,A); cv2.ellipse(t,(x,y),(7,10),0,0,360,I,1,A); cv2.circle(t,(x-3,y-4),2,(40,190,240),-1,A); cv2.circle(t,(x+3,y-4),2,(40,190,240),-1,A)
cv2.imwrite(f,t)
