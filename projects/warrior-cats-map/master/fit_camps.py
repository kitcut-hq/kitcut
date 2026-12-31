"""Blend the two redrawn camps into the clean map: line up, match light on the ground round the camp, ragged soft mask.
Invoke as: python master/fit_camps.py <out.png>"""
import sys, cv2, numpy as np
o=cv2.imread('master/warrior-cats-map-clean-2.png')
for n,(x,y),(cx,cy,rx,ry),seed in [('windcamp',(400,330),(668,418,185,92),4),('shadowcamp',(2420,330),(716,418,190,82),9)]:
    src=o[y:y+816,x:x+1456].copy(); T=cv2.imread(f'master/areas/{n}-tile.png'); g=lambda i:cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),1.5).astype(np.float32)
    def edges(i): q=g(i); m=np.hypot(cv2.Sobel(q,cv2.CV_32F,1,0),cv2.Sobel(q,cv2.CV_32F,0,1)); return m/(cv2.GaussianBlur(m,(0,0),25)+2)
    a,b=edges(src),edges(T); X0,X1,Y0,Y1=cx-rx-170,cx+rx+170,max(cy-ry-170,0),cy+ry+170
    w=np.ones((Y1-Y0,X1-X0),np.float32); w[cy-ry-Y0:cy+ry-Y0,cx-rx-X0:cx+rx-X0]=0
    (dx,dy),r=cv2.phaseCorrelate(a[Y0:Y1,X0:X1]*w,b[Y0:Y1,X0:X1]*w,cv2.createHanningWindow((X1-X0,Y1-Y0),cv2.CV_32F)); print(n,'shift %.1f %.1f response %.2f'%(dx,dy,r))
    if abs(dx)<12 and abs(dy)<12: T=cv2.warpAffine(T,np.float32([[1,0,-dx],[0,1,-dy]]),(1456,816),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # light: match mean and spread of each Lab channel on the ring round the camp
    rng=np.random.default_rng(seed); t=np.linspace(0,2*np.pi,60,False); k=cv2.GaussianBlur(np.tile(rng.normal(0,1,60),3).astype(np.float32)[None],(0,0),1.6)[0][60:120]*.22+1
    P=np.stack([cx+rx*k*np.cos(t),cy+ry*k*np.sin(t)],1).astype(np.int32); M=np.zeros((816,1456),np.uint8); cv2.fillPoly(M,[P],1)
    ring=(cv2.dilate(M,np.ones((81,81)))-cv2.erode(M,np.ones((15,15))))>0
    A=cv2.cvtColor(src,cv2.COLOR_BGR2LAB).astype(np.float32); B=cv2.cvtColor(T,cv2.COLOR_BGR2LAB).astype(np.float32)
    warm=np.clip((B[...,2]-130)/12,0,1) if n=='windcamp' else np.ones(B.shape[:2],np.float32)
    for c in range(3):
        mb,ma=B[...,c][ring].mean(),A[...,c][ring].mean(); s=np.clip(A[...,c][ring].std()/B[...,c][ring].std(),.9,1.25) if c==0 else 1
        print('  ch%d %.0f->%.0f spread x%.2f'%(c,mb,ma,s)); B[...,c]=(B[...,c]-mb)*s+mb+(ma-mb)*(warm if c else 1)
    if n=='windcamp': cool=(1-warm)[...,None]; B[...,1:]=128+(B[...,1:]-128)*(1-.45*cool)
    else: green=np.clip((124-B[...,1])/8,0,1); B[...,0]-=14*green; B[...,1]+=(122-B[...,1])*.45*green
    T=cv2.cvtColor(np.clip(B,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
    al=cv2.GaussianBlur(cv2.erode(M,np.ones((13,13))).astype(np.float32),(0,0),9)[...,None]
    o[y:y+816,x:x+1456]=np.clip(src*(1-al)+T*al,0,255).astype(np.uint8)
cv2.imwrite(sys.argv[1],o)
