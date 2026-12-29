"""Landmarks for the map: each one a small lit world with soft edges, so it settles into the ground around it."""
import sys; sys.path.insert(0,'src')
from env import *; from models import *
import k,grade,cv2,land
from skylib import sky as mksky,DAY,save,hexc
from grade import tone,anime,edges
ST={}
def stage(w,h,ppm,ax,ay,elev=24,yaw=-24,scale=2.,spp=24,lights=(-.62,-.46,.64),amb=1.2,sun_e=4.9):
    """w,h in map pixels; ppm pixels per metre; ax,ay where the ground point (0,0,0) lands."""
    reset(int(w*scale),int(h*scale),spp); e,a=math.radians(elev),math.radians(yaw); f=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),-math.sin(e))); r=Vector((math.cos(a),-math.sin(a),0)); u=r.cross(f); c=bpy.data.cameras.new('cam'); o=link(bpy.data.objects.new('cam',c)); c.type='ORTHO'; c.ortho_scale=max(w,h)/ppm; c.clip_end=1500; o.location=-f*400+r*((w/2-ax)/ppm)+u*((ay-h/2)/ppm); o.rotation_euler=f.to_track_quat('-Z','Y').to_euler(); k.S.camera=o
    world(strength=amb); L=Vector(lights); L=Matrix.Rotation(-a,3,'Z')@L; sun(tuple(L),sun_e,'#FFF0D8',.8); vl=k.S.view_layers[0]; av=vl.aovs.add(); av.name='gr'; av.type='VALUE'; ST.update(w=w,h=h,ppm=ppm,ax=ax,ay=ay,scale=scale,L=tuple(L),f=f,r=r,u=u,e=e,a=a)
def mark(*ms):
    """These materials are ground: they fade out at the rim."""
    for m in ms: t=m.node_tree; n=t.nodes.new('ShaderNodeOutputAOV'); n.aov_name='gr'; v=t.nodes.new('ShaderNodeValue'); v.outputs[0].default_value=1.; t.links.new(v.outputs[0],n.inputs['Value'])
def shoot(name,rim,exposure=1.16,edge=.28,soft=.30,wob=.10):
    """rim: (cx,cy,rx,ry) in map pixels, the oval in which the ground stays solid."""
    soften(); p=render('/tmp/sp-'+name); ch=readexr(p); os.remove(p); a=np.clip(ch['Combined.A'],0,1); rgb=np.dstack([ch['Combined.'+q] for q in 'RGB']); c=anime(tone(rgb/np.maximum(a,1e-3)[...,None]*exposure),1.20); N=np.dstack([ch['Normal.'+q] for q in 'XYZ']); Z=ch['Depth.Z']; c=c+(edges(N,np.maximum(Z,1),a,ST['L'])*edge)[...,None]*(1-c)*np.array([1.,.96,.86],np.float32); g=np.clip(ch.get('gr.X',ch.get('gr.V',list(ch.values())[0]*0)),0,1)
    h,w=a.shape; s=ST['scale']; Y,X=np.mgrid[0:h,0:w].astype(np.float32)/s; d=np.hypot((X-rim[0])/rim[2],(Y-rim[1])/rim[3])*(1+wob*land.noise(X,Y,.035,3,seed=5)); m=1-land.smooth(1-soft,1.,d); al=np.clip(a-g-.004,0,1)*1.004+np.minimum(a,g)*m if g.max()>0 else a; al=np.clip(al,0,1); o=np.clip(c,0,1); o=o+(o-cv2.GaussianBlur(o,(0,0),1.1))*.35; b=cv2.GaussianBlur(np.clip(o-.8,0,1)*al[...,None],(0,0),5*s)*.5; o=1-(1-np.clip(o,0,1))*(1-b); im=np.dstack([np.clip(o,0,1),al]); os.makedirs('spr',exist_ok=True); cv2.imwrite(f'spr/{name}.png',(im[...,[2,1,0,3]]*255+.5).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,3]); print(name,im.shape,'ground',round(float(g.max()),2)); return im
def soften():
    for n in ('grass',): n in k._mats and mark(k._mats[n])
def lawn(name='lawn',a='#3C8F47',b='#74BB47',c='#C4E066'): return groundmat(name,a,b,c,scale=.10)
def disc(m,r,z=0.,n=72,name='disc'): 
    P=[(0,0,z)]+[(q*r/14*math.cos(TAU*i/n),q*r/14*math.sin(TAU*i/n),z) for q in range(1,15) for i in range(n)]; F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(q-1)*n+i,1+q*n+i,1+q*n+(i+1)%n,1+(q-1)*n+(i+1)%n) for q in range(1,14) for i in range(n)]; return mesh(name,P,F,m,smooth=True)
def s_jam(sc,spp):
    stage(300,350,8.6,150,268,22,-26,sc,spp); g=lawn(); pv=paving('pv','#E9DECB','#CDBFA9',.55,1.1,1.1); mark(g,pv); disc(g,24.,-.10); disc(pv,11.5,-.04,name='pz'); b=B(); jam(b); st=flat('curb','#F2ECDF',.7); r=np.random.default_rng(3); beds=[(-7.2,-5.6,3.4,3.),(7.4,-5.2,3.4,3.),(-8.4,2.6,3.,4.),(8.2,3.2,3.,4.)]
    for x,y,w,d in beds: b.box((x,y,.2),(w,d,.42),st); b.box((x,y,.28),(w-.3,d-.3,.42),flat('soil','#6B4A32',.9))
    [lamp(b,x,y,3.4) for x,y in ((-4.4,-8.4),(4.6,-8.2))]; b.ob('j'); L=lib(('hero','mid','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B')); P=np.concatenate([np.c_[r.uniform(x-w/2+.4,x+w/2-.4,16),r.uniform(y-d/2+.4,y+d/2-.4,16)] for x,y,w,d in beds]); put('bd',L['bush'],P,.62,.42); P=np.concatenate([np.c_[r.uniform(x-w/2+.2,x+w/2-.2,40),r.uniform(y-d/2+.2,y+d/2-.2,40)] for x,y,w,d in beds]); put('fl',L['flowers'],P,1.7,.72)
    put('tr',L['hero'],[(-11.6,-1.2),(11.8,-.6),(-9.6,8.2),(9.8,8.8),(-13.5,5.),(14.,5.6)],[1.15,1.1,1.3,1.35,1.2,1.15],0.); P=np.c_[r.normal(0,1,2600),r.normal(0,1,2600)]*12; q=np.hypot(P[:,0],P[:,1]); P=P[(q>11.8)&(q<21)]; put('gr',L['grass'],P,1.5,0.); return shoot('jam',(150,268,140,62))
def s_istano(sc,spp):
    stage(450,340,12.2,225,254,23,-20,sc,spp); g=lawn(); pv=paving('pv','#E9DECB','#CDBFA9',.55,1.1,1.1); mark(g,pv); disc(g,26.,-.10); b=B(); istano(b); b.box((0,-13.6,-.06),(4.4,9.,.1),pv); st=flat('curb','#F2ECDF',.7); [b.box((s*2.35,-13.6,.08),(.28,9.,.24),st) for s in (-1,1)]; b.ob('i'); L=lib(('hero','mid','bush'),flowers=('#FFFFFF','#F48FB6','#FFE27A','#FF8A6B'),palms=3); r=np.random.default_rng(4)
    P=np.c_[r.uniform(-9.2,9.2,56),np.full(56,-5.0)+r.normal(0,.2,56)]; put('hd',L['bush'],P[np.abs(P[:,0])>2.7],.66,.05); P=np.c_[r.uniform(-9.6,9.6,300),r.normal(-5.8,.35,300)]; put('fl',L['flowers'],P[np.abs(P[:,0])>2.7],1.5,0.); put('tr',L['hero'],[(-13.6,-1.),(13.8,-.6),(-12.,5.6),(12.4,6.),(-14.9,2.8),(14.6,3.4),(-7,8.6),(7,8.8)],[1.05,1.05,1.3,1.3,1.0,1.0,1.35,1.35],0.); put('pl',L['palm'],[(-11.6,-5.6),(11.4,-6.)],[.95,1.],0.); P=np.c_[r.uniform(-17,17,4200),r.uniform(-14,9,4200)]; P=P[(np.abs(P[:,0])>2.6)|(P[:,1]>-9)]; put('gr',L['grass'],P,1.25,0.); return shoot('istano',(225,258,216,78))
def s_danau(sc,spp):
    # one unit is ten map pixels
    stage(500,280,10.,250,152,27,0,sc,spp); RX,RY=14.6,12.2
    def hf(X,Y): a=1+.13*land.noise(X,Y,.10,4,seed=3); r=np.hypot(X/RX,Y/RY)*a; rg=land.noise(X,Y,.13,5,seed=6,kind='ridge'); bk=np.clip((Y+4)/14,0,1); return np.where(r<1,-.5,0)+land.smooth(1.0,1.05,r)*.25+land.smooth(1.02,1.42,r)*(1.5+4.2*bk)*(.55+.75*rg)*(1-land.smooth(1.42,1.75,r)*.75)
    import map as mp
    def wm(g): p=g.pos(); lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); rp=g.noise(g.scale(p,(1.,2.,1.)),2.2,3,.6); N=g.bump(rp,.10,.02); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.03,'Normal':N}); c=g.mixc(g.noise(p,.12,3,.5),'#1C6FC2','#3FA0DE'); d=g.node('ShaderNodeAddShader',{0:g.bsdf(c,.9),1:g.node('ShaderNodeEmission',{0:c,1:.22})}); g.out(g.node('ShaderNodeMixShader',{0:.74,1:d,2:gl}))
    g=lawn(); mark(g); terrain('g',-34,34,-30,30,hf,g,560,500); water(0.,-16,16,-14,14,mat('dw',wm),nx=31,ny=31)
    # a painted sky that only the lake can see, laid square to the mirrored view
    up=int(700); skyim=mksky(1500,up,up*1.02,[('r1',-.05,1.0,1.1,.35),('t5',-.06,1.0,.46,.05),('b3',.40,1.0,.50,.08),('t2',.20,1.0,.50,.02),('t4',.62,1.0,.48,.05)],DAY,3,sun=None,wisps=.4); import OpenEXR; pth='/tmp/lake-%d.exr'%os.getpid(); OpenEXR.File({'compression':OpenEXR.ZIP_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':grade.untone(skyim).astype(np.float32).copy(order='C')}).write(pth); im=bpy.data.images.load(pth); im.colorspace_settings.name='Non-Color'
    def km(g): t=g.n.new('ShaderNodeTexImage'); t.image=im; t.extension='EXTEND'; g.set(t,0,g.attr('uv',out=1)); g.out(g.node('ShaderNodeEmission',{0:t.outputs[0],1:1.1}))
    f=ST['f']; rf=Vector((f.x,f.y,-f.z)); u=ST['r'].cross(rf)*-1; u=u if u.z>0 else -u; C_=rf*120; hw,hh=20.,8.4; b=B(); q=[C_-ST['r']*hw-u*hh*.95,C_+ST['r']*hw-u*hh*.95,C_+ST['r']*hw+u*hh*1.05,C_-ST['r']*hw+u*hh*1.05]; b.quad([tuple(v) for v in q],mat('dk',km)); o=b.ob('card')
    for a_ in ('visible_camera','visible_diffuse','visible_shadow','visible_transmission'): setattr(o,a_,False)
    L=lib(('mid','far','bush'),False,False,palms=3,tone=dict(mid=('lush','lush2','fresh','lush','lush2','fresh'),far=('lush2','lush','fresh','lush2','lush'))); r=np.random.default_rng(5); P=np.c_[r.uniform(-25,25,9000),r.uniform(-16,23,9000)].astype(np.float32); z=hf(P[:,0],P[:,1]); rr=np.hypot(P[:,0]/RX,P[:,1]/RY); K_=(z>.32)&(rr>1.10)&(rr<1.62); P=P[K_][:3600]; put('mt',L['mid'],P,r.uniform(.25,.40,len(P))*.95,hf); P=np.c_[r.uniform(-17,17,1500),r.uniform(-14,14,1500)].astype(np.float32); z=hf(P[:,0],P[:,1]); K_=(z>.14)&(z<.40); put('pl',L['palm'],P[K_][:26],r.uniform(.40,.58,min(26,K_.sum())),hf)
    hc=coll('hs',True); [house(b_,0,0,7+i%2*2,5.4,3.+(i%3)*.8,0,('tile','tile2','zinc')[i],('#FBF5E9','#FFFFFF','#EDF1F2')[i],2.4) or b_.ob('h%d'%i,hc) for i in range(3) for b_ in (B(),)]; aa=r.uniform(0,TAU,60); P=np.c_[np.cos(aa)*RX*1.085,np.sin(aa)*RY*1.085].astype(np.float32); z=hf(P[:,0],P[:,1]); K_=(z>.10)&(z<1.1); P=P[K_][:30]; scatter('hh',np.c_[P,hf(P[:,0],P[:,1])-.03],np.c_[np.zeros((len(P),2)),r.uniform(-.6,.6,len(P))],r.uniform(.14,.18,len(P)),r.integers(0,3,len(P)),hc)
    b=B(); [perahu(b,x,y,a_,1.7,c_,.02) for x,y,a_,c_ in ((-4.5,-5.2,.3,'#E8543F'),(3.4,-7.4,-.3,'#F2B33D'),(6.6,1.6,.5,'#F7F6F2'))]; b.ob('bt'); return shoot('danau',(250,146,238,122),soft=.34)
def s_pantai(sc,spp):
    stage(430,260,11.,200,172,25,-14,sc,spp); r=np.random.default_rng(6); sd=mat('sandp',lambda g:(lambda p:(lambda n,n2:g.out(g.bsdf(g.mixc(g.maprange(n,.3,.7),'#EFD6A4','#FFF3D4'),.95,spec=.05,normal=g.bump(g.math('ADD',n,g.math('MULTIPLY',n2,.3)),.5,.06))))(g.noise(p,.8,5,.6),g.noise(p,9,3,.6)))(g.pos())); mark(sd); fn=lambda X,Y:land.noise(X,Y,.12,4,seed=3)*.22; terrain('g',-26,26,-18,18,fn,sd,260,200)
    b=B(); ux,uy=-1.2,-1.4; n=16
    b.cyl((ux,uy,-.2),(ux+.35,uy,3.6),.06,.05,flat('pole','#F5F2EA',.4),8)
    for i in range(n): a0,a1=TAU*i/n,TAU*(i+1)/n; c=Vector((ux+.40,uy,3.95)); b.grid([[c+Vector((rr*math.cos(a),rr*math.sin(a),zz)) for a in (a0,a1)] for rr,zz in ((0,0),(1.15,-.22),(2.1,-.74),(2.6,-1.25))],flat('um%d'%(i//2%2),('#E8503F','#FFF8EC')[i//2%2],.6),True)
    b.box((ux-1.5,uy-1.2,.18),(1.6,3.,.07),flat('mat','#F6C84C',.8)); b.box((ux+2.4,uy-1.6,.18),(1.6,3.,.07),flat('mat2','#4FA3D9',.8)); b.lathe([(math.sin(math.pi*j/10)*.42,-math.cos(math.pi*j/10)*.42) for j in range(11)],(ux+3.9,uy-3.2,.55),mat('ball',lambda g:g.out(g.bsdf(g.ramp(g.math('FRACT',g.math('MULTIPLY',g.math('ARCTAN2',g.sep(g.coord('Object'))[1],g.sep(g.coord('Object'))[0]),.955)),[(0,'#E8503F'),(.5,'#FFFFFF')],'CONSTANT'),.35,spec=.5))),20)
    rm=rockmat('rk','#8C8078'); rock(b,-10.6,2.8,.5,2.7,3,rm,.62); rock(b,-8.4,1.4,.4,1.4,8,rm,.70); rock(b,-7.3,.6,.25,.75,5,rm,.75); [rock(b,x,y,.1,s_,i+9,rm) for i,(x,y,s_) in enumerate(((-13.4,1.2,1.3),(-12.6,5.4,1.6),(-9.2,5.8,1.1)))]; perahu(b,7.6,2.2,1.25,8.,'#2F8FC4',.45); perahu(b,12.,4.6,1.05,7.4,'#E8543F',.45); b.ob('p'); L=lib(('mid','bush'),flowers=('#FFFFFF','#F48FB6','#FF8A6B'),palms=4); put('pl',L['palm'],[(4.4,7.2),(8.6,8.6),(12.6,8.0),(.4,8.8),(15.2,5.4)],[1.4,1.6,1.45,1.3,1.2],0.,3); P=np.c_[r.uniform(-3,16,60),r.normal(9.4,.9,60)]; put('bu',L['bush'],P,r.uniform(.8,1.5,60),fn); P=np.c_[r.uniform(-4,16.5,900),r.normal(8.4,1.1,900)]; put('gr',L['grass'],P,1.6,fn); return shoot('pantai',(206,170,166,58),soft=.42)
def s_ombak(sc,spp):
    import map as mp; rs=np.random.default_rng(3); stage(360,230,12.6,196,150,17,40,sc,spp,(.10,.60,.70),1.35,5.0)
    ny,ns=250,96; ys=np.linspace(-15.5,15.5,ny); P=[];A=[];Fo=[];lip=[]; S_=lambda a_,b_,v:float(land.smooth(a_,b_,np.array(v)))
    for y in ys:
        e=S_(-15.5,1.5,y); Hh=2.75*(.015+.985*e)*(1-.35*S_(10,15.5,y))+.05*math.sin(y*.7); ph=math.radians(56+64*S_(-13,-2,y)+104*S_(-3,5.5,y)+4*math.sin(y*.9)+3*math.sin(y*2.3)); row=[];a=[];f=[]; cz=Hh*1.02-.20*e; R0=Hh*1.12
        for i in range(ns):
            u=i/(ns-1)
            if u<.26: q_=u/.26; x=-7*(1-q_)**1.6; z=-.40+(cz-R0*.98+.40)*q_**2.0; f_=0.; d=0.
            else: q_=(u-.26)/.74; an=-math.pi/2+ph*q_; r=R0*(1-.12*q_**2); x=r*math.cos(an)*1.04-(.35*Hh*q_**3 if ph>2 else 0); z=cz+r*math.sin(an)*.98; d=min(1,q_*1.02); f_=np.clip((q_-.965)/.035,0,1)*(ph>1.75)
            row.append((x,y,z)); a.append(d); f.append(f_)
        P.append(row); A.append(a); Fo.append(f); lip.append((row[-1],ph,Hh,y))
    P=np.array(P); bk=[]
    for j,y in enumerate(ys): tp=P[j]; m=int(np.argmax(tp[:,2])); sx,sz=tp[m,0],tp[m,2]; bk.append([(sx-.10+.10*v+7*v**1.25,y,(sz+.10)*(1-S_(0,.70,v))-.03-.5*S_(.5,.8,v)) for v in np.linspace(0,1,40)])
    def wm(g):
        d=g.attr('up',out=2); s=g.attr('uvw',out=1); st=g.noise(g.scale(s,(1.,.16,1.)),2.6,5,.62); fine=g.noise(g.scale(s,(1.,.35,1.)),9.,4,.6); c=g.ramp(d,[(0,'#0A5DB0'),(.22,'#0C74BC'),(.48,'#129FC8'),(.74,'#3CCBD0'),(.93,'#A4F2E6'),(1,'#ECFFFA')]); c=g.mixc(g.maprange(st,.42,.66,0,.55),c,g.ramp(d,[(0,'#1A80C8'),(.5,'#48C6D6'),(1,'#DEFFF6')])); N=g.bump(g.math('ADD',st,g.math('MULTIPLY',fine,.30)),.55,.16); lw=g.n.new('ShaderNodeLayerWeight'); g.set(lw,'Blend',.5); g.set(lw,'Normal',N); k_=g.maprange(g.math('POWER',lw.outputs['Facing'],2.4),0,.9,.05,.45)
        m=g.node('ShaderNodeAddShader',{0:g.node('ShaderNodeMixShader',{0:.6,1:g.node('ShaderNodeBsdfDiffuse',{'Color':c}),2:g.node('ShaderNodeBsdfTranslucent',{'Color':c})}),1:g.node('ShaderNodeEmission',{0:c,1:g.maprange(d,0,1,.16,.34)})}); m=g.node('ShaderNodeMixShader',{0:k_,1:m,2:g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.06,'Normal':N})}); vein=g.math('ABSOLUTE',g.math('SUBTRACT',g.noise(g.scale(s,(1.,.22,1.)),3.4,5,.68,.6),.5)); fk=g.math('MAXIMUM',g.maprange(vein,.0,.022,.60,0),g.maprange(g.math('ADD',g.attr('foam',out=2),g.math('MULTIPLY',g.math('SUBTRACT',fine,.5),.9)),.40,.60)); g.out(g.node('ShaderNodeMixShader',{0:fk,1:m,2:g.bsdf('#F8FDFF',.6,emit='#DDF2FF',estr=.2)}))
    M_=mat('wave',wm); i=np.arange(ny*ns).reshape(ny,ns); L_=np.linspace(0,9,ns); mesh('wave',P.reshape(-1,3),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),M_,smooth=True,attrs={'up':np.array(A).ravel(),'foam':np.array(Fo).ravel(),'uvw':np.stack([np.repeat(ys[:,None],ns,1),np.repeat(L_[None],ny,0),np.zeros((ny,ns))],-1).reshape(-1,3)}); bk=np.array(bk); n2=bk.shape[1]; i=np.arange(ny*n2).reshape(ny,n2); mesh('back',bk.reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),M_,smooth=True,attrs={'up':np.repeat(np.linspace(.85,0,n2)[None],ny,0).ravel(),'foam':np.repeat((np.linspace(1,0,n2)**7*.5)[None],ny,0).ravel(),'uvw':np.stack([bk[...,1],np.repeat(np.linspace(9,14,n2)[None],ny,0),bk[...,2]*0],-1).reshape(-1,3)})
    pts=[];rr=[]
    for (x,y,z),ph,Hh,_ in lip:
        k_=S_(1.9,3.6,ph); far=S_(3.5,9.5,y); m=int(26*k_+(6 if ph>1.75 else 0)); pts.append(np.c_[rs.normal(x-.02,.04+.05*k_,m),rs.normal(y,.12,m),rs.normal(z,.05,m)]); rr.append(rs.gamma(1.5,.010,m)+.004)
        if ph>3.1: im=int(140+420*far); pts.append(np.c_[rs.normal(x-.30,.45+.7*far,im),rs.normal(y,.14,im),np.abs(rs.normal(0,.20+.80*far,im))]); rr.append(np.minimum(rs.gamma(1.6,.012+.014*far,im)+.006,.085))
        if far>.3: im=int(560*far); pts.append(np.c_[rs.normal(x+.5,1.0,im),rs.normal(y,.14,im),np.abs(rs.normal(.9,1.0,im))]); rr.append(np.minimum(rs.gamma(1.7,.018,im)+.008,.09))
        cr=int(4+5*k_); pts.append(np.c_[rs.normal(.30,.40,cr),rs.normal(y,.12,cr),Hh*2.10+np.abs(rs.normal(0,.22,cr))]); rr.append(rs.gamma(1.2,.008,cr)+.003)
    pts=np.concatenate(pts); rr=np.concatenate(rr); K_=pts[:,2]>-.05; fm=mat('foam',lambda g:g.out(g.bsdf('#FBFEFF',.5,emit='#E4F4FF',estr=.22))); spheres('foam',pts[K_],rr[K_],fm)
    # the sea around it, painted like the map's sea
    q=np.linspace(-26,26,300); GX,GY=np.meshgrid(q,q); fo=np.exp(-((GX+1.6)/2.3)**2)*np.clip((GY-1.5)/3,0,1)*np.clip((22-GY)/6,0,1)*1.15+np.exp(-((GX+1.6)/3.6)**2-((GY-15.5)/3.4)**2)+np.exp(-((GX+3.4+GY*.12)/.55)**2)*np.clip((4-np.abs(GY+3))/3,0,1)*.62; se=mat('sea',mp.seashader); mark(se); mark(M_) if False else None; j=np.arange(GX.size).reshape(GX.shape); mesh('sea',np.stack([GX,GY,GX*0-.05],-1).reshape(-1,3),np.stack([j[:-1,:-1],j[:-1,1:],j[1:,1:],j[1:,:-1]],-1).reshape(-1,4),se,smooth=True,attrs=dict(dout=np.full(GX.size,40.),foam=np.clip(fo,0,1.1).ravel(),glit=np.zeros(GX.size),fy=np.full(GX.size,.8),mp=np.stack([GX*12.6,GY*12.6,GX*0],-1).reshape(-1,3)))
    b=B(); surfer(b,Vector((-.75,-.6,1.10)),1.35,(-.50,-.86)); b.ob('surfer'); return shoot('ombak',(190,146,166,78),1.06,edge=.10,soft=.46)
def surfer(b,o,s,d):
    sk=flat('skin','#B9774E',.55); sh_=flat('short','#E4483A',.6); hr=flat('hair','#2A2426',.6); bd=flat('board','#FFF3D6',.25,.03,spec=.6); fw=Vector((*d,0)).normalized(); sd=Vector((-fw.y,fw.x,0)); q_=lambda f_,s_,u_:o+(fw*f_+sd*s_+Vector((0,0,u_+.10*f_)))*s
    b.grid([[q_(1.02*t,.27*f*max(0,1-abs(t)**2.4)**.6,.0+.16*max(0,t)**3+.02*e) for t in [-1+i/14 for i in range(29)]] for f,e in ((-1,0),(-.6,1.4),(0,1.9),(.6,1.4),(1,0))],bd,True); J=dict(bf=q_(-.46,.02,.08),ff_=q_(.44,-.02,.08),bk_=q_(-.40,.26,.38),fk=q_(.46,.24,.42),hp=q_(-.10,.02,.50),ch=q_(.06,.20,.92),nk=q_(.12,.25,1.08),hd=q_(.17,.29,1.24)); limb=lambda pts_,r0,r1,m:b.tube(pts_,lambda t:(r0+(r1-r0)*t)*s,m,10); ball=lambda p,r_,m,z_=1.:b.lathe([(math.sin(math.pi*j/8)*r_*s,-math.cos(math.pi*j/8)*r_*s*z_) for j in range(9)],tuple(p),m,14)
    limb([J['bf'],J['bk_']],.055,.075,sk); limb([J['bk_'],J['hp']],.075,.105,sh_); limb([J['ff_'],J['fk']],.055,.075,sk); limb([J['fk'],J['hp']],.075,.105,sh_); limb([J['hp']-Vector((0,0,.05*s)),J['hp'].lerp(J['ch'],.35)],.125,.125,sh_); limb([J['hp'].lerp(J['ch'],.25),J['ch'],J['nk']],.125,.10,sk); [ball(p,r_,m) for p,r_,m in ((J['ch']+sd*.05*s,.142,sk),(J['ch']-sd*.05*s,.142,sk),(J['hp'],.13,sh_),(J['bk_'],.078,sk),(J['fk'],.078,sk))]
    limb([J['ch']+Vector((0,0,.10*s)),q_(.44,.30,.98),q_(.78,.16,1.10)],.052,.032,sk); limb([J['ch']+Vector((0,0,.10*s)),q_(-.30,.36,1.04),q_(-.62,.30,1.28)],.052,.032,sk); ball(J['hd'],.105,sk,1.2); b.lathe([(math.sin(math.pi*j/8)*.116*s,-math.cos(math.pi*j/8)*.128*s) for j in range(3,9)],tuple(J['hd']-fw*.03*s+Vector((0,0,.025*s))),hr,14)
def s_kerbau(sc,spp):
    """The guide: a young buffalo, built from soft volumes that melt into one skin."""
    stage(170,150,56.,82,130,12,0,sc,spp,(-.60,-.62,.62),1.35,4.6)
    import bmesh; mb=bpy.data.metaballs.new('mb'); mb.resolution=.030; mb.render_resolution=.022; mb.threshold=.35; mo=link(bpy.data.objects.new('mb',mb)); R_=Matrix.Rotation(math.radians(-36),4,'Z')
    def el(c,r,sz=(1,1,1),rot=(0,0,0),kind='ELLIPSOID'): e=mb.elements.new(type=kind); e.co=c; e.radius=r*1.62; e.size_x,e.size_y,e.size_z=sz; e.rotation=Euler(rot).to_quaternion(); e.stiffness=4.; return e
    # x runs from tail to head
    el((-.27,0,1.00),.285,(1.15,.98,1.0)); el((.04,0,.985),.290,(1.15,1.0,1.0)); el((.30,0,1.01),.270,(1.0,.95,1.08)); el((.50,0,1.16),.185,(1.1,.86,1.05),(0,-.8,0)); el((.70,0,1.36),.225,(1.02,.96,1.02)); el((.885,0,1.255),.150,(1.12,1.0,.88),(0,.40,0)); el((.985,0,1.19),.112,(1.0,1.16,.84))
    for sx,ys_ in ((-.40,.145),(.33,.135)):
        for sg in (-1,1): x0=sx+(.035 if sg>0 else -.035); el((x0,sg*ys_,.70),.105,(.95,.9,1.75)); el((x0+.01,sg*ys_,.42),.066,(1,.95,1.9)); el((x0+.015,sg*ys_,.20),.058,(1,.95,1.7)); el((x0+.03,sg*ys_,.065),.070,(1.1,.95,.9))
    k.S.view_layers[0].update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(mo.evaluated_get(dg)); bpy.data.objects.remove(mo); o=link(bpy.data.objects.new('kb',me)); o.matrix_world=R_; md=o.modifiers.new('s','CORRECTIVE_SMOOTH' if False else 'SMOOTH'); md.factor=.5; md.iterations=8; me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    def sk(g):
        p=g.coord('Object'); x=g.sep(p); n=g.noise(p,3.,4,.55); f=g.noise(g.scale(p,(1.,1.,.35)),60.,3,.6); c=g.mixc(g.maprange(n,.3,.7),'#3B3238','#554850'); c=g.mixc(g.maprange(x[2],.86,.30,0,.42),c,'#8F7B74'); muz=g.maprange(g.math('ADD',x[0],g.math('MULTIPLY',g.math('SUBTRACT',n,.5),.10)),.93,1.03,0,.85); c=g.mixc(muz,c,'#C79C92'); c=g.mixc(g.maprange(x[2],.10,.05),c,'#3A3338'); g.out(g.bsdf(g.mixc(g.maprange(f,.35,.65,0,.10),c,'#D8C8C8'),.62,spec=.25,normal=g.bump(f,.25,.01),sss=.12))
    me.materials.clear(); me.materials.append(mat('kskin',sk)); T=lambda *p:R_@Vector(p); b=B(); hn=flat('horn','#CFC2AC',.45,.12); ear=mat('kear',lambda g:g.out(g.bsdf('#463B42',.7))); ine=flat('kin','#E3AFA6',.7); eye=mat('keye',lambda g:g.out(g.bsdf('#160F10',.04,spec=1.,coat=1.))); hoof=flat('hoof','#3A3338',.5)
    dep=bpy.context.evaluated_depsgraph_get(); oe=o.evaluated_get(dep)
    def on(p,d):
        """The point on the skin seen from outside along d."""
        d=Vector(d).normalized(); ok,l,nn,_=oe.ray_cast(Vector(p)-d*1.2,d); return (l,nn) if ok else (Vector(p),-d)
    RR=R_.to_3x3(); ball=lambda c_,r_,m_,sx=1.,sy=1.,sz=1.:b.lathe([(math.sin(math.pi*j/12)*r_,-math.cos(math.pi*j/12)*r_*sz) for j in range(13)],tuple(c_),m_,20,sx=sx,sy=sy)
    for sg in (-1,1):
        b.tube([T(.66,sg*.10,1.52),T(.63,sg*.150,1.60),T(.62,sg*.175,1.68),T(.645,sg*.165,1.75)],lambda t:.034*(1-t)**.7+.006,hn,10)
        E0=T(.62,sg*.17,1.44); n_=14; tip=T(.55,sg*.47,1.36); up=(RR@Vector((-.12,0,1))).normalized(); fw=(RR@Vector((1,0,.12))).normalized(); prof=[(E0.lerp(tip,t)+Vector((0,0,-.05*t*t)),.098*math.sin(math.pi*min(1,.16+.84*t))**.8*(1-.15*t)+.004) for t in [i/n_ for i in range(n_+1)]]
        b.grid([[c_+up*w_*q_+fw*(.030*(1-q_*q_)-.012) for c_,w_ in prof] for q_ in (-1,-.6,-.2,.2,.6,1)],ear,True); b.grid([[c_+up*w_*.70*q_+fw*(.030*(1-q_*q_)+.002) for c_,w_ in prof[1:-1]] for q_ in (-1,-.5,0,.5,1)],ine,True); b.grid([[c_+up*w_*q_-fw*.016 for c_,w_ in prof] for q_ in (-1,-.6,-.2,.2,.6,1)],ear,True)
        p,nn=on((.815,sg*.02,1.395),(-.42,-sg*.90,-.05)); pw=R_@p; nw=(RR@nn).normalized(); ball(pw-nw*.030,.066,flat('lid','#2A2227',.6)); ball(pw-nw*.016,.061,eye); lt=(Vector(ST['L'])*.45+Vector((0,0,.35))-ST['f']*.8).normalized(); ball(pw-nw*.016+lt*.056,.0135,mat('glint',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#FFFFFF',1:2.5})))); ball(pw-nw*.016+(lt*.4-ST['f']-Vector((0,0,.75))).normalized()*.057,.0075,mat('glint2',lambda g:g.out(g.node('ShaderNodeEmission',{0:'#9CC7F5',1:1.3}))))
        side=nw.cross(Vector((0,0,1))).normalized(); b.tube([pw-nw*.012+(side*math.cos(t)+Vector((0,0,1))*math.sin(t))*.064+nw*.016 for t in np.linspace(.35,math.pi-.35,12)],.008,flat('lash','#1C1518',.6),6)
        p,nn=on((1.02,sg*.048,1.225),(-1,-sg*.12,0)); pw=R_@p; ball(pw-(RR@nn)*.006,.017,flat('nose','#5E3838',.6),1.,1.,.75)
    mp_=[on((1.0,y,1.142-.012*math.cos(y*22)),(-1,0,.10))[0] for y in np.linspace(-.075,.075,9)]; b.tube([R_@p for p in mp_],.0055,flat('nose','#5E3838',.6),6)
    b.tube([T(-.60,0,1.12),T(-.70,.01,.98),T(-.72,.02,.76),T(-.70,.02,.60)],lambda t:.024-.011*t,ear,8); b.lathe([(.001,-.12),(.035,-.08),(.030,.02),(.010,.08)],tuple(T(-.70,.02,.55)),hoof,10)
    # a plain rope and a small bell, nothing that claims a motif
    rp=flat('rope2','#E9D9B4',.8,.15,20.); rg=[]
    for t in np.linspace(0,TAU,41): dv=Vector((-.66*math.cos(t),math.sin(t),.75*math.cos(t))); p,nn=on((.475,0,1.135),tuple(-dv)); rg.append(R_@(p+nn*.012))
    b.tube(rg,.016,rp,8); lo=min(rg,key=lambda v:v.z); b.lathe([(.001,.065),(.022,.06),(.036,.02),(.048,-.045),(.052,-.055),(.040,-.052)],(lo.x+.02,lo.y-.03,lo.z-.045),gold(),18); b.ob('parts')
    g=lawn(); mark(g); disc(g,3.2,-.01); L=lib((),flowers=('#FFFFFF','#F48FB6','#FFE27A')); r=np.random.default_rng(6); P=np.c_[r.normal(0,.95,800),r.normal(.10,.55,800)]; put('gr',L['grass'],P,r.uniform(.28,.52,800),0.); P=np.c_[r.normal(0,.9,16),r.normal(-.40,.24,16)]; put('fl',L['flowers'],P,.62,0.); return shoot('kerbau',(84,130,74,22),1.18,edge=.22,soft=.55)
if __name__=='__main__':
    n,sc,spp=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); globals()['s_'+n](sc,spp)
