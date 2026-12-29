"""Places to stand: terrain, forest, meadow, water that mirrors the sky, streets, small props."""
from k import *
import k
from plants import *
import land, grade
from skylib import sky as mksky, DAY, DUSK, hexc
FX={}
def frame(W,H,spp,loc,look,lens=30,sunv=(-.66,-.42,.62),sun_e=5.,sun_c='#FFF0D8',amb=1.05,mood='day',seed=1):
    """Camera, light and sky for one picture. Returns the horizon line in pixels."""
    reset(W,H,spp,seed); cam=camera(loc,look,lens); d=Vector(look)-Vector(loc); pitch=math.atan2(-d.z,math.hypot(d.x,d.y)); f=W*lens/36; hz=H/2-f*math.tan(pitch); yaw=math.atan2(d.x,d.y)
    if mood=='day': world(strength=amb)
    else: world('#5A5AB0','#C88BB0','#FFC79A','#7C6A7A',amb)
    sun(sunv,sun_e,sun_c); FX.clear(); FX.update(W=W,H=H,hz=hz,f=f,yaw=yaw,loc=Vector(loc),sunv=sunv,mood=mood); return hz
def backdrop(items,seed=1,sun=(.05,.03),wisps=.6,trail=None,extra=.35,**kw):
    """Paints the sky behind the picture and hangs a copy that only reflections can see."""
    W,H,hz=FX['W'],FX['H'],FX['hz']; up=int(H*extra); full=mksky(W,int(max(H,hz)+up),hz+up,[(n,x,(b*hz+up)/(max(H,hz)+up) if False else (b*hz+up)/int(max(H,hz)+up),*r) for n,x,b,*r in items],DAY if FX['mood']=='day' else DUSK,seed,sun=(sun[0],(sun[1]*H+up)/int(max(H,hz)+up)) if sun else None,wisps=wisps,trail=[(p[0],(p[1]*H+up)/int(max(H,hz)+up)) for p in trail] if trail else None,**kw)
    FX['sky']=full[up:up+H] if full.shape[0]>=up+H else np.pad(full[up:],((0,up+H-full.shape[0]),(0,0),(0,0)),mode='edge')
    top=full[:max(2,int(hz)+up)]; h,w=top.shape[:2]; lin=grade.untone(top).astype(np.float32); pth='/tmp/skycard-%d.exr'%os.getpid()
    import OpenEXR; OpenEXR.File({'compression':OpenEXR.ZIP_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':lin.copy(order='C')}).write(pth); im=bpy.data.images.load(pth)
    try: im.colorspace_settings.name='Non-Color'
    except Exception: pass
    D=4000.; s=D/FX['f']; ww=w*s; hh=h*s; m=bpy.data.materials.new('skycard'); m.use_nodes=True; g=G(m.node_tree); g.n.clear(); t=g.n.new('ShaderNodeTexImage'); t.image=im; t.extension='EXTEND'; g.set(t,0,g.attr('uv',out=1)); g.out(g.node('ShaderNodeEmission',{0:t.outputs[0],1:1.}))
    b=B(); e=ww*.6; z=FX['loc'].z; b.add([(-ww/2-e,D,z-5),(ww/2+e,D,z-5),(ww/2+e,D,z+hh*1.0),(-ww/2-e,D,z+hh)],[(0,1,2,3)],m,uv=[(-e/ww,0),(1+e/ww,0),(1+e/ww,1),(-e/ww,1)]); o=b.ob('skycard'); o.location=(FX['loc'].x,FX['loc'].y,0); o.rotation_euler=(0,0,-FX['yaw'])
    for a in ('visible_camera','visible_diffuse','visible_shadow','visible_transmission','visible_volume_scatter'): setattr(o,a,False)
def finish(path,exposure=1.3,**kw):
    p=render(path); ch=readexr(p); os.remove(p); return grade.finish(ch,FX['sky'],exposure,sunv=FX['sunv'],**kw)[0]
# ---------- ground ----------
def groundmat(name,a='#3F7F3C',b='#86BC4A',c='#C9D873',soil=None,rock=None,scale=.12):
    def f(g):
        p=g.pos(); n=g.noise(p,scale,5,.55); n2=g.noise(p,scale*9,4,.6); col=g.ramp(g.math('ADD',g.math('MULTIPLY',n,.7),g.math('MULTIPLY',n2,.3)),[(.30,a),(.50,b),(.72,c)])
        if rock: nz=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; col=g.mixc(g.maprange(g.math('ADD',nz,g.math('MULTIPLY',g.math('SUBTRACT',n2,.5),.35)),.62,.80,1,0),col,g.ramp(n2,[(.3,shade(rock,.7)),(.7,shade(rock,1.2))]))
        g.out(g.bsdf(col,.95,spec=.05,normal=g.bump(g.noise(p,scale*30,4,.65),.7,.12)))
    return mat(name,f)
def terrain(name,x0,x1,y0,y1,fn,m,nx=300,ny=300,curve=1.,smooth=True):
    """Height field over a rectangle. curve>1 packs rows towards the near edge."""
    u=np.linspace(0,1,nx); v=np.linspace(0,1,ny)**curve; X,Y=np.meshgrid(x0+(x1-x0)*u,y0+(y1-y0)*v); Z=fn(X.astype(np.float32),Y.astype(np.float32)); V=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(nx*ny).reshape(ny,nx); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return mesh(name,V,F,m,smooth=smooth)
class Field:
    """A baked height map that can be sampled anywhere."""
    def __init__(s,x0,x1,y0,y1,Z): s.b=(x0,x1,y0,y1); s.Z=Z.astype(np.float32)
    def __call__(s,X,Y):
        import cv2; x0,x1,y0,y1=s.b; H,W=s.Z.shape; mx=((np.asarray(X)-x0)/(x1-x0)*(W-1)).astype(np.float32); my=((np.asarray(Y)-y0)/(y1-y0)*(H-1)).astype(np.float32); sh=mx.shape; a=mx.reshape(1,-1) if mx.ndim<2 else mx; c=my.reshape(1,-1) if my.ndim<2 else my
        out=np.zeros(a.size,np.float32); A=a.ravel(); C_=c.ravel(); 
        for i in range(0,A.size,30000): out[i:i+30000]=cv2.remap(s.Z,A[i:i+30000][None],C_[i:i+30000][None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).ravel()
        return out.reshape(sh)
def mountain(name,cx,cy,r,h,seed,kind='marapi',res=420,drops=90000,col=('#2F6B4C','#6FA55A','#A79C86')):
    """A volcano carved by rain. marapi: broad and broken at the top; singgalang: a steeper, even cone."""
    x=np.linspace(-1.25,1.25,res,dtype=np.float32); X,Y=np.meshgrid(x,x); wob=land.noise(X,Y,1.6,4,seed=seed)*.10; R=np.hypot(X,Y*1.0)*(1+wob); a=np.arctan2(Y,X)
    if kind=='marapi': Z=np.clip(1-R,0,1)**1.50; top=.70+.075*X/.22+.060*land.noise(X,Y,7.,4,seed=seed+2); top=np.clip(top,.60,.80); Z=np.where(Z>top,top+(Z-top)*.22,Z)/.78; Z=np.maximum(Z,.74*np.clip(1-np.hypot(X-.38,Y+.02)/.66,0,1)**1.35); Z=np.maximum(Z,.62*np.clip(1-np.hypot(X+.44,Y+.06)/.60,0,1)**1.35); Z-=.09*np.exp(-((X+.01)**2+(Y+.11)**2)/.0042)
    elif kind=='singgalang': Z=np.clip(1-R*1.02,0,1)**1.62; Z=np.where(Z>.84,.84+(Z-.84)*.42,Z)/.91; Z=np.maximum(Z,.50*np.clip(1-np.hypot(X+.40,Y)/.62,0,1)**1.4)
    else: Z=np.clip(1-R,0,1)**1.3*(1+.35*land.noise(X,Y,2.4,5,seed=seed,kind='ridge'))
    Z=Z*(1+.10*land.noise(X,Y,4.,5,seed=seed+4))+land.noise(X,Y,3.5,6,seed=seed+6,kind='ridge')*.10*np.clip(1.15-R,0,1); Z,fl=land.erode(Z*60,drops,seed,cap=5,er=.35); Z/=60
    def f(g):
        p=g.pos(); gz=g.attr('hh',out=2); ng=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; n=g.noise(p,18/r,6,.62); c=g.ramp(g.math('ADD',g.math('MULTIPLY',n,.8),g.math('MULTIPLY',ng,.25)),[(.40,col[0]),(.62,col[1]),(.80,shade(col[1],1.18))]); top=g.ramp(n,[(.3,shade(col[2],.72)),(.7,shade(col[2],1.15))]); k_=g.maprange(g.math('ADD',gz,g.math('MULTIPLY',g.math('SUBTRACT',n,.5),.5)),.66,.86); c=g.mixc(k_,c,top); g.out(g.bsdf(c,.95,spec=.03,normal=g.bump(g.noise(p,90/r,4,.7),.8,r*.004)))
    V=np.stack([X*r+cx,Y*r+cy,Z*h-.02*h],-1).reshape(-1,3); i=np.arange(res*res).reshape(res,res); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return mesh(name,V,F,mat('mt'+name,f),smooth=True,attrs={'hh':Z.ravel()})
# ---------- greenery ----------
PAL=dict(fresh=('#24704A','#63AE3C','#D6EE62'),deep=('#17573F','#38884A','#9BD257'),olive=('#3C6E3A','#87AE3F','#E3E873'),far=('#2A7355','#58A055','#B6DB72'),lush=('#26845A','#68C04C','#DDF57C'),lush2=('#1F785C','#4FAE55','#C4EC74'))
def lib(kinds=('hero','mid','far'),grass=True,flowers=('#FFFFFF','#F7B3CC','#FFF2A6'),palms=0,tone=None):
    L={}; T_=tone or {}
    if 'hero' in kinds: c=coll('hero',True); [tree(3+i,c,4.6+.5*i,21000,.066,m=leafmat('lh%d'%i,*PAL[p],.40),name='h%d'%i) for i,p in enumerate(('fresh','deep','fresh','olive'))]; L['hero']=c
    if 'crown' in kinds: c=coll('crown',True); [tree(3+i,c,4.6+.5*i,15000,.078,m=leafmat('lh%d'%i,*PAL[p],.40),name='cr%d'%i,trunk=False) for i,p in enumerate(('fresh','deep','fresh','olive'))]; L['crown']=c
    if 'mid' in kinds: c=coll('mid',True); [tree(20+i,c,4.4,4600,.122,m=leafmat('lm%d'%i,*PAL[p],.35),name='m%d'%i) for i,p in enumerate(T_.get('mid',('fresh','deep','fresh','olive','deep','far')))]; L['mid']=c
    if 'far' in kinds: c=coll('far',True); [tree(40+i,c,4.,650,.27,m=leafmat('lf%d'%i,*PAL[p],.30),name='f%d'%i) for i,p in enumerate(T_.get('far',('far','deep','fresh','far','deep')))]; L['far']=c
    if 'bush' in kinds:
        c=coll('bush',True)
        for i,p in enumerate(('fresh','deep','olive','fresh')):
            rng=np.random.default_rng(60+i); q=[(rng.uniform(-.5,.5),rng.uniform(-.4,.4),rng.uniform(.18,.5)) for _ in range(7)]; cards(rng,q,rng.uniform(.25,.42,7),2600,.055,leafmat('lb%d'%i,*PAL[p],.40),'b%d'%i,c,.85)
        L['bush']=c
    if grass: c=coll('tufts',True); gm=grassmat('grass','#2B6E3E','#79B93C','#E2EF7C'); [tuft(i,c,m=gm,name='t%d'%i) for i in range(6)]; [tuft(20+i,c,14,.80,.14,.010,m=gm,name='u%d'%i) for i in range(2)]; L['grass']=c
    if flowers: c=coll('flowers',True); [flower(i,c,q,name='fl%d'%i) for i,q in enumerate(flowers)]; L['flowers']=c
    if palms: c=coll('palms',True); pm=grassmat('palmleaf','#2F7A3C','#77B73C','#DDEB74',.38); [palm(4+i*3,c,6.+.6*i,name='p%d'%i,m=pm) for i in range(palms)]; L['palm']=c
    return L
def put(name,src,P,s,z=None,seed=1,n=None,tilt=.06,sq=None):
    """Scatter: P (n,2) or (n,3)."""
    rng=np.random.default_rng(seed); P=np.asarray(P,np.float32); 
    if P.shape[1]==2: P=np.c_[P,z(P[:,0],P[:,1]) if callable(z) else np.full(len(P),z or 0.)]
    m=len(P); s=np.asarray(s,np.float32)*np.ones(m,np.float32); S3=np.c_[s*rng.uniform(.9,1.1,m),s*rng.uniform(.9,1.1,m),s*rng.uniform(.88,1.14,m)*(sq if sq is not None else 1)]; return scatter(name,P,np.c_[rng.normal(0,tilt,m),rng.normal(0,tilt,m),rng.uniform(0,TAU,m)],S3,rng.integers(0,n or len(src.objects),m),src,rng.random(m))
def meadow(L,fn,near=1.,far=46.,n=60000,fl=700,half=.80,keep=None,seed=2,h=1.):
    """Grass and flowers in front of the camera, thick near, thin and larger far."""
    rng=np.random.default_rng(seed); c=FX['loc']; yaw=FX['yaw']; w=.5*FX['W']/FX['f']*1.12
    def pts(m,p):
        t=rng.random(m)**p; d=near*(far/near)**t; a=rng.uniform(-w,w,m)*d; x=c.x+math.sin(yaw)*d+math.cos(yaw)*a; y=c.y+math.cos(yaw)*d-math.sin(yaw)*a; q=np.c_[x,y]; 
        if keep is not None: q_=keep(x,y); return q[q_],d[q_]
        return q,d
    q,d=pts(n,.62); put('gr',L['grass'],q,h*(.75+.022*d)*rng.uniform(.7,1.2,len(d)),fn,seed)
    if fl: q,d=pts(fl,.70); m=land.noise(q[:,0].astype(np.float32),q[:,1].astype(np.float32),.30,3,seed=seed+3)>-.12; put('flw',L['flowers'],q[m],h*(1.+.02*d[m]),fn,seed+1)
# ---------- water ----------
def watermat(name,deep='#0C4A86',shal='#2FA6C8',wave=.12,scale=1.,rough=.03,refl=1.,foam=None,flow=(1.,1.,1.),clear=None,fade=260.,calm=.10):
    def f(g):
        p=g.scale(g.pos(),flow); a=g.noise(p,.55*scale,3,.5); b=g.noise(p,2.6*scale,3,.55); c=g.noise(p,9.*scale,2,.5); h=g.math('ADD',g.math('MULTIPLY',a,.9),g.math('ADD',g.math('MULTIPLY',b,.28),g.math('MULTIPLY',c,.07))); cd=g.n.new('ShaderNodeCameraData').outputs['View Distance']; N=g.bump(h,g.maprange(cd,2.,fade,1.,calm),wave)
        lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); g.set(lw,'Normal',N); fc=g.math('POWER',lw.outputs['Facing'],2.2); k_=g.math('MULTIPLY',g.maprange(fc,0,.85,.16,.97),refl,clamp=True)
        dp=g.attr('depth',out=2); col=g.mixc(dp,shal,deep); col=g.mixc(g.maprange(a,.3,.7,0,.35),col,shal)
        d=g.node('ShaderNodeBsdfDiffuse',{'Color':col}); e=g.node('ShaderNodeEmission',{0:col,1:.28}); base=g.node('ShaderNodeAddShader',{0:d,1:e}); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':rough,'Normal':N}); s=g.node('ShaderNodeMixShader',{0:k_,1:base,2:gl})
        if foam: fo=g.attr('foam',out=2); n=g.noise(g.pos(),3.2*scale*foam,5,.65); fk=g.maprange(g.math('ADD',fo,g.math('MULTIPLY',g.math('SUBTRACT',n,.5),1.1)),.45,.62); s=g.node('ShaderNodeMixShader',{0:fk,1:s,2:g.bsdf('#F7FBFF',.6)})
        g.out(s)
    return mat(name,f)
def water(z,x0,x1,y0,y1,m,depth=None,foam=None,nx=61,ny=61):
    u=np.linspace(x0,x1,nx); v=np.linspace(y0,y1,ny); X,Y=np.meshgrid(u,v); V=np.stack([X,Y,np.full_like(X,z)],-1).reshape(-1,3); i=np.arange(nx*ny).reshape(ny,nx); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); d=np.ones(nx*ny) if depth is None else np.clip(depth(X.ravel().astype(np.float32),Y.ravel().astype(np.float32)),0,1); at={'depth':d}
    if foam is not None: at['foam']=foam(X.ravel().astype(np.float32),Y.ravel().astype(np.float32))
    return mesh('water',V,F,m,smooth=True,attrs=at)
# ---------- props ----------
def paving(name='pave',a='#D8CDBB',b='#B9AC9B',wet=.5,sx=1.2,sy=1.2):
    """Stone squares after rain: puddles hold the sky."""
    def f(g):
        p=g.pos(); q=g.sep(p); fx=g.math('FRACT',g.math('DIVIDE',q[0],sx)); fy=g.math('FRACT',g.math('DIVIDE',q[1],sy)); e=lambda v:g.math('MINIMUM',v,g.math('SUBTRACT',1.,v)); j=g.maprange(g.math('MINIMUM',e(fx),e(fy)),.0,.022); cell=g.node('ShaderNodeTexWhiteNoise',{0:g.comb(g.math('FLOOR',g.math('DIVIDE',q[0],sx)),g.math('FLOOR',g.math('DIVIDE',q[1],sy)),0.)}); n=g.noise(p,2.2,5,.6); c=g.mixc(g.math('ADD',g.math('MULTIPLY',cell,.55),g.math('MULTIPLY',n,.45)),b,a); c=g.mixc(j,'#7F766C',c)
        w=g.maprange(g.noise(p,.30,3,.5),.47,.60,0,wet); c=g.mixc(w,c,shade(b,.62)); N=g.bump(g.math('ADD',g.math('MULTIPLY',j,.6),g.math('MULTIPLY',n,.3)),g.math('SUBTRACT',.35,g.math('MULTIPLY',w,.34)),.03)
        lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); k_=g.math('MULTIPLY',g.maprange(g.math('POWER',lw.outputs['Facing'],1.6),0,.9,.10,.92),g.math('ADD',w,.05),clamp=True); d=g.bsdf(c,.7,spec=.2,normal=N); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.03,'Normal':N}); g.out(g.node('ShaderNodeMixShader',{0:k_,1:d,2:gl}))
    return mat(name,f)
def glass(name='glass',c='#1D3B66',glow=None,g_=0.): return mat(name,lambda g:g.out(g.bsdf(c,.06,spec=.9,emit=glow or c,estr=g_)))
def lamp(b,x,y,h=4.2,arms=2):
    m=flat('iron','#2F4A55',.4,.05,metal=.5); b.cyl((x,y,0),(x,y,h),.07,.045,m,8); b.cyl((x,y,0),(x,y,.4),.14,.10,m,8)
    for s in ((-1,1) if arms==2 else (0,)): b.tube([(x,y,h-.1),(x+s*.25,y,h+.12),(x+s*.5,y,h)],.03,m,6); b.lathe([(.001,-.17),(.12,-.13),(.17,0),(.12,.13),(.001,.17)],(x+s*.5,y,h-.12),mat('globe',lambda g:g.out(g.bsdf('#FFFDF2',.3,emit='#FFF3D0',estr=.6))),12)
def house(b,x,y,w=6.,d=5.,h=3.,rot=0.,roof='tile',wall='#F1E9DA',rh=2.,z=0.):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z'); W=flat('w'+wall,wall,.7,.07); b.box((0,0,h/2),(w,d,h),W,M=M); R=tex('roof'+roof,roof,.6,.2,.5,var=.15); o=.55; e=h-.12
    a=[(-w/2-o,-d/2-o,e),(w/2+o,-d/2-o,e),(w/2+o,0,h+rh),(-w/2-o,0,h+rh)]; c=[(w/2+o,d/2+o,e),(-w/2-o,d/2+o,e),(-w/2-o,0,h+rh),(w/2+o,0,h+rh)]; b.quad(a,R,(w/3,d/5),M=M); b.quad(c,R,(w/3,d/5),M=M)
    for s in (-1,1): b.add([(s*w/2,-d/2,h),(s*w/2,d/2,h),(s*w/2,0,h+rh-.15)],[(0,1,2)],W,M=M)
    for i in range(max(1,int(w//2))): b.box((-w/2+1+i*2,-d/2-.02,h*.55),(.9,.06,1.1),glass('hw','#2D4D74','#9CC7F0',.05),M=M); b.box((-w/2+1+i*2,-d/2-.01,h*.55),(1.06,.05,1.26),flat('fr','#FFFFFF',.6),M=M)
def rock(b,x,y,z,r,seed,m=None,sq=.7):
    rng=np.random.default_rng(seed); n1,n2=14,9; ph=rng.uniform(0,9); P=[]
    for j in range(n2+1):
        t=math.pi*j/n2; row=[]
        for i in range(n1+1): a=TAU*(i%n1)/n1; d=(math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)); q=1+.22*math.sin(3*d[0]+ph)+.18*math.sin(4*d[1]+ph*2)+.12*math.sin(7*d[2]+5*d[0]+ph); row.append((x+d[0]*r*q,y+d[1]*r*q*.9,z+d[2]*r*q*sq))
        P.append(row)
    b.grid(P,m or rockmat(),True,flip=True)
def rockmat(name='rock',c='#8E8A84'):
    def f(g): p=g.pos(); n=g.noise(p,1.3,6,.65); v=g.voronoi(p,1.1,'F1'); nz=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]; col=g.ramp(n,[(.30,shade(c,.62)),(.55,c),(.75,shade(c,1.28))]); col=g.mixc(g.maprange(g.math('ADD',nz,g.math('SUBTRACT',n,.5)),.72,.95,0,.55),col,'#8FAE58'); g.out(g.bsdf(col,.85,spec=.2,normal=g.bump(g.math('ADD',n,g.math('MULTIPLY',v,.4)),.9,.18)))
    return mat(name,f)
def sandmat():
    def f(g):
        p=g.pos(); z=g.sep(p)[2]; n=g.noise(p,.8,5,.6); n2=g.noise(p,14,3,.6); w=g.maprange(g.math('ADD',z,g.math('MULTIPLY',g.math('SUBTRACT',g.noise(p,.12,3,.5),.5),.5)),.10,.55,1,0); c=g.mixc(g.maprange(n,.3,.7),'#EBD2A2','#FFF0CF'); c=g.mixc(w,c,'#B08F69'); N=g.bump(g.math('ADD',n,g.math('MULTIPLY',n2,.25)),g.mixf(w,.55,.04),.06); d=g.bsdf(c,.9,spec=.1,normal=N); lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5)
        k_=g.math('MULTIPLY',g.maprange(g.math('POWER',lw.outputs['Facing'],1.8),0,.9,.06,.90),w); g.out(g.node('ShaderNodeMixShader',{0:k_,1:d,2:g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.05,'Normal':N})}))
    return mat('sand',f)
def seascape(x0,x1,y0,y1,fn,res=700,deep='#0B4C93',shal='#4FD0CF',dscale=1/9.,wave=.10,scale=.8,foamw=2.2,lines=(0.,9.,20.),far=None,m2=1.6,rough=.09,refl=.62):
    """Sea over a height field: shallow water glows, foam follows the shore."""
    import cv2; X,Y=np.meshgrid(np.linspace(x0,x1,res,dtype=np.float32),np.linspace(y0,y1,res,dtype=np.float32)); Z=fn(X,Y); px=(x1-x0)/res; d=cv2.distanceTransform((Z<0).astype(np.uint8),cv2.DIST_L2,5)*px; wob=land.noise(X,Y,.05,3,seed=11)*3.; fo=np.zeros_like(Z)
    for i,l in enumerate(lines): fo=np.maximum(fo,np.exp(-((d-l+wob*(i>0))/(foamw*(1+.35*i)))**2)*(1-.24*i))
    fo[Z>.35]=0; dp=np.clip(-Z*dscale,0,1)**.65; D=Field(x0,x1,y0,y1,dp); F_=Field(x0,x1,y0,y1,fo); w=watermat('sea',deep,shal,wave,scale,rough,refl,1.); o=water(0.,x0,x1,y0,y1,w,D,F_,res//2*2,res//2*2)
    if far: e=far; w2=watermat('seafar',deep,deep,wave*m2,scale*.4,rough*1.4,refl,calm=.25); [water(-.05,a_,b_,c_,d_,w2,nx=41,ny=41) for a_,b_,c_,d_ in ((-e,e,y1-1,e),(-e,x0+1,-e*.2,y1),(x1-1,e,-e*.2,y1))]
    return o
def spheres(name,P,R,m):
    c=coll(name+'src',True); B_=B(); B_.lathe([(math.sin(math.pi*j/6),-math.cos(math.pi*j/6)) for j in range(7)],(0,0,0),m,8); B_.ob(name+'s',c); return scatter(name,P,np.zeros((len(P),3)),R,np.zeros(len(P)),c)
