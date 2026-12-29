"""Singgah scene kit for Blender (bpy). Everything is built by code, lit by one sun."""
import bpy, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler
TAU=math.tau
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
def rgba(h): return (*srgb(h),1.0)
S=None
def reset(w,h,samples=48,seed=1):
    global S,_mats
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats={}
    S=bpy.context.scene; S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'
    c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    try: c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    except Exception: pass
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=4; c.transparent_max_bounces=6; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False; c.seed=seed
    r=S.render; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; r.film_transparent=True; r.threads_mode='AUTO'; r.use_persistent_data=False
    S.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    vl=S.view_layers[0]; vl.use_pass_z=True; vl.use_pass_normal=True; vl.use_pass_object_index=True
    w_=bpy.data.worlds.new('w'); S.world=w_
    return S
def link(o,coll=None): (coll or S.collection).objects.link(o); return o
def coll(name,hidden=False):
    c=bpy.data.collections.new(name); 
    if not hidden: S.collection.children.link(c)
    return c
# ---------- nodes ----------
class G:
    """Tiny wrapper so shader graphs read like code."""
    def __init__(s,tree): s.t=tree; s.n=tree.nodes; s.l=tree.links
    def node(s,kind,ins=None,out=0,**props):
        nd=s.n.new(kind)
        for k,v in props.items(): setattr(nd,k,v)
        for k,v in (ins or {}).items(): s.set(nd,k,v)
        nd_out=nd.outputs[out] if len(nd.outputs) else nd
        return nd_out
    def set(s,nd,k,v):
        sk=nd.inputs[k]
        if isinstance(v,bpy.types.NodeSocket): s.l.new(v,sk)
        elif isinstance(v,str): sk.default_value=rgba(v)
        else:
            try: sk.default_value=v
            except Exception:
                sk.default_value=tuple(v) if hasattr(v,'__len__') else (v,)*len(sk.default_value)
    def math(s,op,a,b=None,c=None,clamp=False):
        i={0:a}; 
        if b is not None: i[1]=b
        if c is not None: i[2]=c
        return s.node('ShaderNodeMath',i,operation=op,use_clamp=clamp)
    def mixc(s,f,a,b,mode='MIX'):
        nd=s.n.new('ShaderNodeMix'); nd.data_type='RGBA'; nd.blend_type=mode; nd.clamp_factor=True
        s.set(nd,0,f); s.set(nd,6,a); s.set(nd,7,b); return nd.outputs[2]
    def mixf(s,f,a,b):
        nd=s.n.new('ShaderNodeMix'); nd.data_type='FLOAT'; s.set(nd,0,f); s.set(nd,2,a); s.set(nd,3,b); return nd.outputs[0]
    def ramp(s,f,stops,interp='LINEAR'):
        nd=s.n.new('ShaderNodeValToRGB'); s.set(nd,0,f); r=nd.color_ramp; r.interpolation=interp
        while len(r.elements)<len(stops): r.elements.new(.5)
        for e,(p,c) in zip(r.elements,stops): e.position=p; e.color=rgba(c) if isinstance(c,str) else (c,c,c,1)
        return nd.outputs[0]
    def noise(s,vec=None,scale=5,detail=3,rough=.5,dist=0,out=0,dims='3D'):
        nd=s.n.new('ShaderNodeTexNoise'); nd.noise_dimensions=dims
        if vec is not None: s.set(nd,'Vector',vec)
        s.set(nd,'Scale',scale); s.set(nd,'Detail',detail); s.set(nd,'Roughness',rough); s.set(nd,'Distortion',dist); return nd.outputs[out]
    def voronoi(s,vec=None,scale=5,feature='F1',out=0,rand=1.):
        nd=s.n.new('ShaderNodeTexVoronoi'); nd.feature=feature
        if vec is not None: s.set(nd,'Vector',vec)
        s.set(nd,'Scale',scale); s.set(nd,'Randomness',rand); return nd.outputs[out]
    def maprange(s,v,a,b,c=0.,d=1.,clamp=True,interp='LINEAR'):
        nd=s.n.new('ShaderNodeMapRange'); nd.interpolation_type=interp; nd.clamp=clamp
        for i,x in enumerate((v,a,b,c,d)): s.set(nd,i,x)
        return nd.outputs[0]
    def sep(s,v): nd=s.n.new('ShaderNodeSeparateXYZ'); s.set(nd,0,v); return nd.outputs
    def comb(s,x,y,z): return s.node('ShaderNodeCombineXYZ',{0:x,1:y,2:z})
    def scale(s,v,sc): return s.node('ShaderNodeVectorMath',{0:v,1:sc},operation='MULTIPLY')
    def add(s,v,w): return s.node('ShaderNodeVectorMath',{0:v,1:w},operation='ADD')
    def attr(s,name,kind='GEOMETRY',out=2): nd=s.n.new('ShaderNodeAttribute'); nd.attribute_name=name; nd.attribute_type=kind; return nd.outputs[out]
    def coord(s,kind='Object'): return s.n.new('ShaderNodeTexCoord').outputs[kind]
    def pos(s): return s.n.new('ShaderNodeNewGeometry').outputs['Position']
    def bump(s,h,strength=.3,dist=.1,normal=None):
        nd=s.n.new('ShaderNodeBump'); s.set(nd,'Strength',strength); s.set(nd,'Distance',dist); s.set(nd,'Height',h)
        if normal is not None: s.set(nd,'Normal',normal)
        return nd.outputs[0]
    def bsdf(s,color,rough=.8,metal=0.,spec=.3,normal=None,emit=None,estr=0.,trans=0.,ior=1.45,coat=0.,sss=0.,alpha=None):
        nd=s.n.new('ShaderNodeBsdfPrincipled'); s.set(nd,'Base Color',color); s.set(nd,'Roughness',rough); s.set(nd,'Metallic',metal); s.set(nd,'Specular IOR Level',spec); s.set(nd,'IOR',ior)
        if normal is not None: s.set(nd,'Normal',normal)
        if emit is not None: s.set(nd,'Emission Color',emit); s.set(nd,'Emission Strength',estr)
        if trans: s.set(nd,'Transmission Weight',trans)
        if coat: s.set(nd,'Coat Weight',coat); s.set(nd,'Coat Roughness',.08)
        if sss: s.set(nd,'Subsurface Weight',sss); s.set(nd,'Subsurface Radius',(.5,.35,.25)); s.set(nd,'Subsurface Scale',.1)
        if alpha is not None: s.set(nd,'Alpha',alpha)
        return nd.outputs[0]
    def out(s,shader,disp=None):
        o=s.n.new('ShaderNodeOutputMaterial'); s.l.new(shader,o.inputs[0])
        if disp is not None: s.l.new(disp,o.inputs[2])
_mats={}
def mat(name,fn):
    if name in _mats: return _mats[name]
    m=bpy.data.materials.new(name); 
    try: m.use_nodes=True
    except Exception: pass
    m.node_tree.nodes.clear(); fn(G(m.node_tree)); _mats[name]=m; return m
def flat(name,color,rough=.8,var=.10,scale=3.,bump=0.,bscale=30.,**k):
    """A plain colour that still has a little life: broad variation plus optional fine bump."""
    def f(g):
        p=g.coord('Object'); n=g.noise(p,scale,4,.55); c=g.mixc(g.maprange(n,.3,.7,0,1),shade(color,1-var),shade(color,1+var))
        nm=g.bump(g.noise(p,bscale,3,.6),bump,.02) if bump else None
        g.out(g.bsdf(c,rough,normal=nm,**k))
    return mat(name,f)
def tex(name,img,rough=.6,spec=.3,bump=0.,var=.08,mul=1.,dist=.02):
    def f(g):
        uv=g.attr('uv',out=1); t=g.n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tex',img+'.png'),check_existing=True); g.set(t,0,uv); n=g.noise(g.coord('Object'),1.6,4,.55); c=g.mixc(1.,t.outputs[0],g.ramp(g.maprange(n,.3,.7),[(0,(1-var)*mul if False else (1-var)),(1,min(1.,1+var))]),'MULTIPLY')
        nm=g.bump(g.node('ShaderNodeRGBToBW',{0:t.outputs[0]}),bump,dist) if bump else None; g.out(g.bsdf(c,rough,spec=spec,normal=nm))
    return mat(name,f)
def shade(h,f):
    h=h.lstrip('#'); return '#'+''.join('%02x'%max(0,min(255,round(int(h[i:i+2],16)*f))) for i in (0,2,4))
# ---------- light ----------
def world(top='#2B6FD6',mid='#8CC4F2',low='#DCECF6',ground='#7E9A62',strength=.85):
    g=G(S.world.node_tree) if S.world.node_tree else None
    if g is None: S.world.use_nodes=True; g=G(S.world.node_tree)
    g.n.clear(); d=g.sep(g.coord('Generated'))[2]
    c=g.ramp(g.maprange(d,-1,1),[(0,ground),(.47,ground),(.505,low),(.60,mid),(.95,top)])
    b=g.node('ShaderNodeBackground',{0:c,1:strength}); o=g.n.new('ShaderNodeOutputWorld'); g.l.new(b,o.inputs[0])
def sun(direction=(-.72,-.30,.62),energy=4.6,color='#FFF0D8',angle=.9,name='sun'):
    l=bpy.data.lights.new(name,'SUN'); l.energy=energy; l.color=srgb(color); l.angle=math.radians(angle); o=link(bpy.data.objects.new(name,l)); o.rotation_euler=Vector(direction).to_track_quat('Z','Y').to_euler(); return o
def camera(loc,look,lens=35,ortho=None,clip=5000):
    c=bpy.data.cameras.new('cam'); o=link(bpy.data.objects.new('cam',c)); o.location=loc; d=Vector(look)-Vector(loc); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); c.lens=lens; c.clip_end=clip; c.clip_start=.05
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    S.camera=o; return o
# ---------- mesh ----------
def mesh(name,v,f,mats=None,mi=None,smooth=False,coll=None,attrs=None,hide=False):
    me=bpy.data.meshes.new(name); v=np.asarray(v,np.float32).reshape(-1,3)
    if isinstance(f,np.ndarray):
        k=f.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32)); me.update(calc_edges=True)
    else: me.from_pydata([tuple(map(float,x)) for x in v],[],f); me.update()
    for m in (mats if isinstance(mats,(list,tuple)) else [mats] if mats else []): me.materials.append(m)
    if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,np.int32))
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    for n,a in (attrs or {}).items():
        a=np.asarray(a,np.float32)
        if a.ndim==1: me.attributes.new(n,'FLOAT','POINT').data.foreach_set('value',a)
        else: me.attributes.new(n,'FLOAT_VECTOR','POINT').data.foreach_set('vector',a.ravel())
    o=bpy.data.objects.new(name,me)
    if coll is not None: coll.objects.link(o)
    elif not hide: link(o)
    return o
class B:
    """Mesh collector: add many shapes, each with a material, and get one object."""
    def __init__(s): s.v=[]; s.f=[]; s.m=[]; s.mats=[]; s.sm=[]; s.uv=[]
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s,v,f,m,smooth=False,M=None,uv=None):
        o=len(s.v); s.uv+=[(*p[:2],0.) for p in uv] if uv else [(0.,0.,0.)]*len(v)
        if M is not None: v=[M@Vector(p) for p in v]
        s.v+= [tuple(p) for p in v]; i=s.mi(m)
        for q in f: s.f.append([k+o for k in q]); s.m.append(i); s.sm.append(smooth)
    def box(s,c,d,m,M=None,taper=1.,top=None):
        x,y,z=(k/2 for k in d); t=taper; tx,ty=(top if top else (t,t)); v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tx,-y*ty,z),(x*tx,-y*ty,z),(x*tx,y*ty,z),(-x*tx,y*ty,z)]
        v=[(p[0]+c[0],p[1]+c[1],p[2]+c[2]) for p in v]; s.add(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,M=M)
    def cyl(s,a,b,r0,r1,m,n=16,smooth=True,caps=True):
        a,b=Vector(a),Vector(b); q=(b-a).to_track_quat('Z','Y'); v=[]
        for p,r in ((a,r0),(b,r1)): v+=[p+q@Vector((r*math.cos(TAU*i/n),r*math.sin(TAU*i/n),0)) for i in range(n)]
        s.add(v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,smooth)
        if caps: s.add(v[:n],[list(range(n))[::-1]],m); s.add(v[n:],[list(range(n))],m)
    def lathe(s,prof,c,m,n=24,smooth=True,sx=1.,sy=1.):
        v=[]; k=len(prof)
        for r,z in prof: v+=[(c[0]+sx*r*math.cos(TAU*i/n),c[1]+sy*r*math.sin(TAU*i/n),c[2]+z) for i in range(n)]
        s.add(v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)],m,smooth)
    def grid(s,P,m,smooth=True,flip=False,uv=None):
        """P: rows of points."""
        a=len(P); b=len(P[0]); v=[p for r in P for p in r]; f=[(j*b+i,j*b+i+1,(j+1)*b+i+1,(j+1)*b+i) for j in range(a-1) for i in range(b-1)]
        s.add(v,[q[::-1] for q in f] if flip else f,m,smooth,uv=[p for r in uv for p in r] if uv else None)
    def tube(s,path,r,m,n=8,smooth=True):
        path=[Vector(p) for p in path]; rr=r if callable(r) else (lambda t:r); rows=[]; prev=None
        for i,p in enumerate(path):
            d=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized(); u=d.cross(Vector((0,0,1)) if abs(d.z)<.95 else Vector((1,0,0))).normalized() if prev is None else (prev-d*prev.dot(d)).normalized(); prev=u; w=d.cross(u); q=rr(i/(len(path)-1)); rows.append([p+(u*math.cos(TAU*k/n)+w*math.sin(TAU*k/n))*q for k in range(n+1)])
        s.grid(rows,m,smooth)
    def quad(s,p,m,uv=(1.,1.),M=None):
        """Four corners, anticlockwise from lower left; uv is how often the tile repeats."""
        s.add(p,[(0,1,2,3)],m,M=M,uv=[(0,0),(uv[0],0),(uv[0],uv[1]),(0,uv[1])])
    def disc(s,c,r,m,axis='y',n=48,sg=-1):
        P=[];U=[]
        for i in range(n): a=TAU*i/n; x,z=math.cos(a)*r,math.sin(a)*r; P.append((c[0]+(x if axis=='y' else 0),c[1]+(x if axis=='x' else 0),c[2]+z)); U.append((.5+.5*math.cos(a)*(1 if axis=='y' else 1)*(-sg if axis=='y' else sg),.5+.5*math.sin(a)))
        s.add(P,[list(range(n))],m,uv=U)
    def ob(s,name='ob',coll=None,hide=False,bevel=0):
        me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in s.v],[],s.f); me.update()
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index',np.array(s.m,np.int32)); me.polygons.foreach_set('use_smooth',np.array(s.sm,bool)); me.attributes.new('uv','FLOAT_VECTOR','POINT').data.foreach_set('vector',np.array(s.uv,np.float32).ravel()); me.validate()
        o=bpy.data.objects.new(name,me)
        if coll is not None: coll.objects.link(o)
        elif not hide: link(o)
        if bevel: md=o.modifiers.new('b','BEVEL'); md.width=bevel; md.segments=2; md.limit_method='ANGLE'; md.angle_limit=math.radians(40)
        return o
# ---------- scatter ----------
def scatter(name,co,rot,scl,idx,src,tint=None,coll=None):
    co=np.asarray(co,np.float32); n=len(co); me=bpy.data.meshes.new(name); me.vertices.add(n); me.vertices.foreach_set('co',co.ravel())
    rot=np.asarray(rot,np.float32); scl=np.asarray(scl,np.float32)
    if scl.ndim==1: scl=np.repeat(scl[:,None],3,1)
    me.attributes.new('rot','FLOAT_VECTOR','POINT').data.foreach_set('vector',rot.ravel()); me.attributes.new('scl','FLOAT_VECTOR','POINT').data.foreach_set('vector',scl.ravel()); me.attributes.new('idx','INT','POINT').data.foreach_set('value',np.asarray(idx,np.int32)); me.attributes.new('tint','FLOAT','POINT').data.foreach_set('value',np.asarray(tint if tint is not None else np.random.rand(n),np.float32))
    ng=bpy.data.node_groups.new(name,'GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    N=ng.nodes; L=ng.links; i=N.new('NodeGroupInput'); o=N.new('NodeGroupOutput'); p=N.new('GeometryNodeInstanceOnPoints'); ci=N.new('GeometryNodeCollectionInfo'); ci.inputs['Collection'].default_value=src; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True
    def na(nm,t): a=N.new('GeometryNodeInputNamedAttribute'); a.data_type=t; a.inputs[0].default_value=nm; return [q for q in a.outputs if q.enabled and q.name=='Attribute'][0]
    L.new(i.outputs[0],p.inputs['Points']); L.new(ci.outputs[0],p.inputs['Instance']); p.inputs['Pick Instance'].default_value=True; L.new(na('idx','INT'),p.inputs['Instance Index']); e=N.new('FunctionNodeEulerToRotation'); L.new(na('rot','FLOAT_VECTOR'),e.inputs[0]); L.new(e.outputs[0],p.inputs['Rotation']); L.new(na('scl','FLOAT_VECTOR'),p.inputs['Scale']); L.new(p.outputs[0],o.inputs[0])
    ob=bpy.data.objects.new(name,me); (coll or S.collection).objects.link(ob); md=ob.modifiers.new('s','NODES'); md.node_group=ng; return ob
# ---------- render ----------
def render(path):
    """Saves combined, depth and normal as float32 arrays."""
    import OpenEXR
    r=S.render; r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else None
    r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='32'; r.filepath=path+'.exr'; t=time.time(); bpy.ops.render.render(write_still=True); print('render %.1fs'%(time.time()-t),flush=True)
    return path+'.exr'
def readexr(p):
    import OpenEXR
    ch={}
    with OpenEXR.File(p,separate_channels=True) as f:
        for q in f.parts:
            for n,v in q.channels.items(): ch[n.split('.',1)[1]]=v.pixels
    return ch
