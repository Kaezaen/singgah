"""From rendered light to a finished frame: film-like tone, tinted shade, haze, light edges, bloom."""
import numpy as np, cv2
from skylib import hexc,smooth
K,Gm=1.55,1.92
def tone(x): return (1-np.exp(-K*np.maximum(x,0)))**(1/Gm)
def untone(y): y=np.clip(y,0,.985); return -np.log(1-y**Gm)/K
def blur(a,s):
    if s<8: return cv2.GaussianBlur(a,(0,0),s)
    f=2 if s<16 else 4 if s<40 else 8; h,w=a.shape[:2]; b=cv2.resize(a,(max(1,w//f),max(1,h//f)),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(b,(0,0),s/f); return cv2.resize(b,(w,h),interpolation=cv2.INTER_LINEAR)
def anime(c,sat=1.20,cool=.060,warm=.03,contrast=.22):
    """Shade leans blue, light leans warm, colour stays clear."""
    L=(c*np.array([.25,.65,.10],np.float32)).sum(-1,keepdims=True)
    lo=(1-smooth(.05,.55,L)); hi=smooth(.55,.95,L)
    c=c+lo*np.array([-.012,.008,.060],np.float32)*(cool/.055)+hi*np.array([.030,.012,-.018],np.float32)*(warm/.03)
    m=c.mean(-1,keepdims=True); v=c.max(-1,keepdims=True)-c.min(-1,keepdims=True); c=m+(c-m)*(1+(sat-1)*(1.35-v))
    t=np.clip(c,0,1); return c*(1-contrast)+contrast*(t*t*(3-2*t))
def edges(N,Z,A,sunv,w=1.):
    """Thin light lines where a form turns away, on the side that faces the sun."""
    def d(a,ax): return np.abs(np.roll(a,1,ax)-np.roll(a,-1,ax))
    e=np.minimum(1,(d(N,0).sum(-1)+d(N,1).sum(-1))*.55); z=np.log(np.maximum(Z,1e-3)); ez=np.minimum(1,np.maximum(d(z,0),d(z,1))*14); s=np.clip((N*np.array(sunv,np.float32)).sum(-1),0,1); return np.clip(np.maximum(e*.9,ez*.6),0,1)*s*A*w
def finish(ch,sky,exposure=1.,haze=None,sunv=(-.72,-.3,.62),edge=.18,bloom=.34,glow=None,flare=0.,sharpen=.45,sat=1.20,mask=None,shadow_lift=.0):
    rgb=np.dstack([ch['Combined.'+q] for q in 'RGB']).astype(np.float32); a=np.clip(ch['Combined.A'],0,1).astype(np.float32)[...,None]
    c=rgb/np.maximum(a,1e-3)*exposure+shadow_lift; c=anime(tone(c),sat)
    Z=ch.get('Depth.Z',ch.get('Depth.V')); N=np.dstack([ch['Normal.'+q] for q in 'XYZ']).astype(np.float32)
    if edge: c=c+(edges(N,Z,a[...,0],sunv)*edge)[...,None]*(1-c)*np.array([1.,.96,.86],np.float32)
    if haze:
        for col,d0,d1,mx,p in ([haze] if isinstance(haze[0],str) else haze): t=np.clip((Z-d0)/(d1-d0),0,1)**p*mx; c=c*(1-t[...,None])+hexc(col)*t[...,None]
    o=np.clip(c,0,1)*a+sky*(1-a) if sky is not None else np.clip(c,0,1)
    return post(o,bloom,glow,flare,sharpen),a
def post(o,bloom=.34,glow=None,flare=0.,sharpen=.45):
    h,w=o.shape[:2]; u=w/900.
    if bloom:
        b=np.clip(o-.70,0,1)/.30*o; g=(blur(b,2.2*u)*.40+blur(b,9*u)*.32+blur(b,34*u)*.34)*bloom; o=1-(1-np.clip(o,0,1))*(1-np.clip(g,0,1))
    if glow:
        gx,gy,r,col,s=glow; Y,X=np.mgrid[0:h,0:w].astype(np.float32); d=np.hypot(X/w-gx,(Y-gy*h)/w); g=np.exp(-(d/r)**1.25)*s; o=1-(1-np.clip(o,0,1))*(1-hexc(col)*g[...,None])
        if flare:
            cx,cy=.5,.5*h/w; sx,sy=gx,gy*h/w
            for k_,rr,cc,st in ((.55,.030,'#BFE8FF',.10),(.80,.016,'#FFE6B0',.16),(1.22,.052,'#C8F0D8',.07),(1.46,.022,'#FFC9D8',.12),(1.75,.085,'#BCD8FF',.06)):
                px,py=sx+(cx-sx)*2*k_*.72,sy+(cy-sy)*2*k_*.72; q=np.hypot(X/w-px,Y/w-py)/rr; f=(smooth(1.05,.92,q) if False else np.clip((1.04-q)/.10,0,1))*(.55+.45*np.clip(q,0,1)**3)*st*flare; o=1-(1-o)*(1-hexc(cc)*f[...,None])
    if sharpen: o=o+(o-cv2.GaussianBlur(o,(0,0),1.0*max(1,u*.6)))*sharpen
    return np.clip(o,0,1).astype(np.float32)
def godrays(o,mask,src,length=.55,strength=.5,col='#FFF3D0',n=40):
    """Smears bright gaps away from the light, like sun through leaves."""
    h,w=mask.shape; f=4; m=cv2.resize(mask,(w//f,h//f),interpolation=cv2.INTER_AREA).astype(np.float32); hh,ww=m.shape; Y,X=np.mgrid[0:hh,0:ww].astype(np.float32); sx,sy=src[0]*ww,src[1]*hh; a=np.zeros_like(m)
    for i in range(n): t=1-length*i/n; a+=cv2.remap(m,sx+(X-sx)*t,sy+(Y-sy)*t,cv2.INTER_LINEAR)*(1-i/n)
    a=cv2.GaussianBlur(a/(n*.5),(0,0),1.2); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC); return 1-(1-o)*(1-hexc(col)*np.clip(a*strength,0,1)[...,None])
def mist(o,blobs,col='#FFFFFF'):
    h,w=o.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype(np.float32); a=np.zeros((h,w),np.float32)
    for x,y,rx,ry,s in blobs: a=1-(1-a)*(1-s*np.exp(-(((X/w-x)/rx)**2+((Y/h-y)/ry)**2)))
    from land import noise as nz; a*=.70+.45*nz(X/w*4,Y/w*4,1.6,4,seed=5); a=np.clip(a,0,1)[...,None]; return o*(1-a)+hexc(col)*a
