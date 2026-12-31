"""Rough stand-ins for the WindClan and ShadowClan camps, drawn into the clean map as the source for Midjourney.
Invoke as: python master/camps.py  -> master/areas/windcamp-src.png, shadowcamp-src.png (1456x816, 1:1)"""
import cv2, numpy as np
o=cv2.imread('master/warrior-cats-map-clean-2.png'); TILE=dict(windcamp=(400,330),shadowcamp=(2420,330)); OX=OY=0
def start(n):
    global b,OX,OY; OX,OY=TILE[n]; b=o[OY:OY+816,OX:OX+1456].astype(np.float32)
def save(n): cv2.imwrite(f'master/areas/{n}-src.png',np.clip(b,0,255).astype(np.uint8))
def blend(src,m,s): 
    global b; a=cv2.GaussianBlur(m.astype(np.float32),(0,0),s)[...,None]; b=src*a+b*(1-a)
def blob(cx,cy,rx,ry,j=.16,n=26,seed=0):
    r=np.random.default_rng(seed); t=np.linspace(0,2*np.pi,n,False); k=1+cv2.GaussianBlur(np.tile(r.normal(0,1,n),3).astype(np.float32)[None],(0,0),1.2)[0][n:2*n]*j*1.8
    p=np.stack([cx-OX+rx*k*np.cos(t),cy-OY+ry*k*np.sin(t)],1).astype(np.int32); m=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(m,[p],1); return m,p
DENS=[(1072,2082,46,32),(1107,2106,47,37),(1031,2121,48,37)]
def den(i,cx,base,s,tint,flip=False):
    x,y,w,h=DENS[i]; t=o[y-2:y+h+2,x-2:x+w+2]; H,W=int((h+4)*s),int((w+4)*s); t=cv2.resize(t,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    m=np.zeros((H,W),np.uint8); cv2.ellipse(m,(W//2,H-int(3*s)),(int(W*.47),int(H*.86)),0,180,360,1,-1)
    if flip: t=t[:,::-1]
    g=t.mean(2,keepdims=True); t=np.clip(g*np.array(tint,np.float32),0,255)
    X,Y=cx-OX-W//2,base-OY-H; F=b.copy(); F[Y:Y+H,X:X+W]=t; M=np.zeros(b.shape[:2],np.uint8); M[Y:Y+H,X:X+W]=m; blend(F,M,.7)
def copy(x,y,w,h,X,Y,flip=False):
    X-=OX; Y-=OY; F=b.copy(); t=o[y:y+h,x:x+w]; F[Y:Y+h,X:X+w]=t[:,::-1] if flip else t; M=np.zeros(b.shape[:2],np.uint8); cv2.ellipse(M,(X+w//2,Y+h//2),(w//2-3,h//2-3),0,0,360,1,-1); blend(F,M,3)
def line(p,c,t): 
    global b; u=b.astype(np.uint8).copy(); cv2.polylines(u,[p],True,c,t,cv2.LINE_AA); b=u.astype(np.float32)
start('windcamp')
# WindClan: a shallow sandy dip on the open moor, gorse and heather round it, a tall rock
m,p=blob(1070,752,168,62,seed=5); blend(b*.55+np.array((40,58,66)),m,5)
m,p=blob(1072,764,140,44,seed=8); blend(np.full(b.shape,(112,158,186),np.float32)*(b.mean(2,keepdims=True)/255*.35+.75),m,4)
for i,(X,Y) in enumerate([(905,690),(1165,690),(1190,765),(900,775),(985,800),(1105,803)]): copy(975,778,75,48,X,Y,i%2)
for X,Y in [(1010,668),(1095,672)]: copy(1112,638,110,46,X-10,Y)
rock=np.array([[1056,745],[1062,712],[1074,694],[1088,690],[1100,708],[1106,746]])-[OX,OY]; M=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(M,[rock],1); blend(np.full(b.shape,(150,162,170),np.float32),M,.7); line(rock,(38,36,34),2)
den(0,985,750,1.25,(.55,.95,1.1)); den(2,1025,792,1.3,(.5,.9,1.05)); den(1,1150,768,1.3,(.55,.95,1.1),True)
save('windcamp'); start('shadowcamp')
# ShadowClan: a dark needle-floored hollow under brambles, a flat boulder
m,p=blob(3150,742,150,58,seed=11); blend(np.full(b.shape,(52,66,70),np.float32)*(cv2.GaussianBlur(b.mean(2),(0,0),30)[...,None]/255*.5+.7),m,4)
for i,(X,Y) in enumerate([(3000,690),(3060,672),(3215,680),(3245,740),(3010,770)]): copy(3215,718,82,46,X,Y,i%2)
rock=np.array([[3134,732],[3138,712],[3160,702],[3188,704],[3200,718],[3198,736]])-[OX,OY]; M=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(M,[rock],1); blend(np.full(b.shape,(112,112,100),np.float32),M,.7); line(rock,(28,28,24),2)
den(1,3078,752,1.35,(.72,.8,.7)); den(0,3212,794,1.25,(.7,.8,.7),True); den(2,3243,748,1.35,(.72,.8,.7))
# the pine in front of the hollow stays whole
T=np.array([[3157,722],[3167,752],[3178,790],[3190,830],[3200,900],[3086,900],[3108,850],[3126,820],[3138,780],[3148,748]])-[OX,OY]; M=np.zeros(b.shape[:2],np.uint8); cv2.fillPoly(M,[T],1); blend(o[OY:OY+816,OX:OX+1456].astype(np.float32),M,1.2)
save('shadowcamp')
