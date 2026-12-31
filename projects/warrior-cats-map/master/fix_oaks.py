"""Fourtrees on the 'look 3' map: four smaller oaks round the rock. Run with the repo's .venv python."""
import cv2, numpy as np, math, sys
SC=.56
src=cv2.imread('mj/look3-127ccc4b-1.png'); im=src.copy(); H,W=im.shape[:2]
P=lambda L:np.array([(560+x/5,y/5) for x,y in L],np.float32)
T3=P([(1165,130),(1175,85),(1205,45),(1250,33),(1310,52),(1350,100),(1400,102),(1445,140),(1457,190),(1480,230),(1507,280),(1502,330),(1482,370),(1492,410),(1455,470),(1385,492),(1325,503),(1322,590),(1345,640),(1382,682),(1312,717),(1200,715),(1118,697),(1195,650),(1213,600),(1215,517),(1150,517),(1060,490),(1008,440),(998,390),(1020,330),(1070,303),(1043,270),(1060,200),(1110,155)])
T1=P([(112,135),(135,112),(170,90),(220,70),(290,58),(360,58),(425,74),(475,102),(510,137),(560,150),(580,205),(630,203),(657,250),(660,310),(640,370),(612,420),(520,452),(425,466),(425,560),(440,610),(455,660),(482,722),(320,732),(208,707),(208,690),(285,640),(310,590),(310,482),(200,477),(110,457),(62,390),(65,330),(90,288),(150,280),(108,240),(98,170)])
# --- clear the giants (everything above the ring's middle except the road and the frame branch)
m=np.zeros((H,W),np.uint8)
for poly in ([(568,0),(752,0),(748,60),(738,100),(738,128),(662,150),(598,150),(566,100)],[(757,60),(772,0),(932,0),(932,100),(912,150),(780,148),(757,105)]): cv2.fillPoly(m,[np.array(poly,np.int32)],255)
ell=np.zeros_like(m); cv2.ellipse(ell,(747,162),(160,64),0,180,360,255,14); ell[146:]=0; ell[:,738:752]=0; m|=ell
frame=np.zeros_like(m); g=src[:20,560:940]
edge=[max([y for y in range(3,16) if src[y,x].sum()<110] or [9])+1 for x in range(W)]  # lower ink line of the branch
edge=np.round(cv2.blur(np.array(edge,np.float32).reshape(1,-1),(15,1))[0]).astype(int)
for x in range(W): m[:edge[x]+1,x]=0
road=np.zeros_like(m); cv2.polylines(road,[np.array([(744,98),(749,74),(760,46),(776,20),(788,7)],np.int32)],False,255,8); m[road>0]=0
work=im.copy(); 
for x in range(560,940): work[:edge[x]+2,x]=src[25,753]      # keep branch ink out of the fill
work[road>0]=src[60,738+0] if False else src[25,753]
small=cv2.inpaint(work,cv2.dilate(m,np.ones((9,9),np.uint8)),7,cv2.INPAINT_TELEA)
fill=cv2.GaussianBlur(small,(0,0),9).astype(np.float32)
rng=np.random.default_rng(3); fill+=cv2.GaussianBlur(rng.normal(0,1.6,(H,W)).astype(np.float32),(0,0),.8)[...,None]
a=cv2.GaussianBlur(m,(0,0),1.2)[...,None]/255.; a[:12][m[:12]==0]=0
im=np.clip(im*(1-a)+fill*a,0,255).astype(np.uint8)
# --- the hidden half of the ring path, drawn at 4x
S=4; big=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC); lay=big.copy()
col=[int(v) for v in np.median(src[214:220,800:812].reshape(-1,3),0)]; pc=[int(v) for v in src[96:99,743:748].reshape(-1,3).mean(0)]
ink=[int(v*.55) for v in fill[120,700]]
def arc(t0,t1):
    pts=np.array([[(747+160.5*math.cos(math.radians(t)))*S,(162+64*math.sin(math.radians(t)))*S] for t in np.arange(t0,t1,.5)],np.int32)
    cv2.polylines(lay,[pts],False,ink,int(7.6*S),cv2.LINE_AA); cv2.polylines(lay,[pts],False,pc,int(5.8*S),cv2.LINE_AA)
arc(193,347)
rm=cv2.resize(cv2.GaussianBlur((m>0).astype(np.uint8)*255,(0,0),.8),None,fx=S,fy=S)[...,None]/255.
lay=(big*(1-rm)+lay*rm).astype(np.uint8)
im2=cv2.resize(lay,(W,H),interpolation=cv2.INTER_AREA); k=cv2.dilate(m,np.ones((3,3),np.uint8))>0; im[k]=im2[k]
# --- four oaks, back pair first
def tree(poly,bx,by,s,flip):
    global im
    U=6; x0,y0=np.floor(poly.min(0)).astype(int)-2; x1,y1=np.ceil(poly.max(0)).astype(int)+2; y0=max(y0,0)
    p=cv2.resize(src[y0:y1,x0:x1],None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC); mk=np.zeros(p.shape[:2],np.uint8)
    q=((poly-[x0,y0])*U).astype(np.int32); cv2.fillPoly(mk,[q],255)
    cv2.polylines(p,[q],True,(30,24,20),int(1.6*U),cv2.LINE_AA)
    if flip: p=p[:,::-1]; mk=mk[:,::-1]
    w,h=int(round((x1-x0)*s)),int(round((y1-y0)*s)); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); mk=cv2.resize(mk,(w,h),interpolation=cv2.INTER_AREA)
    X,Y=int(bx-w/2),int(by-h)
    sh=np.zeros((H,W),np.float32); cv2.ellipse(sh,(int(bx+w*.28),int(by-3)),(int(w*.52),int(h*.11)),0,0,360,1,-1); sh=cv2.GaussianBlur(sh,(0,0),1.5)[...,None]
    im=np.clip(im*(1-.33*sh),0,255).astype(np.uint8)
    a=mk[...,None]/255.; im[Y:Y+h,X:X+w]=(im[Y:Y+h,X:X+w]*(1-a)+p*a).astype(np.uint8)
if '--bare' in sys.argv: tree=lambda *a:None
tree(T1,684,129,SC*.94,True); tree(T3,806,129,SC*.94,False); tree(T3,640,200,SC*1.05,True); tree(T1,858,199,SC*1.05,False)
# --- one waterfall only: the upper one becomes plain river, its cliffs plain ground (drawn at 4x)
big=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
A=lambda L:(np.array(L,np.float32)*S).astype(np.int32)
c=lambda x,y:[int(v) for v in im[y-1:y+2,x-1:x+2].reshape(-1,3).mean(0)]
cv2.fillPoly(big,[A([(402,349),(414,350),(440,353),(474,352.5),(474,368),(434,369),(422,363)])],c(446,372),cv2.LINE_AA)
cv2.fillPoly(big,[A([(512,351),(540,350.5),(577,348.5),(574,353),(560,362),(546,367),(520,369.5),(512,369)])],c(583,360),cv2.LINE_AA)
L=[(469,338),(471,345),(472.5,353),(473.5,361),(472.5,369),(471,375),(472.5,381),(474,386)]; Rr=[(511,345),(512.5,352),(515,360),(517.5,366),(520,370),(519,375),(514,380),(510.5,385)]
cv2.fillPoly(big,[A(L[1:]+Rr[::-1])],c(490,378),cv2.LINE_AA)
for q in (L,Rr): cv2.polylines(big,[A(q)],False,(42,34,28),5,cv2.LINE_AA)
pz=np.zeros((H,W),np.uint8); pz[342:389,400:580]=255
sm=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA); im[pz>0]=sm[pz>0]
cv2.imwrite('/tmp/claude-1000/-srv-kitcut-repo/7684daf5-7c93-51a0-9637-cc1b09c9df1e/scratchpad/falls.png',cv2.resize(im[300:530,380:680],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC))
cv2.imwrite('master/bare.png' if '--bare' in sys.argv else 'master/map-look3-fixed.png',im)
cv2.imwrite('/tmp/claude-1000/-srv-kitcut-repo/7684daf5-7c93-51a0-9637-cc1b09c9df1e/scratchpad/ft2.png',cv2.resize(im[0:300,500:1000],None,fx=3.4,fy=3.4,interpolation=cv2.INTER_CUBIC))
