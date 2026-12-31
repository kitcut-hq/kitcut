"""Fit a redrawn tile back into the map at K times size. fit_tile.py <base.png> <tile.png> <x> <y> <w> <h> <out.png>"""
import cv2, numpy as np, sys
K=1456/480
b,tl,x,y,w,h,out=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]),sys.argv[7]
im=cv2.imread(b); T=cv2.imread(tl)
big=im if im.shape[1]>3000 else cv2.resize(im,(round(im.shape[1]*K),round(im.shape[0]*K)),interpolation=cv2.INTER_LANCZOS4)
X,Y=round(x*K),round(y*K); th,tw=T.shape[:2]; src=big[Y:Y+th,X:X+tw].copy()
# drift: dense flow on edge pictures, tile against source
e=lambda i:cv2.GaussianBlur(cv2.normalize(np.hypot(*[cv2.Sobel(cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),3),cv2.CV_32F,a,1-a) for a in (0,1)]),None,0,255,cv2.NORM_MINMAX),(0,0),4).astype(np.uint8)
f=cv2.calcOpticalFlowFarneback(e(src),e(T),None,.5,5,61,5,7,1.5,0); m=np.hypot(f[...,0],f[...,1]); strong=e(src)>40
print('drift px at tile size: median %.1f, 90%% %.1f; tile width %d'%(np.median(m[strong]),np.percentile(m[strong],90),tw))
# move only the borders back into register, so the joins meet; the middle stays as drawn
d=np.minimum.reduce([np.tile(np.arange(tw),(th,1)),np.tile(np.arange(tw)[::-1],(th,1)),np.tile(np.arange(th)[:,None],(1,tw)),np.tile(np.arange(th)[::-1][:,None],(1,tw))]).astype(np.float32)
fs=cv2.GaussianBlur(f,(0,0),25)*np.clip(1-d/260,0,1)[...,None]; gx,gy=np.meshgrid(np.arange(tw,dtype=np.float32),np.arange(th,dtype=np.float32))
T=cv2.remap(T,gx+fs[...,0],gy+fs[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
# light: follow the map's broad light and colour, keep the tile's own detail
L=lambda i:cv2.GaussianBlur(i.astype(np.float32),(0,0),70); r=np.clip((L(src)+6)/(L(T)+6),.7,1.75)
T=np.clip(T*(1+(r-1)*.8),0,255)
a=np.clip((d-6)/110,0,1); a=a*a*(3-2*a); a=a[...,None]
big[Y:Y+th,X:X+tw]=np.clip(src*(1-a)+T*a,0,255).astype(np.uint8); cv2.imwrite(out,big); print(big.shape)
