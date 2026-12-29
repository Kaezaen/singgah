"""Buildings of Sumatera Barat, modelled in metres. Ornament is invented and marked for cultural review."""
from k import *
import k
def ijuk():
    """Palm-fibre thatch: dark, brushed, with a dull sheen."""
    def f(g):
        uv=g.attr('uv',out=1); s=g.scale(uv,(9.,.9,1.)); n=g.noise(s,3.2,5,.62); n2=g.noise(uv,.35,3,.5); lay=g.math('FRACT',g.math('ADD',g.math('MULTIPLY',g.sep(uv)[1],1.35),g.math('MULTIPLY',g.noise(g.scale(uv,(2.2,1,1)),2.,2),.35)))
        c=g.ramp(n,[(.28,'#2E2322'),(.52,'#5A443B'),(.78,'#8A6B58')]); c=g.mixc(g.maprange(n2,.3,.7),c,g.mixc(.5,c,'#6B4A3C')); c=g.mixc(g.maprange(lay,.0,.16,.55,0),c,'#241B1C')
        h=g.math('ADD',n,g.math('MULTIPLY',lay,.8)); g.out(g.bsdf(c,.55,spec=.35,normal=g.bump(h,.55,.05)))
    return mat('ijuk',f)
def gold(): return flat('gold','#E0A93A',.32,.10,metal=.55,spec=.6)
def wood(name='wood',c='#7A3E28'): 
    def f(g):
        p=g.coord('Object'); n=g.noise(g.scale(p,(6,6,.8)),3,4,.6); g.out(g.bsdf(g.mixc(g.maprange(n,.3,.7),shade(c,.72),shade(c,1.18)),.55,normal=g.bump(n,.25,.02)))
    return mat(name,f)
def glass(name='glass',c='#1D3B66',glow=None,g_=0.):
    return mat(name,lambda g:g.out(g.bsdf(c,.06,spec=.9,emit=glow or c,estr=g_)))
def saddle(b,a,w,z0,rise,eave,x0=0.,y0=0.,z=0.,rot=0.,er=.5,ae=.84,nu=44,nv=9,gable='panel',trim='gold',horn=1.,wt=.82,p=5.,fascia=.26,roof=None):
    """One gonjong roof: a ridge that sags and sweeps up into two horns."""
    M=Matrix.Translation((x0,y0,z))@Matrix.Rotation(rot,4,'Z'); R=roof or ijuk(); zr=lambda u:z0+rise*(.26*u*u+.74*abs(u)**p); ze=lambda u:eave+er*(.35*u*u+.65*abs(u)**4)
    us=[math.copysign(abs(q)**.72,q) for q in [(-1+2*i/nu) for i in range(nu+1)]]; L=math.hypot(w,z0-eave)
    def pt(u,v,sg,off=0.):
        zz=zr(u)+(ze(u)-zr(u))*v**wt; return M@Vector((a*u*(1-(1-ae)*v**.8*(abs(u)**.9 if abs(u)>0 else 0)),sg*(w*v*(1-.10*abs(u)**3)+.02),zz-off))
    for sg in (-1,1):
        P=[[pt(u,j/nv,sg) for u in us] for j in range(nv+1)]; U=[[(a*u,j/nv*L) for u in us] for j in range(nv+1)]; b.grid(P,R,True,flip=sg>0,uv=U)
        Q=[[pt(u,j/nv,sg,.16) for u in us] for j in range(nv+1)]; b.grid(Q,wood('under','#5A2E20'),True,flip=sg<0)
        E0=[pt(u,1,sg,-.03) for u in us]; E1=[pt(u,1,sg,fascia) for u in us]; Yo=(M.to_3x3()@Vector((0,sg*.05,0))); b.grid([[p_+Yo for p_ in E1],[p_+Yo for p_ in E0]],tex('carved','carved',.5),False,flip=sg>0,uv=[[(a*u*.55,0) for u in us],[(a*u*.55,1) for u in us]])
        b.tube([p_+Yo*1.3 for p_ in E0],.045,k_mat(trim),6)
    for sg in (-1,1):
        u=sg; e=[pt(u,j/nv,-1) for j in range(nv,-1,-1)]+[pt(u,j/nv,1) for j in range(1,nv+1)]; inn=M.to_3x3()@Vector((-sg*.12,0,0)); n=len(e); base=[Vector((q.x,q.y,e[0].z)) for q in e]; V=[q+inn for q in e]; ys=[(M.inverted()@q).y for q in V]; zs=[q.z for q in V]
        b.add(V,[list(range(n)) if sg>0 else list(range(n))[::-1]],tex(gable,gable,.55),uv=[(.5+y/w*.9,(z_-zs[0])/1.2) for y,z_ in zip(ys,zs)]); b.tube(e,.075,k_mat(trim),6)
        tip=pt(u,0,1); d=(pt(sg*1.0,0,1)-pt(sg*.965,0,1)).normalized(); d=(d+Vector((0,0,.55))).normalized(); hl=(.30*rise+.35)*horn; pth=[tip+d*hl*t+Vector((0,0,hl*.22*t*t)) for t in (0,.25,.5,.75,1)]; b.tube([tip-d*.25]+pth,lambda t:.115*(1-t)**.8+.012,R,8); b.tube([pth[2],pth[3]],lambda t:.075*(1-.35*t),k_mat('gold'),8); b.tube([pth[3],pth[4],pth[4]+Vector((0,0,.12*horn))],lambda t:.045*(1-t)+.008,k_mat('gold'),6)
    b.tube([pt(u,0,1)+Vector((0,0,.03)) for u in us],.085,R,8)
def k_mat(n): return {'gold':gold,'white':lambda:flat('white','#F4F1EA',.55,.05),'red':lambda:flat('redtrim','#B23327',.5,.08),'wood':wood}[n]()
def facade(b,x0,x1,y0,y1,z0,z1,cols,sg=-1,kind='istano',win=True,axis='x'):
    """A leaning carved wall. y0 at the floor, y1 at the eaves; sg says which way it faces."""
    W=x1-x0; H_=z1-z0; ln=math.hypot(y1-y0,H_); up=Vector((0,y1-y0,H_))/ln; o=Vector((x0,y0,z0)); rx=Vector((1,0,0)); nn=rx.cross(up)*(1 if sg<0 else -1)
    if nn.y*sg<0: nn=-nn
    def P(x,t,d=0.): return o+rx*x+up*(t*ln)+nn*d
    def q(x,xx,t,tt,m,uv,d=0.): c=[P(x,t,d),P(xx,t,d),P(xx,tt,d),P(x,tt,d)]; b.quad(c if sg<0 else [c[1],c[0],c[3],c[2]],m,uv)
    def bx(x,xx,t,tt,d,m): 
        c=[P(x,t),P(xx,t),P(xx,tt),P(x,tt)]; f=[p+nn*d for p in c]; b.add(c+f,[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)] if sg<0 else [(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
    q(0,W,0,.16,tex('carved2','carved2',.55),(W/1.5,1),.03); q(0,W,.80,1.,tex('carved','carved',.55),(W/1.5,1),.03); q(0,W,.16,.80,wood('wall','#8E3A26'),(1,1))
    for t in (.16,.80): bx(0,W,t-.012,t+.018,.09,gold())
    cw=W/cols
    for i in range(cols):
        x=i*cw; bx(x-.05,x+.05,.0,1.,.10,wood('post','#6A2C1E'))
        if win and (i%2==1 or cols<4):
            m=.16*cw; bx(x+m,x+cw-m,.22,.75,.07,gold()); q(x+m+.06,x+cw-m-.06,.245,.725,glass('winb','#16283F','#FFC978',.10),(1,1),.075)
            for a_,b_ in ((x+m-.13*cw,x+m+.04),(x+cw-m-.04,x+cw-m+.13*cw)): bx(a_,b_,.235,.735,.13,tex('shut','carved2',.5) if False else wood('shutter','#2C6A52'))
            bx(x+cw/2-.03,x+cw/2+.03,.24,.73,.10,wood('post','#6A2C1E')); bx(x+m,x+cw-m,.47,.49,.10,wood('post','#6A2C1E'))
        else: q(x+.10*cw,x+.90*cw,.20,.77,tex('panel','panel',.55),(max(1,round(cw/1.3)),1),.035)
    bx(W-.05,W+.05,.0,1.,.10,wood('post','#6A2C1E'))
def body(b,L0,L1,D0,D1,z0,z1,cols,side=3,win=True):
    """Four leaning walls; L/D are half sizes at floor and eaves."""
    facade(b,-(L0+L1)/2,(L0+L1)/2,-D0,-D1,z0,z1,cols,-1,win=win); facade(b,-(L0+L1)/2,(L0+L1)/2,D0,D1,z0,z1,cols,1,win=win)
    for sg in (-1,1):
        t=B(); facade(t,-(D0+D1)/2,(D0+D1)/2,-L0*sg*(1 if sg<0 else -1)*-1 if False else -L0,-L1,z0,z1,side,-1,win=win); R=Matrix.Rotation(math.pi/2*sg,4,'Z'); off=len(b.v); b.uv+=t.uv; b.v+=[tuple(R@Vector(p)) for p in t.v]
        for f,mi,sm in zip(t.f,t.m,t.sm): b.f.append([i+off for i in f]); b.m.append(b.mi(t.mats[mi])); b.sm.append(sm)
    b.box((0,0,z0+.1),(2*L0-.3,2*D0-.3,.2),wood('floor','#5A2E20')); b.box((0,0,(z0+z1)/2),(2*L0-.5,2*D0-.5,z1-z0-.2),flat('dark','#2A1A18',.9))
def stilts(b,L,D,z,nx,ny,r=.16,under=True):
    for i in range(nx):
        for j in range(ny): x=-L+2*L*i/(nx-1); y=-D+2*D*j/(ny-1); b.cyl((x,y,0),(x,y,z+.1),r*1.05,r,wood('post','#6A2C1E'),10); b.cyl((x,y,0),(x,y,.22),r*1.6,r*1.4,flat('stone','#B9B4AA',.8),10)
    if under: b.box((0,D*.35,z/2),(2*L-.6,D*.9,z-.1),flat('dark','#2A1A18',.9))
def stairs(b,x,y0,y1,z,w,n=9,m=None,rail=True):
    m=m or flat('step','#D9D2C4',.7,.06)
    for i in range(n): t=(i+.5)/n; b.box((x,y0+(y1-y0)*t,z*(i+1)/n/2),(w,abs(y1-y0)/n+.02,z*(i+1)/n),m)
    if rail:
        for s in (-1,1): b.tube([(x+s*w/2,y0-.1,.95),(x+s*w/2,y1,z+.95)],.06,k_mat('gold'),6); [b.cyl((x+s*w/2,y0+(y1-y0)*t,z*t),(x+s*w/2,y0+(y1-y0)*t,z*t+.95),.05,.05,k_mat('red'),6) for t in (0,.25,.5,.75,1)]
def rumah(b,L=6.,D=2.6,z=1.9,h=2.5,cols=7,nest=2,rise=2.8,porch=True,rz=2.4):
    """A rumah gadang: carved house on posts under nested gonjong roofs."""
    e=z+h; stilts(b,L*.94,D*.9,z,7,4); body(b,L*.95,L*1.03,D*.95,D*1.05,z,e,cols)
    for i in range(nest): f=1-.27*i; saddle(b,L*1.26*f,D*1.32*(1-.05*i),e+rz+.55*i,rise*(1+.03*i),e-.12+.42*i,er=.55)
    if porch:
        pz=e+.25; saddle(b,1.75+D*.45,1.45,pz+1.0,1.25,pz-.55,y0=-D*1.35,rot=math.pi/2,er=.25,horn=.7,fascia=.2)
        for sx in (-1.05,1.05): b.cyl((sx,-D-1.5,0),(sx,-D-1.5,pz-.3),.10,.09,wood('post','#6A2C1E'),8)
        b.box((0,-D-.75,z-.05),(2.3,1.5,.16),wood('floor','#5A2E20')); stairs(b,0,-D-3.2,-D-1.4,z,1.7)
def istano(b):
    """Istano Basa Pagaruyung: three storeys, eleven gonjong, a porch in front."""
    z,h=2.3,2.9; e=z+h; stilts(b,8.9,3.4,z,11,5,.19); body(b,9.,9.7,3.5,3.9,z,e,13,5)
    saddle(b,12.6,4.9,e+2.5,4.0,e-.15,er=.9); saddle(b,9.9,4.6,e+3.2,4.0,e+.45,er=.7); saddle(b,7.4,4.3,e+3.9,3.7,e+1.0,er=.55)
    z2=e+3.1; e2=z2+1.75; body(b,4.5,4.8,2.3,2.5,z2,e2,9,3); saddle(b,6.9,3.5,e2+2.1,3.3,e2-.12,er=.6)
    z3=e2+1.75; e3=z3+1.45; body(b,2.7,2.9,1.5,1.65,z3,e3,5,3); saddle(b,4.6,2.6,e3+1.9,3.1,e3-.12,er=.5)
    pz=e-.05; saddle(b,4.6,2.55,pz+2.0,2.2,pz-.35,y0=-4.6,rot=math.pi/2,er=.4,horn=.9)
    for sx in (-1.9,1.9):
        for y in (-6.9,-5.2): b.cyl((sx,y,0),(sx,y,pz),.17,.15,k_mat('red'),12); b.cyl((sx,y,pz-.5),(sx,y,pz-.2),.23,.23,gold(),12)
    b.box((0,-5.2,z-.05),(4.2,3.4,.2),wood('floor','#5A2E20')); stairs(b,0,-9.6,-6.8,z,3.0,11)
    for sx in (-1,1): b.box((sx*1.8,-5.3,z+.5),(.1,3.2,.9),tex('carved','carved',.55))
def jam(b):
    """Jam Gadang: a white tower with four clock faces under a gonjong roof."""
    W=flat('plaster','#F5F1E8',.62,.05,1.2); W2=flat('plaster2','#E4DCCB',.7,.06); T=flat('terra','#B4492F',.6,.10); GL=glass('jamg','#2A5488','#6FA8E0',.10)
    def cor(z,s,h=.22,m=None): b.box((0,0,z),(s,s,h),m or W2); b.box((0,0,z+h*.8),(s*.95,s*.95,h*.6),W)
    b.box((0,0,.22),(9.6,9.6,.44),flat('step','#D9D2C4',.7,.06)); b.box((0,0,.60),(8.4,8.4,.4),W2); b.box((0,0,2.5),(6.9,6.9,3.6),W); cor(4.35,7.5,.28,T); 
    for r in range(4):
        R=Matrix.Rotation(r*math.pi/2,4,'Z')
        def bx(c,d,m): b.box(c,d,m,M=R)
        def arch(x,z,w,h,m,y,dep=.10,frame=True):
            n=14; P=[(x-w/2,y,z),(x+w/2,y,z)]+[(x+w/2*math.cos(math.pi*i/n),y,z+h-w/2+w/2*math.sin(math.pi*i/n)) for i in range(n+1)]; b.add([R@Vector(p) for p in P],[list(range(len(P)))],m)
            if frame: Q=[(x+(w/2+.09)*math.cos(math.pi*i/n),y-.06,z+h-w/2+(w/2+.09)*math.sin(math.pi*i/n)) for i in range(n+1)]; b.tube([R@Vector(p) for p in [(x+w/2+.09,y-.06,z)]+Q+[(x-w/2-.09,y-.06,z)]],.085,W2,6); b.tube([R@Vector((x-w/2-.2,y-.06,z)),R@Vector((x+w/2+.2,y-.06,z))],.09,W2,6)
        arch(0,.8,1.7,2.9,wood('door','#7A4326') if r==0 else GL,-3.46); [arch(sx*2.2,1.4,1.0,2.0,GL,-3.46) for sx in (-1,1)]
        for sx in (-1,1): bx((sx*3.25,-3.42,2.5),(.5,.2,3.6),W2)
        for i in range(15): bx((-3.5+.5*i,-3.62,4.95),(.11,.11,.62),W)
        bx((0,-3.62,5.30),(7.4,.2,.13),W2)
        bx((0,-2.35,6.7),(4.7,.02,4.0),W); [arch(sx*1.25,5.3,.95,2.2,GL,-2.40) for sx in (-1,0,1) if True]
        for sx in (-1,1): bx((sx*2.15,-2.36,6.75),(.42,.16,3.7),W2); bx((sx*1.95,-2.12,11.),(.34,.14,3.2),W2)
        [arch(sx*.95,9.55,.80,2.0,GL,-2.14) for sx in (-1,0,1)]
        bx((0,-2.02,14.9),(3.9,.16,3.9),W2); b.disc((0,0,0),1.48,tex('clock','clock',.4,.4,var=.02),n=64); dv=b.v[-64:]; b.v[-64:]=[tuple(R@Vector((p[0],-2.13,p[2]+14.95))) for p in dv]
        rg=[R@Vector((1.55*math.cos(TAU*i/40),-2.14,14.95+1.55*math.sin(TAU*i/40))) for i in range(41)]; b.tube(rg,.10,gold(),8)
    b.box((0,0,6.7),(4.7,4.7,4.2),W); cor(8.75,5.3,.24,T); b.box((0,0,11.),(4.2,4.2,4.3),W); cor(12.95,4.7,.22,T); b.box((0,0,14.9),(4.,4.,4.),W); cor(17.0,4.7,.26,T)
    for r in range(4):
        R=Matrix.Rotation(r*math.pi/2,4,'Z'); [b.box((-2.1+.35*i,-2.15,17.55),(.09,.09,.5),W,M=R) for i in range(13)]; b.box((0,-2.15,17.84),(4.5,.16,.12),W2,M=R)
    b.box((0,0,18.2),(3.3,3.3,1.8),W); 
    for r in range(4):
        R=Matrix.Rotation(r*math.pi/2,4,'Z'); [b.box((sx*.8,-1.66,18.3),(.62,.04,1.0),GL,M=R) for sx in (-1,0,1)]
    saddle(b,3.7,2.25,20.6,2.7,18.95,er=.45,trim='gold'); saddle(b,3.3,2.0,20.55,2.3,18.98,rot=math.pi/2,er=.4,trim='gold')
def masjid(b):
    """Masjid Raya Sumatera Barat: a square skin that rises to four corners, like cloth held up at its ends."""
    WH=flat('mwhite','#FBFAF6',.45,.03); SK=tex('songket','songket',.5,.3,.5,var=.05); GL=glass('mgl','#24466F','#9FD0FF',.12); nu,nv=48,14; B0,Z0=24.,7.6; zm,zc=23.,43.
    top=lambda u:(u*(B0+2.2+6.5*abs(u)**2.2),-(B0+2.2+6.5*abs(u)**2.2*.98),zm+(zc-zm)*abs(u)**2.7)
    for r in range(4):
        R=Matrix.Rotation(r*math.pi/2,4,'Z'); us=[-1+2*i/nu for i in range(nu+1)]; T=[Vector(top(u)) for u in us]; Bt=[Vector((B0*u,-B0,Z0)) for u in us]
        P=[[R@(Bt[i].lerp(T[i],j/nv)+Vector((0,-1.4*math.sin(math.pi*j/nv)*(1-abs(us[i])**2)*-.6,0))) for i in range(nu+1)] for j in range(nv+1)]; b.grid(P,SK,True,uv=[[((us[i]+1)*3.5,(j/nv)*(P[nv][i].z-Z0)/11.) for i in range(nu+1)] for j in range(nv+1)])
        b.tube([R@p for p in T],.62,WH,8); b.tube([R@(p+Vector((0,.2,-1.1))) for p in T],.18,gold(),6)
        c0,c1=Bt[-1],T[-1]; d=(c1-c0).normalized(); b.tube([R@c0,R@c0.lerp(c1,.5),R@c1,R@(c1+Vector((1.2,-1.2,5.)))],lambda t:.85*(1-t**6*.9),WH,10)
        # ground floor: glass behind white fins
        b.box((0,-28.5,3.4),(57,.6,5.6),GL,M=R); [b.box((-28+2.8*i,-29.1,3.6),(.55,1.1,6.4),WH,M=R) for i in range(21)]; b.box((0,-29.2,7.),(60.4,3.,1.0),WH,M=R)
    n=26; g=[[(-1+2*i/n) for i in range(n+1)] for _ in range(n+1)]; e=B0+2.2; P=[[ ( (e+6.5*(abs(x)*abs(y))**2.2)*x, (e+6.5*(abs(x)*abs(y))**2.2)*y, zm-3.2*(1-x*x)*(1-y*y)+(zc-zm)*(abs(x)*abs(y))**2.7) for x in [(-1+2*i/n) for i in range(n+1)]] for y in [(-1+2*j/n) for j in range(n+1)]]; b.grid(P,WH,True)
    b.box((0,0,3.6),(56,56,7.2),flat('mcore','#DCD6CC')); b.box((0,0,.25),(74,74,.5),WH); stairs(b,0,-43,-36,.5,22,4,WH,rail=False)
    for s in (-1,1):    # the two curved ramps
        P=[[(s*(44+q*math.cos(a)),-22+q*math.sin(a)*1.15,z) for a in [math.pi*(-.5+i/22) for i in range(23)]] for q,z in ((11,1.8),(15.5,1.8))]; b.grid(P,WH,True,flip=s<0)
        for q in (11,15.5): b.grid([[(s*(44+q*math.cos(a)),-22+q*math.sin(a)*1.15,z) for a in [math.pi*(-.5+i/22) for i in range(23)]] for z in (0.,2.7)],WH,True)
def minaret(b,x,y,h=78.):
    WH=flat('mwhite','#FBFAF6',.45,.03); RD=flat('mred','#A23B2C',.5,.06); q=lambda t:3.6-1.9*t
    for i in range(12): t=i/12; b.cyl((x,y,h*.82*t),(x,y,h*.82*(t+1/12)),q(t),q(t+1/12),RD if i%4==3 else WH,8,False)
    b.cyl((x,y,h*.62),(x,y,h*.64),4.6,4.6,WH,16); b.cyl((x,y,h*.82),(x,y,h*.84),3.4,3.4,WH,16); b.cyl((x,y,h*.84),(x,y,h),1.6,.06,WH,8); b.cyl((x,y,h),(x,y,h*1.04),.14,.02,gold(),6)
def ferry(b,x,y,rot=0.,L=30.,decks=2,hull='#F7F6F2',band='#B8352C',z=0.):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z'); H=flat('hull'+hull,hull,.35,.04,spec=.5); BA=flat('hb'+band,band,.4,.05,spec=.5); W=flat('ship','#FCFBF7',.4,.03); G_=glass('shipgl','#1E3A5C','#FFD79A',.35); w=L*.115; n=22; rows=[]
    for zz,fw,fl in ((-.6,.70,.90),(.4,.92,.96),(1.6,1.,1.),(2.6,1.05,1.04)):
        row=[]
        for i in range(n+1): a=math.pi*i/n; c=math.cos(a); X=c*L/2*fl; Y=-w*fw*min(1,(math.sin(a)*2.6 if c>0 else math.sin(a)*4.)); row.append(M@Vector((X+(max(0,c)**6)*.9*zz*.5,Y,zz+max(0,c)**3*.9)))
        rows.append(row)
    for sg in (1,-1):
        S_=Matrix.Scale(sg,4,(0,1,0)); R=[[M@(S_@(M.inverted()@p)) for p in r] for r in rows]; b.grid(R[:3],BA if False else H,True,flip=sg<0); b.grid(R[2:],BA,True,flip=sg<0)
    b.box((-.02*L,0,2.45),(L*.92,2*w*.96,.2),flat('deck','#C9A877',.7),M=M)
    for d in range(decks):
        l=L*(.62-.13*d); zz=2.5+d*2.5; b.box((-L*.07-.02*L*d,0,zz+1.15),(l,2*w*(.84-.07*d),2.3),W,M=M); m=int(l//1.7)
        for i in range(m):
            for s in (-1,1): b.box((-L*.07-.02*L*d-l/2+(i+.5)*l/m,s*w*(.84-.07*d),zz+1.3),(l/m*.62,.08,.95),G_,M=M)
        b.box((-L*.07-.02*L*d,0,zz+2.4),(l+1.2,2*w*(.90-.07*d),.16),BA if d==decks-1 else W,M=M)
    t=2.5+decks*2.5; b.box((L*.10,0,t+1.),(L*.14,w*1.1,2.),W,M=M); b.box((L*.172,0,t+1.2),(.1,w*.95,.9),G_,M=M); b.box((-L*.16,0,t+1.3),(L*.07,w*.55,2.6),BA,M=M); b.cyl(M@Vector((L*.06,0,t+2)),M@Vector((L*.06,0,t+7)),.10,.05,W,6)
    b.tube([M@Vector((L*.06,0,t+6.6)),M@Vector((L*.46,0,3.6))],.03,flat('rope','#4B4B4B'),4); b.tube([M@Vector((L*.06,0,t+6.6)),M@Vector((-L*.46,0,2.8))],.03,flat('rope','#4B4B4B'),4)
def perahu(b,x,y,rot=0.,L=6.,c='#E8543F',z=0.,sail=False):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z'); m=flat('boat'+c,c,.45,.06,spec=.4); W=flat('ship','#FCFBF7',.4,.03); n=20; rows=[]
    for zz,f,g_ in ((-.15,.35,.86),(.18,.80,.94),(.55,1.,1.),(.66,1.02,1.01)): rows.append([M@Vector((L/2*g_*t,-L*.12*f*(1-abs(t)**2.6),zz+.55*abs(t)**3)) for t in [-1+2*i/n for i in range(n+1)]])
    for sg in (1,-1):
        S_=Matrix.Scale(sg,4,(0,1,0)); R=[[M@(S_@(M.inverted()@p)) for p in r] for r in rows]; b.grid(R[:3],m,True,flip=sg<0); b.grid(R[2:],W,True,flip=sg<0); b.grid([[M@(M.inverted()@p*1) for p in R[3]],[M@Vector((v.x,v.y*.2,.25)) for v in [M.inverted()@p for p in R[3]]]],flat('inb','#B98B5A',.7),False,flip=sg>0)
    for t in (-.45,0,.45): b.box((L*t*.6,0,.50),(.28,L*.20,.05),flat('inb','#B98B5A',.7),M=M)
    for sg in (-1,1): b.tube([M@Vector((-L*.30,sg*L*.30,.05)),M@Vector((L*.34,sg*L*.30,.10))],.07,W,6); [b.tube([M@Vector((t*L,0,.62)),M@Vector((t*L,sg*L*.17,.80)),M@Vector((t*L,sg*L*.30,.10))],.035,W,5) for t in (-.2,.22)]
def car(b,x,y,z,rot,c='#E9EDF2',pitch=0.):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(-pitch,4,'Y'); m=flat('car'+c,c,.25,.02,spec=.7); b.box((0,0,.62),(4.2,1.75,.62),m,M=M,top=(.96,.94)); b.box((-.2,0,1.15),(2.4,1.6,.55),glass('cargl','#1D3047'),M=M,top=(.74,.88)); b.box((-.2,0,1.46),(1.75,1.38,.08),m,M=M)
    for sx in (-1.3,1.3):
        for sy in (-.8,.8): b.cyl(M@Vector((sx,sy-.1,.33)),M@Vector((sx,sy+.1,.33)),.33,.33,flat('tyre','#23262B',.8),12)
def rangkiang(b,x,y,s=1.,rot=0.,z=0.):
    t=B(); stilts(t,1.0,1.0,1.7,2,2,.13,False); body(t,1.15,1.45,1.15,1.45,1.7,3.7,3,3,win=False); saddle(t,2.35,1.75,5.2,1.5,3.65,er=.35,horn=.8,fascia=.18); M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4); merge(b,t,M)
def merge(b,t,M):
    off=len(b.v); b.uv+=t.uv; b.v+=[tuple(M@Vector(p)) for p in t.v]
    for f,mi,sm in zip(t.f,t.m,t.sm): b.f.append([i+off for i in f]); b.m.append(b.mi(t.mats[mi])); b.sm.append(sm)
def rumah_at(b,x,y,rot=0.,s=1.,z=0.,**kw): t=B(); rumah(t,**kw); merge(b,t,Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4))
def surau(b,W=6.5):
    """An old mosque under three hipped tiers."""
    WH=flat('plaster','#F5F1E8',.62,.05,1.2); GL=glass('sgl','#23446C','#FFD9A0',.10); st=flat('step','#D9D2C4',.7,.06); b.box((0,0,.3),(2*W+3.4,2*W+3.4,.6),st); b.box((0,0,2.35),(2*W,2*W,3.5),WH); stairs(b,0,-W-3.2,-W-1.6,.6,3.4,4,st,False)
    for r in range(4):
        R=Matrix.Rotation(r*math.pi/2,4,'Z')
        for i in range(5): x=-W+W*2*(i+.5)/5; dr=(i==2 and r==0); b.box((x,-W-.03,2.2 if not dr else 1.95),(1.15 if not dr else 1.7,.10,2.0 if not dr else 2.6),k_mat('gold'),M=R); b.box((x,-W-.06,2.2 if not dr else 1.95),(.95 if not dr else 1.45,.10,1.8 if not dr else 2.4),GL if not dr else wood('door','#7A4326'),M=R); b.box((x,-W-.12,2.2),(.06,.08,1.8),k_mat('wood'),M=R)
        for i in range(6): b.cyl(R@Vector((-W-1.1+(2*W+2.2)*i/5,-W-1.2,.6)),R@Vector((-W-1.1+(2*W+2.2)*i/5,-W-1.2,4.)),.15,.14,wood('post','#7A3A28'),10)
        b.box((0,-W-1.2,3.95),(2*W+2.7,.22,.42),tex('carved','carved',.55),M=R)
    z=4.1
    for w0,w1,h in ((W+2.1,W*.62,2.7),(W*.82,W*.34,2.2),(W*.50,.10,3.0)):
        n=9; m=14
        for r in range(4):
            R=Matrix.Rotation(r*math.pi/2,4,'Z'); P=[];U=[]
            for j in range(n+1): t=j/n; w=w0+(w1-w0)*t**.86; zz=z+h*(t**1.25)+.32*(1-t)**6*0; P.append([R@Vector((w*(-1+2*i/m),-w,zz+.07*(1-t)**4*abs(-1+2*i/m)**5)) for i in range(m+1)]); U.append([(w*(-1+2*i/m),t*4) for i in range(m+1)])
            b.grid(P,ijuk(),False,uv=U); b.tube([p[-1]+Vector((0,0,.05)) for p in P],.11,wood('post','#7A3A28'),6); b.box((0,-w0+.04,z-.06),(2*w0,.10,.30),tex('carved2','carved2',.55),M=R)
        zt=z+h*.62
        if w1>.5: b.box((0,0,z+h+.10),(2*w1*.86,2*w1*.86,1.5),WH); [b.box((s*w1*.45,-w1*.87,z+h+.42),(w1*.34,.05,.62),GL,M=Matrix.Rotation(r*math.pi/2,4,'Z')) for r in range(4) for s in (-1,1)]
        z+=h+.62
    b.lathe([(.30,-.8),(.20,-.4),(.34,-.1),(.14,.2),(.24,.45),(.06,.75),(.02,1.7)],(0,0,z-.4),gold(),14)
def ruko(b,x,w,h,col,seed=0,z=0.,y=0.,d=11.):
    """A two-storey colonial shop house."""
    r=random.Random(seed); W=flat('rk'+col,col,.75,.16,.5); T=flat('rtrim','#F7F2E6',.6,.08); G_=glass('rgl','#2A3F5A','#FFDFA8',.08); S_=wood('sh%d'%(seed%4),('#2F6E63','#7A4A34','#3E5C86','#8A3B30')[seed%4]); b.box((x,y+d/2,z+h/2),(w-.02,d,h),W); f=h*.47; n=3 if w>6.5 else 2
    for s in (-1,1): b.box((x+s*(w/2-.22),y-.10,z+h/2),(.44,.24,h),T)
    b.box((x,y-.16,z+f),(w,.40,.34),T); b.box((x,y-.20,z+h),(w+.1,.55,.42),T); b.box((x,y-.12,z+h-.55),(w,.28,.16),T)
    for i in range(n):
        cx=x-w/2+w*(i+.5)/n; ww=w/n*.50; b.box((cx,y-.06,z+f+(h-f)*.46),(ww+.24,.16,(h-f)*.60),T); b.box((cx,y-.10,z+f+(h-f)*.46),(ww,.16,(h-f)*.54),G_); [b.box((cx+s*(ww*.5+ww*.24),y-.20,z+f+(h-f)*.46),(ww*.46,.07,(h-f)*.54),S_) for s in (-1,1)]; b.box((cx,y-.18,z+f+(h-f)*.46),(.06,.07,(h-f)*.54),T)
        P=[(cx-ww*.72,y-.05,z+.1),(cx+ww*.72,y-.05,z+.1)]+[(cx+ww*.72*math.cos(math.pi*k_/12),y-.05,z+f*.62+ww*.60*math.sin(math.pi*k_/12)) for k_ in range(13)]; b.add([(p[0],p[1]-.06,p[2]) for p in P],[list(range(len(P)))],S_ if (i+seed)%2 else G_); b.tube([(cx+ww*.80*math.cos(math.pi*k_/12),y-.12,z+f*.62+ww*.68*math.sin(math.pi*k_/12)) for k_ in range(13)],.10,T,6)
    k_=seed%3
    if k_==0: b.add([(x-w*.36,y-.18,z+h+.2),(x+w*.36,y-.18,z+h+.2),(x,y-.18,z+h+1.9),(x-w*.36,y+.3,z+h+.2),(x+w*.36,y+.3,z+h+.2),(x,y+.3,z+h+1.9)],[(0,1,2),(3,5,4),(1,4,5,2),(0,2,5,3)],T); b.lathe([(.001,-.35),(.35,0),(.001,.35)],(x,y-.2,z+h+.85),W,14)
    elif k_==1: b.box((x,y-.05,z+h+.65),(w*.62,.4,.9),W); b.box((x,y-.08,z+h+1.15),(w*.70,.5,.18),T); [b.lathe([(.18,0),(.26,.2),(.10,.42),(.02,.7)],(x+s*(w/2-.3),y-.05,z+h+.2),T,10) for s in (-1,1)]
    else: [b.box((x-w/2+.35+j*(w-.7)/8,y-.08,z+h+.55),(.16,.16,.8),T) for j in range(9)]; b.box((x,y-.08,z+h+.98),(w,.24,.16),T)
    R_=tex('rooftile2','tile2',.6,.2,.5,var=.15); b.quad([(x-w/2,y+.5,z+h+.2),(x+w/2,y+.5,z+h+.2),(x+w/2,y+d*.55,z+h+2.8),(x-w/2,y+d*.55,z+h+2.8)],R_,(w/3,2))
    if seed%2: 
        c1,c2=flat('aw1'+str(seed%3),('#D9563F','#3F7FB5','#E0A33A')[seed%3],.7),flat('aw2','#FBF6EA',.7); m=10
        for j in range(m): xa,xb=x-w*.42+w*.84*j/m,x-w*.42+w*.84*(j+1)/m; b.add([(xa,y-.1,z+f-.25),(xb,y-.1,z+f-.25),(xb,y-1.6,z+f-1.0),(xa,y-1.6,z+f-1.0),(xa,y-1.6,z+f-1.28),(xb,y-1.6,z+f-1.28)],[(0,3,2,1),(3,4,5,2)],c1 if j%2 else c2)
def turtle(b,x,y,rot,s=1.,z=0.):
    def sm_(g): p=g.attr('uv',out=1); v=g.voronoi(g.scale(p,(3.1,3.1,1)),1.,'DISTANCE_TO_EDGE',0,.35); n=g.noise(p,9,4,.6); c=g.ramp(n,[(.3,'#7A5A2E'),(.55,'#A98443'),(.75,'#D9B869')]); g.out(g.bsdf(g.mixc(g.maprange(v,.02,.07),'#3E3220',c),.32,spec=.5,normal=g.bump(g.maprange(v,.0,.10),.5,.03),coat=.4))
    def sk_(g): p=g.coord('Object'); v=g.voronoi(p,16.,'DISTANCE_TO_EDGE'); g.out(g.bsdf(g.mixc(g.maprange(v,.02,.09),'#D8CFA8','#6E7350'),.5,spec=.35))
    SH,SK=mat('shell',sm_),mat('tskin',sk_); M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4); n,m=36,12; P=[];U=[]
    for j in range(m+1):
        t=j/m; q=math.sin(t*math.pi/2); P.append([M@Vector((.62*q*math.cos(a)*(1+.10*math.cos(a)),.47*q*math.sin(a),.14+.30*math.cos(t*math.pi/2)**.8)) for a in [TAU*i/n for i in range(n+1)]]); U.append([(q*math.cos(TAU*i/n)*1.3,q*math.sin(TAU*i/n)) for i in range(n+1)])
    b.grid(P,SH,True,flip=False,uv=U); b.grid([[M@Vector((f*.62*math.cos(a)*(1+.10*math.cos(a)),f*.47*math.sin(a),zz)) for a in [TAU*i/n for i in range(n+1)]] for f,zz in ((1.,.14),(1.05,.11),(1.0,.05),(.6,.03))],SK,True)
    b.tube([M@Vector(p) for p in ((.56,0,.17),(.74,0,.22),(.86,0,.26))],lambda t:.115-.02*t,SK,12); b.lathe([(math.sin(math.pi*j/10)*.125,-math.cos(math.pi*j/10)*.115) for j in range(11)],tuple(M@Vector((.93,0,.27))),SK,16,sx=1.25*s,sy=.95*s); [b.lathe([(math.sin(math.pi*j/8)*.026,-math.cos(math.pi*j/8)*.026) for j in range(9)],tuple(M@Vector((.99,sg*.098,.30))),flat('eye','#14110F',.1,.0,spec=1.),10) for sg in (-1,1)]
    for sg in (-1,1):
        def fl(pts,wd): rows=[[M@Vector((px+dx*wd_*k_,sg*(py+dy*wd_*k_),pz+(.02 if abs(k_)<.5 else 0))) for k_ in (-1,-.4,.4,1)] for (px,py,pz,wd_),(dx,dy) in zip(pts,wd)]; b.grid(rows,SK,True,flip=sg>0); b.grid([[p-Vector((0,0,.025*s)) for p in r] for r in rows],SK,True,flip=sg<0)
        fl([(.40,.32,.14,.12),(.46,.52,.12,.12),(.40,.74,.08,.105),(.22,.94,.045,.075),(.0,1.08,.03,.02)],[(1,0),(.95,.25),(.8,.6),(.6,.8),(.5,.85)]); fl([(-.44,.26,.10,.08),(-.60,.36,.06,.085),(-.76,.42,.03,.05)],[(0,1),(.3,.95),(.4,.9)])
