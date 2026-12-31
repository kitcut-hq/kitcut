"""Fill the poor top-middle of the map: gnarled oaks, a wooded rim, undergrowth. Run after fix_oaks.py --bare."""
import cv2, numpy as np, math
rng=np.random.default_rng(11); S=4
base=cv2.imread('master/bare.png'); look=cv2.imread('mj/look3b-48208239-1.png'); org=cv2.imread('mj/look3-127ccc4b-1.png'); H,W=base.shape[:2]
_m=np.zeros(look.shape[:2],np.uint8)
for x,y,q in ((695,200,8),(802,201,8),(708,311,7),(801,303,9)): cv2.circle(_m,(x,y),q,255,-1)
look=cv2.inpaint(look,_m,5,cv2.INPAINT_TELEA)
def trace(im,poly):
    "the traced outline itself is the mask (for big trees whose crown is close to the ground colour)"
    poly=np.array(poly,np.float32); x0,y0=np.floor(poly.min(0)).astype(int); x1,y1=np.ceil(poly.max(0)).astype(int)+1
    p=cv2.resize(im[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC); m=np.zeros(p.shape[:2],np.uint8)
    cv2.fillPoly(m,[((poly-[x0,y0])*S).astype(np.int32)],255); m=cv2.erode(m,np.ones((3,3),np.uint8)); return p,cv2.GaussianBlur(m,(0,0),1)
def cut(im,poly,tol=13):
    """object inside a loose polygon: flood the ground in from the polygon's edge, the ink outline stops it"""
    poly=np.array(poly,np.float32); x0,y0=np.floor(poly.min(0)).astype(int)-1; x1,y1=np.ceil(poly.max(0)).astype(int)+2; x0=max(x0,0);y0=max(y0,0)
    p=cv2.resize(im[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC); q=((poly-[x0,y0])*S).astype(np.int32)
    pm=np.zeros(p.shape[:2],np.uint8); cv2.fillPoly(pm,[q],255)
    lab=cv2.cvtColor(p,cv2.COLOR_BGR2LAB); ring=pm-cv2.erode(pm,np.ones((5,5),np.uint8)); bgc=np.median(lab[ring>0],0)
    ff=np.zeros((p.shape[0]+2,p.shape[1]+2),np.uint8); ff[1:-1,1:-1]=(pm==0)
    for a in range(len(q)):
        b=q[a];c=q[(a+1)%len(q)]
        for t in np.linspace(0,1,25):
            X,Y=(b*(1-t)+c*t).astype(int)
            if 0<=X<p.shape[1] and 0<=Y<p.shape[0]:
                for dx,dy in((0,0),(3,0),(-3,0),(0,3),(0,-3)):
                    u,v=X+dx,Y+dy
                    if 0<=u<p.shape[1] and 0<=v<p.shape[0] and pm[v,u] and not ff[v+1,u+1] and np.abs(lab[v,u].astype(float)-bgc).max()<tol*2: cv2.floodFill(lab,ff,(u,v),0,(tol,)*3,(tol,)*3,4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(1<<8))
    m=((ff[1:-1,1:-1]==0)&(pm>0)).astype(np.uint8)*255; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m); 
    if n>1: m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m[:]=0; cv2.drawContours(m,c,-1,255,-1)
    ys,xs=np.where(m); return p[ys.min():ys.max()+1,xs.min():xs.max()+1],m[ys.min():ys.max()+1,xs.min():xs.max()+1]
m=np.zeros((H,W),np.uint8)
cv2.ellipse(m,(747,162),(160,64),0,0,360,255,17)
SOUTH=[(745,222),(748,232),(738,252),(730,272),(728,290),(734,308),(746,322),(760,336),(772,347)]
NORTH=[(744,98),(749,74),(760,46),(776,20),(786,10)]
for q in (SOUTH,NORTH): cv2.polylines(m,[np.array(q,np.int32)],False,255,15)
for b in ((722,320,750,360),(556,140,618,300),(898,205,1000,260)): m[b[1]:b[3],b[0]:b[2]]=0   # keep the small tree, the boulders, the pines
for a,b,c,d in ((583,140,597,204),): m[b:d,a:c]=255
m[:11]=0
g=cv2.inpaint(base,cv2.dilate(m,np.ones((3,3),np.uint8)),9,cv2.INPAINT_TELEA); g2=cv2.GaussianBlur(g,(0,0),3); a=cv2.GaussianBlur(m,(0,0),1.5)[...,None]/255.
base=(base*(1-a)+g2*a).astype(np.uint8)
BX,BY,BW,BH=500,0,480,372     # the window everything below is drawn in
full=base; big=cv2.resize(base[BY:BY+BH,BX:BX+BW],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
def trail(pts,w0,al=1.0,fade=(1,1)):
    """a trodden cat trail: wandering, uneven width, soft edges, broken ink on one side"""
    global big
    pts=np.array(pts,float); t=np.linspace(0,1,len(pts)); T=np.linspace(0,1,260)
    x=np.interp(T,t,pts[:,0]); y=np.interp(T,t,pts[:,1]); k=np.ones(21)/21
    x=np.convolve(np.pad(x,10,'edge'),k,'valid'); y=np.convolve(np.pad(y,10,'edge'),k,'valid')
    wob=np.convolve(rng.normal(0,1,300),np.ones(14)/14,'same')[:260]; x+=wob*5; y+=np.convolve(rng.normal(0,1,300),np.ones(14)/14,'same')[:260]*2.5
    w=w0*(1+1.1*np.convolve(rng.normal(0,1,300),np.ones(9)/9,'same')[:260])
    l=np.zeros(big.shape[:2],np.uint8)
    for i in range(260):
        f=min(1,fade[0]+T[i]*6,fade[1]+(1-T[i])*6); cv2.circle(l,(int((x[i]-BX)*S),int(y[i]*S)),max(1,int(w[i]*S*.5)),int(255*al*f),-1,cv2.LINE_AA)
    l=cv2.GaussianBlur(l,(0,0),2.2)[...,None]/255.; big=(big*(1-l*.62)+np.array([128,158,162])*l*.62).astype(np.uint8)
    i=0
    while i<250:
        n=int(rng.integers(6,20)); sd=rng.choice([-1,1])
        q=np.array([((x[j]-BX)*S,(y[j]+sd*w[j]*.42)*S) for j in range(i,min(i+n,260))],np.int32); cv2.polylines(big,[q],False,(52,56,40),2,cv2.LINE_AA); i+=n+int(rng.integers(6,22))
TR=[([(774,349),(756,334),(752,316),(733,300),(722,284),(735,266),(728,248),(742,232),(734,214),(716,202),(712,188),(726,178)],4.6,(1,0)),
    ([(734,214),(766,206),(786,192),(806,184),(816,164),(842,150),(866,158),(896,146),(922,160)],3.4,(1,0)),
    ([(712,190),(690,186),(674,170),(652,160),(628,166),(606,152),(584,156),(566,142)],3.2,(1,0)),
    ([(816,164),(800,150),(782,132),(764,122),(752,104),(764,86),(752,66),(768,48),(766,30),(782,14)],3.2,(1,1)),
    ([(674,170),(664,146),(640,132),(626,110),(600,100),(584,80)],2.4,(1,0))]
for q,w,f in TR: trail(q,w,.95,f)
TP=np.concatenate([np.stack([np.interp(np.linspace(0,1,80),np.linspace(0,1,len(q)),np.array(q)[:,k]) for k in (0,1)],1) for q,_,_ in TR])
def grow(o,amt=.09):
    "a one-off tree: crown pushed about by slow noise, own width and height, trunk leaning a little"
    p,m=o; h,w=m.shape; pad=int(w*.18); p=cv2.copyMakeBorder(p,pad,pad//3,pad,pad,cv2.BORDER_REPLICATE); m=cv2.copyMakeBorder(m,pad,pad//3,pad,pad,cv2.BORDER_CONSTANT)
    H2,W2=m.shape; gx,gy=np.meshgrid(np.arange(W2,dtype=np.float32),np.arange(H2,dtype=np.float32))
    n=[cv2.resize(rng.normal(0,1,(5,6)).astype(np.float32),(W2,H2),interpolation=cv2.INTER_CUBIC)*w*amt for _ in (0,1)]
    lean=rng.uniform(-.13,.13)*(H2*.9-gy); top=np.clip((H2*.93-gy)/(H2*.4),0,1)
    p=cv2.remap(p,gx+n[0]*top+lean,gy+n[1]*top,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); m=cv2.remap(m,gx+n[0]*top+lean,gy+n[1]*top,cv2.INTER_LINEAR)
    sx,sy=rng.uniform(.92,1.25),rng.uniform(.84,1.08); p,m=[cv2.resize(i,None,fx=sx,fy=sy,interpolation=cv2.INTER_AREA) for i in (p,m)]
    ys,xs=np.where(m>40); q=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); return p[q],m[q]
def put(o,bx,by,s,flip=False,tint=(1,1,1),shadow=True):
    global big
    p,m=o
    if flip: p=p[:,::-1]; m=m[:,::-1]
    w,h=max(2,int(p.shape[1]*s)),max(2,int(p.shape[0]*s)); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)
    bx=bx-BX; X,Y=int(bx*S-w/2),int(by*S-h)
    if shadow:
        x0,y0=max(0,int(bx*S-w)),max(0,int(by*S-h*.2)-6); v=big[y0:int(by*S+h*.2)+8,x0:int(bx*S+w)]; lay=np.zeros(v.shape[:2],np.uint8)
        cv2.ellipse(lay,(int(bx*S+w*.25)-x0,int(by*S-2)-y0),(int(w*.5),max(3,int(h*.09))),0,0,360,95,-1,cv2.LINE_AA)
        if w>150: lay=cv2.GaussianBlur((lay*(.55+.45*(cv2.resize(rng.random((5,9)).astype(np.float32),lay.shape[::-1],interpolation=cv2.INTER_CUBIC)>.45))).astype(np.uint8),(0,0),4)
        a=lay[...,None]/255.; v[:]=(v*(1-a)+np.array([58,48,30])*a).astype(np.uint8)
    x0,y0=max(X,0),max(Y,0); p=p[y0-Y:,x0-X:]; m=m[y0-Y:,x0-X:]; a=m[...,None]/255.; r=big[y0:y0+p.shape[0],x0:x0+p.shape[1]]
    r[:]=np.clip(r*(1-a)+np.clip(p*np.array(tint),0,255)*a,0,255).astype(np.uint8)
Q=lambda L:[(620+x/5,110+y/5) for x,y in L]
OAK=[trace(look,Q(p)) for p in (
 [(165,400),(160,300),(170,220),(235,150),(285,95),(420,76),(505,112),(565,180),(590,260),(585,318),(522,335),(515,380),(470,402),(432,405),(445,470),(480,488),(545,472),(552,500),(518,530),(522,567),(405,578),(398,615),(358,615),(335,572),(230,588),(198,555),(285,520),(280,435),(240,405)],
 [(680,350),(698,290),(700,215),(758,148),(858,97),(912,103),(970,142),(1082,168),(1112,245),(1166,290),(1160,332),(1100,398),(1032,412),(1022,490),(1082,520),(1072,547),(1018,552),(1032,577),(915,597),(880,587),(868,552),(778,566),(780,540),(880,480),(876,422),(770,427),(735,388)],
 [(180,888),(183,790),(238,730),(288,650),(390,610),(502,638),(562,700),(607,790),(597,842),(542,872),(507,970),(552,1030),(592,1070),(560,1088),(462,1082),(450,1113),(418,1103),(408,1082),(308,1088),(303,988),(380,983),(373,932),(308,928),(288,902)],
 [(698,872),(693,810),(718,760),(738,690),(828,623),(920,618),(1002,648),(1102,738),(1147,768),(1162,892),(1110,923),(1062,918),(1022,962),(942,982),(962,1010),(1037,1033),(1037,1062),(962,1077),(932,1087),(932,1113),(880,1108),(858,1083),(738,1103),(722,1080),(798,1030),(806,962),(758,902)])]
P0=lambda L:[(560+x/5,y/5) for x,y in L]
SOFT=[trace(org,P0(p)) for p in ([(1165,130),(1175,85),(1205,45),(1250,33),(1310,52),(1350,100),(1400,102),(1445,140),(1457,190),(1480,230),(1507,280),(1502,330),(1482,370),(1492,410),(1455,470),(1385,492),(1325,503),(1322,590),(1345,640),(1382,682),(1312,717),(1200,715),(1118,697),(1195,650),(1213,600),(1215,517),(1150,517),(1060,490),(1008,440),(998,390),(1020,330),(1070,303),(1043,270),(1060,200),(1110,155)],
 [(112,135),(135,112),(170,90),(220,70),(290,58),(360,58),(425,74),(475,102),(510,137),(560,150),(580,205),(630,203),(657,250),(660,310),(640,370),(612,420),(520,452),(425,466),(425,560),(440,610),(455,660),(482,722),(320,732),(208,707),(208,690),(285,640),(310,590),(310,482),(200,477),(110,457),(62,390),(65,330),(90,288),(150,280),(108,240),(98,170)])]
WOOD=[(cv2.resize(a,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA),cv2.resize(b,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA)) for a,b in SOFT*2]+OAK
R=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
SMALL=[cut(org,R(*b)) for b in ((724,322,749,358),(769,298,798,348),(820,298,848,336))]
BUSH=[cut(org,R(*b)) for b in ((794,263,824,279),(540,399,568,414),(752,369,776,383),(794,263,824,279))]
STONE=[cut(org,R(*b)) for b in ((626,247,650,264),(516,286,524,294),(524,295,543,307),(610,271,629,283))]
PINE=[cut(org,R(*b),9) for b in ((1107,226,1144,286),(1060,253,1092,305))]
# --- ground: soft light patches, like the rest of the map
def patch(cx,cy,rx,ry,col,al):
    global big
    t=np.linspace(0,2*np.pi,26); r=1+.16*np.sin(3*t+rng.uniform(0,6))+.1*np.sin(5*t+rng.uniform(0,6)); q=(np.stack([cx-BX+rx*r*np.cos(t),cy+ry*r*np.sin(t)],1)*S).astype(np.int32)
    l=np.zeros(big.shape[:2],np.uint8); cv2.fillPoly(l,[q],int(255*al),cv2.LINE_AA); l=l[...,None]/255.; big=(big*(1-l)+np.array(col)*l).astype(np.uint8)
for a in ((690,176,34,7),(792,186,40,7),(735,136,30,5),(842,150,16,4),(620,160,12,4),(600,75,30,5),(690,40,34,5),(830,55,38,5),(900,88,22,4)): patch(*a,(112,166,176),.38)
for a in ((760,205,44,5),(660,150,22,4),(560,120,26,5),(905,45,30,6)): patch(*a,(88,84,46),.35)
INK=(40,34,24)
def P(x,y): return (int((x-BX)*S),int(y*S))
def tuft(x,y,s=1,c=INK):
    for dx in (-2.2,-.8,.8,2.4): cv2.line(big,P(x+dx*.5*s,y),P(x+dx*s,y-(2.6+rng.uniform(0,1.6))*s),c,2,cv2.LINE_AA)
def fern(x,y,s):
    for an in np.linspace(-1.25,1.25,7):
        pts=[(x+math.sin(an)*k*s,y-math.cos(an)*k*s*.85+(k/8)**2*abs(an)*1.6*s) for k in range(0,9)]
        q=np.array([P(*v) for v in pts],np.int32); cv2.polylines(big,[q],False,INK,8,cv2.LINE_AA)
        g=(int(rng.integers(92,112)),int(rng.integers(132,156)),int(rng.integers(74,104))); cv2.polylines(big,[q],False,g,5,cv2.LINE_AA)
        for k in range(2,8):
            for sd in (-1,1): cv2.line(big,P(*pts[k]),P(pts[k][0]+sd*1.5*s*(1-k/11),pts[k][1]-.7*s),g,2,cv2.LINE_AA)
def shroom(x,y,s):
    cv2.rectangle(big,P(x-.6*s,y-2*s),P(x+.6*s,y),(196,212,222),-1); cv2.rectangle(big,P(x-.6*s,y-2*s),P(x+.6*s,y),INK,1,cv2.LINE_AA)
    cv2.ellipse(big,P(x,y-2*s),(int(2.2*s*S),int(1.7*s*S)),0,180,360,(64,92,196),-1,cv2.LINE_AA); cv2.ellipse(big,P(x,y-2*s),(int(2.2*s*S),int(1.7*s*S)),0,180,360,INK,2,cv2.LINE_AA)
    for d in (-1,.3,1.2): cv2.circle(big,P(x+d*s*.8,y-2.8*s),2,(225,235,240),-1,cv2.LINE_AA)
def leaf(x,y):
    c=[(52,140,214),(60,176,232),(56,104,190)][rng.integers(3)]; cv2.ellipse(big,P(x,y),(int(rng.integers(4,7)),3),int(rng.integers(0,180)),0,360,c,-1,cv2.LINE_AA); cv2.ellipse(big,P(x,y),(6,3),0,0,1,INK,1)
inring=lambda x,y,k=1:((x-747)/(160*k))**2+((y-162)/(64*k))**2<1
def onpath(x,y,d=5): return np.hypot(TP[:,0]-x,(TP[:,1]-y)*1.3).min()<d
for _ in range(190):
    x,y=rng.uniform(545,925),rng.uniform(22,216)
    if not onpath(x,y): tuft(x,y,rng.uniform(.7,1.2),INK if rng.random()<.6 else (96,128,84))
# --- everything that stands, drawn back to front
items=[]
W4=(1.0,1.04,1.12)
items+=[(117,lambda:put(grow(OAK[0],.028),699,117,.72,tint=(.92,1.1,1.24))),(131,lambda:put(grow(OAK[1],.03),834,131,.84,tint=(.8,1.08,1.3))),(193,lambda:put(grow(OAK[2],.03),618,193,.88,tint=(.8,1.08,1.32))),(211,lambda:put(grow(OAK[3],.028),846,211,.92,tint=(.72,1.06,1.42)))]
def far(x,y,pl,d):return all(math.hypot(x-a,(y-b)*1.5)>d for a,b in pl)
pl=[]
tries=0
while len(pl)<70 and tries<6000:       # wooded rim behind and beside the hollow
    tries+=1; x,y=rng.uniform(548,948),rng.uniform(34,150)
    if x<560+26*math.sin(y/13)**2+max(0,y-95)*.6 or (x>905 and rng.random()<.45): continue
    if inring(x,y,1.0+.13*math.sin(x/17)+.06*math.sin(y/7)) or onpath(x,y,9) or (x<575 and y>120): continue
    if not far(x,y,pl,15+rng.uniform(0,9)): continue
    pl.append((x,y)); r=rng.random(); s=rng.uniform(.72,1.0); f=bool(rng.random()<.5); near=x>850+rng.uniform(-25,25)
    g=rng.uniform(.9,1.12); tn=(rng.uniform(.8,.98),g,g*rng.uniform(1.05,1.25)); k=int(rng.integers(4)); dp=.7+.3*(y/150)
    if r<(.5 if near else .2): items.append((y,lambda x=x,y=y,s=s,f=f,k=k:put(PINE[k%2],x,y,s*.95,f)))
    elif r<.78: items.append((y,lambda x=x,y=y,s=s,f=f,k=k,tn=tn,dp=dp:put(grow(WOOD[int(rng.integers(8))],.03),x,y,s*rng.uniform(.36,.56)*dp,f,tint=(tn[0],tn[1]*1.08,tn[2]*1.1))))
    elif r<.84: items.append((y,lambda x=x,y=y,s=s,f=f,k=k,tn=tn,dp=dp:put(grow(WOOD[k],.03),x,y,s*.4*dp,f,tint=tn)))
    else: items.append((y,lambda x=x,y=y,s=s,f=f,k=k:put(BUSH[k],x,y,s*.9,f)))
for x,y,s in ((598,196,.8),(616,216,.7),(706,232,.8),(800,232,.75),(884,214,.7),(905,186,.75),(588,120,.7),(722,112,.5),(776,112,.5),(690,206,.5),(806,206,.5)): items.append((y,lambda x=x,y=y,s=s:put(BUSH[rng.integers(4)],x,y,s,bool(rng.random()<.5))))
for x,y in ((718,172),(784,176),(733,182),(772,140),(664,176),(836,178),(708,150),(600,152),(894,150)): items.append((y,lambda x=x,y=y:put(STONE[rng.integers(4)],x,y,rng.uniform(.35,.6),bool(rng.random()<.5))))
for x,y,s in ((654,206,.9),(618,190,.8),(700,128,.75),(828,127,.75),(668,128,.7),(794,126,.7),(844,204,.9),(884,196,.8),(728,196,.8),(765,200,.7),(604,172,.8),(893,170,.8),(740,120,.6)): items.append((y,lambda x=x,y=y,s=s:fern(x,y,s)))
for x,y in ((672,192),(676,194),(824,196),(829,198),(702,136),(790,133),(745,192),(612,204)): items.append((y+.1,lambda x=x,y=y:shroom(x,y,rng.uniform(.8,1.2))))
for y,f in sorted(items,key=lambda i:i[0]): f()
for cx,cy in ((699,117),(834,131),(618,193),(846,211)):
    for _ in range(26):
        x,y=cx+rng.normal(0,22),cy+rng.normal(2,6)
        if inring(x,y,.92): leaf(x,y)
# rock stays on top of anything that crept over it
rk=np.zeros((H,W),np.uint8); cv2.fillPoly(rk,[np.array([(733,165),(738,152),(745,145),(753,144),(762,147),(771,157),(774,165),(770,171),(748,173),(738,171)],np.int32)],255)
rk=cv2.resize(cv2.GaussianBlur(rk,(0,0),.6)[BY:BY+BH,BX:BX+BW],None,fx=S,fy=S)[...,None]/255.; big=(big*(1-rk)+cv2.resize(org[BY:BY+BH,BX:BX+BW],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)*rk).astype(np.uint8)
# keep the branch frame at the very top, and everything outside this area, untouched
out=full.copy(); out[BY:BY+BH,BX:BX+BW]=cv2.resize(big,(BW,BH),interpolation=cv2.INTER_AREA); keep=np.zeros((H,W),np.float32); keep[11:356,506:974]=1; keep=cv2.GaussianBlur(keep,(0,0),1.5)[...,None]; keep[:10]=0
res=(base*(1-keep)+out*keep).astype(np.uint8); cv2.imwrite('master/map-rich.png',res)
cv2.imwrite('/tmp/claude-1000/-srv-kitcut-repo/7684daf5-7c93-51a0-9637-cc1b09c9df1e/scratchpad/rich.png',cv2.resize(res[0:360,480:980],None,fx=3.6,fy=3.6,interpolation=cv2.INTER_CUBIC))

cv2.imwrite('master/tile-hollow-src.png',cv2.resize(res[10:280,500:980],(1456,819),interpolation=cv2.INTER_LANCZOS4)[:816])
