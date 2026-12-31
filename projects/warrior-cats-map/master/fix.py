"""Story fixes on the picked map, using the map's own pixels. Run with the repo's .venv python."""
import cv2, numpy as np
src=cv2.imread('mj/1-d6fdf2c3-2.png'); im=src.copy(); H,W=im.shape[:2]
def pmask(P,blur=0):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(P,np.int32)],255); return m
def rock(box,thr=128,out=3):
    """mask of a pale boulder inside box, with its ink outline"""
    x0,y0,x1,y1=box; g=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY)[y0:y1,x0:x1]
    b=(g>thr).astype(np.uint8)*255
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    m=np.zeros_like(b)
    for k in c:
        if cv2.contourArea(k)>60: cv2.drawContours(m,[k],-1,255,-1)
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*out+1,)*2))
    f=np.zeros((H,W),np.uint8); f[y0:y1,x0:x1]=m; return f
def erase(mask,tex,grow=5):
    """fill mask with the smooth colour round it plus the fine grain of a clean patch tex=(x0,y0,x1,y1)"""
    global im
    m=cv2.dilate(mask,np.ones((grow,grow),np.uint8))
    base=cv2.GaussianBlur(cv2.inpaint(im,m,9,cv2.INPAINT_TELEA),(0,0),7)
    x0,y0,x1,y1=tex; p=im[y0:y1,x0:x1].astype(np.float32); hp=p-cv2.GaussianBlur(p,(0,0),7)
    t=np.vstack([np.hstack([hp,hp[:,::-1]]),np.hstack([hp[::-1],hp[::-1,::-1]])])
    t=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]
    a=cv2.GaussianBlur(m,(0,0),1.6)[...,None]/255.
    im=np.clip(im*(1-a)+(base+t)*a,0,255).astype(np.uint8)
WATER=(528,428,566,474)
# rocks to lift, then clear out of the water
R={'a':(552,252,626,294),'b':(486,496,532,544),'c':(440,604,500,662),'d':(642,100,690,136)}
cut={k:rock(b) for k,b in R.items()}
for k in 'abc':
    x0,y0,x1,y1=R[k]; erase(pmask([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]),WATER)
# the fifth oak
erase(pmask([(800,205),(812,192),(832,188),(852,194),(866,212),(864,236),(852,246),(856,262),(812,262),(816,244),(802,232)]),(952,165,992,205),3)
# top waterfall -> plain river
m=pmask([(621,61),(666,61),(662,87),(617,87)]); sh=np.roll(np.roll(im,-150,0),75,1)  # clean river from 150 px further down
a=cv2.GaussianBlur(m,(0,0),1.5)[...,None]/255.; im=(im*(1-a)+sh*a).astype(np.uint8)
# pink tree in the pines -> neighbouring pines
m=pmask([(938,560),(1034,558),(1034,612),(938,616)]); dx=110
sh=np.roll(im,-dx,axis=1); a=cv2.GaussianBlur(m,(0,0),3)[...,None]/255.; im=(im*(1-a)+sh*a).astype(np.uint8)
# Sunningrocks on the east bank
def put(k,cx,cy,s,flip=False):
    global im
    x0,y0,x1,y1=R[k]; p=src[y0:y1,x0:x1]; m=cut[k][y0:y1,x0:x1]
    if flip: p=p[:,::-1]; m=m[:,::-1]
    p=cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4); m=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
    h,w=m.shape; X,Y=int(cx-w/2),int(cy-h/2)
    f=np.zeros((H,W),np.uint8); f[Y:Y+h,X:X+w]=m; sd=cv2.GaussianBlur(np.roll(f,(5,3),(0,1)),(0,0),3)[...,None]/255.
    im=np.clip(im*(1-.6*sd),0,255).astype(np.uint8)
    a=m[...,None]/255.; im[Y:Y+h,X:X+w]=np.clip(im[Y:Y+h,X:X+w]*(1-a)+p*a,0,255).astype(np.uint8)
put('d',640,476,1.15); put('a',612,500,1.05); put('d',664,502,1.2,True); put('c',606,532,.95); put('a',650,534,1.15,True)
cv2.imwrite('master/map-fixed-a.png',im)
z=lambda b,s:cv2.resize(im[b[1]:b[3],b[0]:b[2]],s,interpolation=cv2.INTER_CUBIC)
cv2.imwrite('/tmp/claude-1000/-srv-kitcut-repo/7684daf5-7c93-51a0-9637-cc1b09c9df1e/scratchpad/fixcheck.png',np.vstack([np.hstack([z((720,40,1040,290),(960,750)),z((540,400,860,650),(960,750))]),np.hstack([z((430,20,750,270),(960,750)),z((880,480,1200,730),(960,750))])]))
