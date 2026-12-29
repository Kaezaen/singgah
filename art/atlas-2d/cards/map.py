"""The province map. The ground curves away from the viewer: seen from above in front, from the side at the horizon.
Every place keeps the pixel it already had."""
import json,sys,os; sys.path.insert(0,'src')
from env import *; from models import *
import k,land,grade,cv2
from skylib import sky as mksky,DAY,save,hexc
GEO=json.load(open('geo.json')); sm=land.smooth
class Map:
    def __init__(s,kind):
        o=GEO[kind]; s.kind=kind; s.o=o; s.W,s.H,s.hz=o['W'],o['H'],o['hz']; s.py=np.arange(s.hz-1,s.H+60,.25); t=np.clip((s.py-s.hz)/(s.H-s.hz),0,1.1); s.th=np.radians(8+34*(1-np.exp(-3*t))); cot=1/np.tan(s.th); c=np.cumsum(cot)*.25; s.S_=np.interp(s.H,s.py,c)-c
    def S(s,y): return np.interp(y,s.py,s.S_)
    def yS(s,S): return np.interp(-np.asarray(S),-s.S_,s.py)
    def theta(s,y): return np.interp(y,s.py,s.th)
    def size(s,y): return .36+.64*np.clip((np.asarray(y)-s.hz)/(s.H-s.hz),0,1)**.85
    def P(s,x,y,h=0.):
        """Map pixel plus height (in pixels) to world."""
        b=.5*s.theta(y); return np.stack([np.asarray(x)/100.,s.S(y)/100-np.asarray(h)*np.sin(b)/100,(s.H-np.asarray(y))/100+np.asarray(h)*np.cos(b)/100],-1)
def polydist(X,Y,pts,step=1.5):
    """Distance in pixels to a smooth line through the points."""
    p=np.array(pts,float); q=[]; e=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]])
    for i in range(1,len(e)-2):
        for t in np.linspace(0,1,14,endpoint=False): a,b,c,d=e[i-1:i+3]; q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    q.append(p[-1]); return np.array(q)
def raster_line(sh,q,sc,off): 
    m=np.full(sh,255,np.uint8); cv2.polylines(m,[np.round((q-off)*sc*16).astype(np.int32)],False,0,1,cv2.LINE_8,4); return cv2.distanceTransform(m,cv2.DIST_L2,5)/sc
def prepare(kind):
    M=Map(kind); o=M.o; W,H,hz=M.W,M.H,M.hz; wide=kind=='wide'; x0,y0=-40.,hz-1; X,Y=np.meshgrid(np.arange(x0,W+41,1.,dtype=np.float32),np.arange(y0,H+41,1.,dtype=np.float32)); off=np.array([x0,y0]); sh=X.shape; Sg=M.S(Y).astype(np.float32); D={}
    c=np.array(o['coast']); c=np.vstack([[c[0][0]-60,hz-30],c,[c[-1][0]+ (c[-1][0]-c[-2][0])*2,c[-1][1]+(c[-1][1]-c[-2][1])*2]]); q=polydist(0,0,c); cx=np.interp(Y[:,0],q[:,1],q[:,0]); wob=land.noise(Y*0,Y,.03,4,seed=3)*7+land.noise(Y*0,Y,.11,3,seed=4)*2.2; land_=X>cx[:,None]+wob; isl=np.zeros(sh,bool)
    for i,(ix,iy,iw,ih,an) in enumerate(o['isles']):
        ca,sa=math.cos(an*.9),math.sin(an*.9); u=(X-ix)*ca+(Y-iy)*sa; v=-(X-ix)*sa+(Y-iy)*ca; r=np.hypot(u/(iw*.50),v/(ih*.50))*(1+.20*land.noise(X,Y,.035,3,seed=20+i)); isl|=r<1
    mk={p['id']:p['at'] for p in o['places']}
    lakes=[('sumbar-danau-singkarak',46 if wide else 34,15,.42),('sumbar-danau-kembar-alahan-panjang',17,6.5,.1),('sumbar-danau-talang',13,5,-.2),('sumbar-danau-tarusan-kamang',17,6,.2)]; lk=np.zeros(sh,np.float32)-9
    for i,(n,rx,ry,an) in enumerate(lakes):
        lx,ly=mk[n]; ly-=2; ca,sa=math.cos(an),math.sin(an); u=(X-lx)*ca+(Y-ly)*sa; v=-(X-lx)*sa+(Y-ly)*ca; r=np.hypot(u/rx,v/ry)*(1+.22*land.noise(X,Y,.06,3,seed=40+i)); lk=np.maximum(lk,(1-r)*ry)
        if 'kembar' in n: r=np.hypot((X-lx-rx*1.9)/(rx*.7),(Y-ly+7)/(ry*.8))*(1+.2*land.noise(X,Y,.06,3,seed=50)); lk=np.maximum(lk,(1-r)*ry)
    allL=(land_|isl).astype(np.uint8); din=cv2.distanceTransform(allL,cv2.DIST_L2,5); dout=cv2.distanceTransform(1-allL,cv2.DIST_L2,5); bw=np.interp(Y[:,0],[b[0] for b in o['beach']],[b[1] for b in o['beach']])[:,None]*np.ones(sh,np.float32); bw=np.where(isl&~land_,9.,np.minimum(bw,24+(bw-24)*.52)*.9)
    riv=raster_line(sh,polydist(0,0,o['river']),1.,off); road=np.full(sh,999.,np.float32)
    for r in o['roads']: road=np.minimum(road,raster_line(sh,polydist(0,0,r),1.,off))
    # relief carved by rain, sampled in ground units
    rf=f'out/relief.npy'
    if not os.path.exists(rf): g=np.linspace(0,8,1024,dtype=np.float32); A,B_=np.meshgrid(g,g); r=land.noise(A,B_,.9,6,.5,seed=5,kind='ridge')*.7+(land.noise(A,B_,.6,4,seed=6)*.5+.5)*.45; r,fl=land.erode(r*120,420000,3,cap=6,er=.38); r=r/120; r=(r-np.percentile(r,1))/(np.percentile(r,99)-np.percentile(r,1)); np.save(rf,np.clip(r,0,1.2).astype(np.float32))
    R=np.load(rf); rel=lambda sc,ox=0,oy=0:cv2.remap(R,((X+ox)/sc*1024%2046).astype(np.float32),((Sg+oy)/sc*1024%2046).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    r1=cv2.remap(np.pad(R,((0,1023),(0,1023)),mode='reflect'),((X+500)/900*1024%2040).astype(np.float32),((Sg+300)/900*1024%2040).astype(np.float32),cv2.INTER_LINEAR)
    env=np.zeros(sh,np.float32)
    for (hx,hy,hw,hh) in o['hills']:
        if hy<hz+110: continue
        sc_=np.interp(hy,[hz,H],[1.,.85]); d=np.hypot((X-hx)/(hw*.52),(Sg-M.S(hy-hh*.30))/(hw*.46)); env=np.maximum(env,hh*.78*sc_*np.clip(1-d*d,0,1)**1.25)
    D['env']=env; h=env*(.55+.75*r1)
    base=4*sm(0,9,din)+5*sm(9,70,din)+land.noise(X,Sg,.010,4,seed=12)*5*sm(12,60,din); h=h*sm(6,60,din)*np.where(isl&~land_,0,1)+base+np.where(isl&~land_,sm(8,26,din)*8*(1+.4*land.noise(X,Y,.05,3,seed=14)),0)
    # terraces: quantised hills that hold water
    ter=np.zeros(sh,np.float32); terv=np.zeros(sh,np.float32); bund=np.zeros(sh,np.float32); wat=np.zeros(sh,np.float32)
    for i,(tx,ty,tw,th_) in enumerate(o['paddies']):
        SA=M.S(ty+th_*.62); SB=M.S(ty-th_*.62); d=np.hypot((X-tx)/(tw*.56),(Sg-(SA+SB)/2)/((SB-SA)*.52))*(1+.30*land.noise(X,Sg,.008,4,seed=60+i)); up=np.clip((Sg-SA)/(SB-SA),0,1.2); H0=th_*(.03+.34*up)+land.noise(X,Sg,.0058,4,.42,seed=66+i)*th_*.20+th_*.07*np.exp(-((X-tx-tw*.10)/(tw*.30))**2)*up; st=th_*.42/(12 if tw>200 else 7); lv=np.floor(H0/st); f=H0/st-lv; e=sm(.84,1.,f); hh=(lv+e)*st; m=sm(1.0,.84,d); h=h*(1-m)+(base+hh+1.)*m; seg=np.floor(X/(tw*.17)+lv*.61+land.noise(X,Sg,.012,2,seed=80+i)*.6); tv=np.abs(np.sin(lv*12.9898+seg*78.233+i)*43758.5453)%1.; w=(f<.80)&(f>.05)&(d<.94)&(tv<.46); wat=np.maximum(wat,w*m); ter=np.maximum(ter,m); bund=np.maximum(bund,np.where(~w,m,0)); terv=np.where(m>.05,np.where(f<.80,tv,.0),terv)
    # water cuts in
    rw=(6.2 if wide else 6.6)*np.interp(Y,[hz,H],[.55,1.15]); onr=riv+land.noise(X,Y,.05,3,seed=8)*2.4; h=h-sm(rw*2.6,rw*.8,onr)*np.minimum(h*.75+3,16)*(1-ter); lkm=sm(-1.,1.0,lk); lvl=6.; h=np.where(lk>-14,h*(1-sm(-13,-1,lk))+lvl*sm(-13,-1,lk),h); h=np.where(lk>0,lvl-1.2,h)
    water_=np.maximum(np.maximum(sm(rw+1.2,rw-1.,onr)*(1-ter)*(Y>o['river'][0][1]-4),lkm),wat); water_*=(din>2)
    clear=np.zeros(sh,np.float32)
    for n,rx in (('sumbar-jam-gadang',62),('sumbar-istano-basa-pagaruyung',92),('sumbar-pantai-air-manis',70)): x_,y_=mk[n]; clear=np.maximum(clear,sm(1.15,.75,np.hypot((X-x_)/rx,(Y-y_+4)/(rx*.40)))); 
    if wide: clear=np.maximum(clear,sm(1.15,.70,np.hypot((X-1300)/66,(Y-788)/24)))
    h=h*(1-clear*.75)+8*clear*.75*(din>12)
    sand=np.where(din>0,sm(bw+4,bw-3,din+land.noise(X,Y,.06,3,seed=15)*4),0); lm_beach=np.zeros(sh,np.float32); roadm=sm(3.7,2.3,road)*np.interp(Y,[hz,H],[.7,1.])*(din>8)*(water_<.4); roadm=np.where(road<4.5,roadm,0)
    n1=land.noise(X,Sg,.0065,4,seed=31); forest=np.clip(sm(5,17,env)+sm(.12,.30,n1)*.9+sm(hz+190,hz+120,Y)*.9,0,1)*sm(hz+66,hz+112,Y)*sm(bw+2,bw+12,din)*(1-ter)*(1-sm(-4,2,lk))*(1-clear)*sm(4.5,9,road)*sm(rw+1.5,rw+5,onr); forest=np.where(isl&~land_,sm(10,16,din),forest)
    town=np.zeros(sh,np.float32)
    for p in o['places']: px_,py_=p['at']; town=np.maximum(town,np.exp(-(((X-px_)/46)**2+((Y-py_)/26)**2)))
    forest*=1-.55*sm(.45,.85,town)*(env<16); field=np.clip(sm(-.02,.16,land.noise(X,Sg,.0085,3,seed=35))+town*.7,0,1)*(1-forest)*(1-sand)*(1-ter)*(1-clear)*sm(9,4,env)*sm(hz+120,hz+190,Y)*(din>bw+6)
    D.update(X=X,Y=Y,S=Sg,h=h.astype(np.float32),din=din,dout=dout,sand=sand,road=roadm,forest=forest,water=water_.astype(np.float32),bund=bund,ter=ter,terv=terv.astype(np.float32),field=field,isl=isl&~land_,x0=x0,y0=y0,sh=sh,town=town,riv=riv,mk=mk,lk=lk,bw=bw,roadd=road); return M,D
def at_(D,a,x,y):
    """Bilinear lookup at map pixels."""
    a=np.asarray(a,np.float32); H_,W_=a.shape; u=np.clip(np.asarray(x,np.float64).ravel()-D['x0'],0,W_-1.001); v=np.clip(np.asarray(y,np.float64).ravel()-D['y0'],0,H_-1.001); i=u.astype(int); j=v.astype(int); p=u-i; q=v-j; return ((a[j,i]*(1-p)+a[j,i+1]*p)*(1-q)+(a[j+1,i]*(1-p)+a[j+1,i+1]*p)*q).astype(np.float32)
def groundshader(g):
    A=lambda n:g.attr(n,out=2); sx=g.attr('mp',out=1); n=g.noise(sx,.020,5,.58); n2=g.noise(sx,.16,4,.6); n3=g.noise(sx,.9,3,.6)
    gr=g.ramp(g.math('ADD',g.math('MULTIPLY',n,.62),g.math('MULTIPLY',n2,.38)),[(.32,'#3C8F47'),(.48,'#74BB47'),(.64,'#B5DB5C'),(.80,'#D9EC83')]); gr=g.mixc(g.maprange(n3,.35,.65,0,.30),gr,'#4F9A42')
    # field patchwork
    fv=g.scale(sx,(.031,.040,1.)); vc=g.voronoi(fv,1.,'F1',1,.92); ve=g.voronoi(fv,1.,'DISTANCE_TO_EDGE',0,.92); r=g.node('ShaderNodeSeparateColor',{0:vc}); fc=g.ramp(r,[(0,'#6FB43E'),(.22,'#A9D64B'),(.40,'#D6E766'),(.55,'#8CC948'),(.72,'#5BA645'),(.88,'#C2DE58'),(1,'#A2D34E')],'CONSTANT'); fc=g.mixc(g.maprange(n3,.35,.65,0,.22),fc,'#4F9A42'); fc=g.mixc(g.maprange(ve,.02,.06),'#4C8F3E',fc); c=g.mixc(A('field'),gr,fc); mir=g.math('MULTIPLY',g.math('MULTIPLY',g.math('GREATER_THAN',g.node('ShaderNodeSeparateColor',{0:vc},1),.80),g.math('GREATER_THAN',ve,.075)),g.math('GREATER_THAN',A('field'),.6))
    c=g.mixc(A('bund'),c,g.ramp(A('terv'),[(0,'#5BA445'),(.40,'#5BA445'),(.46,'#A4D64C'),(.60,'#D8EC6E'),(.72,'#86C64A'),(.86,'#C6E35C'),(1,'#9AD04E')],'CONSTANT')); c=g.mixc(g.maprange(A('forest'),.2,.7),c,g.mixc(n2,'#1F5F3F','#3F8A47'))
    nz=g.sep(g.attr('nrm',out=1))[0]; c=g.mixc(g.maprange(A('far'),.2,1.),c,g.ramp(g.math('ADD',g.math('MULTIPLY',n2,.6),g.math('MULTIPLY',nz,.9)),[(.26,'#1F6B5A'),(.48,'#4E9E62'),(.70,'#A9D672')]))
    c=g.mixc(A('sand'),c,g.mixc(n2,'#F2DAA8','#FFF4D6')); wet=g.maprange(A('din'),0.,5.,.55,0); c=g.mixc(wet,c,'#C9A877'); c=g.mixc(A('road'),c,g.mixc(n3,'#E6DAC4','#FFF7E6'))
    N=g.bump(g.math('ADD',g.math('MULTIPLY',n3,.7),n2),.40,.02); d=g.bsdf(c,.92,spec=.06,normal=N)
    # still water: bright sky and cloud shapes lie on it
    w=g.math('MAXIMUM',A('water'),mir); cl=g.noise(g.scale(sx,(1.,.75,1.)),.017,5,.55,.4); wc=g.ramp(cl,[(.32,'#3C93DC'),(.44,'#74BFEF'),(.53,'#BFE5F9'),(.60,'#FFFFFF')]); rp=g.noise(g.scale(sx,(1.,1.6,1.)),.30,3,.6); wc=g.mixc(g.maprange(rp,.35,.65,0,.25),wc,'#3F95DA'); em=g.node('ShaderNodeAddShader',{0:g.node('ShaderNodeEmission',{0:wc,1:.70}),1:g.bsdf(shade_('#1E5C96'),.08,spec=.8,normal=g.bump(rp,.12,.02))}); g.out(g.node('ShaderNodeMixShader',{0:g.maprange(w,.40,.60),1:d,2:em}))
def shade_(h): return h
def seashader(g):
    A=lambda n:g.attr(n,out=2); sx=g.attr('mp',out=1); d=A('dout'); n=g.noise(sx,.012,5,.6); b=g.noise(g.scale(sx,(1.,1.45,1.)),.055,4,.62); w=g.noise(g.scale(sx,(1.,1.9,1.)),.22,4,.62); f=g.noise(g.scale(sx,(1.,1.8,1.)),.75,3,.6)
    dd=g.math('ADD',d,g.math('MULTIPLY',g.math('SUBTRACT',n,.5),46.)); c=g.ramp(g.maprange(dd,0,210),[(0,'#C9F7E6'),(.05,'#86EADB'),(.13,'#3FD0D8'),(.26,'#1FA6DA'),(.50,'#1478CC'),(1,'#0C58AE')]); c=g.mixc(g.maprange(b,.40,.66,0,.32),c,'#0A4C9F'); c=g.mixc(g.maprange(A('fy'),.0,.55,.55,0),c,'#5DB4EC')
    cl=g.noise(g.scale(sx,(.8,1.1,1.)),.0062,5,.55,.5); c=g.mixc(g.math('MULTIPLY',g.maprange(cl,.50,.66,0,.62),g.maprange(d,30,150)),c,'#CBE9FA')
    N=g.bump(g.math('ADD',g.math('MULTIPLY',w,1.),g.math('MULTIPLY',f,.35)),1.,.060); df=g.bsdf(c,.9,spec=.0,normal=g.bump(w,.5,.03)); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.10,'Normal':N}); lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); g.set(lw,'Normal',N); s=g.node('ShaderNodeMixShader',{0:g.maprange(lw.outputs['Facing'],.1,1.,.05,.34),1:g.node('ShaderNodeAddShader',{0:df,1:g.node('ShaderNodeEmission',{0:c,1:.20})}),2:gl})
    # sparkle road under the sun
    sp=g.voronoi(g.scale(sx,(.17,.42,1.)),1.,'F1'); tw=g.noise(g.scale(sx,(1.,1.6,1.)),.10,3,.6); gm=A('glit'); k_=g.math('MULTIPLY',g.math('LESS_THAN',sp,g.math('MULTIPLY',g.maprange(g.math('ADD',tw,g.math('MULTIPLY',gm,.42)),.62,1.02),.36)),g.math('GREATER_THAN',gm,.02)); s=g.node('ShaderNodeMixShader',{0:g.math('MULTIPLY',k_,.95),1:s,2:g.node('ShaderNodeEmission',{0:'#FFFBEA',1:2.1})})
    fo=A('foam'); fk=g.maprange(g.math('ADD',fo,g.math('MULTIPLY',g.math('SUBTRACT',g.noise(sx,.26,5,.68),.5),1.05)),.46,.60); g.out(g.node('ShaderNodeMixShader',{0:fk,1:s,2:g.bsdf('#FFFFFF',.6,emit='#EAF7FF',estr=.25)}))
