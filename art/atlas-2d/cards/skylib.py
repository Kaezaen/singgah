"""Colour for the clouds and the sky. Works in display space on purpose: these are painter's palettes."""
import numpy as np, cv2
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def ramp(t,stops):
    t=np.clip(t,0,1).astype(np.float32); xs=np.array([s[0] for s in stops],np.float32); cs=np.stack([hexc(s[1]) for s in stops])
    return np.stack([np.interp(t,xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
def load(path,w,h): return np.fromfile(path,np.float32).reshape(h,w,8)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def shade(c, L=(-.8,.5,-.1), warm=.5, pal=None):
    P=dict(sh=[(0,'#5C82BC'),(.30,'#7FA3D6'),(.60,'#A5C5EC'),(1,'#CFE3F8')], li=[(0,'#F6E4DC'),(.45,'#FFF6EE'),(1,'#FFFFFF')], band='#FFD6C2'); P.update(pal or {})
    lit,sky,a=c[...,0],c[...,1],c[...,2]; L=np.array(L,np.float32); L/=np.linalg.norm(L)
    nl=(c[...,4:7]*L).sum(-1); nw=c[...,7]
    form=np.clip(.52+.34*nl+.26*nw,0,1.1)                       # soft wrap light, fine and broad
    sun=np.clip((lit-.10)/.62,0,1)*form
    up=np.clip(.5+.5*c[...,5],0,1); s=np.clip(sky*(.55+.55*up)+.10*(nl),0,1)
    k=smooth(.26,.62,sun)
    sh=ramp(s,P['sh']); li=ramp(np.clip((sun-.35)/.55,0,1)*.75+s*.25,P['li'])
    rgb=sh*(1-k[...,None])+li*k[...,None]
    band=(np.exp(-((sun-.36)/.10)**2)*.22*warm)[...,None]; rgb=rgb*(1-band)+hexc(P['band'])*band
    return np.dstack([rgb,a])
import os
from land import noise as _n
_ROOT=os.path.join(os.path.dirname(__file__),'..')
_cache={}
def cloud(n,pal=None,warm=.5):
    key=(n,str(pal),warm)
    if key not in _cache: _cache[key]=shade(np.load(f'{_ROOT}/clouds/{n}.npy').astype(np.float32),pal=pal,warm=warm)
    return _cache[key]
DAY=dict(grad=[(0,'#0A469C'),(.30,'#1A6BC8'),(.58,'#4BA3E6'),(.80,'#97D2F5'),(.94,'#D3EDFA'),(1,'#F6F1E4')],haze='#D6EAF6',cirrus='#FFFFFF',glow='#FFF1D2',pal=None,warm=.5)
DUSK=dict(grad=[(0,'#1B2C6B'),(.28,'#3C4C9E'),(.52,'#8A6FB8'),(.72,'#E390A6'),(.88,'#FFC08F'),(1,'#FFE6B8')],haze='#FFC9A6',cirrus='#FFC6B4',glow='#FFE0A8',pal=dict(sh=[(0,'#4A4A8C'),(.3,'#6E62A4'),(.6,'#A07DB4'),(1,'#D79FBE')],li=[(0,'#FF9E86'),(.45,'#FFC59A'),(1,'#FFF0CF')],band='#FF8A8A'),warm=1.)
def paste(o,im,x,y,w,haze=0.,fade=.35,hz=None,hc=None,flip=False,a=1.):
    """im straight alpha; x,y = left edge and base line in pixels; w = width in pixels."""
    H,W=o.shape[:2]; h=max(1,int(round(im.shape[0]*w/im.shape[1]))); w=int(round(w)); base=.25/6*w                # base sits a little above the picture's bottom
    m=np.dstack([im[...,:3]*im[...,3:],im[...,3:]]); m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA if w<im.shape[1] else cv2.INTER_CUBIC)
    y0=int(round(y-h+base)); x0=int(round(x)); X0,X1=max(0,x0),min(W,x0+w); Y0,Y1=max(0,y0),min(H,y0+h)
    if X1<=X0 or Y1<=Y0: return
    m=m[Y0-y0:Y1-y0,X0-x0:X1-x0]; al=m[...,3:]; c=m[...,:3]/np.maximum(al,1e-4); t=np.clip((np.arange(Y0,Y1)-(y-h))/max(1,h),0,1)[:,None,None]; k=np.clip(haze+(1-haze)*np.clip((t-(1-fade))/max(fade,1e-3),0,1)**1.6*.92,0,1); c=c*(1-k)+hc*k; s=al*a
    o[Y0:Y1,X0:X1]=o[Y0:Y1,X0:X1]*(1-s)+c*s
def cirrus(w,h,seed,ang=-.16,dens=.5,sc=1.):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); x/=w; y/=w; c,s=np.cos(ang),np.sin(ang); u=x*c+y*s; v=-x*s+y*c
    wx=_n(u*1.,v*1.,3.,3,seed=seed+5)*.05; wy=_n(u,v,2.2,3,seed=seed+6)*.06; u=u+wx; v=v+wy
    big=_n(u*1.1,v*2.6,2.4/sc,4,seed=seed)*.5+.5; fib=_n(u*2.2,v*22.,2.2/sc,5,.62,seed=seed+1)*.5+.5; fine=_n(u*6,v*70.,2.2/sc,4,.6,seed=seed+2)*.5+.5
    m=smooth(.62-.22*dens,.86-.10*dens,big*.62+fib*.42); return np.clip(m*(.35+.75*fib)*(.7+.5*fine),0,1)
def sky(w,h,hz,items,mood=DAY,seed=1,sun=(.10,.06),wisps=.5,trail=None,wang=-.16,wsc=1.):
    """hz: horizon in pixels. items: (cloud, x, base y, width, haze) in fractions of the picture width/height."""
    y=np.clip(np.arange(h,dtype=np.float32)/hz,0,1)[:,None]*np.ones((1,w),np.float32); o=ramp(y,mood['grad'])
    X=np.arange(w,dtype=np.float32)[None]/w; Y=np.arange(h,dtype=np.float32)[:,None]/w
    if wisps>0:
        c=cirrus(w,h,seed,wang,wisps,wsc); f=np.clip(1-y*1.02,0,1)**.5; c=(c*f*.85)[...,None]; o=o*(1-c)+hexc(mood['cirrus'])*c
    if trail:
        (x0,y0),(x1,y1)=trail; ax,ay=x0,y0*h/w; bx,by=x1,y1*h/w; dx,dy=bx-ax,by-ay; L=np.hypot(dx,dy); t=((X-ax)*dx+(Y-ay)*dy)/L**2; d=np.abs((X-ax)*dy-(Y-ay)*dx)/L; ww=.0012+.0042*np.clip(1-t,0,1); br=_n(np.broadcast_to(X,(h,w)),np.broadcast_to(Y,(h,w)),60.,3,seed=seed+9)*.5+.6; a=np.exp(-(d/ww)**2)*((t>0)&(t<1))*np.clip(.25+t,0,1)*np.clip(br,0,1)*.9; o=o*(1-a[...,None])+a[...,None]
    hc=hexc(mood['haze'])
    for it in items:
        n,x,b,wd,hzk=it[:5]; paste(o,cloud(n,mood['pal'],mood['warm']),x*w,b*h,wd*w,hzk,it[5] if len(it)>5 else .45,hz,hc)
    if sun:
        d=np.sqrt((X-sun[0])**2+(Y-sun[1]*h/w)**2); g=(.55*np.exp(-(d/.10)**1.2)+.30*np.exp(-(d/.42)**1.4))[...,None]; o=1-(1-o)*(1-hexc(mood['glow'])*g)
    return np.clip(o,0,1)
def save(p,o,q=None): cv2.imwrite(p,(np.clip(o,0,1)[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q] if q else [])
