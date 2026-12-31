"""The big map area by area. areas.py cut <area>... | fit <area> <tile.png> | plan
cut: writes master/areas/<area>-src.png (1456x816) from the current map. fit: blends a redrawn tile into it (keeps a copy first)."""
import cv2, numpy as np, sys, shutil, time
MAP='master/map-current.png'; TW,TH=1456,816
A=dict(thunder=(1640,1060,1456,816),mountains=(0,30,1667,934),mist=(2750,30,1667,934),leftwood=(0,1440,1456,816),road=(1240,560,1667,934),
 village2=(2961,1560,1456,816),gardens=(2750,800,1667,934),farm=(0,680,1667,934),village=(2750,830,1667,934),lowriver=(860,1360,1667,934),sawmill=(2270,1400,1667,934),fourtrees=(1517,30,1456,816),
 bot1=(0,1659,1456,816),bot2=(1000,1659,1456,816),bot3=(1980,1659,1456,816),bot4=(2961,1659,1456,816),
 top1=(0,0,1456,816),top2=(987,0,1456,816),top3=(1974,0,1456,816),top4=(2961,0,1456,816),east=(2961,330,1456,816))   # bottom row: the framing plants and the strip behind them
# finished drawing a later tile must not redo: area -> map boxes it leaves alone
KEEP=dict(top1=[(0,120,4417,900)],top2=[(0,120,1395,900),(1395,560,1700,900),(1700,120,4417,900)],top3=[(0,120,4417,900)],top4=[(0,165,4417,900)],
 east=[(2900,300,4417,600),(2900,590,3950,1200),(3900,850,4417,1200)],bot1=[(0,1500,4417,2125)],bot2=[(0,1500,1565,2150),(1960,1500,4417,2150),(1500,1500,2000,2000)],bot3=[(0,1500,4417,2200)],bot4=[(0,1500,4417,2190)],gardens=[(2600,700,3640,1800)],farm=[(1580,0,3000,2475)],village2=[(2900,1400,3500,1690)],mountains=[(1640,0,2990,800)],mist=[(1500,0,2850,900)],road=[(1640,0,2850,640),(1700,1330,3000,1900)],lowriver=[(1760,1300,3000,1800)],sawmill=[(1700,1000,3000,1650),(3000,1000,4000,1820),(3520,1000,4000,2475)])
def dist(area,W,H):
    "distance to the tile's own edge, ignoring edges that lie on the map's edge"
    x,y,w,h=A[area]; gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); d=np.full((h,w),9999,np.float32)
    if x>0: d=np.minimum(d,gx)
    if x+w<W: d=np.minimum(d,w-1-gx)
    d=np.minimum(d,gy) if y>0 else d; return d if y+h>=H else np.minimum(d,h-1-gy)
def alpha(area,W,H):
    x,y,w,h=A[area]; a=np.clip((dist(area,W,H)-6)/110,0,1); a=a*a*(3-2*a)
    k=np.ones((H,W),np.float32)
    for q in KEEP.get(area,[]): k[q[1]:q[3],q[0]:q[2]]=0
    return a*cv2.GaussianBlur(k,(0,0),35)[y:y+h,x:x+w]
def cut(area):
    x,y,w,h=A[area]; cv2.imwrite(f'master/areas/{area}-src.png',cv2.resize(cv2.imread(MAP)[y:y+h,x:x+w],(TW,TH),interpolation=cv2.INTER_AREA)); print(f'master/areas/{area}-src.png')
def fit(area,tile):
    x,y,w,h=A[area]; big=cv2.imread(MAP); H,W=big.shape[:2]; shutil.copy(MAP,f'master/areas/before-{area}-{int(time.time())}.png')
    T=cv2.resize(cv2.imread(tile),(w,h),interpolation=cv2.INTER_LANCZOS4); src=big[y:y+h,x:x+w].copy(); d=dist(area,W,H)
    def e(i):
        g=cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),3); m=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1))
        return cv2.GaussianBlur(cv2.normalize(m,None,0,255,cv2.NORM_MINMAX),(0,0),4).astype(np.uint8)
    f=cv2.calcOpticalFlowFarneback(e(src),e(T),None,.5,5,61,5,7,1.5,0); m=np.hypot(f[...,0],f[...,1]); s=e(src)>40
    print('%s drift px: median %.1f, 90%% %.1f'%(area,np.median(m[s]),np.percentile(m[s],90)))
    fs=cv2.GaussianBlur(f,(0,0),25)*np.clip(1-d/260,0,1)[...,None]; gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    T=cv2.remap(T,gx+fs[...,0],gy+fs[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    L=lambda i:cv2.GaussianBlur(i.astype(np.float32),(0,0),70); r=np.clip((L(src)+6)/(L(T)+6),.7,1.75); T=np.clip(T*(1+(r-1)*.8),0,255)
    a=alpha(area,W,H)[...,None]; big[y:y+h,x:x+w]=np.clip(src*(1-a)+T*a,0,255).astype(np.uint8); cv2.imwrite(MAP,big)
def plan():
    H,W=2475,4417; c=np.zeros((H,W),np.float32)
    for n,(x,y,w,h) in A.items(): c[y:y+h,x:x+w]=np.maximum(c[y:y+h,x:x+w],alpha(n,W,H))
    z=(c<.5); z[:100]=0; z[2150:]=0; print('left as it is: %.2f%%'%(100*z.mean())); n,l,st,_=cv2.connectedComponentsWithStats(z.astype(np.uint8)); print([tuple(int(v) for v in s) for s in st[1:] if s[4]>2000])
if __name__=='__main__':
    c=sys.argv[1]
    if c=='cut': [cut(n) for n in sys.argv[2:]]
    elif c=='fit': fit(*sys.argv[2:4])
    else: plan()
