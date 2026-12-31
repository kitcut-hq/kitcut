"RiverClan's island and open water (a-3) set into the overgrown banks (c-1), with an uneven reedy edge"
import cv2,numpy as np
c=cv2.imread('mj/tile-lowriver-c-3620d8f3-1.png').astype(np.float32); a=cv2.imread('mj/tile-lowriver-a-6bd098ed-3.png').astype(np.float32); H,W=c.shape[:2]; rng=np.random.default_rng(3)
w=np.zeros((H,W),np.uint8); cv2.fillPoly(w,[np.array([(127,556),(148,530),(180,526),(186,560),(160,600),(134,632),(106,632),(108,596),(122,578)],np.int32)],255)
k=cv2.GaussianBlur(w,(0,0),2)[...,None]/255.; c=c*(1-k)+np.roll(c,(-78,-206),(0,1))*k      # the old willow's remains become bank reeds
q=[(1240,110),(1195,215),(1130,290),(1060,400),(1070,490),(1110,600),(1105,760),(1390,760),(1430,660),(1470,590),(1570,500),(1590,420),(1530,300),(1480,200),(1508,110)]
m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([((x-920)/2+20,y/2+440) for x,y in q],np.int32)],255)
d=cv2.distanceTransform(m,cv2.DIST_L2,5)
n=lambda s,k:cv2.resize(rng.normal(0,1,(H//s,W//s)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*k
edge=7+n(26,4)+n(7,3)                                   # how far the bank's reeds reach over the water
reed=cv2.GaussianBlur(((c[...,2]>c[...,0]+14)).astype(np.float32),(0,0),1.2)      # warm pixels of the bank: reeds, driftwood
al=np.clip((d-edge-reed*9*(d<30))/2.2,0,1)*(m>0); sh=cv2.GaussianBlur(np.vstack([np.repeat(al[520:521],520,0),al[520:]]),(0,0),5); al[:505]*=np.clip((np.arange(H)[:505,None]-492)/12,0,1)
wc=np.median(c[455:500,215:290].reshape(-1,3),0); wa=np.median(a[455:500,215:290].reshape(-1,3),0); a=np.clip(a*(1+(wc/wa-1)*.6),0,255)
a*=(.62+.38*np.clip((sh-.5)*2.2,0,1))[...,None]      # shade under the bank
al=al[...,None]; cv2.imwrite('master/areas/lowriver-fixed.png',(c*(1-al)+a*al).astype(np.uint8))
