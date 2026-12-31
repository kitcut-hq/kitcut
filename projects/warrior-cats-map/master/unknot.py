"cover knots with bark from the same trunk: unknot.py <in> <out> x,y,r,dx,dy ...   (bark is taken from x+dx, y+dy)"
import cv2,numpy as np,sys
t=cv2.imread(sys.argv[1]).astype(np.float32); s=t.copy(); H,W=t.shape[:2]; gx,gy=np.meshgrid(np.arange(W),np.arange(H))
for a in sys.argv[3:]:
    x,y,r,dx,dy=map(int,a.split(',')); al=np.clip((r+1.5-np.hypot(gx-x,gy-y))/2.5,0,1)[...,None]; c=np.roll(s,(-dy,-dx),(0,1)); t=t*(1-al)+c*al
cv2.imwrite(sys.argv[2],t.astype(np.uint8))
