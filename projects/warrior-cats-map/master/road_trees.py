"swap the four egg-shaped trees by the road for approved ones, in the road tile's source"
import cv2,numpy as np
f='master/areas/road-src.png'; t=cv2.imread(f); m=np.zeros(t.shape[:2],np.uint8)
for a in ((838,370,902,462),(957,302,1032,432),(1090,303,1166,402),(1318,380,1402,528)): cv2.ellipse(m,((a[0]+a[2])//2,(a[1]+a[3])//2),((a[2]-a[0])//2+4,(a[3]-a[1])//2+5),0,0,360,255,-1)
r=cv2.inpaint(t,m,9,cv2.INPAINT_TELEA); a=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.; t=(t*(1-a)+cv2.GaussianBlur(r,(0,0),4)*a).astype(np.uint8)
for n,x,y,h,fl in (('s3-orange',868,462,128,0),('s3-birch',985,432,150,1),('s3-tall',1128,402,138,0),('s3-young',1352,528,160,0)):
    p=cv2.imread(f'assets/trees/key/{n}.png',-1); ys,xs=np.where(p[...,3]>60); p=p[ys.min():ys.max()+1,xs.min():xs.max()+1]; p=p[:,::-1] if fl else p
    w=int(p.shape[1]*h/p.shape[0]); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); al=p[...,3:]/255.; q=t[y-h:y,x-w//2:x-w//2+w]; q[:]=np.clip(q*(1-al)+p[...,:3]*np.array([.9,.92,.95])*al,0,255)
cv2.imwrite(f,t)
