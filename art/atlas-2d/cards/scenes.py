"""Every card picture. Each function builds one place and returns the finished frame."""
from env import *
from models import *
import env,k,land
SC={}
def scene(f): SC[f.__name__]=f; return f
@scene
def jam_(W,H,q):
    frame(W,H,q,(-11,-33,1.5),(.6,0,9.0),26,(-.74,-.22,.58),4.7,amb=1.); backdrop([('r1',-.05,1.0,1.1,.55),('t4',.40,1.0,.74,.10),('b3',-.22,1.0,.62,.22)],seed=4,sun=(.03,.02),wisps=.65)
    b=B(); jam(b); [lamp(b,x,y) for x,y in ((-8.5,-13),(8.5,-13),(-8.5,-1),(9.5,1),(14,-9))]; b.box((0,-2,-.06),(70,60,.1),paving(wet=.95))
    st=flat('curb','#E9E2D4',.7); beds=[(-13.5,-7,8,5),(12.5,-5,8,5.5),(-14,4,9,6),(14,7,10,6)]
    for x,y,w,d in beds: b.box((x,y,.22),(w,d,.46),st); b.box((x,y,.30),(w-.4,d-.4,.46),flat('soil','#6B4A32',.9))
    for i,(x,y,w,d) in enumerate([(-24,18,9,7),(24,20,9,7),(-36,14,8,6),(36,12,10,7),(33,26,9,6),(-13,26,8,6),(12,28,9,6)]): house(b,x,y,w,d,3.6+i%3,.1*(i%3-1),('tile','tile2','zinc')[i%3],('#F3EBDD','#E8DCC8','#F7F2EA')[i%3])
    b.ob('jam'); L=lib(('hero','mid','far','bush'),palms=2); r=np.random.default_rng(4)
    P=np.concatenate([np.c_[r.uniform(x-w/2+.5,x+w/2-.5,60),r.uniform(y-d/2+.4,y+d/2-.4,60)] for x,y,w,d in beds]); put('hedge',L['bush'],P,.80,.45); P=np.concatenate([np.c_[r.uniform(x-w/2+.3,x+w/2-.3,150),r.uniform(y-d/2+.3,y+d/2-.3,150)] for x,y,w,d in beds]); put('fl',L['flowers'],P,1.5,.9)
    put('tr',L['hero'],[(-14,-6.5),(13,-4.5),(-15,5),(15,8),(-20,-1),(21,2)],[1.35,1.25,1.5,1.6,1.7,1.7],.3); P=np.c_[r.uniform(-70,70,260),r.uniform(16,60,260)]; put('md',L['mid'],P[np.abs(P[:,0])>6],r.uniform(1.1,2.,(np.abs(P[:,0])>6).sum()))
    terrain('g',-900,900,-60,900,lambda X,Y:-.12+np.clip((Y-60)/400,0,1)*18+land.noise(X,Y,.006,4,seed=3)*10*np.clip((Y-60)/200,0,1),groundmat('gm'),200,200); P=np.c_[r.uniform(-500,500,9000),r.uniform(60,620,9000)]; put('ff',L['far'],P,r.uniform(1.6,3.,9000),lambda X,Y:-.12+np.clip((Y-60)/400,0,1)*18+land.noise(X,Y,.006,4,seed=3)*10*np.clip((Y-60)/200,0,1))
    mountain('marapi',620,2300,1150,560,5,'marapi'); mountain('singgalang',-1250,2600,1000,600,9,'singgalang')
    return finish(P_('jam'),1.12,haze=('#B4D8F2',60,2600,.80,.62),edge=.34,glow=(.0,.0,.40,'#FFEBC2',.50),flare=1.)
def P_(n): return '/tmp/r-'+n
from grade import godrays,mist,post
SUN=(-.74,-.22,.58)
@scene
def istano_(W,H,q):
    frame(W,H,q,(-5.6,-43,1.6),(.2,0,9.2),33,(-.66,-.46,.58),5.,amb=1.05); backdrop([('r2',-.1,1.,1.2,.5),('t2',-.14,1.,.62,.10),('b1',.50,1.,.64,.18)],seed=9,sun=(.02,.02),wisps=.6)
    b=B(); istano(b); b.box((0,-35,-.06),(6.4,52,.1),paving(wet=.95,sx=1.6,sy=1.6)); st=flat('curb','#E9E2D4',.7); [b.box((s*3.35,-35,.10),(.35,52,.28),st) for s in (-1,1)]; [lamp(b,s*4.6,y,3.8,1) for s in (-1,1) for y in (-15,-27)]; b.ob('i')
    hf=lambda X,Y:np.clip((Y-16)/90,0,1)**1.4*30*(1+.25*land.noise(X,Y,.012,4,seed=8))+np.clip((np.abs(X)-60)/160,0,1)*16-.09
    terrain('g',-420,420,-70,420,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),240,240); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B'),palms=3); r=np.random.default_rng(5)
    meadow(L,hf,2.,60,70000,1500,keep=lambda x,y:(np.abs(x)>3.7)&~((np.abs(x)<10.5)&(y>-9.8)&(y<5)))
    P=np.c_[r.uniform(-9.5,9.5,60),np.full(60,-5.2)+r.normal(0,.3,60)]; put('hd',L['bush'],P[np.abs(P[:,0])>2.8],.62,.05); put('tr',L['hero'],[(-19,-3),(20,-2),(-25,8),(26,9),(-17,13),(17,14)],[1.5,1.45,1.8,1.9,1.7,1.8],hf); put('pl',L['palm'],[(-15.5,-10),(24,-9),(-30,-6)],[1.35,1.4,1.5],hf)
    P=np.c_[r.uniform(-130,130,1500),r.uniform(20,125,1500)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1500),hf); P=np.c_[r.uniform(-400,400,7000),r.uniform(90,410,7000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,7000),hf); mountain('m',900,2300,1000,420,5,'marapi')
    return finish(P_('istano'),1.14,haze=('#B4D8F2',55,1700,.80,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
@scene
def danau_(W,H,q):
    cx,cy=-40.,-1400.; z0=330.
    def hf(X,Y):
        a=land.noise(X,Y,.0020,4,seed=3)*.13; r=np.hypot(X/1010,Y/985)*(1+a); rid=land.noise(X,Y,.00105,4,.40,seed=5,kind='ridge'); h=np.where(r<1,-14*(1-r)-1,0)+land.smooth(1.0,1.95,r)*(560+230*land.noise(X,Y,.0011,3,seed=8)+120*np.clip(np.abs(X)/1200,0,1.4))*(.70+.46*rid)+land.smooth(1.0,1.05,r)*5; d=np.hypot(X-cx,Y-cy); return np.minimum(h,np.where(Y<-300,np.maximum(z0-.80*d-12,np.where(r<1.,-9,3)),1e4))
    def fn(X,Y): d=np.hypot(X-cx,Y-cy); g_=z0-.14*(Y-cy)-np.clip(d-3.9,0,None)*1.6+land.noise(X,Y,.10,3,seed=2)*.40-.05*(X-cx); return np.maximum(hf(X,Y),g_)
    frame(W,H,q,(cx,cy,z0+1.9),(cx+30,cy+240,z0-24),24,(-.70,.16,.60),4.8,amb=1.05); backdrop([('r1',-.05,1.,1.1,.45),('t5',.06,1.,.56,.10),('b3',.56,1.,.56,.18)],seed=13,sun=(.05,.02),wisps=.7)
    X,Y=np.meshgrid(np.linspace(-4200,4200,1100,dtype=np.float32),np.linspace(-1500,3600,900,dtype=np.float32)); F_=Field(-4200,4200,-1500,3600,hf(X,Y)); terrain('g',-4200,4200,-1390,3600,F_,groundmat('gm','#2F6F48','#5E9F4C','#A5CC62',scale=.012),800,560); mountain('mk',2100,6200,2300,1250,5,'marapi'); mountain('sg',-3000,7000,2100,1350,9,'singgalang'); terrain('near',cx-46,cx+46,cy-10,cy+52,fn,groundmat('gn','#3B7D3E','#7DBB49','#C3DC6A'),180,160)
    water(0,-2500,2500,-1300,1300,watermat('lake','#0B4A8E','#2C8FC0',.5,.05,.02,.92,fade=1500.,calm=.35)); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A')); r=np.random.default_rng(3)
    P=np.c_[r.uniform(-3900,3900,120000),r.uniform(-1340,3000,120000)].astype(np.float32); z=F_(P[:,0],P[:,1]); d=np.hypot(P[:,0]-cx,P[:,1]-cy); K_=(z>4)&(d>70); put('ff',L['far'],P[K_],r.uniform(3.2,5.4,K_.sum()),F_)
    b=B(); hs=[(x,y) for x,y in np.c_[r.uniform(-1100,1100,3600),r.uniform(-600,1090,3600)] if 2.4<F_(np.array([x],np.float32),np.array([y],np.float32))[0]<8][:70]; [house(b,x,y,17,12,7,r.uniform(0,3),('tile','tile2')[i%2],'#F6EFE2',5,3.) for i,(x,y) in enumerate(hs)]; b.ob('h')
    meadow(L,fn,1.0,7.,28000,640,h=.58); put('tr',L['hero'],[(cx-4.6,cy+5.0)],[1.05],fn)
    return finish(P_('danau'),1.14,haze=('#B2D8F3',160,4200,.80,.75),edge=.12,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)
@scene
def pantai_(W,H,q):
    sh=lambda Y:-2.+7*np.sin(Y*.018+.4)-.055*Y; fn=lambda X,Y:np.where(X>sh(Y),(X-sh(Y))*.042,(X-sh(Y))*.075)+np.clip((X-sh(Y)-34)/30,0,1)*1.6+land.noise(X,Y,.05,3,seed=4)*.10*np.clip((X-sh(Y))/20,0,1)
    frame(W,H,q,(8.5,-17,2.3),(-1.5,20,1.7),26,(-.62,.34,.60),4.8,amb=1.05); backdrop([('r1',-.05,1.,1.1,.45),('t3',-.02,1.,.60,.10),('b2',.44,1.,.55,.22)],seed=17,sun=(.04,.02),wisps=.65)
    X,Y=np.meshgrid(np.linspace(-120,150,900,dtype=np.float32),np.linspace(-30,330,1100,dtype=np.float32)); F_=Field(-120,150,-30,330,fn(X,Y)); terrain('g',-120,150,-30,330,F_,sandmat(),500,700); seascape(-120,150,-30,330,F_,900,'#0E5CA5','#5BD6D2',1/4.5,.10,.55,1.5,(0.,7.,16.,27.),far=6000)
    b=B(); rm=rockmat('rk','#8C8078'); rock(b,-3.2,9.5,.45,2.3,3,rm,.62); rock(b,-1.5,8.1,.35,1.15,8,rm,.70); rock(b,-.75,7.2,.22,.62,5,rm,.75); [rock(b,x,y,.1,s,i+9,rm) for i,(x,y,s) in enumerate(((-7.5,14,1.4),(-9.5,17,.9),(-6,18.5,1.1),(-5.4,5.5,.55),(-11,24,1.6)))]
    # umbrella and mat
    ux,uy=8.2,2.2; uz=float(fn(np.array([ux],np.float32),np.array([uy],np.float32))[0]); b.cyl((ux,uy,uz-.2),(ux+.25,uy,uz+2.5),.035,.03,flat('pole','#F5F2EA',.4),8); n=16
    for i in range(n): a0,a1=TAU*i/n,TAU*(i+1)/n; c=Vector((ux+.28,uy,uz+2.72)); pr=[(0,0),(.8,-.16),(1.45,-.52),(1.75,-.86)]; b.grid([[c+Vector((rr*math.cos(a),rr*math.sin(a),zz)) for a in (a0,a1)] for rr,zz in pr],flat('um%d'%(i//2%2),('#E8503F','#FFF8EC')[i//2%2],.6),True)
    b.box((ux-.7,uy-.6,uz+.03),(1.1,2.1,.05),flat('mat','#F6C84C',.8)); perahu(b,12.5,13.5,1.9,6.5,'#2F8FC4',fn(np.array([12.5],np.float32),np.array([13.5],np.float32))[0]+.1); perahu(b,15.,20,1.7,6.2,'#F2B33D',fn(np.array([15.],np.float32),np.array([20.],np.float32))[0]+.1); b.ob('r')
    L=lib(('mid','far','bush'),palms=4); r=np.random.default_rng(7); P=np.array([(sh(y)+r.uniform(27,48),y) for y in np.linspace(2,250,64)]); put('pl',L['palm'],P,r.uniform(1.15,1.75,64),fn); P=np.array([(sh(y)+r.uniform(40,100),y) for y in r.uniform(0,300,900)]); put('md',L['mid'],P,r.uniform(1.,1.9,900),fn); P=np.array([(sh(y)+r.uniform(31,40),y) for y in r.uniform(-6,200,520)]); put('bu',L['bush'],P,r.uniform(1.,1.9,520),fn)
    P=np.array([(sh(y)+r.uniform(25,34),y) for y in r.uniform(-14,60,2600)]); put('gr',L['grass'],P,1.2,fn)
    isl=lambda X,Y:np.maximum(-4,26*np.clip(1-np.hypot((X+165)/62,(Y-420)/40),0,1)**.8*(1+.2*land.noise(X,Y,.03,3,seed=6))-1.2); terrain('is',-250,-80,360,480,isl,groundmat('gi','#2F6F48','#5E9F4C','#D9C79A',scale=.05),90,70); P=np.c_[r.uniform(-222,-108,1500),r.uniform(384,456,1500)]; z=isl(P[:,0].astype(np.float32),P[:,1].astype(np.float32)); put('it',L['far'],P[z>1.5],r.uniform(1.6,2.8,(z>1.5).sum()),isl)
    hill=lambda X,Y:np.clip((Y-240)/420,0,1)*150*(.6+.6*land.noise(X,Y,.006,4,seed=9,kind='ridge'))*np.clip((X+40)/260,0,1)-2; terrain('hl',-60,900,240,1000,hill,groundmat('gh','#2F6F48','#4E9450','#8CC05E',scale=.02),200,160); P=np.c_[r.uniform(-20,880,9000),r.uniform(250,900,9000)]; put('ht',L['far'],P,r.uniform(2.5,4.4,9000),hill)
    return finish(P_('pantai'),1.12,haze=('#BDE0F5',60,1500,.72,.7),edge=.18,glow=(.0,.0,.42,'#FFEBC2',.55),flare=1.)
@scene
def masjid_(W,H,q):
    frame(W,H,q,(-10,-126,2.6),(1.,0,24.),25,(-.72,-.36,.56),4.8,amb=1.05); backdrop([('r2',-.1,1.,1.2,.5),('t1',.46,1.,.66,.08),('b3',-.24,1.,.60,.2)],seed=21,sun=(.02,.02),wisps=.65)
    b=B(); masjid(b); minaret(b,-58,42); b.box((0,-88,-.06),(30,92,.1),paving(wet=1.,sx=2.4,sy=2.4)); b.box((0,-46,-.05),(120,16,.1),paving(wet=1.,sx=2.4,sy=2.4)); st=flat('curb','#E9E2D4',.7); [b.box((s*15.4,-92,.2),(.8,80,.5),st) for s in (-1,1)]; [lamp(b,s*17.5,y,6.5) for s in (-1,1) for y in (-60,-78,-96)]
    r=np.random.default_rng(8)
    for i in range(150): x=r.uniform(-330,330); y=r.uniform(70,330); (abs(x)>40 or y>90) and house(b,x,y,r.uniform(9,17),r.uniform(8,12),r.uniform(4,9),r.uniform(-.3,.3),('tile','tile2','zinc')[i%3],('#F3EBDD','#E8DCC8','#F7F2EA','#DCE7EA')[i%4],3.)
    b.box((62,-52,-.04),(42,34,.1),flat('asph','#8C9299',.8)); [b.box((45+i*5,-60+14*j,.03),(.18,6,.02),flat('ln','#FFFFFF')) for i in range(8) for j in range(2)]; [car(b,47.5+5*i,-60+14*j,0,math.pi/2,c) for i,j,c in ((0,0,'#D9483B'),(1,0,'#F4F6F8'),(3,0,'#2F6FB0'),(4,1,'#F2B33D'),(6,1,'#F4F6F8'),(2,1,'#39424E'))]; b.ob('m')
    hf=lambda X,Y:np.zeros_like(X)-.12+np.clip((Y-420)/900,0,1)*170*(.5+.7*land.noise(X,Y,.004,5,seed=6,kind='ridge')); terrain('g',-1500,1500,-140,1700,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A',scale=.05),300,300)
    L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=3); keep=lambda x,y:~((np.abs(x)<15.9)&(y<-42))&~((np.abs(x)<61)&(y>-54)&(y<40))&~((x>40)&(x<84)&(y>-70)&(y<-34)); meadow(L,hf,2.4,120,80000,1600,keep=keep,h=1.25)
    P=np.array([(s*(21+r.uniform(-1,1)),y) for s in (-1,1) for y in (-104,-92,-80,-68,-57)]+[(-48,-40),(-66,-30),(-74,-8),(70,-20),(58,-28),(-84,-44),(-72,-58)]); put('tr',L['hero'],P,r.uniform(1.15,1.7,len(P)),hf); P=np.c_[np.repeat([-17.2,17.2],70),np.tile(np.linspace(-126,-56,70),2)]; put('hd',L['bush'],P,.85,.1)
    P=np.c_[r.uniform(-300,300,1100),r.uniform(48,340,1100)]; put('md',L['mid'],P,r.uniform(1.6,2.9,1100),hf); P=np.c_[r.uniform(-1300,1300,9000),r.uniform(420,1500,9000)]; put('ff',L['far'],P,r.uniform(3.5,6.,9000),hf); put('pl',L['palm'],[(-34,-52),(34,-50),(-96,-20),(90,-30)],[1.9,1.9,2.2,2.2],hf)
    return finish(P_('masjid'),1.10,haze=('#B4D8F2',130,1500,.76,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)

@scene
def ombak_(W,H,q):
    frame(W,H,q,(-5.6,-6.4,1.15),(-.35,11.5,2.75),25,(.42,.62,.60),5.,amb=1.12); backdrop([('r2',-.1,1.,1.2,.45),('t4',-.10,1.,.52,.08),('b1',.36,1.,.50,.25)],seed=23,sun=(.62,.02),wisps=.65)
    ny,ns=300,96; ys=np.linspace(-16,70,ny); P=[];A=[];Fo=[]; rs=np.random.default_rng(3); lip=[]
    for y in ys:
        e=float(land.smooth(-14,8,np.array(y))); Hh=2.55*(.62+.38*e)*(1-.30*float(land.smooth(26,70,np.array(y))))+.05*math.sin(y*.7); ph=math.radians(62+58*float(land.smooth(-12,6,np.array(y)))+104*float(land.smooth(4,17,np.array(y)))+4*math.sin(y*.9)+3*math.sin(y*2.3)); row=[];a=[];f=[]
        cx,cz=0.,Hh*1.02-.20; R0=Hh*1.12
        for i in range(ns):
            u=i/(ns-1)
            if u<.30: q_=u/.30; x=cx-130*(1-q_)**5; z=mixf_(.0,cz-R0*.98,q_**2.4)-.06*math.sin(q_*math.pi); f_=0.; d=0.
            else: q_=(u-.30)/.70; an=-math.pi/2+ph*q_; r=R0*(1-.12*q_**2); x=cx+r*math.cos(an)*1.04-(.35*Hh*q_**3 if ph>2 else 0); z=cz+r*math.sin(an)*.98; d=min(1,q_*1.02); f_=np.clip((q_-.965)/.035,0,1)*(ph>1.75)
            row.append((x,y,z)); a.append(d); f.append(f_)
        P.append(row); A.append(a); Fo.append(f); lip.append((row[-1],ph,Hh,y))
    P=np.array(P); bk=[]
    for j,y in enumerate(ys):
        k0=int(ns*.80); row=[]; tp=P[j]; m=int(np.argmax(tp[:,2])); sx,sz=tp[m,0],tp[m,2]
        for i in range(40): v=i/39; row.append((sx-.10+.10*v+13*v**1.25,y,(sz+.10)*(1-land.smooth(0,.62,np.array(v)))-.02))
        bk.append(row)
    def wm(g):
        d=g.attr('up',out=2); s=g.attr('uvw',out=1); st=g.noise(g.scale(s,(1.,.16,1.)),2.6,5,.62); fine=g.noise(g.scale(s,(1.,.35,1.)),9.,4,.6); c=g.ramp(d,[(0,'#063A78'),(.22,'#085C9C'),(.48,'#0E92B8'),(.74,'#35C6CC'),(.93,'#9CF0E2'),(1,'#E8FFF8')]); c=g.mixc(g.maprange(st,.42,.66,0,.55),c,g.ramp(d,[(0,'#126FB0'),(.5,'#3FBFD0'),(1,'#D8FFF4')]))
        N=g.bump(g.math('ADD',st,g.math('MULTIPLY',fine,.30)),.55,.16); lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); g.set(lw,'Normal',N); k_=g.maprange(g.math('POWER',lw.outputs['Facing'],2.4),0,.9,.07,.62)
        tr=g.node('ShaderNodeBsdfTranslucent',{'Color':c}); df=g.node('ShaderNodeBsdfDiffuse',{'Color':c}); em=g.node('ShaderNodeEmission',{0:c,1:g.maprange(d,0,1,.05,.26)}); m=g.node('ShaderNodeAddShader',{0:g.node('ShaderNodeMixShader',{0:.6,1:df,2:tr}),1:em}); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.05,'Normal':N}); m=g.node('ShaderNodeMixShader',{0:k_,1:m,2:gl})
        fo=g.attr('foam',out=2); vein=g.math('ABSOLUTE',g.math('SUBTRACT',g.noise(g.scale(s,(1.,.22,1.)),3.4,5,.68,.6),.5)); fk=g.math('MAXIMUM',g.maprange(vein,.0,.022,.55,0),g.maprange(g.math('ADD',fo,g.math('MULTIPLY',g.math('SUBTRACT',fine,.5),.9)),.40,.60)); g.out(g.node('ShaderNodeMixShader',{0:fk,1:m,2:g.bsdf('#F8FDFF',.6,emit='#DDF2FF',estr=.15)}))
    M_=mat('wave',wm); V=P.reshape(-1,3); i=np.arange(ny*ns).reshape(ny,ns); F_=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); L_=np.linspace(0,9,ns); uv=np.stack([np.repeat(ys[:,None],ns,1),np.repeat(L_[None],ny,0),np.zeros((ny,ns))],-1).reshape(-1,3); mesh('wave',V,F_,M_,smooth=True,attrs={'up':np.array(A).ravel(),'foam':np.array(Fo).ravel(),'uvw':uv})
    bk=np.array(bk); n2=bk.shape[1]; i=np.arange(ny*n2).reshape(ny,n2); F2=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); u2=np.stack([bk[...,1],np.repeat(np.linspace(9,14,n2)[None],ny,0),bk[...,2]*0],-1).reshape(-1,3); mesh('back',bk.reshape(-1,3),F2,M_,smooth=True,attrs={'up':np.repeat(np.linspace(.85,0,n2)[None],ny,0).ravel(),'foam':np.repeat((np.linspace(1,0,n2)**7*.5)[None],ny,0).ravel(),'uvw':u2})
    w=watermat('sea','#0A4C93','#1E8CC4',.05,.40,.07,.66,fade=120.,calm=.4); water(-.02,-1500,-129.,-200,3000,w,nx=121); water(-.02,12.6,1500,-200,3000,w); water(-.02,-130,13,69.5,3000,w); water(-.02,-130,13,-200,-15.7,w)
    pts=[];rr=[]
    for (x,y,z),ph,Hh,_ in lip:
        k_=float(land.smooth(1.9,3.6,np.array(ph))); far=float(land.smooth(15,26,np.array(y)))
        m=int(26*k_+(6 if ph>1.75 else 0)); pts.append(np.c_[rs.normal(x-.02,.04+.05*k_,m),rs.normal(y,.18,m),rs.normal(z,.05,m)]); rr.append(rs.gamma(1.5,.007,m)+.003)
        if ph>3.2: im=int(60+150*far); pts.append(np.c_[rs.normal(x-.30,.45+.7*far,im),rs.normal(y,.2,im),np.abs(rs.normal(0,.20+.75*far,im))]); rr.append(rs.gamma(1.7,.012+.030*far,im)+.005)
        if far>.4: im=int(120*far); pts.append(np.c_[rs.normal(x+.6,1.1,im),rs.normal(y,.2,im),np.abs(rs.normal(1.2,1.0,im))]); rr.append(rs.gamma(1.8,.045,im)+.01)
        cr=int(5+5*k_); pts.append(np.c_[rs.normal(.30,.40,cr),rs.normal(y,.2,cr),Hh*2.10+np.abs(rs.normal(0,.20,cr))]); rr.append(rs.gamma(1.2,.005,cr)+.002)
    pts=np.concatenate(pts); rr=np.concatenate(rr); K_=pts[:,2]>-.05; spheres('foam',pts[K_],rr[K_],mat('foam',lambda g:g.out(g.bsdf('#FBFEFF',.5,emit='#E4F4FF',estr=.18))))
    # a surfer, small, inside the light
    b=B(); sk=flat('skin','#B9774E',.55); sh_=flat('short','#E4483A',.6); hr=flat('hair','#2A2426',.6); bd=flat('board','#FFF3D6',.25,.03,spec=.6); o=Vector((.30,7.6,.50)); s=1.25
    fw=Vector((-.42,-.90,0)).normalized(); sd=Vector((-fw.y,fw.x,0)); q_=lambda f_,s_,u_:o+(fw*f_+sd*s_+Vector((0,0,u_+.10*f_)))*s
    b.grid([[q_(1.02*t,.27*f*max(0,1-abs(t)**2.4)**.6,.0+.16*max(0,t)**3+.02*e) for t in [-1+i/14 for i in range(29)]] for f,e in ((-1,0),(-.6,1.4),(0,1.9),(.6,1.4),(1,0))],bd,True)
    J=dict(bf=q_(-.46,.02,.08),ff_=q_(.44,-.02,.08),bk_=q_(-.40,.26,.38),fk=q_(.46,.24,.42),hp=q_(-.10,.02,.50),ch=q_(.06,.20,.92),nk=q_(.12,.25,1.08),hd=q_(.17,.29,1.24)); limb=lambda pts_,r0,r1,m:b.tube(pts_,lambda t:r0+(r1-r0)*t,m,10)
    limb([J['bf'],J['bk_']],.055,.075,sk); limb([J['bk_'],J['hp']],.075,.105,sh_); limb([J['ff_'],J['fk']],.055,.075,sk); limb([J['fk'],J['hp']],.075,.105,sh_); limb([J['hp']-Vector((0,0,.05)),J['hp'].lerp(J['ch'],.35)],.125,.125,sh_); limb([J['hp'].lerp(J['ch'],.25),J['ch'],J['nk']],.125,.13,sk); [b.lathe([(math.sin(math.pi*j/8)*r_,-math.cos(math.pi*j/8)*r_) for j in range(9)],tuple(p),m,12) for p,r_,m in ((J['ch']+sd*.05,.145,sk),(J['ch']-sd*.05,.145,sk),(J['hp'],.13,sh_),(J['bk_'],.078,sk),(J['fk'],.078,sk))]
    limb([J['ch']+Vector((0,0,.10)),q_(.44,.30,.98),q_(.78,.16,1.10)],.052,.032,sk); limb([J['ch']+Vector((0,0,.10)),q_(-.30,.36,1.04),q_(-.62,.30,1.28)],.052,.032,sk); b.lathe([(math.sin(math.pi*j/8)*.105,-math.cos(math.pi*j/8)*.125) for j in range(9)],tuple(J['hd']),sk,14); b.lathe([(math.sin(math.pi*j/8)*.116,-math.cos(math.pi*j/8)*.128) for j in range(3,9)],tuple(J['hd']-fw*.03+Vector((0,0,.025))),hr,14); b.ob('surfer')
    isl=lambda X,Y:np.maximum(-4,22*np.clip(1-np.hypot((X+190)/120,(Y-560)/60),0,1)**.7*(1+.3*land.noise(X,Y,.03,3,seed=6))-1.2); oi=terrain('is',-340,-40,480,640,isl,groundmat('gi','#2F6F48','#5E9F4C','#E9D6A6',scale=.05),110,70); L=lib(('far',),False,False,palms=3); P=np.c_[rs.uniform(-300,-80,2600),rs.uniform(505,615,2600)]; z=isl(P[:,0].astype(np.float32),P[:,1].astype(np.float32)); put('it',L['far'],P[z>1.2],rs.uniform(1.5,2.6,(z>1.2).sum()),isl); P=P[(z>.4)&(z<5)][:150]; put('ip',L['palm'],P,rs.uniform(1.6,2.4,len(P)),isl)
    for ob in bpy.data.objects:
        if ob.name.split('.')[0] in ('is','it','ip'): ob.visible_glossy=False
    o_=finish(P_('ombak'),1.0,haze=('#CBE6F6',90,1500,.70,.7),edge=.10,glow=(.62,.0,.40,'#FFF1CF',.42),flare=0.,bloom=.34); return mist(o_,[(.47,.60,.10,.10,.30)])
def mixf_(a,b,t): return a+(b-a)*t
@scene
def nurbaya_(W,H,q):
    frame(W,H,q,(-46,-74,5.),(3.,6,12.6),25,(-.62,.40,.36),2.9,'#FFB37E',.95,'dusk'); backdrop([('r1',-.05,1.,1.1,.35),('t1',-.10,1.,.62,.04),('b2',.46,1.,.60,.12)],seed=6,sun=(.30,.60),wisps=.7)
    b=B(); con=flat('con','#E9DFD2',.7,.05); und=flat('und','#E2AA45',.6,.06); red=flat('red','#C2453A',.45,.05); dz=lambda x:16.4-(x/62)**2*3.2; xs=np.linspace(-150,150,121)
    for y0,y1,z0,z1,m in ((4,15,0,0,flat('asph','#6E737F',.8)),): b.grid([[ (x,y,dz(x)+.02) for x in xs] for y in (4.6,14.4)],m,True)
    prof=[(3.6,1.1),(3.6,-.1),(4.6,-.9),(6.0,-1.9),(13.,-1.9),(14.4,-.9),(15.4,-.1),(15.4,1.1)]; hv=lambda x:.9*max(0,1-min(abs(x-24),abs(x+24))/20)
    b.grid([[ (x,y,dz(x)+z-(hv(x) if z<-1 else 0)) for x in xs] for y,z in prof[:3]],con,True,flip=True); b.grid([[ (x,y,dz(x)+z-(hv(x) if z<-1 else 0)) for x in xs] for y,z in prof[2:6]],und,True,flip=True)
    for y in (3.9,15.1):
        for h in (1.35,1.85): b.tube([(x,y,dz(x)+h) for x in xs],.09,red,6)
        [b.cyl((x,y,dz(x)+.9),(x,y,dz(x)+1.9),.07,.07,red,6) for x in np.arange(-150,150,2.)]
    for px in (-72,-24,24,72): b.box((px,9.5,dz(px)/2-1.8),(3.6,8.4,dz(px)-1.6),con); b.box((px,9.5,.4),(6.6,12.,1.6),con)
    gl=mat('globed',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#FFE2A8',1:7.}))); ir=flat('irond','#4A5AA0',.4,.05,metal=.3)
    for i,x in enumerate(np.arange(-92,93,13.)):
        for y in (4.0,15.0): z=dz(x)+1; b.cyl((x,y,z),(x,y,z+6.2),.13,.09,ir,8); b.tube([(x-1.1,y,z+5.6),(x-.6,y,z+6.2),(x,y,z+6.3),(x+.6,y,z+6.2),(x+1.1,y,z+5.6)],.07,ir,6); [b.lathe([(math.sin(math.pi*j/8)*.46,-math.cos(math.pi*j/8)*.46) for j in range(9)],(x+s*1.1,y,z+5.3),gl,12) for s in (-1,1)]
    [car(b,x,y,dz(x)+.05,r,c) for x,y,r,c in ((-40,7,0,'#D9483B'),(-8,7.2,0,'#F4F6F8'),(16,12,math.pi,'#F2B33D'),(44,12,math.pi,'#2F6FB0'))]
    ferry(b,-31,-24,.12,25,2,z=0.); ferry(b,16,-7,-.10,27,2,'#FBFAF7','#2C6FB0'); ferry(b,52,-9,.05,20,1,'#F7F6F2','#2A8C7A'); ferry(b,-70,24,.0,22,1,'#F7F6F2','#D98B3A'); perahu(b,2,-37,.5,7,'#E8543F'); perahu(b,-12,-48,-.25,6.6,'#F2B33D'); perahu(b,34,-30,.9,6.4,'#2F8FC4')
    b.box((0,44,.2),(420,26,2.6),flat('quay','#B7A999',.8)); r=np.random.default_rng(5); wl=mat('hwn',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#FFC873',1:3.2})))
    hf=lambda X,Y:np.where(Y<54,-3,0)+np.clip((Y-60)/170,0,1)**.8*62*np.clip(.55+(X+30)/190,.16,1.)*(1+.2*land.noise(X,Y,.012,4,seed=8)); terrain('g',-420,460,54,460,hf,groundmat('gm','#2F6B45','#5E9A48','#93B456'),200,160)
    for i in range(130):
        x=r.uniform(-190,210); y=36+r.random()**1.6*86 if i>34 else 37.5; x=x if i>34 else -170+i*10.6; z=float(hf(np.array([x],np.float32),np.array([y],np.float32))[0]) if y>54 else 1.4; h=r.uniform(4.5,8.5); w=r.uniform(7,10); house(b,x,y,w,8,h,0 if i<35 else r.uniform(-.25,.25),('tile','tile2','zinc')[i%3],('#F3E3CC','#E6C9A8','#DDE3E8','#F0D3B4','#CFE0DA')[i%5],2.6,z)
        for j in range(int(w//2)): (r.random()<.62) and b.box((x-w/2+1+j*2,y-4.12,z+h*.55),(.8,.06,1.),wl)
    b.ob('n'); water(0,-420,460,-160,60,watermat('river','#16386E','#5C78A8',.07,.75,.035,1.05,fade=160.,calm=.3)); L=lib(('mid','far','bush'),True,False,palms=3); P=np.c_[r.uniform(-400,440,7000),r.uniform(66,420,7000)]; P=P[(P[:,1]>150)|(r.random(7000)<.34)]; put('ff',L['far'],P,r.uniform(1.6,2.9,len(P)),hf); P=np.c_[r.uniform(-160,190,90),r.uniform(33,36,90)]; put('md',L['mid'],P,r.uniform(.9,1.4,90),1.4); put('pl',L['palm'],[(-60,34),(-30,35),(62,34),(88,35)],[1.7,1.9,1.8,1.9],1.4)
    return finish(P_('nurbaya'),1.42,haze=('#F3B7A6',90,900,.62,.7),edge=.22,glow=(.30,.60,.50,'#FFC98F',.42),flare=0.,bloom=.60,sat=1.22)
@scene
def kelok_(W,H,q):
    def hf(X,Y): c=22*np.sin(Y*.011+.6); d=np.abs(X-c); n=land.noise(X,Y,.012,5,seed=5,kind='ridge'); return np.clip((d-112)/110,0,1)**.80*170*(.62+.55*n)*(1+np.clip(Y/600,0,.7))+np.clip((d-34)/78,0,1)**1.5*13+land.noise(X,Y,.02,3,seed=2)*3+np.clip(Y/900,0,1)*46
    frame(W,H,q,(-34,-268,158),(2,60,33),27,(-.66,-.36,.62),5.0,amb=1.1); backdrop([('r1',-.05,1.,1.1,.45),('b1',.06,1.,.52,.12),('b3',.50,1.,.52,.14)],seed=29,sun=(.05,.02),wisps=.6)
    ctl=[(-260,-190,17),(-170,-132,19),(-84,-96,22),(0,-80,25),(70,-62,28),(104,-22,31),(90,22,34),(36,40,37),(-34,42,40),(-86,62,43),(-100,106,46),(-66,140,49),(4,146,52),(72,158,55),(106,196,58),(92,240,61),(34,258,64),(-34,266,67),(-84,300,70),(-88,352,73),(-40,400,77),(30,430,82)]
    C_=np.array(ctl,float); path=[]
    for i in range(1,len(C_)-2):
        for t in np.linspace(0,1,16,endpoint=False): p0,p1,p2,p3=C_[i-1:i+3]; path.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    P=np.array(path); T=np.gradient(P,axis=0); T[:,2]=0; T/=np.linalg.norm(T,axis=1)[:,None]; N_=np.stack([T[:,1],-T[:,0],T[:,2]*0],1); b=B(); con=flat('con','#F1EDE4',.65,.05); asp=flat('asph','#747B86',.8,.05); red=flat('red','#C2453A',.45,.05); at=lambda o,z:[tuple(p+n*o+np.array([0,0,z])) for p,n in zip(P,N_)]
    b.grid([at(-5.2,0),at(5.2,0)],asp,True,flip=False); [b.grid([at(a,za),at(c_,zc_)],con,True) for a,za,c_,zc_ in ((-5.2,0,-5.2,1.1),(-5.2,1.1,-5.8,1.1),(-5.8,1.1,-5.8,-1.6),(-5.8,-1.6,5.8,-1.6),(5.8,-1.6,5.8,1.1),(5.8,1.1,5.2,1.1),(5.2,1.1,5.2,0))]; [b.tube(at(s*5.5,1.7),.16,red,5) for s in (-1,1)]; ln=flat('ln','#FFFFFF',.6)
    for i in range(0,len(P)-1,2): a,c_=P[i],P[i+1]; n=N_[i]; b.add([tuple(a-n*.14+[0,0,.04]),tuple(c_-n*.14+[0,0,.04]),tuple(c_+n*.14+[0,0,.04]),tuple(a+n*.14+[0,0,.04])],[(0,1,2,3)],ln)
    for i in range(4,len(P)-2,11):
        g=float(hf(np.array([P[i,0]],np.float32),np.array([P[i,1]],np.float32))[0]); top=P[i,2]-1.6
        if top-g>5: R=math.atan2(T[i,1],T[i,0]); M=Matrix.Translation((P[i,0],P[i,1],0))@Matrix.Rotation(R,4,'Z'); b.box((0,0,(top+g)/2-2),(2.2,5.,top-g+4),con,M=M,taper=.86); b.box((0,0,top-.7),(2.6,9.6,1.5),con,M=M)
    # the arch under the first span
    i0,i1=18,46; A_=[P[i0]+(P[i1]-P[i0])*t+np.array([0,0,-25.5+22.5*math.sin(math.pi*t)**.8]) for t in np.linspace(0,1,25)]; [b.tube([tuple(p+N_[32]*o) for p in A_],1.25,con,8) for o in (-3.2,3.2)]
    for k_ in range(3,22,3): p=A_[k_]; j=int(np.argmin(np.hypot(P[:,0]-p[0],P[:,1]-p[1])[:90])); top=P[j,2]-1.6; top-p[2]>2 and b.box((p[0],p[1],(top+p[2])/2),(1.2,6.4,top-p[2]),con,M=None)
    for i,c_ in ((30,'#F2B33D'),(44,'#F4F6F8'),(52,'#D9483B'),(66,'#F4F6F8'),(88,'#2F6FB0'),(104,'#D9483B'),(126,'#F4F6F8'),(150,'#F2B33D'),(178,'#D9483B')): p=P[i]; car(b,p[0]+N_[i,0]*2.4,p[1]+N_[i,1]*2.4,p[2]+.05,math.atan2(T[i,1],T[i,0]),c_)
    b.ob('road'); X,Y=np.meshgrid(np.linspace(-520,520,700,dtype=np.float32),np.linspace(-260,1100,900,dtype=np.float32)); F_=Field(-520,520,-260,1100,hf(X,Y)); terrain('g',-520,520,-260,1100,F_,groundmat('gm','#2C6A44','#5B9C4A','#A9CC60',rock='#A79F92',scale=.03),520,640)
    st=[(22*math.sin(y*.011+.6)+4*math.sin(y*.05),y) for y in np.linspace(-260,700,130)]; b=B(); b.grid([[(x+s*8,y,float(F_(np.array([x],np.float32),np.array([y],np.float32))[0])+1.1) for x,y in st] for s in (-1,1)],watermat('stream','#2A7FA8','#7FD0DA',.10,1.2,.05,.8),True,flip=False); b.ob('st')
    L=lib(('mid','far','bush'),True,False); r=np.random.default_rng(4); Q=np.c_[r.uniform(-510,510,38000),r.uniform(-250,1050,38000)].astype(np.float32); dr=np.full(len(Q),1e9)
    for p in P[::3]: dr=np.minimum(dr,np.hypot(Q[:,0]-p[0],Q[:,1]-p[1])-np.where(True,0,0))
    z=F_(Q[:,0],Q[:,1]); zr=P[np.argmin(np.hypot(Q[:,None,0]-P[None,::6,0],Q[:,None,1]-P[None,::6,1]),1)*6,2] if len(Q)<40000 else 0; K_=((dr>10.5)|(z<zr-17))&(np.abs(Q[:,0]-22*np.sin(Q[:,1]*.011+.6))>8); near=np.hypot(Q[:,0]+34,Q[:,1]+268)<330; put('ff',L['far'],Q[K_&~near],r.uniform(2.,3.6,(K_&~near).sum()),F_); put('mm',L['mid'],Q[K_&near],r.uniform(1.8,3.,(K_&near).sum()),F_)
    return finish(P_('kelok'),1.16,haze=('#B4D8F2',260,1500,.78,.80),edge=.30,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)

def pool(L,r,P,s,fn=0.): put('rk%d'%r.integers(1e6),L,P,s,fn)
def rocks(name,P,R,m=None,seed=0): b=B(); [rock(b,x,y,z,r,seed+i,m) for i,((x,y,z),r) in enumerate(zip(P,R))]; b.ob(name)
def cliffmat(name='cliff',c='#7C766E',moss='#5F8F45'):
    def f(g): p=g.pos(); q=g.scale(p,(1.,1.,.45)); n=g.noise(q,.55,7,.66); v=g.voronoi(g.scale(p,(.8,.8,.30)),.55); nz=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; col=g.ramp(n,[(.28,shade(c,.52)),(.52,c),(.74,shade(c,1.38))]); col=g.mixc(g.maprange(g.math('ADD',nz,g.math('SUBTRACT',g.noise(p,.35,5,.6),.42)),.34,.62,0,.85),col,g.mixc(n,shade(moss,.7),shade(moss,1.25))); g.out(g.bsdf(col,.8,spec=.25,normal=g.bump(g.math('ADD',n,g.math('MULTIPLY',v,.5)),1.,.55)))
    return mat(name,f)
@scene
def waterfall_(W,H,q):
    frame(W,H,q,(-3.2,-25,3.1),(.4,16,10.2),24,(-.58,-.40,.70),5.2,amb=1.15); backdrop([('t4',.30,1.,.5,.10),('p2',.0,.62,.3,.15,.7)],seed=31,sun=(.02,.02),wisps=.5)
    n=lambda a,b_,f,s_,o=5:land.noise(np.float32(a),np.float32(b_),f,o,seed=s_); xs=np.linspace(-46,46,260); zs=np.linspace(-2,27,150); X,Z=np.meshgrid(xs,zs); Y=17+.0125*X*X*-1*.55+3.4*n(X,Z*.55,.10,3)+1.3*n(X,Z*.35,.34,4)+Z*.16+5.*np.exp(-(X/2.7)**2)*np.clip(Z/8,0,1)
    Y+=np.where(Z>22,(Z-22)**1.5*1.1,0); V=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(X.size).reshape(X.shape); F_=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); mesh('cl',V,F_,cliffmat(),smooth=True)
    def wf(g): s_=g.attr('uvw',out=1); a=g.noise(g.scale(s_,(1.,.07,1.)),3.2,5,.62); b2=g.noise(g.scale(s_,(1.,.05,1.)),11.,3,.6); k_=g.math('ADD',g.math('MULTIPLY',a,.7),g.math('MULTIPLY',b2,.3)); e=g.attr('foam',out=2); al=g.maprange(g.math('ADD',k_,g.math('MULTIPLY',e,-.42)),.27,.42); c=g.ramp(k_,[(.36,'#8CC6E8'),(.50,'#DFF3FD'),(.62,'#FFFFFF')]); m=g.node('ShaderNodeAddShader',{0:g.node('ShaderNodeBsdfDiffuse',{'Color':c}),1:g.node('ShaderNodeEmission',{0:c,1:.34})}); g.out(g.node('ShaderNodeMixShader',{0:al,1:g.node('ShaderNodeBsdfTransparent'),2:m}))
    WF=mat('wfall',wf)
    for x0,w_,z1,z0_,off,sd_ in ((.0,2.5,22.6,.2,-.75,0),(-.5,1.3,20.,.2,-1.25,3),(5.6,.65,19.,.4,-.6,5)):
        a=np.linspace(-1,1,40); t=np.linspace(0,1,70); T_,A_=np.meshgrid(t,a,indexing='ij'); zz=z1+(z0_-z1)*T_; xx=x0+A_*w_*(.62+.55*T_)+.15*np.sin(T_*7+sd_); yy=np.interp(zz,zs,Y[:,int(np.argmin(abs(xs-x0)))])*0+(17+3.4*n(x0,zz*.55,.10,3)*.5+zz*.16*.4+off-1.8*T_**.6+(3.2 if sd_<5 else 1.2)*np.clip((zz-15)/8,0,1)**2); V=np.stack([xx,yy,zz],-1).reshape(-1,3); i=np.arange(T_.size).reshape(T_.shape); mesh('wf%d'%sd_,V,np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),WF,smooth=True,attrs={'uvw':np.stack([xx+sd_*9,z1-zz,zz*0],-1).reshape(-1,3),'foam':np.abs(A_.ravel())**5})
    fo=lambda X,Y:np.exp(-((X-.0)**2/20+(Y-14)**2/13))*1.15+np.exp(-((X-5.6)**2/2.5+(Y-15)**2/2))*.7; water(0,-60,60,-34,30,watermat('pool','#0E5F83','#3FBFC4',.10,1.25,.04,.86,foam=.8,fade=60.,calm=.5),lambda X,Y:np.clip(1.15-np.hypot(X/19,(Y-2)/17),0,1)**.7,fo,121,121)
    bank=lambda X,Y:np.maximum(-1.2,(np.hypot((X+.5)/15.5,(Y+1)/19.5)-1)*7.5+.9*land.noise(X,Y,.16,4,seed=7))*np.where(Y>13,.35,1)-np.where((np.abs(X)<9)&(Y<-12),1.0,0); terrain('bk',-60,60,-34,24,bank,groundmat('gb','#2F6B3C','#69A344','#B9D464',rock='#8C867C',scale=.2),240,150); r=np.random.default_rng(6)
    P=[];R_=[]
    for k_ in range(120): a=r.uniform(0,TAU); q_=r.uniform(.86,1.12); x,y=-.5+15.5*q_*math.cos(a),-1+19.5*q_*math.sin(a); (y<12.5) and (P.append((x,y,.05)),R_.append(r.gamma(3,.24)+.15))
    P+=[(-6.4,9.4,.2),(6.9,10.6,.2),(-3.7,11.9,.1),(3.8,12.3,.1),(9.4,5.,.1),(-9.8,3.2,.1),(-6.,-14.5,.0),(5.6,-15.2,.0),(8.6,-11.,.1)]; R_+=[2.0,1.8,1.1,1.2,1.5,1.7,1.2,.9,1.6]; rocks('rk',P,R_,rockmat('wr','#7F7A73'))
    L=lib(('hero','mid','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=3); top=np.c_[r.uniform(-46,46,150),r.uniform(26,48,150)]; put('tt',L['mid'],top,r.uniform(1.5,2.6,150),21.5+0*top[:,1] if False else 21.); put('th',L['hero'],[(-14,4),(-18,-3),(16,3),(19,-4),(-22,8),(23,8)],[1.7,1.9,1.6,1.9,2.,2.],1.6); P=np.c_[r.uniform(-34,34,420),r.uniform(-26,16,420)]; z=bank(P[:,0].astype(np.float32),P[:,1].astype(np.float32)); K_=z>.7; put('bu',L['bush'],P[K_],r.uniform(.7,1.5,K_.sum()),bank); P=np.c_[r.uniform(-36,36,9000),r.uniform(-30,16,9000)]; z=bank(P[:,0].astype(np.float32),P[:,1].astype(np.float32)); K_=z>.45; put('gr',L['grass'],P[K_],r.uniform(.9,1.6,K_.sum()),bank)
    cl=np.c_[r.uniform(-38,38,520),r.uniform(3,21,520)]; cl=cl[np.abs(cl[:,0])>3.6]; yy=np.array([np.interp(zq,zs,Y[:,int(np.argmin(abs(xs-xq)))]) for xq,zq in cl]); put('cv',L['bush'],np.c_[cl[:,0],yy-.15,cl[:,1]],r.uniform(.5,1.25,len(cl)))
    o=finish(P_('waterfall'),1.16,haze=('#CDE6F4',24,95,.42,.8),edge=.16,glow=(.0,.0,.46,'#FFEFC8',.52),flare=.8); return mist(o,[(.505,.735,.13,.085,.62),(.50,.68,.24,.10,.22)])
@scene
def cave_(W,H,q):
    frame(W,H,q,(-.9,-10.5,1.6),(.45,10,3.3),20,(-.46,.52,.60),7.,amb=1.7); backdrop([('t2',.24,1.,.46,.08),('r1',-.1,1.,1.1,.4)],seed=37,sun=(.42,.10),wisps=.6)
    nt,na=90,150; P=[]
    for j in range(nt):
        t=j/(nt-1); y=-19+27*t; ax=7.4-1.5*t; az=5.8-.3*t+.5*math.sin(t*5); a=np.linspace(0,TAU,na); rr=1+.16*land.noise(np.float32(np.cos(a)*2.),np.float32(np.sin(a)*2.+y*.24),1.1,5,seed=3)+.09*land.noise(np.float32(np.cos(a)*5),np.float32(np.sin(a)*5+y*.6),1.3,4,seed=4); x=ax*np.cos(a)*rr; z=1.9+az*np.sin(a)*rr; z=np.where(z<0,np.maximum(z*.12,-.25)+.10*land.noise(np.float32(x),np.float32(x*0+y),.5,4,seed=9),z); P.append(np.c_[x,np.full(na,y),z])
    P=np.array(P); i=np.arange(nt*na).reshape(nt,na); mesh('cave',P.reshape(-1,3),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),cliffmat('cavem','#7A6E68','#54763F'),smooth=True); b=B(); r=np.random.default_rng(8); cm=cliffmat('stal','#9A8A7E','#6C7C4C')
    for k_ in range(46): x,y=r.uniform(-5.6,5.6),r.uniform(-11,7.5); h=r.uniform(.5,2.5); zt=1.9+(5.8-.3*((y+19)/27))*math.sqrt(max(.02,1-(x/(7.4-1.5*(y+19)/27))**2))*.98; b.cyl((x,y,zt+.4),(x+r.uniform(-.1,.1),y,zt-h),r.uniform(.14,.42),.02,cm,8)
    for k_ in range(16): x=r.choice((-1,1))*r.uniform(2.9,5.2); y=r.uniform(-10,6); b.cyl((x,y,-.1),(x,y,r.uniform(.5,1.7)),r.uniform(.22,.5),.05,cm,8)
    b.ob('st'); water(.12,-8,8,-22,9,watermat('cw','#0F4F62','#2FA3A6',.05,1.6,.03,1.,fade=30.,calm=.6)); hf=lambda X,Y:np.clip((Y-8)/90,0,1)**1.3*11+land.noise(X,Y,.05,4,seed=5)*1.2-.1; terrain('g',-120,120,7.6,220,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),160,160); L=lib(('hero','mid','bush'),palms=3); P=np.c_[r.uniform(-80,80,420),r.uniform(44,130,420)]; put('md',L['mid'],P,r.uniform(1.0,1.6,420),hf); put('th',L['hero'],[(-7.4,15),(8.2,17)],[1.15,1.2],hf); put('pl',L['palm'],[(3.2,19),(-2.8,22)],[1.1,1.2],hf); P=np.c_[r.uniform(-9,9,46),r.uniform(8.2,13,46)]; put('bu',L['bush'],P[np.abs(P[:,0])>1.6],.85,hf); P=np.c_[r.uniform(-9,9,2600),r.uniform(7.8,24,2600)]; put('gr',L['grass'],P,1.3,hf); put('fl',L['flowers'],P[:160],1.5,hf)
    o=finish(P_('cave'),2.15,haze=('#D6EEF6',20,120,.55,.8),edge=.20,glow=(.40,.24,.30,'#FFF3CE',.30),flare=0.,bloom=.5); return godrays(o,FX_mask(o,.72),(.36,.04),.62,.50)
def FX_mask(o,t): L_=o@np.array([.3,.6,.1],np.float32); return np.clip((L_-t)/(1-t),0,1)

@scene
def coast_(W,H,q):
    BL=[(-250,70,110,130,46),(205,190,105,92,58),(60,430,120,54,44),(-190,520,150,60,64),(300,620,190,70,86),(-20,760,130,40,40),(-420,380,130,90,70),(-30,250,30,18,9)]
    def fn(X,Y):
        n=land.noise(X,Y,.011,5,seed=4)*.34; Z=np.full_like(X,-22.)
        for x,y,a,b_,h in BL: r=np.hypot((X-x)/a,(Y-y)/b_)*(1+n); Z=np.maximum(Z,np.where(r<1,h*(1-r**2.0)**.85*np.clip((1-r)*3.4+.03,0,1)-.0,-9.*np.clip(r-1,0,3)-.10))
        return Z
    cx,cy=-86.,-34.; g0=47.; top=lambda X,Y:g0-.14*(Y-cy)-np.clip(np.hypot(X-cx,Y-cy)-2.7,0,None)*1.6+land.noise(X,Y,.12,3,seed=2)*.4-.04*(X-cx); frame(W,H,q,(cx,cy,g0+1.8),(cx+100,cy+240,g0-62),23,(-.68,.18,.62),4.9,amb=1.08); backdrop([('r1',-.05,1.,1.1,.45),('t2',.42,1.,.52,.10),('b1',-.18,1.,.56,.2)],seed=41,sun=(.04,.02),wisps=.65)
    X,Y=np.meshgrid(np.linspace(-620,620,1300,dtype=np.float32),np.linspace(-60,1000,1100,dtype=np.float32)); Z=fn(X,Y); F_=Field(-620,620,-60,1000,Z)
    def gm(g): p=g.pos(); z=g.sep(p)[2]; n=g.noise(p,.06,5,.6); c=g.ramp(n,[(.3,'#2F6F48'),(.5,'#5E9F4C'),(.72,'#A5CC62')]); s=g.ramp(g.noise(p,.3,3),[(.3,'#F3E2B8'),(.7,'#FFF6DC')]); g.out(g.bsdf(g.mixc(g.maprange(g.math('ADD',z,g.math('MULTIPLY',g.math('SUBTRACT',n,.5),3.)),2.2,3.6),s,c),.95,spec=.05))
    terrain('g',-620,620,-60,1000,F_,mat('coastg',gm),900,760); terrain('near',cx-34,cx+40,cy-8,cy+40,top,groundmat('gn','#3B7D3E','#7DBB49','#C3DC6A'),140,120); seascape(-620,620,-60,1000,F_,1100,'#0C59A8','#5FE0D4',1/10.,.16,.22,3.2,(0.,12.),far=9000)
    L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=4); r=np.random.default_rng(3); P=np.c_[r.uniform(-610,610,52000),r.uniform(-20,960,52000)].astype(np.float32); z=F_(P[:,0],P[:,1]); d=np.hypot(P[:,0]-cx,P[:,1]-cy); K_=(z>4.2)&(d>58); put('ff',L['far'],P[K_],r.uniform(1.8,3.2,K_.sum()),F_); K_=(z>1.2)&(z<4.)&(d>60); put('pl',L['palm'],P[K_][:520],r.uniform(1.2,1.9,min(520,K_.sum())),F_)
    b=B(); [perahu(b,x,y,a,12,c_) for x,y,a,c_ in ((34,150,.6,'#E8543F'),(70,168,.2,'#F2B33D'),(-4,196,1.2,'#F7F6F2'),(110,330,.4,'#2F8FC4'))]; ferry(b,-60,330,.5,30,1); b.ob('bt'); meadow(L,top,1.0,6,24000,520,h=.52); put('tr',L['hero'],[(cx-4.0,cy+4.6)],[1.0],top)
    return finish(P_('coast'),1.10,haze=('#BFE0F5',160,1900,.78,.72),edge=.14,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)
@scene
def island_(W,H,q):
    fn=lambda X,Y:np.maximum(np.where(np.hypot(X/44,(Y-66)/24)*(1+.22*land.noise(X,Y,.05,4,seed=3))<1,7.5*(1-np.minimum(1,np.hypot(X/44,(Y-66)/24)*(1+.22*land.noise(X,Y,.05,4,seed=3))))**.62-.25,-4.2*np.clip(np.hypot(X/44,(Y-66)/24)*(1+.22*land.noise(X,Y,.05,4,seed=3))-1,0,1.6)-.25),-9.)
    frame(W,H,q,(-11,-13,4.2),(1.5,60,4.0),25,(-.66,.24,.62),4.9,amb=1.08); backdrop([('r2',-.05,1.,1.1,.45),('t5',.36,1.,.60,.08),('b2',-.24,1.,.56,.2)],seed=43,sun=(.04,.02),wisps=.65)
    X,Y=np.meshgrid(np.linspace(-150,150,900,dtype=np.float32),np.linspace(-20,220,760,dtype=np.float32)); F_=Field(-150,150,-20,220,fn(X,Y)); terrain('g',-150,150,-20,220,F_,sandmat(),420,340); seascape(-150,150,-20,220,F_,900,'#0E67B2','#62E6DA',1/9.5,.10,.6,1.3,(0.,5.),far=6000,rough=.05,refl=.56)
    L=lib(('mid','far','bush'),palms=4); r=np.random.default_rng(5); P=np.c_[r.uniform(-44,44,900),r.uniform(42,90,900)].astype(np.float32); z=F_(P[:,0],P[:,1]); put('md',L['mid'],P[z>3.4],r.uniform(.8,1.35,(z>3.4).sum()),F_); K_=(z>1.0)&(z<4.4); put('pl',L['palm'],P[K_][:64],r.uniform(1.0,1.65,min(64,K_.sum())),F_); K_=(z>2.2)&(z<4.); put('bu',L['bush'],P[K_][:150],r.uniform(.8,1.5,min(150,K_.sum())),F_)
    b=B(); w=wood('plank','#B98B5E'); y0,y1=-14.,47.
    for i in range(int((y1-y0)/.42)): y=y0+i*.42; x=-6.+(y-y0)*.085; b.box((x,y,1.05+.02*math.sin(i*3.1)),(2.2,.36,.09),w)
    for i in range(16): y=y0+i*4.; x=-6.+(y-y0)*.085; [b.cyl((x+s*1.05,y,-3),(x+s*1.05,y,1.75 if i%2==0 else 1.1),.11,.10,wood('post','#8A6242'),8) for s in (-1,1)]
    [b.tube([(-6+(4*i)*.085+s*1.05,y0+4*i,1.62-.0) if j==0 else (-6+(4*i+4*j/4)*.085+s*1.05,y0+4*i+4*j/4,1.62-.22*math.sin(math.pi*j/4)) for j in range(0,9)],.025,flat('rope','#E9DDBE'),4) for i in range(0,14,2) for s in (-1,1)]
    perahu(b,7.5,14,1.0,7.,'#E8543F'); perahu(b,13,30,.5,6.4,'#2F8FC4'); perahu(b,-18,34,2.3,6.4,'#F2B33D'); house(b,9,60,5,4.4,2.6,.1,'tile','#FBF3E2',1.8,float(F_(np.array([9.],np.float32),np.array([60.],np.float32))[0])-.1); b.ob('j')
    far=lambda X,Y:np.maximum(-4,70*np.clip(1-np.hypot((X+420)/330,(Y-1150)/120),0,1)**.7*(1+.4*land.noise(X,Y,.008,4,seed=6))-2); terrain('fr',-800,0,1000,1300,far,groundmat('gf','#2F6F48','#5E9F4C','#8CC05E',scale=.03),150,80)
    return finish(P_('island'),1.10,haze=('#C4E3F5',70,1500,.70,.7),edge=.20,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)
@scene
def lake_(W,H,q):
    frame(W,H,q,(-2.2,-9,1.9),(.6,30,3.0),24,(-.30,.80,.30),2.8,'#FFB37E',.95,'dusk'); backdrop([('r2',-.05,1.,1.1,.35),('t3',.34,1.,.60,.04),('b3',-.20,1.,.58,.10)],seed=47,sun=(.30,.64),wisps=.75)
    water(0,-900,900,-40,1700,watermat('lake','#1B3C78','#5D74A8',.035,.8,.02,1.1,fade=120.,calm=.35),nx=81,ny=161); b=B(); w=wood('plank','#A5764F'); y1=17.
    for i in range(70): y=-12+i*.415; b.box((.0+.02*math.sin(i*5.3),y,.62+.012*math.sin(i*2.7)),(2.5,.365,.085),w)
    for i in range(8): y=-11+i*4.; [b.cyl((s*1.2,y,-2),(s*1.2,y,1.45 if i%2 else .62),.10,.09,wood('post','#6F4C36'),8) for s in (-1,1)]
    b.box((0,18.4,.62),(5.6,3.4,.10),w); lamp(b,2.5,19.6,3.2,1); perahu(b,5.4,13.5,.35,5.6,'#C9503C'); perahu(b,-11,27,-.5,5.2,'#3B7FA8'); b.lathe([(.001,-.10),(.13,-.07),(.18,0),(.001,.2)],(2.5,19.6,3.05),mat('globed',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#FFE2A8',1:9.}))),12); b.ob('p')
    ring=lambda X,Y:np.maximum(-6,(np.hypot(X/560,(Y-520)/560)-1)*620*(.45+.75*land.noise(X,Y,.0030,5,.48,seed=6,kind='ridge')))*np.where(Y<60,0,1)-np.where(Y<60,6,0); X,Y=np.meshgrid(np.linspace(-1500,1500,900,dtype=np.float32),np.linspace(40,2300,800,dtype=np.float32)); Z=np.minimum(ring(X,Y),190+90*land.noise(X,Y,.0024,3,seed=8)); F_=Field(-1500,1500,40,2300,Z); terrain('g',-1500,1500,40,2300,F_,groundmat('gm','#2A5F4E','#4C8A50','#86B45C',scale=.02),500,420); L=lib(('far','bush'),True,False); r=np.random.default_rng(4); P=np.c_[r.uniform(-1450,1450,42000),r.uniform(300,2000,42000)].astype(np.float32); z=F_(P[:,0],P[:,1]); K_=z>2; put('ff',L['far'],P[K_],r.uniform(2.6,4.6,K_.sum()),F_)
    mountain('mk',700,4200,1900,1050,5,'marapi'); P=np.concatenate([np.c_[r.uniform(-16,-6,1500),r.uniform(-9,9,1500)],np.c_[r.uniform(7,18,1000),r.uniform(-7,9,1000)]]); put('rd',L['grass'],P,r.uniform(1.6,2.8,len(P)),-.3)
    hs=[];b=B()
    for i in range(26): x=r.uniform(-420,420); y=520+560*math.sqrt(max(0,1-(x/560)**2))+14; house(b,x,y,13,10,6,r.uniform(-.3,.3),'tile','#F3E3CC',4,2.); b.box((x,y-5.2,6),(8,.2,2.2),mat('hwn',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#FFC873',1:4.}))))
    b.ob('h'); return finish(P_('lake'),1.42,haze=('#E9A9B4',160,2400,.82,.62),edge=.22,glow=(.30,.62,.50,'#FFC98F',.42),flare=0.,bloom=.55,sat=1.2)
@scene
def farm_(W,H,q):
    hf=lambda X,Y:7*np.sin(X*.021+.8)*np.cos(Y*.017)+land.noise(X,Y,.012,3,seed=3)*7+np.clip(Y/260,0,1)**1.3*32-.020*Y+4*np.exp(-((X-30)**2+(Y-70)**2)/1800)*3
    def rows(X,Y): c=(Y*.50+X*.62+hf(X,Y)*1.9+land.noise(X,Y,.014,3,seed=9)*7)/1.9; f=np.abs((c%1.)-.5)*2; return f
    top=lambda X,Y:hf(X,Y)+land.smooth(.22,.58,rows(X,Y))*1.0*(1+.08*land.noise(X,Y,.9,3,seed=5))
    cx,cy=-6.,-30.; z0=float(hf(np.array([cx],np.float32),np.array([cy],np.float32))[0]); frame(W,H,q,(cx,cy,z0+5.4),(6,40,z0+4.4),25,(-.70,-.18,.60),4.9,amb=1.05); backdrop([('r1',-.05,1.,1.1,.5),('t1',-.08,1.,.56,.10),('b2',.46,1.,.60,.2)],seed=53,sun=(.03,.02),wisps=.65)
    def tm(g): h=g.attr('row',out=2); p=g.pos(); n=g.noise(p,1.1,5,.65); f_=g.noise(p,9.,4,.75); c=g.ramp(g.math('ADD',g.math('MULTIPLY',n,.45),g.math('MULTIPLY',f_,.55)),[(.34,'#2F7A3C'),(.50,'#63AE3E'),(.66,'#B9E25C')]); c=g.mixc(g.maprange(h,.44,.80),'#1F5A34',c); c=g.mixc(g.maprange(h,.20,.36),g.ramp(n,[(.3,'#7A5036'),(.7,'#A9764F')]),c); g.out(g.bsdf(c,.9,spec=.08,normal=g.bump(f_,.9,.14)))
    u=np.linspace(0,1,1000); v=np.linspace(0,1,1100)**1.9
    X,Y=np.meshgrid((-150+300*u).astype(np.float32),(-33+300*v).astype(np.float32)); X=X*(.28+.72*((Y+33)/300)**.8)+cx*(1-((Y+33)/300)); X=X.astype(np.float32); Z=top(X,Y); i=np.arange(X.size).reshape(X.shape); mesh('tea',np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),mat('tea',tm),smooth=True,attrs={'row':rows(X,Y).ravel()})
    L=lib(('hero','mid','far'),palms=0); r=np.random.default_rng(5); tc=coll('teac',True)
    for k_ in range(4): rg=np.random.default_rng(90+k_); cards(rg,[(rg.uniform(-.34,.34),rg.uniform(-.34,.34),.10) for _ in range(6)],rg.uniform(.20,.30,6),900,.060,leafmat('tealeaf','#2C7440','#6DB843','#DFF56E',.45),'te%d'%k_,tc,.55)
    P=np.c_[r.uniform(-70,80,260000),-31+110*r.random(260000)**1.5].astype(np.float32); K_=(rows(P[:,0],P[:,1])>.46)&(np.abs(P[:,0]-cx)<6+(P[:,1]+33)*.80); P=P[K_][:42000]; put('tb',tc,P,r.uniform(.85,1.25,len(P)),lambda X,Y:top(X,Y)-.06)
    far=lambda X,Y:np.maximum(hf(X,Y),0)*0+hf(X,np.minimum(Y,267))+np.clip((Y-267)/500,0,1)*60*(1+.5*land.noise(X,Y,.006,4,seed=8)); terrain('fg',-900,900,262,1100,far,groundmat('gf','#2F6F48','#5E9F4C','#A5CC62',scale=.03),180,120); P=np.c_[r.uniform(-700,700,9000),r.uniform(270,900,9000)]; put('ff',L['far'],P,r.uniform(2.2,3.8,9000),far); P=np.array([(-34,46),(-18,88),(38,64),(64,112),(-66,120),(12,138),(-40,170),(90,190),(30,210)]); put('tr',L['hero'],P,r.uniform(1.3,1.9,len(P)),hf)
    b=B(); hx,hy=26.,82.; house(b,hx,hy,9,7,3.6,.25,'tile','#FBF3E2',2.6,float(hf(np.array([hx],np.float32),np.array([hy],np.float32))[0])); house(b,hx+13,hy+7,7,6,3.2,.1,'tile2','#F3EBDD',2.2,float(hf(np.array([hx+13],np.float32),np.array([hy+7],np.float32))[0])); b.ob('h'); mountain('tl',420,2500,1500,820,14,'singgalang')
    return finish(P_('farm'),1.14,haze=('#B8DBF3',90,2300,.80,.66),edge=.14,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)

@scene
def forest_(W,H,q):
    pth=lambda Y:1.1*np.sin(Y*.16)+.5; hf=lambda X,Y:np.clip(np.abs(X-pth(Y))-1.1,0,40)**.8*.34+land.noise(X,Y,.12,4,seed=3)*.42+np.clip(Y/70,0,1)*1.8
    frame(W,H,q,(.5,-10,1.6),(.9,10,3.3),22,(-.46,.36,.80),7.6,amb=1.35); backdrop([('t2',.24,1.,.6,.1),('r1',-.1,1.,1.1,.4)],seed=59,sun=(.36,.05),wisps=.4)
    def gm(g): p=g.pos(); q_=g.sep(p); n=g.noise(p,1.1,6,.65); w=g.math('ABSOLUTE',g.math('SUBTRACT',q_[0],g.math('ADD',g.math('MULTIPLY',g.math('SINE',g.math('MULTIPLY',q_[1],.16)),1.1),.5))); k_=g.maprange(g.math('ADD',w,g.math('MULTIPLY',g.math('SUBTRACT',n,.5),1.4)),.65,1.35); c=g.mixc(k_,g.ramp(n,[(.3,'#8A6846'),(.7,'#CDA878')]),g.ramp(n,[(.3,'#2F6B34'),(.7,'#7DB548')])); g.out(g.bsdf(c,.95,spec=.05,normal=g.bump(g.noise(p,7,5,.7),.8,.06)))
    terrain('g',-60,60,-14,90,hf,mat('fg',gm),240,240); r=np.random.default_rng(4); b=B(); bk=flat('trunk','#6E5644',.9,.28,1.4,.9,9); ms=flat('mossb','#5F5A40',.95,.30,1.6,.9,9)
    P=[(-3.6,-3.5,.42),(4.3,-2.2,.50),(-5.2,3.5,.55),(5.8,5.,.48),(-3.1,9.5,.40),(3.9,12.,.46),(-7.5,10,.6),(8.6,12,.6),(-4.4,18,.5),(5.4,20,.52)]+[(s*r.uniform(4,26),r.uniform(16,58),r.uniform(.3,.6)) for s in (-1,1) for _ in range(34)]
    for i,(x,y,w) in enumerate(P):
        z=float(hf(np.array([x],np.float32),np.array([y],np.float32))[0]); h=r.uniform(17,25); lx,ly=r.uniform(-.8,.8,2); b.tube([(x,y,z-.3),(x+lx*.1,y+ly*.1,z+1.3),(x+lx*.4,y+ly*.4,z+h*.45),(x+lx,y+ly,z+h)],lambda t:w*(1.55-1.05*min(1,t*3.2)) if t<.31 else w*(.56-.30*t),bk if i%3 else ms,12)
        for k_ in range(5): a=k_*TAU/5+r.uniform(0,1); b.tube([(x+math.cos(a)*w*2.7,y+math.sin(a)*w*2.7,z-.15),(x+math.cos(a)*w*1.3,y+math.sin(a)*w*1.3,z+.28),(x+math.cos(a)*w*.4,y+math.sin(a)*w*.4,z+1.5)],lambda t:.05+.16*w*2*t,bk if i%3 else ms,7)
        if i<12:
            for k_ in range(2): a=r.uniform(0,TAU); b.tube([(x+math.cos(a)*(w*.62+.03),y+math.sin(a)*(w*.62+.03),z+9-q_*8) for q_ in np.linspace(0,1,9)],.022,flat('vine','#5F7F3A',.9),5)
    b.ob('tr'); L=lib(('crown','mid','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=0); cr=[(x+r.uniform(-1.4,1.4),y+r.uniform(-1.4,1.4),r.uniform(10,15)) for x,y,w in P for _ in range(2)]; cr=np.array(cr); K_=~((np.abs(cr[:,0]-.4)<3.4)&(cr[:,1]<30)); put('cn',L['crown'],cr[K_],r.uniform(1.5,2.5,K_.sum()))
    fc=coll('fern',True); fm=grassmat('fern','#2B7A3C','#6DB83E','#D4EE6C',.5); [palm(80+i,fc,.9,name='fe%d'%i,m=fm,fronds=11,leaf=20) for i in range(3)]
    for o in fc.objects: 
        me=o.data; co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); co[:,2]-=.80; me.vertices.foreach_set('co',co.ravel()); me.update()
    P=np.c_[r.uniform(-24,24,1500),r.uniform(-9,46,1500)]; P=P[np.abs(P[:,0]-pth(P[:,1]))>1.55]; put('fe',fc,P,r.uniform(1.2,2.5,len(P)),hf); P=np.c_[r.uniform(-26,26,520),r.uniform(-6,50,520)]; P=P[np.abs(P[:,0]-pth(P[:,1]))>2.6]; put('bu',L['bush'],P,r.uniform(.7,1.6,len(P)),hf); P=np.c_[r.uniform(-14,14,16000),r.uniform(-10,30,16000)]; P=P[np.abs(P[:,0]-pth(P[:,1]))>1.0]; put('gr',L['grass'],P,r.uniform(.5,1.0,len(P)),hf); put('fl',L['flowers'],P[:420],1.1,hf); rocks('rk',[(-1.7,-4.6,.05),(3.1,-5.4,.1),(-2.3,1.5,.1),(3.4,4.4,.2),(2.7,-1.4,.0)],[.42,.6,.5,.7,.3],rockmat('fr','#86857A'))
    o=finish(P_('forest'),1.62,haze=('#DDF2D8',12,70,.62,.8),edge=.20,glow=(.36,.02,.50,'#FFF6CE',.50),flare=0.,bloom=.45); return godrays(o,FX_mask(o,.74),(.30,-.25),.72,.62)
@scene
def landscape_(W,H,q):
    cv=lambda Y:40*np.sin(Y*.0068+.55)+9*np.sin(Y*.021)
    def hf(X,Y): n=land.noise(X,Y,.018,5,seed=4); rg=land.noise(X,Y,.045,4,seed=6,kind='ridge'); s_=rg; d=np.abs(X-cv(Y))+n*22-rg*13-5*land.noise(X,Y,.16,3,seed=12); return land.smooth(60,71,d)*(44+8*n)+land.smooth(73,86,d)*(44+10*n)+land.smooth(86,170,d)*16+land.noise(X,Y,.03,3,seed=2)*1.5*(d<62)+land.smooth(50,64,d)*6*s_
    cx,cy=-4.,-128.; X,Y=np.meshgrid(np.linspace(-620,620,1300,dtype=np.float32),np.linspace(-150,1300,1300,dtype=np.float32)); Z=hf(X,Y); z0=118.; led=lambda X,Y:z0-.14*(Y-cy)-np.clip(np.hypot(X-cx,Y-cy)-2.6,0,None)*1.8+land.noise(X,Y,.12,3,seed=2)*.4; dd=np.hypot(X-cx,Y-cy); Z=np.where((dd<150)&(Y>cy-30),np.minimum(Z,np.maximum(z0-1.1*dd-6,np.minimum(Z,4))),Z); F_=Field(-620,620,-150,1300,Z)
    frame(W,H,q,(cx,cy,z0+1.8),(cx+26,cy+260,z0-60),22,(-.60,-.34,.66),4.9,amb=1.05); backdrop([('r1',-.05,1.,1.1,.45),('b1',-.10,1.,.60,.16),('t4',.48,1.,.56,.08)],seed=61,sun=(.03,.02),wisps=.65)
    def cm(g): p=g.pos(); nz=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; st=g.noise(g.scale(p,(1.,1.,.10)),.19,8,.68); n=g.noise(p,.05,5,.6); sr=g.noise(g.scale(p,(.10,.10,1.)),.16,4,.6); rk=g.ramp(g.math('ADD',g.math('MULTIPLY',st,.80),g.math('MULTIPLY',sr,.20)),[(.34,'#9C7F63'),(.50,'#D9BE97'),(.66,'#F6E6C6')]); rk=g.mixc(g.maprange(g.noise(p,.035,6,.68),.50,.62,0,.8),rk,'#6E9A4C'); gr=g.ramp(n,[(.3,'#3A7A40'),(.5,'#79B64A'),(.72,'#BCD96A')]); g.out(g.bsdf(g.mixc(g.maprange(g.math('ADD',nz,g.math('MULTIPLY',g.math('SUBTRACT',st,.5),.55)),.50,.74),rk,gr),.95,spec=.04,normal=g.bump(st,.7,1.1)))
    terrain('g',-620,620,-150,1300,F_,mat('ngarai',cm),1000,900); terrain('near',cx-32,cx+36,cy-8,cy+34,led,groundmat('gn','#3B7D3E','#7DBB49','#C3DC6A'),140,120); ys=np.linspace(-110,1000,260); rv=cv(ys)+16*np.sin(ys*.045)+6*np.sin(ys*.11)
    wr=watermat('batang','#3E8FB4','#8FD8DE',.10,.6,.05,.85); mesh('rv',np.stack([np.stack([rv-5.5-2*np.sin(ys*.07),ys,F_(rv.astype(np.float32),ys.astype(np.float32))*0+1.9],-1),np.stack([rv+5.5+2*np.sin(ys*.05+1),ys,ys*0+1.9],-1)],1).reshape(-1,3),np.array([(2*i,2*i+1,2*i+3,2*i+2) for i in range(259)]),wr,smooth=True)
    L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A')); r=np.random.default_rng(3); P=np.c_[r.uniform(-610,610,52000),r.uniform(-90,1250,52000)].astype(np.float32); z=F_(P[:,0],P[:,1]); e=1.6; sl=np.hypot(F_(P[:,0]+e,P[:,1])-F_(P[:,0]-e,P[:,1]),F_(P[:,0],P[:,1]+e)-F_(P[:,0],P[:,1]-e))/(2*e); d=np.hypot(P[:,0]-cx,P[:,1]-cy); rr=np.interp(P[:,1],ys,rv); K_=(d>90)&(((z>70)&(sl<1.0))|((z<12)&(np.abs(P[:,0]-rr)>13)&(r.random(len(P))<.22))|((sl>1.)&(r.random(len(P))<.24))); put('ff',L['far'],P[K_],r.uniform(1.8,3.3,K_.sum()),F_)
    b=B(); [house(b,x,y,8,6,3.4,r.uniform(0,3),('tile','tile2')[i%2],'#F6EFE2',2.2,float(F_(np.array([x],np.float32),np.array([y],np.float32))[0])-.1) for i,(x,y) in enumerate([(cv(y)+s*r.uniform(24,42),y) for y in np.linspace(60,420,9) for s in (-1,1)])]; b.ob('h'); meadow(L,led,1.0,6,24000,520,h=.50); put('tr',L['hero'],[(cx-3.8,cy+4.4)],[1.0],led); mountain('sg',-900,3300,1500,1050,9,'singgalang'); mountain('mr',1700,3400,1700,1000,5,'marapi')
    return finish(P_('landscape'),1.10,haze=('#B8DBF3',190,3000,.82,.62),edge=.20,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)
@scene
def heritage_(W,H,q):
    frame(W,H,q,(-10.5,-27,1.6),(1.6,0,5.2),27,(-.66,-.46,.58),5.,amb=1.05); backdrop([('r2',-.1,1.,1.2,.5),('t5',.42,1.,.60,.08),('b3',-.24,1.,.56,.2)],seed=67,sun=(.02,.02),wisps=.65)
    b=B(); rumah(b,8.2,3.0,2.1,2.7,9,3,3.2,True,2.6); rangkiang(b,-12.8,-2.6,1.,.2); rangkiang(b,12.8,-7.2,1.05,-.2); rumah_at(b,24,16,-.2,.9,L=6.6); rumah_at(b,-24,18,.25,.9,L=6.6); b.box((0,-17,-.05),(4.2,28,.1),paving('stonep','#CDBFA8','#A2937E',.95,.9,.9)); st=flat('curb','#D9CDB8',.8); [b.box((s*2.2,-17,.06),(.3,28,.2),st) for s in (-1,1)]; b.ob('h')
    hf=lambda X,Y:np.clip((Y-30)/120,0,1)**1.3*30*(1+.3*land.noise(X,Y,.012,4,seed=8))-.09; terrain('g',-420,420,-50,520,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),240,240); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B'),palms=4); r=np.random.default_rng(5); meadow(L,hf,2.,44,60000,1500,keep=lambda x,y:(np.abs(x)>2.5)&~((np.abs(x)<8.6)&(y>-6.8)&(y<4)),h=.85)
    put('pl',L['palm'],[(-15,3),(15.5,4),(-19,-4),(19,-2),(-9,13),(10,14),(3,18)],[1.7,1.8,1.6,1.65,1.9,1.9,2.],hf); P=np.c_[r.uniform(-7.6,7.6,46),r.normal(-4.6,.2,46)]; put('hd',L['bush'],P[np.abs(P[:,0])>2.3],.6,.05); P=np.c_[r.uniform(-130,130,1200),r.uniform(28,150,1200)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1200),hf); P=np.c_[r.uniform(-400,400,7000),r.uniform(110,500,7000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,7000),hf); mountain('mr',-560,1900,1150,640,5,'marapi')
    return finish(P_('heritage'),1.14,haze=('#B4D8F2',44,1700,.80,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
@scene
def museum_(W,H,q):
    frame(W,H,q,(-2.6,-38,2.1),(.2,0,7.2),27,(-.66,-.46,.58),5.,amb=1.05); backdrop([('r1',-.1,1.,1.2,.5),('t1',-.14,1.,.60,.10),('b2',.48,1.,.60,.18)],seed=71,sun=(.02,.02),wisps=.6)
    b=B(); st=flat('step','#E6DFD0',.7,.05); b.box((0,.5,.55),(26,11,1.1),st); b.box((0,.5,1.14),(26.6,11.6,.12),flat('curb','#F6F1E6',.7)); t=B(); rumah(t,10.6,3.4,1.7,2.9,11,3,3.5,True,2.9); merge(b,t,Matrix.Translation((0,.6,1.1))); stairs(b,0,-9.4,-5.2,1.1,5.4,6,st,False); b.box((0,-24,-.05),(7.4,30,.1),paving(wet=1.)); b.box((0,-12,-.05),(40,5.6,.1),paving(wet=1.))
    for s in (-1,1): b.box((s*4.1,-25.4,.16),(.7,21,.42),st); [lamp(b,s*5.2,y,3.8,1) for y in (-15.5,-23)]; b.box((s*11,-22,.18),(9,9,.36),st); b.lathe([(2.6,.0),(2.9,.35),(2.5,.42),(2.3,.2),(.4,.2),(.3,1.2),(1.2,1.4),(1.3,1.6),(.2,1.55),(.12,2.2),(.001,2.3)],(s*11,-22,.36),st,28)
    b.cyl((15.6,-9,0),(15.6,-9,11.5),.08,.05,flat('pole','#F5F2EA',.4),8); n=14
    for k_,cc in ((0,'#D42B33'),(1,'#FFFFFF')): b.grid([[(15.6+.16*i,-9+.16*math.sin(i*.75),11.3-1.05*(k_+v)+.05*math.sin(i*.6)) for i in range(n)] for v in (0,1)],flat('fl'+cc,cc,.7,.02),True)
    b.ob('m'); hf=lambda X,Y:np.clip((Y-24)/120,0,1)**1.3*24-.09; terrain('g',-420,420,-60,520,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),240,240); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B'),palms=3); r=np.random.default_rng(5); meadow(L,hf,2.,46,56000,900,keep=lambda x,y:(np.abs(x)>4.5)&~((np.abs(x)<20.2)&(y>-15)&(y<7))&~((np.abs(np.abs(x)-11)<4.6)&(np.abs(y+22)<4.6)),h=.62)
    P=np.concatenate([np.c_[np.full(44,s*5.1)+r.normal(0,.08,44),np.linspace(-35,-15.5,44)] for s in (-1,1)]+[np.c_[np.linspace(3.4,12.6,24)*s,np.full(24,-6.0)] for s in (-1,1)]); put('hd',L['bush'],P,.52,.05); put('tr',L['hero'],[(-19,-14),(19.5,-13),(-22,-2),(23,0),(-17,12),(18,13)],[1.35,1.4,1.7,1.7,1.8,1.8],hf); P=np.c_[r.uniform(-130,130,1200),r.uniform(20,140,1200)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1200),hf); P=np.c_[r.uniform(-400,400,6000),r.uniform(100,500,6000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,6000),hf); put('pl',L['palm'],[(-16,6),(17,7)],[1.9,1.9],hf)
    return finish(P_('museum'),1.12,haze=('#B4D8F2',55,1500,.80,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
@scene
def spring_(W,H,q):
    fn=lambda X,Y:(np.hypot(X/7.6,(Y-1.5)/9.)*(1+.16*land.noise(X,Y,.14,3,seed=3))-1)*3.4; hf=lambda X,Y:np.where(fn(X,Y)<0,np.maximum(fn(X,Y)*1.1,-2.2),np.minimum(fn(X,Y)*.45,.55)+np.clip((np.hypot(X/16,(Y-4)/15)-1)*7,0,16)*(1+.3*land.noise(X,Y,.08,4,seed=5)))+land.noise(X,Y,.4,3,seed=2)*.06
    frame(W,H,q,(-2.4,-11.5,2.5),(.6,6,2.2),23,(-.54,.10,.80),5.8,amb=1.25); backdrop([('t3',.38,1.,.6,.1),('r1',-.1,1.,1.1,.4)],seed=73,sun=(.10,.02),wisps=.5); terrain('g',-70,70,-16,90,hf,groundmat('gm','#2F6B3C','#69A344','#B9D464',rock='#8C867C',scale=.2),420,420); water(0,-14,14,-14,16,watermat('mata','#0D7C9C','#5FE3D6',.045,1.5,.03,.80,fade=40.,calm=.6),lambda X,Y:np.clip(-fn(X,Y)/2.6,0,1)**.8,None,81,81); r=np.random.default_rng(7); P=[];R_=[]
    for k_ in range(74): a=TAU*k_/74+r.uniform(-.03,.03); q_=1.03+.05*r.normal(); w=1+.16*float(land.noise(np.float32([7.6*math.cos(a)]),np.float32([1.5+9*math.sin(a)]),.14,3,seed=3)[0]); P.append((7.6*q_/w*math.cos(a),1.5+9.*q_/w*math.sin(a),.02)); R_.append(r.uniform(.24,.62))
    P+=[(-1.9,12.4,.2),(2.2,12.6,.3),(4.4,11.6,.2),(-4.6,11.,.2)]; R_+=[1.2,1.3,1.,1.1]; rocks('rk',P,R_,rockmat('sr','#8F8A82'))
    b=B(); w=wood('plank','#B98B5E'); 
    for i in range(11): b.box((-6.4+.40*i*0-1.2+.0,-7.4+.42*i,.52),(3.0,.37,.08),w)
    lamp(b,-8.8,-3.2,2.7,1); [b.box((x,y,.16),(1.0,.8,.34),flat('stonep2','#CFC6B4',.8)) for x,y in ((3.6,-8.4),(5.,-7.4),(6.5,-6.6))]; b.ob('d')
    def wf(g): s_=g.attr('uvw',out=1); a=g.noise(g.scale(s_,(1.,.14,1.)),5.,5,.62); al=g.maprange(g.math('ADD',a,g.math('MULTIPLY',g.attr('foam',out=2),-.40)),.30,.44); c=g.ramp(a,[(.36,'#8FD6E8'),(.62,'#FFFFFF')]); m=g.node('ShaderNodeAddShader',{0:g.node('ShaderNodeBsdfDiffuse',{'Color':c}),1:g.node('ShaderNodeEmission',{0:c,1:.35})}); g.out(g.node('ShaderNodeMixShader',{0:al,1:g.node('ShaderNodeBsdfTransparent'),2:m}))
    t=np.linspace(0,1,40); a=np.linspace(-1,1,20); T_,A_=np.meshgrid(t,a,indexing='ij'); xx=.2+A_*.62*(1+.3*T_); zz=2.4*(1-T_)+.05; yy=11.9-1.0*T_**.6; i=np.arange(T_.size).reshape(T_.shape); mesh('wf',np.stack([xx,yy,zz],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),mat('wf2',wf),smooth=True,attrs={'uvw':np.stack([xx,2.4-zz,zz*0],-1).reshape(-1,3),'foam':np.abs(A_.ravel())**5}); rocks('r2',[(-1.0,12.8,1.4),(1.5,12.9,1.5),(.2,13.6,1.7)],[1.3,1.35,1.3],rockmat('sr','#8F8A82'),seed=40)
    L=lib(('hero','mid','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=3); P=np.c_[r.uniform(-30,30,900),r.uniform(-13,42,900)].astype(np.float32); K_=(fn(P[:,0],P[:,1])>.9)&~((P[:,1]<-4)&(np.abs(P[:,0]+3)<5)); put('bu',L['bush'],P[K_][:330],r.uniform(.5,1.2,min(330,K_.sum())),hf); P=np.c_[r.uniform(-26,26,16000),r.uniform(-13,30,16000)].astype(np.float32); K_=fn(P[:,0],P[:,1])>.42; put('gr',L['grass'],P[K_],r.uniform(.55,1.0,K_.sum()),hf); put('fl',L['flowers'],P[K_][:420],1.,hf)
    P=[(-10,4),(10.5,3),(-12,12),(12,13),(-5,17),(6,18),(0,21),(-17,7),(18,6)]; put('th',L['hero'],P,r.uniform(1.3,1.9,len(P)),hf); P=np.c_[r.uniform(-60,60,520),r.uniform(20,84,520)]; put('md',L['mid'],P,r.uniform(1.4,2.4,520),hf); put('pl',L['palm'],[(-8.6,9.5),(9.2,9)],[1.1,1.2],hf)
    o=finish(P_('spring'),1.28,haze=('#DDF0EC',14,90,.45,.8),edge=.18,glow=(.10,.0,.46,'#FFF1C8',.5),flare=.6); o=mist(o,[(.42,.60,.22,.05,.26),(.62,.56,.16,.05,.22),(.52,.46,.12,.12,.16)]); return godrays(o,FX_mask(o,.80),(.10,-.15),.6,.35)

@scene
def village_(W,H,q):
    hf0=lambda X,Y:np.clip((Y-34)/130,0,1)**1.3*46*(1+.3*land.noise(X,Y,.010,4,seed=8)); PD=[(-15,-22,13,7),(1.,-21,15,8),(17,-23,13,8),(-20,-10,12,6.4),(-4,-9.6,14,6.6),(13,-9.4,14,6.4),(27,-12,10,8)]
    def inp(X,Y): m=np.zeros_like(X); 
    def pd(X,Y): 
        o=np.full_like(X,-9.)
        for x,y,w,d in PD: n=land.noise(X,Y,.16,2,seed=4)*.9; o=np.maximum(o,np.minimum(w/2-np.abs(X-x-.22*(Y-y))+n,d/2-np.abs(Y-y)+n*.6))
        return o
    hf=lambda X,Y:hf0(X,Y)-.10-np.where(pd(X,Y)>.25,.42,0)+np.where((pd(X,Y)>-1.3)&(pd(X,Y)<.25),.10,0)
    frame(W,H,q,(-7.5,-33,3.0),(2.2,0,4.7),25,(-.66,-.36,.60),5.,amb=1.08); backdrop([('r2',-.1,1.,1.2,.5),('t4',-.10,1.,.60,.08),('b1',.46,1.,.60,.2)],seed=79,sun=(.02,.02),wisps=.65)
    X,Y=np.meshgrid(np.linspace(-60,70,1300,dtype=np.float32),np.linspace(-36,30,800,dtype=np.float32)); F_=Field(-60,70,-36,30,hf(X,Y)); terrain('g',-60,70,-36,30,F_,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),900,520); terrain('g2',-420,420,29.8,560,hf0,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),200,200); water(-.28,-60,70,-36,8,watermat('sawah','#3E6E7E','#7FB3B4',.02,2.,.02,1.1,fade=60.,calm=.6),None,None,61,41)
    b=B(); rumah_at(b,-15.5,7,.16,.92,L=6.8,nest=2); rumah_at(b,.6,9,.02,1.,L=7.6,cols=9,nest=3,rise=3.1); rumah_at(b,17.5,8,-.14,.92,L=6.8); rumah_at(b,33,12,-.25,.9,L=6.4); rumah_at(b,-33,13,.28,.9,L=6.4); rangkiang(b,-7.6,1.5,.85,.1); rangkiang(b,9.2,1.6,.85,-.1); b.ob('v')
    L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=4); r=np.random.default_rng(5); P=np.c_[r.uniform(-40,46,60000),r.uniform(-32,8,60000)].astype(np.float32); d=pd(P[:,0],P[:,1]); K_=(d<.1)&(np.abs(P[:,0]+7)<6+(P[:,1]+33)*.9); put('gr',L['grass'],P[K_][:26000],r.uniform(.45,.85,min(26000,K_.sum())),hf); put('fl',L['flowers'],P[K_][-700:],.95,hf)
    ps=[]; 
    for x,y,w,dp in PD:
        for yy in np.arange(y-dp/2+.5,y+dp/2-.4,.55):
            for xx in np.arange(x-w/2+.6,x+w/2-.5,.46): ps.append((xx+.22*(yy-y)+r.normal(0,.05),yy+r.normal(0,.05)))
    ps=np.array(ps,np.float32); ps=ps[pd(ps[:,0],ps[:,1])>.5]; pc=coll('padi',True); pm=grassmat('padi','#3F8F3E','#86C83F','#E4F277',.55); [tuft(70+i,pc,12,.55,.05,.008,m=pm,name='pd%d'%i) for i in range(3)]; put('pd',pc,ps,r.uniform(.75,1.05,len(ps)),-.40)
    put('pl',L['palm'],[(-24,6),(-8.5,14),(9.5,14),(25,9),(-21,16),(27,18),(4,19),(-3,20),(40,6)],r.uniform(1.6,2.1,9),0.); put('th',L['hero'],[(-28,18),(29,20),(-12,19),(14,20)],1.6,0.); P=np.c_[r.uniform(-130,130,1300),r.uniform(30,160,1300)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1300),hf0); P=np.c_[r.uniform(-400,400,8000),r.uniform(110,540,8000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,8000),hf0); mountain('mr',330,2000,1300,760,5,'marapi')
    return finish(P_('village'),1.12,haze=('#B4D8F2',48,1800,.80,.62),edge=.28,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
@scene
def wildlife_(W,H,q):
    sh=lambda Y:-.9+.45*np.sin(Y*.35+.4)-.10*Y; fn=lambda X,Y:np.where(X>sh(Y),(X-sh(Y))*.085,(X-sh(Y))*.085)+land.noise(X,Y,.5,4,seed=4)*.035*np.clip((X-sh(Y))/3,0,1)
    frame(W,H,q,(1.9,-3.15,.62),(-.05,1.6,.42),25,(-.52,.62,.30),2.9,'#FFB37E',1.0,'dusk'); backdrop([('r1',-.05,1.,1.1,.35),('t2',.40,1.,.60,.04),('b3',-.22,1.,.58,.10)],seed=83,sun=(.22,.62),wisps=.75)
    X,Y=np.meshgrid(np.linspace(-40,46,900,dtype=np.float32),np.linspace(-6,90,1000,dtype=np.float32)); F_=Field(-40,46,-6,90,fn(X,Y)); terrain('g',-40,46,-6,90,F_,sandmat(),700,760,1.7); water(0,-900,-39,-200,2500,watermat('sf','#1B3C78','#5D74A8',.05,.5,.05,.95,fade=160.,calm=.35)); seascape(-40,46,-6,90,F_,900,'#23407C','#8C86B4',1/2.2,.035,1.6,.30,(0.,1.7,4.6),far=None,rough=.04,refl=.95); water(-.01,-40,900,89,2500,watermat('sf','#1B3C78','#5D74A8',.05,.5,.05,.95,fade=160.,calm=.35))
    b=B(); tz=float(fn(np.float32([.15]),np.float32([.55]))[0]); turtle(b,.15,.55,3.52,1.,tz-.02); turtle(b,-.9,4.4,3.3,.8,float(fn(np.float32([-.6]),np.float32([4.6]))[0])-.02); b.ob('tt')
    L=lib(('mid','far','bush'),True,False,palms=4); r=np.random.default_rng(4); P=np.array([(sh(y)+r.uniform(15,30),y) for y in np.linspace(9,86,40)]); put('pl',L['palm'],P,r.uniform(1.0,1.5,40),fn); P=np.array([(sh(y)+r.uniform(22,44),y) for y in r.uniform(8,88,260)]); put('md',L['mid'],P,r.uniform(.9,1.6,260),fn); sc=coll('shells',True); q_=B(); q_.lathe([(.001,.0),(.02,.004),(.016,.014),(.001,.02)],(0,0,0),flat('sc','#FFF3E6',.5),8); q_.ob('s1',sc); P=np.c_[r.uniform(-.4,3.2,90),r.uniform(-2.2,5,90)]; put('sh',sc,P,r.uniform(.5,1.5,90),fn)
    return finish(P_('wildlife'),1.46,haze=('#F0B4B0',14,300,.62,.7),edge=.24,glow=(.22,.60,.50,'#FFC98F',.42),flare=0.,bloom=.5,sat=1.2)
@scene
def worship_(W,H,q):
    pond=lambda X,Y:np.maximum(np.abs(X+1.)/10.5,np.abs(Y+17.5)/6.4)-1; hf=lambda X,Y:np.clip((Y-24)/110,0,1)**1.3*32*(1+.3*land.noise(X,Y,.012,4,seed=8))-.09-np.where(pond(X,Y)<0,1.2,0)
    frame(W,H,q,(-9.5,-29.5,2.2),(1.1,0,5.6),26,(-.66,-.42,.58),5.,amb=1.05); backdrop([('r1',-.1,1.,1.2,.5),('t2',.40,1.,.62,.08),('b2',-.22,1.,.58,.2)],seed=89,sun=(.02,.02),wisps=.6)
    b=B(); surau(b,6.2); st=flat('curb','#D9D2C4',.75,.08); [b.box((x,y,.12),(w,d,.42),st) for x,y,w,d in ((-1,-11.,22.4,.8),(-1,-24.,22.4,.8),(-11.6,-17.5,.8,13.6),(9.6,-17.5,.8,13.6))]; b.box((14.5,-17,-.05),(5.2,30,.1),paving('stonep','#CDBFA8','#A2937E',.95,.9,.9)); b.box((3,-9.5,-.05),(28,2.6,.1),paving('stonep','#CDBFA8','#A2937E',.95,.9,.9)); b.ob('s')
    X,Y=np.meshgrid(np.linspace(-60,60,900,dtype=np.float32),np.linspace(-36,30,700,dtype=np.float32)); terrain('g',-60,60,-36,24,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),480,260); terrain('g2',-420,420,23.8,520,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),200,200); water(-.12,-12,10,-24.2,-10.8,watermat('kolam','#22617A','#4FA5A6',.02,1.6,.02,1.05,fade=50.,calm=.6),None,None,31,31)
    L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A'),palms=4); r=np.random.default_rng(5); meadow(L,hf,1.8,42,52000,1100,keep=lambda x,y:(pond(x,y)>.09)&~((np.abs(x-14.5)<2.8)&(y<-1))&~((np.abs(x)<9)&(np.abs(y)<11)),h=.72); put('tr',L['hero'],[(-14,-1),(15,3),(-17,8),(19,9),(-10,13),(11,14)],[1.4,1.4,1.7,1.7,1.8,1.8],hf); put('pl',L['palm'],[(-12,6),(12.5,8),(-20,1)],[1.7,1.8,1.6],hf); P=np.c_[r.uniform(-130,130,1200),r.uniform(22,150,1200)]; put('md',L['mid'],P,r.uniform(1.3,2.3,1200),hf); P=np.c_[r.uniform(-400,400,7000),r.uniform(100,500,7000)]; put('ff',L['far'],P,r.uniform(1.8,3.2,7000),hf)
    lp=coll('lotus',True); q_=B(); q_.add([(0,0,.02)]+[(.5*math.cos(a),.5*math.sin(a),.03) for a in np.linspace(.25,TAU-.05,20)],[(0,i,i+1) for i in range(1,20)],flat('lily','#5FA84A',.4,.12)); q_.ob('l1',lp); P=np.concatenate([np.c_[r.normal(-7.6,1.4,60),r.normal(-13.4,.9,60)],np.c_[r.normal(5.6,1.6,50),r.normal(-21.4,1.,50)]]); put('lt',lp,P[pond(P[:,0],P[:,1])<-.06],r.uniform(.5,1.2,(pond(P[:,0],P[:,1])<-.06).sum()),-.11,tilt=.01); mountain('mr',800,2100,1000,480,14,'singgalang')
    return finish(P_('worship'),1.14,haze=('#B4D8F2',44,1700,.80,.62),edge=.30,glow=(.0,.0,.40,'#FFEBC2',.5),flare=1.)
@scene
def building_(W,H,q):
    frame(W,H,q,(-3.4,-17,1.7),(5.4,10,5.2),22,(-.70,-.22,.60),4.9,amb=1.15); backdrop([('r1',-.1,1.,1.2,.5),('t5',-.12,1.,.60,.08),('b1',.40,1.,.60,.2)],seed=97,sun=(.03,.02),wisps=.6)
    b=B(); cols=['#F6E6C4','#BFDCD2','#F2C2A6','#C9DCEC','#F7DC9A','#EBD3DC','#E9E3D6']; r=np.random.default_rng(6); x=0.
    for s,x0 in ((1,8.2),(-1,-8.6)):
        y=-14.
        for i in range(10): w=float(r.uniform(6.2,9.4)); h=float(r.uniform(8.2,10.8)); t=B(); ruko(t,0,w,h,cols[(i*2+(s<0)*3)%7],i+(s<0)*3); merge(b,t,Matrix.Translation((x0,y+w/2,.22))@Matrix.Rotation(math.pi/2*(-1 if s>0 else 1),4,'Z')); y+=w+.05
        b.box((x0-s*1.5,24,.08),(3.,84,.30),flat('walk','#D6CBB8',.8,.08))
    b.box((0,24,-.05),(13.6,90,.1),paving('street','#B9AFA2','#8C8379',1.,.62,.62))
    [lamp(b,x_,y,4.6) for x_,y in ((5.4,-6),(-5.6,3),(5.4,14),(-5.6,24),(5.4,34),(-5.6,44))]
    for i,y in enumerate((-3,9,21,33)): z=7.6; b.tube([(-7.2,y+2*(t_-.5),z-1.1*math.sin(math.pi*t_)+.4*t_) if False else (-7.+14.*t_,y,z-1.1*math.sin(math.pi*t_)) for t_ in np.linspace(0,1,15)],.018,flat('rope','#4B4B4B'),4)
    for s,x0,y,rt in ((1,3.6,19,1.57),):  car(b,x0,y,.0,rt,'#2F8F86')
    for i in range(14): xx=(6.3 if i%2 else -6.6); yy=-9+i*3.6; b.lathe([(.22,0),(.32,.34),(.30,.40)],(xx,yy,.24),flat('pot','#B4573C',.7),12)
    b.ob('st'); hf=lambda X,Y:np.clip((Y-70)/160,0,1)**1.2*70*(1+.3*land.noise(X,Y,.012,4,seed=8))-.12; terrain('g',-420,420,-40,560,hf,groundmat('gm','#3B7D3E','#7DBB49','#C3DC6A'),200,200); L=lib(('hero','mid','far','bush'),flowers=('#FFFFFF','#F48FB6','#FF8A6B'),palms=3); P=[((6.3 if i%2 else -6.6),-9+i*3.6) for i in range(14)]; put('pt',L['bush'],P,.55,.60); put('md',L['mid'],np.c_[r.uniform(-60,60,90),r.uniform(66,90,90)],r.uniform(1.5,2.4,90),hf); P=np.c_[r.uniform(-400,400,9000),r.uniform(84,540,9000)]; put('ff',L['far'],P,r.uniform(2.,3.6,9000),hf); put('pl',L['palm'],[(-4.6,62),(4.8,66)],[1.8,2.],hf)
    return finish(P_('building'),1.12,haze=('#BCDCF2',34,700,.66,.7),edge=.32,glow=(.0,.0,.42,'#FFEBC2',.5),flare=1.)
