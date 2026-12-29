"""Two more card pictures: standing stones, and brick temple remains under their shelter."""
import sys,time; sys.path.insert(0,'src2')
from scenes import *; from skylib import save
def menhir(b,x,y,h,w,curl,seed,m,face=0.,z=0.):
    """A tapered andesite pillar whose tip bends like a fern or the hilt of a kris."""
    r=np.random.default_rng(seed); nu,nv=26,34; ca,sa=math.cos(face),math.sin(face); lean=r.normal(0,.045); px,pz=0.,z-.35; rows=[]; L_=h+.35; ph=r.uniform(0,9)
    for j in range(nv+1):
        t=j/nv; s=np.clip((t-.60)/.40,0,1); s=s*s*(3-2*s); th=lean+curl*s*1.55; k_=w*(1.06-.30*t)*(1-.62*np.clip((t-.80)/.20,0,1)**1.6)
        dx,dz=math.sin(th),math.cos(th); row=[]
        for i in range(nu+1):
            a=TAU*i/nu; c,s_=math.cos(a),math.sin(a); q=(abs(c)**2.7+abs(s_)**2.7)**(-1/2.7); n=1+.055*math.sin(3*a+ph+t*5)+.045*math.sin(5*a-ph*2+t*11)+.03*math.sin(9*t*3+ph)
            u=k_*q*c*n; v=k_*.58*q*s_*n; X=px+u*dz; Z=pz-u*dx; row.append((x+X*ca-v*sa,y+X*sa+v*ca,Z))
        rows.append(row); px+=dx*L_/nv; pz+=dz*L_/nv
    b.grid(rows,m,True); c=np.mean(np.array(rows[-1][:-1]),0); v=[tuple(c)]+rows[-1][:-1]; b.add(v,[(0,i,i%nu+1) for i in range(1,nu+1)],m,True)
def batu_(W,H,q):
    frame(W,H,q,(-3.9,-8.9,1.30),(.05,0,1.72),25,(-.62,-.50,.58),5.,amb=1.05); backdrop([('r1',-.1,1.,1.2,.5),('t2',.36,1.,.62,.08),('b2',-.28,1.,.58,.2)],seed=101,sun=(.02,.02),wisps=.65)
    hf=lambda X,Y:np.clip((Y-26)/110,0,1)**1.3*30*(1+.3*land.noise(X,Y,.012,4,seed=8))-.05+land.noise(X,Y,.10,3,seed=5)*.12*np.clip(Y/12,0,1)
    m=rockmat('menhir','#98948C'); b=B(); r=np.random.default_rng(12); S_=[(.55,.0,3.35,.60,.95),(-2.75,2.6,2.55,.50,.9),(3.55,2.0,2.2,.52,.75),(-1.55,-3.5,1.20,.32,.85),(3.0,-2.6,1.0,.34,.45),(6.6,5.6,2.6,.50,.9),(-6.4,7.0,2.5,.48,.8),(1.7,7.6,2.1,.46,.9),(-3.3,10.5,1.9,.44,.8),(9.6,9.5,2.1,.46,.7),(4.6,12.5,1.9,.42,.9)]
    for _ in range(400):
        x,y=r.uniform(-19,21),r.uniform(12,30)
        if len(S_)>=40: break
        if all(math.hypot(x-a[0],y-a[1])>2.3 for a in S_): S_.append((x,y,r.uniform(.9,2.1),r.uniform(.30,.46),r.uniform(.4,1.)))
    for i,(x,y,h,w,c) in enumerate(S_): menhir(b,x,y,h,w,c,i+3,m,.12+r.normal(0,.10),float(hf(np.float32([x]),np.float32([y]))[0]))
    for i,(x,y,s) in enumerate(((-3.6,-1.2,.34),(1.9,-1.1,.30),(5.1,-.4,.42),(-.4,4.6,.36))): rock(b,x,y,.02,s,i+20,m,.6)
    b.ob('m'); terrain('g',-420,420,-40,520,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),300,260); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B'),palms=3); A=np.array([(s[0],s[1]) for s in S_])
    keep=lambda x,y:np.min(np.hypot(np.asarray(x)[:,None]-A[None,:,0],np.asarray(y)[:,None]-A[None,:,1]),1)>.42
    meadow(L,hf,1.2,36,64000,1700,keep=keep,h=.62); put('tr',L['hero'],[(-14,16),(17,17),(-19,24),(23,26),(12,31),(-9,33)],[1.7,1.7,2.,2.1,1.9,1.9],hf); put('pl',L['palm'],[(-11,30),(19,33)],[1.9,2.],hf); P=np.c_[r.uniform(-130,130,1200),r.uniform(36,150,1200)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1200),hf); P=np.c_[r.uniform(-400,400,7000),r.uniform(110,500,7000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,7000),hf); mountain('sago',-420,2000,1200,560,14,'singgalang')
    return finish(P_('batu'),1.14,haze=('#B4D8F2',34,1700,.80,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
def bricks(name='brick',a='#B4583A',c='#8E3F2A',mo='#C9A78C'):
    def f(g):
        p=g.pos(); q=g.sep(p); nz=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; ins=lambda v:{'Vector':v,'Color1':(*srgb(a),1),'Color2':(*srgb(c),1),'Mortar':(*srgb(mo),1),'Scale':1.,'Mortar Size':.010,'Mortar Smooth':.2,'Brick Width':.34,'Row Height':.095}
        side=g.node('ShaderNodeTexBrick',ins(g.comb(g.math('ADD',q[0],q[1]),q[2],0.))); top=g.node('ShaderNodeTexBrick',{**ins(g.comb(q[0],q[1],0.)),'Row Height':.17}); up=g.maprange(nz,.6,.8); col=g.mixc(up,side,top); n=g.noise(p,1.6,6,.65); n2=g.noise(p,9,4,.6)
        col=g.mixc(g.maprange(n,.35,.70,0,.55),col,'#6E3A2A'); col=g.mixc(g.math('MULTIPLY',g.maprange(g.math('ADD',nz,g.math('SUBTRACT',n,.5)),.74,.97),.34),col,'#8FA35A'); col=g.mixc(g.maprange(q[2],.28,.0,0,.45),col,'#8A7A55')
        g.out(g.bsdf(col,.88,spec=.15,normal=g.bump(g.math('ADD',n2,g.math('MULTIPLY',n,.6)),.5,.04)))
    return mat(name,f)
def candi_(W,H,q):
    frame(W,H,q,(-8.4,-17.4,3.3),(.75,0,2.95),25,(-.56,-.66,.50),5.2,amb=1.15); backdrop([('r2',-.1,1.,1.2,.5),('t5',.40,1.,.60,.08),('b3',-.24,1.,.56,.2)],seed=107,sun=(.02,.02),wisps=.6)
    r=np.random.default_rng(8); b=B(); m=bricks(); co=.095
    def ring(R_,h,ragged,wd,seed,gap=None,high=None):
        q_=np.random.default_rng(seed); n=int(2*R_/.62)
        for side in range(4):
            lv=0.
            for i in range(n):
                u=-R_+(i+.5)*2*R_/n; lv=.65*lv+q_.normal(0,ragged)
                if side==0 and gap and abs(u)<gap: continue
                hh=h+lv
                if high and side in high[0]: hh+=high[1]*np.clip(1-abs(u-high[2])/high[3],0,1)
                hh=max(co*2,round(hh/co)*co); x,y=((u,-R_),(R_,u),(u,R_),(-R_,u))[side]; d=(2*R_/n+.004,wd) if side in (0,2) else (wd,2*R_/n+.004)
                b.box((x+q_.normal(0,.008),y+q_.normal(0,.008),hh/2),(d[0],d[1],hh),m)
        [b.box((sx*R_,sy*R_,(h+co)/2),(wd+.02,wd+.02,h+co),m) for sx in (-1,1) for sy in (-1,1)]
    ring(5.3,.62,.035,.85,1,1.05); b.box((0,0,.20),(10.2,10.2,.40),m); ring(4.05,1.25,.10,.80,2,.95,((1,2),.5,1.2,3.)); b.box((0,0,.42),(7.6,7.6,.84),m); ring(2.65,2.15,.16,.78,3,.0,((2,3),1.05,-1.0,2.6)); b.box((0,0,.72),(4.7,4.7,1.44),m)
    for i in range(6): b.box((0,-6.15+.36*i,(.19*(i+1))/2),(1.9,.37,.19*(i+1)),m)
    for s in (-1,1): [b.box((s*1.18,-6.1+.42*i,(.36+.19*i)/2),(.42,.43,.36+.19*i),m) for i in range(5)]
    for i in range(26): a=r.uniform(0,TAU); d=r.uniform(6.1,7.2); b.box((math.cos(a)*d,math.sin(a)*d,.05),(.30,.16,.10),m,M=None)
    st=flat('post','#2F78BE',.45,.05,metal=.1); pw=7.1; [b.cyl((x,y,0),(x,y,6.1),.085,.085,st,12) for x in (-pw,0,pw) for y in (-pw,pw)]; [b.cyl((x,0,0),(x,0,6.1),.085,.085,st,12) for x in (-pw,pw)]; ba=flat('base','#D9D3C6',.8); [b.box((x,y,.12),(.5,.5,.26),ba) for x in (-pw,0,pw) for y in (-pw,0,pw) if (x,y)!=(0,0)]
    [b.box((0,y,6.1),(2*pw+.2,.12,.16),st) for y in (-pw,pw)]; [b.box((x,0,6.1),(.12,2*pw+.2,.16),st) for x in (-pw,0,pw)]
    for x in (-pw,0,pw): b.tube([(x,-pw,6.15),(x,0,8.05)],.055,st,6); b.tube([(x,pw,6.15),(x,0,8.05)],.055,st,6); b.cyl((x,0,6.1),(x,0,8.0),.05,.05,st,8)
    b.cyl((-pw,0,8.05),(pw,0,8.05),.05,.05,st,8); [b.cyl((-pw,s*pw*t,6.15+1.9*(1-t)),(pw,s*pw*t,6.15+1.9*(1-t)),.035,.035,st,6) for s in (-1,1) for t in (.33,.66)]
    zinc=tex('roofzinc','zinc',.5,.3,.5,var=.12); ex,ey=pw+.9,pw+1.0; ez=6.22-.27
    for s in (-1,1): c=[(-ex,s*ey,ez),(ex,s*ey,ez),(ex,0,8.22),(-ex,0,8.22)]; b.quad(c if s<0 else [c[1],c[0],c[3],c[2]],zinc,(6,3)); u=flat('under','#C9D3DA',.7); c2=[(x,y,z-.05) for x,y,z in c]; b.quad([c2[3],c2[2],c2[1],c2[0]] if s<0 else c2,u)
    b.box((0,0,8.24),(2*ex,.5,.06),flat('ridge','#DDE5EA',.5,.05)); b.box((0,-15,-.05),(2.6,16,.1),paving('stonep','#CDBFA8','#A2937E',.6,.8,.8)); cb=flat('curb','#D9CDB8',.8); [b.box((s*1.4,-15,.05),(.24,16,.18),cb) for s in (-1,1)]; b.ob('c')
    hf=lambda X,Y:np.clip((Y-28)/120,0,1)**1.3*24*(1+.3*land.noise(X,Y,.012,4,seed=8))-.06; terrain('g',-420,420,-50,520,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),260,260); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=4)
    meadow(L,hf,2.,42,60000,1000,keep=lambda x,y:(~((np.abs(x)<1.6)&(y<-6)))&(~((np.abs(x)<6.1)&(np.abs(y)<6.4))),h=.55); put('tr',L['hero'],[(-15,8),(15.5,9),(-19,-1),(20,1),(-9,16),(9,17),(0,20)],[1.8,1.8,1.7,1.8,2.,2.,2.1],hf); put('pl',L['palm'],[(-13,13),(14,14),(-22,8)],[1.9,2.,1.9],hf); P=np.c_[r.uniform(-130,130,1300),r.uniform(24,150,1300)]; put('md',L['mid'],P,r.uniform(1.4,2.5,1300),hf); P=np.c_[r.uniform(-400,400,7000),r.uniform(110,500,7000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,7000),hf)
    return finish(P_('candi'),1.14,haze=('#B4D8F2',40,1500,.80,.62),edge=.28,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
if __name__=='__main__':
    n,W,H,q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); t=time.time(); o=globals()[n+'_'](W,H,q); save(sys.argv[5] if len(sys.argv)>5 else f'/tmp/card-{n}.png',o); print(n,'%.0fs'%(time.time()-t))
