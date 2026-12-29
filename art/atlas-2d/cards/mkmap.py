import sys; sys.path.insert(0,'src'); from map import *
def grid(D,sx,sy,mask=None):
    H_,W_=D['sh']; ix=np.arange(0,W_,sx); iy=np.arange(0,H_,sy); return np.ix_(iy,ix)
def build(kind,Wo,spp,out,objs=True,quick=False,parts=1):
    M,D=prepare(kind); W,H,hz=M.W,M.H,M.hz; wide=kind=='wide'; Ho=int(round(Wo*H/W)); reset(Wo,Ho,spp); c=bpy.data.cameras.new('cam'); co=link(bpy.data.objects.new('cam',c)); c.type='ORTHO'; c.ortho_scale=max(W,H)/100; c.clip_end=400; co.location=(W/200,-40,H/200); co.rotation_euler=(math.pi/2,0,0); k.S.camera=co
    world(strength=1.25); L_=(-.62,-.42,.66); sun(L_,4.9,'#FFF0D8',.7); r=np.random.default_rng(5); I=grid(D,1,1); X,Y=D['X'],D['Y']
    # land
    step=1 if not quick else 2; s_=np.s_[::step,::step]; Xs,Ys,hs=X[s_],Y[s_],D['h'][s_]; V=M.P(Xs,Ys,hs).astype(np.float32); keep=(D['din'][s_]>0); far=sm(hz+150,hz+60,Ys); mp=np.stack([Xs,D['S'][s_],Xs*0],-1); gy,gx=np.gradient(hs); nr=np.stack([np.clip(.5-gx*.16*1/step,0,1),gy*0,gx*0],-1); i=np.arange(Xs.size).reshape(Xs.shape); F=np.stack([i[1:,:-1],i[1:,1:],i[:-1,1:],i[:-1,:-1]],-1); K_=keep[1:,:-1]|keep[1:,1:]|keep[:-1,1:]|keep[:-1,:-1]; F=F[K_]
    at={n:D[n][s_].ravel() for n in ('field','bund','forest','sand','road','water','din','terv')}; at.update(far=far.ravel(),mp=mp.reshape(-1,3),nrm=nr.reshape(-1,3)); V=np.where(keep[...,None],V,M.P(Xs,Ys,-3.)); mesh('land',V.reshape(-1,3).astype(np.float32),F,mat('land',groundshader),smooth=True,attrs=at)
    # sea
    s2=np.s_[::2,::2]; Xw,Yw=X[s2],Y[s2]; do=D['dout'][s2]; wob=land.noise(Xw,Yw,.022,3,seed=71)*7; fo=np.maximum.reduce([np.exp(-((do-1.)/2.1)**2)*1.05,np.exp(-((do-8.5+wob*.5)/1.5)**2)*.74,np.exp(-((do-17+wob)/1.4)**2)*.56]); fo[D['din'][s2]>3]=0; gxc,gyc=(250,470) if wide else (90,800); gl=np.exp(-(((Xw-gxc-(Yw-gyc)*.55)/(150 if wide else 90))**2+((Yw-gyc)/(230 if wide else 330))**2)*.9)*sm(10,46,do)
    boats=[(330,560,.62,30),(120,610,-.35,24),(556,905,.5,32),(690,1040,.4,26)] if wide else [(108,905,.7,28),(330,1395,.55,30),(250,1235,.35,22)]
    for bx,by,an,ln in boats: u=(Xw-bx)*math.cos(an)+(Yw-by)*math.sin(an)*1.25; v=-(Xw-bx)*math.sin(an)+(Yw-by)*math.cos(an)*1.25; t=np.clip(-u/(ln*2.6),0,1); fo=np.maximum(fo,np.where((u<ln*.42)&(u>-ln*2.6),np.maximum(np.exp(-((np.abs(v)-1.2-t*7.5)/(1.1+t*1.2))**2)*.86*(1-t)**.7,np.exp(-(v/(2.0+1.2*t))**2)*.62*(1-t)**1.4*(u<0)),0))
    j=np.arange(Xw.size).reshape(Xw.shape); F=np.stack([j[1:,:-1],j[1:,1:],j[:-1,1:],j[:-1,:-1]],-1); kp=(D['din'][s2]<8); K_=kp[1:,:-1]|kp[:-1,1:]; mesh('sea',M.P(Xw,Yw,.6).reshape(-1,3).astype(np.float32),F[K_],mat('sea',seashader),smooth=True,attrs=dict(dout=do.ravel(),foam=fo.ravel(),glit=gl.ravel(),mp=np.stack([Xw,D['S'][s2],Xw*0],-1).reshape(-1,3),fy=((Yw-hz)/(H-hz)).ravel()))
    # Bukit Barisan: real eroded ridges, one behind the other
    R=cv2.GaussianBlur(np.load('out/relief.npy'),(0,0),4.5)
    for j_,(yy,A_,dp,ox,cc) in enumerate(((hz+66,.50,3.2,120,('#1F6A55','#479A58','#9ACD6C')),(hz+38,.60,4.2,560,('#236D5A','#4B9B62','#96C876')),(hz+17,.70,5.4,900,('#28735F','#529E6C','#92C27E')))):
        A_*=(1. if wide else 1.30); sc_=1250+150*j_; gx_=np.linspace(-.6,W/100+.6,1100); gy_=np.linspace(0,dp,170); GX,GY=np.meshgrid(gx_,gy_); u_=((GX*100+ox)/sc_*1024)%2046; v_=((GY*100+ox*.7)/sc_*1024)%2046; rl=cv2.remap(np.pad(R,((0,1023),(0,1023)),mode='reflect'),np.where(u_>2045,2045,u_).astype(np.float32),np.where(v_>2045,2045,v_).astype(np.float32),cv2.INTER_LINEAR); en=np.sin(np.pi*np.clip(GY/dp,0,1))**.8; big=.55+.80*(land.noise(GX,GX*0,.26,4,seed=120+j_)*.5+.5); YY=M.S(yy)/100+GY-dp*.40; zg=(H-np.where(YY*100<M.S(hz),M.yS(np.minimum(YY*100,M.S(hz))),hz))/100; cst=np.interp(M.yS(np.minimum(YY*100,M.S(hz))),[c_[1] for c_ in M.o['coast']],[c_[0] for c_ in M.o['coast']])/100; hh_=A_*en*big*(.16+1.05*np.clip(rl,0,1.1)**1.15)*sm(cst+.15,cst+2.0,GX); V=np.stack([GX,YY,zg+hh_-.03],-1); q=np.arange(GX.size).reshape(GX.shape); ok_=(GX>cst+.12)
        def rmat(g,cc=cc): sx=g.pos(); n=g.noise(sx,3.2,6,.66); nn=g.sep(g.n.new('ShaderNodeNewGeometry').outputs['Normal']); c=g.ramp(g.math('ADD',g.math('MULTIPLY',n,.72),g.math('MULTIPLY',nn[2],.26)),[(.36,cc[0]),(.54,cc[1]),(.72,cc[2])]); g.out(g.bsdf(c,.95,spec=.03,normal=g.bump(g.noise(sx,14.,5,.7),.7,.05)))
        mesh('range%d'%j_,V.reshape(-1,3),np.stack([q[:-1,:-1],q[:-1,1:],q[1:,1:],q[1:,:-1]],-1)[ok_[:-1,:-1]&ok_[1:,1:]&ok_[:-1,1:]&ok_[1:,:-1]],mat('range%d'%j_,rmat),smooth=True)
    # twin volcanoes behind the range
    zb=(H-hz)/100-.30
    for nm,vx,vw,vh,sd,kd,dy in ((('mr',1290,3.5,1.62,5,'marapi',9.),('sg',930,2.5,1.40,9,'singgalang',14.)) if wide else (('mr',545,3.0,2.10,5,'marapi',9.),('sg',214,2.1,1.72,9,'singgalang',14.))): mo=mountain(nm,0,0,vw,vh,sd,kd,360,70000,('#2F6F52','#62A55C','#A89A8C')); mo.location=(vx/100,M.S(hz)/100+dy,zb)
    U=lambda y:.5*M.theta(y)
    def place(name,src,x,y,px,unit,seed=1,h=None,tilt=.05,spin=True):
        """Stand things on the ground: px is the wanted height in pixels, unit the model's own height."""
        x=np.asarray(x,np.float32); y=np.asarray(y,np.float32); m=len(x); rg=np.random.default_rng(seed); hh=at_(D,D['h'],x,y) if h is None else h; P=M.P(x,y,hh); s=np.asarray(px)*np.ones(m)/100/unit; rot=np.c_[U(y)+rg.normal(0,tilt,m),rg.normal(0,tilt,m),(rg.uniform(0,TAU,m) if spin is True else (np.zeros(m) if spin is False else spin))]
        # tilt back first, then spin about the thing's own axis
        E_=np.array([(Matrix.Rotation(a,3,'X')@Matrix.Rotation(b_,3,'Y')@Matrix.Rotation(c_,3,'Z')).to_euler() for a,b_,c_ in rot]) if m<60000 else rot; return scatter(name,P,E_,np.c_[s,s,s*rg.uniform(.88,1.14,m)],rg.integers(0,len(src.objects),m),src,rg.random(m))
    if objs:
        L=lib(('mid','far','bush'),False,False,palms=4,tone=dict(mid=('lush','lush2','fresh','lush','lush2','fresh'),far=('lush2','lush','fresh','lush2','lush'))); n=900000 if wide else 700000; x=r.uniform(-30,W+30,n).astype(np.float32); y=r.uniform(hz+2,H+34,n).astype(np.float32); fr=at_(D,D['forest'],x,y); sz=25.*M.size(y); cot=1/np.tan(M.theta(y)); dens=np.minimum(cot/(.50*sz)**2,.05); area=(W+60)*(H-hz+32)/n; K_=r.random(n)<dens*area*np.clip(fr*1.15,0,1)**1.6; x1,y1,z1=x[K_],y[K_],sz[K_]; print('trees',len(x1),flush=True)
        a=y1>hz+.52*(H-hz); place('tm',L['mid'],x1[a],y1[a],z1[a]*r.uniform(.78,1.22,a.sum()),4.4,3); place('tf',L['far'],x1[~a],y1[~a],z1[~a]*r.uniform(.78,1.22,(~a).sum()),4.,4)
        # lone trees and hedges in the open
        op=(1-D['forest'])*(1-D['sand'])*(D['water']<.1)*(D['road']<.05)*(1-D['ter'])*(D['din']>D['bw']+8); x=r.uniform(0,W,26000).astype(np.float32); y=r.uniform(hz+60,H+20,26000).astype(np.float32); K_=(at_(D,op,x,y)>.8)&(r.random(26000)<.050); place('lt',L['mid'],x[K_],y[K_],24*M.size(y[K_])*r.uniform(.6,1.15,K_.sum()),4.4,5); x=r.uniform(0,W,60000).astype(np.float32); y=r.uniform(hz+60,H+20,60000).astype(np.float32); K_=(at_(D,op,x,y)>.8)&(r.random(60000)<.05); place('bs',L['bush'],x[K_],y[K_],7*M.size(y[K_])*r.uniform(.6,1.3,K_.sum()),.8,6)
        # palms along the shore and on the islands
        x=r.uniform(0,W,90000).astype(np.float32); y=r.uniform(hz+40,H+20,90000).astype(np.float32); d=at_(D,D['din'],x,y); b_=at_(D,D['bw'],x,y); il=at_(D,D['isl'].astype(np.float32),x,y)>.5; ok=((d>b_*.72+2)&(d<b_+13)&~il&(r.random(90000)<.085*(1+0*d)))|(il&(d>7)&(d<15)&(r.random(90000)<.085)); clr=np.hypot((x-D['mk']['sumbar-pantai-air-manis'][0])/84,(y-D['mk']['sumbar-pantai-air-manis'][1]+6)/40)>1; ok&=clr&(at_(D,D['water'],x,y)<.1); place('pp',L['palm'],x[ok],y[ok],40*M.size(y[ok])*r.uniform(.75,1.2,ok.sum()),6.6,7,tilt=.09); print('palms',ok.sum(),flush=True)
        # houses: small red roofs around every place, a few with gonjong
        hc=coll('hs',True); [house(b_,0,0,7+i%2*2,5.4,3.+(i%3)*.8,0,('tile','tile','tile2','zinc','tile')[i],('#FBF5E9','#F6EAD4','#FFFFFF','#EDF1F2','#F9E9CF')[i],2.4) or b_.ob('h%d'%i,hc) for i in range(5) for b_ in (B(),)]; rg=coll('rgm',True); b_=B(); rumah(b_,5.6,2.4,1.5,2.2,5,2,2.7,False); b_.ob('rg0',rg)
        hx,hy=[],[]
        for p in D['mk'].values():
            for _ in range(5): a=r.uniform(0,TAU); q=r.uniform(11,34); hx.append(p[0]+math.cos(a)*q*1.35); hy.append(p[1]+math.sin(a)*q*.62-2)
        for nm,m_,rx,ry in (('sumbar-kota-tua-padang',46,54,30),('sumbar-jam-gadang',30,96,34),('sumbar-pantai-padang',24,40,20)):
            if nm in D['mk']: hx+=list(D['mk'][nm][0]+r.normal(0,rx*.55,m_)); hy+=list(D['mk'][nm][1]+r.normal(0,ry*.55,m_))
        hx,hy=np.array(hx,np.float32),np.array(hy,np.float32); ok=(at_(D,D['din'],hx,hy)>at_(D,D['bw'],hx,hy)+5)&(at_(D,D['water'],hx,hy)<.05)&(at_(D,D['road'],hx,hy)<.05)&(at_(D,D['ter'],hx,hy)<.1)&(hy>hz+70)&(hy<H-4)&(hx>4)&(hx<W-4)
        for n_,rx in (('sumbar-jam-gadang',66),('sumbar-istano-basa-pagaruyung',100),('sumbar-danau-maninjau',110),('sumbar-pantai-air-manis',90)): p=D['mk'][n_]; ok&=np.hypot((hx-p[0])/rx,(hy-p[1]+8)/(rx*.46))>1
        hx,hy=hx[ok],hy[ok]; g_=r.random(len(hx))<.16; print('houses',len(hx),flush=True); place('hh',hc,hx[~g_],hy[~g_],10.4*M.size(hy[~g_])*r.uniform(.85,1.2,(~g_).sum()),5.,8,tilt=.0,spin=r.uniform(-.7,.7,(~g_).sum())); place('hg',rg,hx[g_],hy[g_],17.*M.size(hy[g_]),7.5,9,tilt=0.,spin=r.uniform(-.5,.5,g_.sum()))
        bc=coll('bt',True); b_=B(); ferry(b_,0,0,0,30,2); b_.ob('b0',bc); b_=B(); perahu(b_,0,0,0,12,'#E8543F'); b_.ob('b1',bc)
        for i,(bx,by,an,ln) in enumerate(boats): bi=link(bpy.data.objects.new('boat%d'%i,bc.objects[0].data)); bi.location=M.P(bx,by,1.)*1.; e=U(by); bi.rotation_euler=(Matrix.Rotation(e,3,'X')@Matrix.Rotation(-an,3,'Z')).to_euler(); bi.scale=[ln/100/30]*3
        rk=coll('rk',True); [rock(b_,0,0,0,1.,i) or b_.ob('r%d'%i,rk) for i in range(4) for b_ in (B(),)]; rx=[];ry=[];rs=[]
        for q in M.o['rocks']:
            for _ in range(4): rx.append(q[0]+r.normal(0,q[2]*.30)); ry.append(q[1]+r.normal(0,q[3]*.22)); rs.append(q[3]*r.uniform(.22,.55))
        place('rk',rk,rx,ry,np.array(rs),1.,11,h=np.zeros(len(rx))+1.)
    if parts==1: return M,D,render(out)
    r_=k.S.render; r_.use_border=True; r_.use_crop_to_border=True; v=Ho>Wo; n_=Ho if v else Wo; ov=40; cuts=[]
    for i in range(parts):
        a=max(0,n_*i//parts-ov); b_=min(n_,n_*(i+1)//parts+ov); r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=(0,1,1-b_/n_,1-a/n_) if v else (a/n_,b_/n_,0,1); render(out+'-%d'%i); cuts.append((a,b_)); print('part',i,a,b_,flush=True)
    json.dump(dict(cuts=cuts,v=v,n=n_),open(out+'-parts.json','w')); return M,D,out
if __name__=='__main__':
    kind,Wo,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; M,D,p=build(kind,Wo,spp,out,quick=Wo<1300,parts=int(sys.argv[5]) if len(sys.argv)>5 else 1); np.savez_compressed(out+'-meta.npz',hz=M.hz,H=M.H,W=M.W,keys=[M.S(M.hz+q)/100 for q in (330,190,100,62,34,14)]+[M.S(M.hz)/100+3.,M.S(M.hz)/100+16.])
