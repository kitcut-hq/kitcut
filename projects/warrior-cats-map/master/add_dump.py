"Carrionplace (the fenced rubbish dump) and more pines, put into the empty dark part of the misty forest's source tile"
import cv2,numpy as np,glob
rng=np.random.default_rng(4); f='master/areas/mist-src.png'; import subprocess; subprocess.run(['../../.venv/bin/python','master/areas.py','cut','mist'],check=True)
t=cv2.imread(f); d=cv2.imread(glob.glob('assets/raw/*dump-858efe50-3*')[0]); k=d.shape[1]/970
q=(np.array([(150,72),(235,58),(850,56),(938,160),(942,280),(868,478),(680,498),(440,488),(205,470),(205,462),(72,462),(68,290),(75,215)])*k).astype(np.int32)
m=np.zeros(d.shape[:2],np.uint8); cv2.fillPoly(m,[q],255); x0,y0=q.min(0); x1,y1=q.max(0); d,m=d[y0:y1,x0:x1],m[y0:y1,x0:x1]
def put(p,m,cx,by,w,h,g=1.):
    p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)[...,None]/255.; x,y=int(cx-w/2),int(by-h)
    X0,Y0,X1,Y1=max(x,0),max(y,0),min(x+w,1456),min(by,816); r=t[Y0:Y1,X0:X1]; s=(slice(Y0-y,Y1-y),slice(X0-x,X1-x)); r[:]=np.clip(r*(1-a[s])+p[s]*g*a[s],0,255).astype(np.uint8)
# one pine of the approved Fourtrees tile, traced by darkness against the mist
b=cv2.imread('mj/look3-127ccc4b-1.png'); P=[]
for X0,Y0,X1,Y1 in ((1107,226,1144,286),(1060,253,1092,305)):
    p=cv2.resize(b[Y0:Y1,X0:X1],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); g=cv2.cvtColor(p,cv2.COLOR_BGR2GRAY); w=p.shape[1]; h=p.shape[0]
    _,z=cv2.threshold(cv2.GaussianBlur(g,(0,0),2),0,255,cv2.THRESH_BINARY_INV+cv2.THRESH_OTSU); z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(z); P.append((p,cv2.erode(((l==1+np.argmax(st[1:,4]))*255).astype(np.uint8),np.ones((13,13),np.uint8))))
pl=[]
box=(1125,285,1375,425)
for _ in range(4000):
    x,y=rng.uniform(330,1440),rng.uniform(150,440)
    if box[0]-25<x<box[2]+25 and box[1]-5<y<box[3]+75: continue
    if any(abs(x-a)<26 and abs(y-c)<20 for a,c in pl): continue
    pl.append((x,y))
    if len(pl)>75: break
its=[(y,lambda x=x,y=y:(lambda h,o:put(o[0],o[1],x,int(y),int(h*.55),int(h),rng.uniform(.6,.95)))(int((52+.09*y)*rng.uniform(.75,1.3)),P[rng.integers(2)])) for x,y in pl]+[(box[3],lambda:put(d,m,(box[0]+box[2])/2,box[3],box[2]-box[0],box[3]-box[1],.9))]
for _,g in sorted(its,key=lambda i:i[0]): g()
cv2.imwrite(f,t)
