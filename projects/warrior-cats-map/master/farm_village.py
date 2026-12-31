"farm source: a small stone bridge carries the road over the river. village source: approved trees for the two egg-shaped ones"
import cv2,numpy as np
rng=np.random.default_rng(2); I=(38,32,26); A=cv2.LINE_AA
t=cv2.imread('master/areas/farm-src.png'); P=lambda *q:np.array(q,np.int32)
xs=np.linspace(1168,1326,40); u=(xs-1168)/158; top=524-9*np.sin(np.pi*u)-2*u; bot=top+27
side=[(x,y) for x,y in zip(xs,bot)]+[(1326,590)]+[(x,588-34*np.sin(np.pi*(x-1196)/104)) for x in np.linspace(1300,1196,26)]+[(1168,592)]
s=P(*side); cv2.fillPoly(t,[s],(112,118,124),A)
m=np.zeros(t.shape[:2],np.uint8); cv2.fillPoly(m,[s],255)
l=t.copy()
for k,y in enumerate(range(552,596,9)):
    cv2.line(l,(1160,y),(1335,y),(70,72,74),1,A)
    for x in range(1160+(k%2)*8,1335,16): cv2.line(l,(x,y),(x,y+9),(70,72,74),1,A)
t[m>0]=l[m>0]; cv2.polylines(t,[s],True,I,2,A)
d=P(*(list(zip(xs,top))+list(zip(xs[::-1],bot[::-1])))); cv2.fillPoly(t,[d],(112,98,104),A); cv2.polylines(t,[d],True,I,2,A)
for off in (-6,20):
    for x,y in zip(xs[::2],(top+off)[::2]): cv2.rectangle(t,(int(x),int(y)),(int(x)+8,int(y)+8),(136+int(rng.integers(-14,14)),)*3,-1); cv2.rectangle(t,(int(x),int(y)),(int(x)+8,int(y)+8),I,1,A)
cv2.imwrite('master/areas/farm-src.png',t)
t=cv2.imread('master/areas/village-src.png'); m=np.zeros(t.shape[:2],np.uint8)
for a in ((262,254,360,406),(692,350,778,482)): cv2.ellipse(m,((a[0]+a[2])//2,(a[1]+a[3])//2),((a[2]-a[0])//2+4,(a[3]-a[1])//2+4),0,0,360,255,-1)
r=cv2.GaussianBlur(cv2.inpaint(t,m,9,cv2.INPAINT_TELEA),(0,0),4); a=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.; t=(t*(1-a)+r*a).astype(np.uint8)
for n,x,y,h in (('s2-hazel',306,406,150),('s3-spread',735,474,150)):
    p=cv2.imread(f'assets/trees/key/{n}.png',-1); ys,xs=np.where(p[...,3]>60); p=p[ys.min():ys.max()+1,xs.min():xs.max()+1]; w=int(p.shape[1]*h/p.shape[0]); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); al=p[...,3:]/255.
    q=t[y-h:y,x-w//2:x-w//2+w]; q[:]=np.clip(q*(1-al)+p[...,:3]*np.array([.85,.82,.82])*al,0,255)
cv2.imwrite('master/areas/village-src.png',t)
