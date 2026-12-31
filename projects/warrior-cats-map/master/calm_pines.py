"tone Fourtrees' bright blue pines and teal ground edge down to the map's own grey-blue"
import cv2,numpy as np
b=cv2.imread('master/map-3x-oaks-b3.png'); y0,y1,x0,x1=30,880,1500,3010; r=b[y0:y1,x0:x1]
h=cv2.cvtColor(r,cv2.COLOR_BGR2HSV).astype(np.float32); H,s,v=h[...,0],h[...,1],h[...,2]
w=np.clip((s-105)/60,0,1)*np.clip((H-84)/8,0,1)*np.clip((122-H)/6,0,1)          # saturated teal to blue only
g=np.zeros(w.shape,np.float32); g[:,2570-x0:2905-x0]=1; w=w*cv2.GaussianBlur(g,(0,0),22)   # the pines only, no window edge
lab=cv2.cvtColor(r,cv2.COLOR_BGR2LAB).astype(np.float32); t=lab.copy(); t[...,1:]=128+(lab[...,1:]-128)*.5; t[...,0]=lab[...,0]*.93+3
out=lab*(1-w[...,None])+t*w[...,None]; b[y0:y1,x0:x1]=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
cv2.imwrite('master/map-3x-fourtrees.png',b); cv2.imwrite('master/fourtrees-whole.jpg',b,[1,93]); cv2.imwrite('master/fourtrees-close.jpg',b[0:1050,1350:3150],[1,94])
