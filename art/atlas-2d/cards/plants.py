"""Grass, flowers, leafy trees, palms. Leaves are small cards that share the crown's soft normals, so crowns read as light and shade with crisp edges."""
from k import *
import k
def leafmat(name,dark,mid,light,glow=.35,var=.12):
    def f(g):
        n=g.attr('sn',out=1); vt=g.n.new('ShaderNodeVectorTransform'); vt.vector_type='NORMAL'; vt.convert_from='OBJECT'; vt.convert_to='WORLD'; g.set(vt,0,n); N=vt.outputs[0]
        r=g.attr('lr',out=2); t=g.attr('tint','INSTANCER',2); inner=g.attr('dep',out=2)
        c=g.mixc(g.maprange(r,0,1,0,1),dark,mid); c=g.mixc(g.maprange(inner,.35,1.0),c,light)
        hs=g.n.new('ShaderNodeHueSaturation'); g.set(hs,'Hue',g.maprange(t,0,1,.5-var*.16,.5+var*.12)); g.set(hs,'Value',g.maprange(t,0,1,1-var,1+var)); g.set(hs,'Color',c); c=hs.outputs[0]
        d=g.node('ShaderNodeBsdfDiffuse',{'Color':c,'Normal':N}); neg=g.node('ShaderNodeVectorMath',{0:N,1:(-1,-1,-1)},operation='MULTIPLY'); tr=g.node('ShaderNodeBsdfTranslucent',{'Color':c,'Normal':neg}); a=g.node('ShaderNodeMixShader',{0:.5,1:d,2:tr})
        warm=g.mixc(.55,c,light); tr2=g.node('ShaderNodeBsdfTranslucent',{'Color':warm}); a=g.node('ShaderNodeMixShader',{0:glow,1:a,2:tr2})
        gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.42}); a=g.node('ShaderNodeMixShader',{0:.05,1:a,2:gl}); g.out(a)
    return mat(name,f)
def cards(rng,C,R,n,size,mat_,name,coll,flat=1.,trunk=None,droop=0.):
    """C: crown lobes (m,3), R: lobe radii. n leaves in total."""
    C=np.asarray(C,np.float32); R=np.asarray(R,np.float32); w=R**2/np.sum(R**2); i=rng.choice(len(C),n,p=w)
    d=rng.normal(size=(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; rad=rng.uniform(.55,1.03,n)**.6
    P=C[i]+d*(R[i]*rad)[:,None]*np.array([1,1,flat]); sn=d*np.array([1,1,1/flat]); mid=C.mean(0); far=P-mid; far/=np.linalg.norm(far,axis=1)[:,None]+1e-6; sn=.62*sn+.38*far+rng.normal(size=(n,3))*.16; sn/=np.linalg.norm(sn,axis=1)[:,None]
    # leaf frame: mostly facing outwards, random twist
    f=sn+rng.normal(size=(n,3))*.55; f/=np.linalg.norm(f,axis=1)[:,None]; a=np.cross(f,rng.normal(size=(n,3))); a/=np.linalg.norm(a,axis=1)[:,None]; b=np.cross(f,a); s=size*rng.uniform(.65,1.25,n)[:,None]
    V=np.stack([P-a*s*.9,P-b*s*.42+a*s*.05+f*s*.10,P+a*s*1.0-f*s*.12,P+b*s*.42+a*s*.05+f*s*.10],1).reshape(-1,3); F=np.arange(4*n).reshape(-1,4)
    dep=np.clip(((P-mid)*sn).sum(1)/((np.abs(C-mid).max()+R.max())*.8),0,1); q=lambda x:np.repeat(x,4,0)
    return mesh(name,V,F,mat_,coll=coll,attrs={'sn':q(sn),'lr':q(rng.random(n)),'dep':q(dep)},hide=True)
def bark(): return flat('bark','#6B4F3E',.9,.22,4,.6,18)
def tree(seed,coll,h=4.,leaves=5000,size=.10,spread=1.,m=None,name='tree',trunk=True):
    """A broad crown on a forked trunk; about h metres tall."""
    rng=np.random.default_rng(seed); r=random.Random(seed); t=h*.34; b=B(); bm=bark(); tips=[]
    top=Vector((r.uniform(-.1,.1)*h,r.uniform(-.1,.1)*h*.5,t)); b.tube([(0,0,-.1),(top.x*.3,top.y*.3,t*.5),top],lambda q:h*(.045-.016*q),bm,9)
    lobes=[];rad=[]; k_=r.randint(11,14)
    for i in range(k_):
        a=TAU*i/k_+r.uniform(-.4,.4); e=r.uniform(.05,1.); q=h*.30*spread*math.sqrt(1-(e*.75)**2); p=Vector((math.cos(a)*q,math.sin(a)*q,t+h*(.14+.36*e))); lobes.append(p); rad.append(h*r.uniform(.115,.185)); b.tube([top,(top+p)/2+Vector((0,0,-.03*h)),p],lambda q:h*(.022-.014*q),bm,6)
    lobes.append(Vector((h*.05,0,t+h*.45))); rad.append(h*.19); lobes.append(Vector((-h*.08,-h*.05,t+h*.33))); rad.append(h*.20); lobes.append(Vector((0,0,t+h*.20))); rad.append(h*.21)
    o=cards(rng,[tuple(p) for p in lobes],rad,leaves,size,m,name,None if trunk else coll,.86)
    if not trunk: return o
    tr=b.ob(name+'t',hide=True)
    return join(name,[o,tr],coll)
def join(name,obs,coll):
    """Joins objects while keeping the leaf attributes."""
    for o in obs: link(o)
    vl=k.S.view_layers[0]; vl.update()
    with bpy.context.temp_override(active_object=obs[0],selected_editable_objects=obs,object=obs[0],selected_objects=obs): bpy.ops.object.join()
    o=obs[0]; o.name=name; k.S.collection.objects.unlink(o)
    if coll is not None: coll.objects.link(o)
    return o
def grassmat(name,root,mid,tip,glow=.5):
    def f(g):
        h=g.attr('h',out=2); t=g.attr('tint','INSTANCER',2); p=g.pos(); n=g.noise(p,.35,3,.5)
        c=g.ramp(h,[(0,root),(.45,mid),(1,tip)]); hs=g.n.new('ShaderNodeHueSaturation'); g.set(hs,'Hue',g.maprange(n,.3,.7,.485,.512)); g.set(hs,'Value',g.math('MULTIPLY',g.maprange(t,0,1,.82,1.16),g.maprange(n,.3,.7,.86,1.12))); g.set(hs,'Color',c); c=hs.outputs[0]
        up=(0.,0.,1.); d=g.node('ShaderNodeBsdfDiffuse',{'Color':c}); 
        nrm=g.node('ShaderNodeVectorMath',{0:g.n.new('ShaderNodeNewGeometry').outputs['Normal'],1:(0,0,1.3)},operation='ADD'); nn=g.node('ShaderNodeVectorMath',{0:nrm},operation='NORMALIZE'); g.l.new(nn,d.node.inputs['Normal'])
        tr=g.node('ShaderNodeBsdfTranslucent',{'Color':c}); a=g.node('ShaderNodeMixShader',{0:glow,1:d,2:tr}); gl=g.node('ShaderNodeBsdfAnisotropic',{'Color':(1,1,1,1),'Roughness':.35}); g.out(g.node('ShaderNodeMixShader',{0:.045,1:a,2:gl}))
    return mat(name,f)
def tuft(seed,coll,n=34,h=.42,spread=.20,w=.012,m=None,name='tuft',seg=4):
    rng=np.random.default_rng(seed); V=[];F=[];H=[]
    for i in range(n):
        a=rng.uniform(0,TAU); r=spread*math.sqrt(rng.random()); x,y=r*math.cos(a),r*math.sin(a); hh=h*rng.uniform(.45,1.15); b=rng.uniform(0,TAU); bend=hh*rng.uniform(.15,.75); d=(math.cos(b),math.sin(b)); s=(-d[1],d[0]); ww=w*rng.uniform(.7,1.4); o=len(V)
        for j in range(seg+1):
            t=j/seg; q=ww*(1-t**1.7)+.0006; cx=x+d[0]*bend*t*t; cy=y+d[1]*bend*t*t; z=hh*(t-.18*t*t*bend/hh); V+=[(cx-s[0]*q,cy-s[1]*q,z),(cx+s[0]*q,cy+s[1]*q,z)]; H+=[t,t]
        F+=[(o+2*j,o+2*j+1,o+2*j+3,o+2*j+2) for j in range(seg)]
    return mesh(name,V,np.array(F),m,coll=coll,attrs={'h':np.array(H)},hide=True)
def flower(seed,coll,color,eye='#FFD24A',h=.42,r=.055,petals=7,name='flower'):
    rng=random.Random(seed); b=B(); st=flat('stem','#6FA63A',.7); pm=flat('petal'+color,color,.55,.05); em=flat('eye'+eye,eye,.6)
    for j in range(rng.randint(2,4)):
        a=rng.uniform(0,TAU); q=rng.uniform(.02,.12); hh=h*rng.uniform(.7,1.15); x,y=q*math.cos(a),q*math.sin(a); top=Vector((x*1.9,y*1.9,hh)); b.tube([(x,y,0),(x*1.3,y*1.3,hh*.5),top],.0045,st,5); tilt=Euler((rng.uniform(-.7,.1),rng.uniform(-.4,.4),rng.uniform(0,TAU))).to_matrix(); rr=r*rng.uniform(.8,1.15)
        for i in range(petals):
            t=TAU*i/petals; u=Vector((math.cos(t),math.sin(t),0)); v=Vector((-u.y,u.x,0)); P=[u*rr*.15-v*rr*.08,u*rr*.62-v*rr*.26+Vector((0,0,rr*.12)),u*rr+Vector((0,0,rr*.02)),u*rr*.62+v*rr*.26+Vector((0,0,rr*.12)),u*rr*.15+v*rr*.08]; b.add([top+tilt@p for p in P],[(0,1,2,3,4)],pm)
        b.lathe([(rr*.24,0),(rr*.2,rr*.12),(0.001,rr*.16)],tuple(top),em,8)
    return b.ob(name,coll,hide=coll is None)
def palm(seed,coll,h=6.,name='palm',m=None,fronds=17,leaf=26):
    rng=random.Random(seed); b=B(); tb=flat('palmbark','#8E7A66',.85,.2,3,.7,22); lx=rng.uniform(.10,.22)*h*rng.choice((-1,1)); ly=rng.uniform(-.08,.08)*h
    P=[Vector((lx*(t**1.8),ly*t*t,h*t)) for t in [i/10 for i in range(11)]]; b.tube(P,lambda q:h*(.026-.010*q+.012*max(0,.12-q)*8),tb,10); top=P[-1]; V=[];F=[];H=[]
    for i in range(fronds):
        a=TAU*i/fronds+rng.uniform(-.18,.18); up=rng.uniform(-.25,1.15); L=h*rng.uniform(.40,.52); d=Vector((math.cos(a),math.sin(a),0)); pts=[]
        for j in range(leaf+1):
            t=j/leaf; pts.append(top+d*L*(t-.12*t*t)*math.cos(up*.55)+Vector((0,0,L*(math.sin(up*.75)*t-(.62+.20*up)*t*t))))
        for j in range(1,leaf):
            t=j/leaf; p=pts[j]; tan=(pts[j+1]-pts[j-1]).normalized(); side=tan.cross(Vector((0,0,1))).normalized(); ll=L*.30*math.sin(math.pi*min(1,.12+t*.90))**.7+.02*h; w=L*.0165
            for sg in (-1,1):
                e=(side*sg*.92+tan*.55-Vector((0,0,.42+rng.uniform(0,.25)))).normalized(); q=p+e*ll; o=len(V); V+=[tuple(p-tan*w),tuple(p+tan*w),tuple(p+e*ll*.55+tan*w*.8+Vector((0,0,.012*h))),tuple(q),tuple(p+e*ll*.55-tan*w*.8+Vector((0,0,.012*h)))]; F.append((o,o+1,o+2,o+3,o+4)); H+=[.25+.5*t,.25+.5*t,.6,1.,.6]
        rb=B()
        b.tube(pts[::4]+[pts[-1]],lambda q:h*.006*(1-.8*q),flat('rachis','#9DB24E',.6),4)
    o=mesh(name,V,np.array(F),m,coll=None,attrs={'h':np.array(H)},hide=True); t=b.ob(name+'t',hide=True); return join(name,[o,t],coll)
