"""The last small fixes on the finished map: hollow stump, strokes in the river, bent log, plain lawn.
Invoke as: python master/last_fixes.py <in.png> <out.png>"""
import sys, cv2, numpy as np
b=cv2.imread(sys.argv[1]); o=b.copy(); rng=np.random.default_rng(7)
def soft(m,s): return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)[...,None]
def put(src,m): 
    global b; b=np.clip(src*m+b*(1-m),0,255).astype(np.uint8)
def poly(pts):
    m=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*16).astype(np.int32)],1,cv2.LINE_8,4); return m
def shifted(dx,dy): return cv2.warpAffine(o,np.float32([[1,0,-dx],[0,1,-dy]]),(b.shape[1],b.shape[0]),borderMode=cv2.BORDER_REFLECT).astype(np.float32)
# stump: wood from the same trunk, 26 px lower
V=lambda x,y,ox,oy:(ox+x/4,oy+y/4)
m=poly([V(x,y,1740,1050) for x,y in [(266,262),(290,246),(322,240),(338,290),(352,322),(352,350),(322,372),(296,335),(270,318)]])
put(shifted(0,27),soft(m,.8))
# river strokes: inpaint dark thin lines only
x0,y0,x1,y1=1178,1738,1270,1842; r=o[y0:y1,x0:x1]; g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY).astype(int)
dark=(g<cv2.medianBlur(g.astype(np.uint8),21).astype(int)-7).astype(np.uint8)
near=np.zeros_like(dark)
for pts in ([(1190,1840),(1196,1818),(1205,1798),(1216,1780),(1228,1764),(1243,1746)],[(1214,1796),(1225,1784),(1240,1769),(1262,1742)],[(1182,1819),(1183,1808)]):
    cv2.polylines(near,[np.array(pts)-[x0,y0]],False,1,9)
near[1836-y0:, :]=0
k=cv2.dilate(dark&near,np.ones((3,3),np.uint8))
f=cv2.inpaint(r,k,4,cv2.INPAINT_TELEA).astype(np.float32)
f+=k[...,None]*rng.normal(0,1.6,k.shape)[...,None]; b[y0:y1,x0:x1]=np.clip(f,0,255)
# log end: pale cut wood with rings
Z=8; t=cv2.resize(b[1950:1990,838:878],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); c=(20*Z,19*Z)
cv2.ellipse(t,c,(6*Z,int(8.5*Z)),25,0,360,(84,100,108),-1,cv2.LINE_AA)
for i in (2,4): cv2.ellipse(t,c,(i*Z,int((i+1.8)*Z)),25,0,360,(62,76,84),5,cv2.LINE_AA)
cv2.ellipse(t,c,(6*Z,int(8.5*Z)),25,0,360,(26,30,30),9,cv2.LINE_AA)
b[1950:1990,838:878]=cv2.resize(t,(40,40),interpolation=cv2.INTER_AREA)
# bent dark shape: undergrowth from just below, mirrored
X0,Y0,X1,Y1=1478,2094,1536,2138; src=o.astype(np.float32).copy(); src[Y0:Y1,X0:X1]=o[Y0+40:Y1+40,X0:X1][:,::-1]
m=np.zeros(b.shape[:2],np.uint8); cv2.ellipse(m,(1507,2116),(26,18),0,0,360,1,-1); put(src,soft(m,2))
# lawn: grass strokes and a few fallen leaves where it is flat
X0,Y0,X1,Y1=3880,1640,4417,1880; r=b[Y0:Y1,X0:X1]; q=r.astype(np.float32); G=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY).astype(np.float32)
sd=np.sqrt(np.maximum(cv2.blur(G*G,(9,9))-cv2.blur(G,(9,9))**2,0)); hue=cv2.cvtColor(r,cv2.COLOR_BGR2HSV)
flat=(sd<3.2)&(G<85)&(hue[...,1]>70)&(hue[...,0]>80)&(hue[...,0]<106)
edge=np.zeros(flat.shape,np.uint8); cv2.fillPoly(edge,[np.array([[4417,1752],[4400,1764],[4378,1790],[4366,1812],[4364,1840],[4376,1864],[4392,1876],[4417,1876]])-[X0,Y0]],1); flat&=cv2.dilate(edge,np.ones((7,7)))==0
bush=(sd<6)&(G>=70)&(hue[...,0]<75)&(hue[...,1]>40)
S=4; big=cv2.resize(r,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
ys,xs=np.nonzero(flat); print('lawn px',len(ys),'bush px',bush.sum())
for i in rng.permutation(len(ys))[:len(ys)//75]:
    x,y=xs[i],ys[i]; col=q[y,x]
    for _ in range(rng.integers(2,6)):
        a=rng.normal(0,.45); l=rng.uniform(4,9); bx=x+rng.normal(0,2.2)
        t=col*(.52 if rng.random()<.6 else 1.32)
        p=np.array([[bx,y],[bx+l*.5*a*.6,y-l*.55],[bx+l*a,y-l]])*S
        cv2.polylines(big,[p.astype(np.int32)],False,tuple(map(float,t)),int(rng.integers(3,5)),cv2.LINE_AA)
for i in rng.permutation(len(ys))[:42]:
    x,y=xs[i],ys[i]; a=rng.uniform(0,np.pi); L=rng.uniform(3.5,6); d=np.array([np.cos(a),np.sin(a)*.7]); n=np.array([-d[1],d[0]])
    P=np.array([-d*L,-d*L*.2+n*L*.38,d*L*.4+n*L*.3,d*L,d*L*.4-n*L*.3,-d*L*.2-n*L*.38])+[x,y]; P=(P*S).astype(np.int32)
    c=np.array([(30,72,104),(28,88,112),(44,84,84)][rng.integers(3)])*rng.uniform(.75,1.05)
    cv2.fillPoly(big,[P],tuple(map(float,c)),cv2.LINE_AA); cv2.polylines(big,[P],True,(18,24,22),3,cv2.LINE_AA)
    cv2.line(big,tuple(P[0]),tuple(P[3]),(18,30,34),2,cv2.LINE_AA)
fin=cv2.resize(big,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA).astype(np.float32)
a=soft(cv2.dilate(flat.astype(np.uint8),np.ones((3,3))),1.); b[Y0:Y1,X0:X1]=np.clip(fin*a+q*(1-a),0,255)
# plain bushes: the leaf drawing of a real ivy bed, laid on as light and dark only
C=cv2.cvtColor(o[1514:1610,3758:3900],cv2.COLOR_BGR2GRAY).astype(np.float32)
C/=cv2.GaussianBlur(C,(0,0),7); C=C**.6
for pts in ([[4417,1752],[4400,1764],[4378,1790],[4368,1812],[4366,1840],[4378,1862],[4394,1874],[4417,1874]],[[4262,1632],[4276,1636],[4288,1650],[4299,1664],[4301,1680],[4294,1698],[4278,1708],[4258,1709],[4238,1704],[4230,1690],[4234,1668],[4246,1648]]):
    pts=np.array(pts); m=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(m,[pts],1); a,d=pts.min(0),pts.max(0)
    t=np.ones(b.shape[:2],np.float32); h,w=d[1]-a[1],d[0]-a[0]; t[a[1]:d[1],a[0]:d[0]]=(C if h<90 else C.T[::-1])[:h,:w]
    put(np.clip(b*np.clip(t[...,None],.5,1.3),0,255),soft(cv2.erode(m,np.ones((5,5))),1.5)*.9)
cv2.imwrite(sys.argv[2],b)
