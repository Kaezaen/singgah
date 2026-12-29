"""Little clouds that carry the number of places."""
import sys,os,subprocess; sys.path.insert(0,'src')
from skylib import *
def cloudmark(i,seed,kind='puff'):
    L=(-.55,.72,-.42); W,H=1200,760; subprocess.run(['./cloud','out/m.raw',str(W),str(H),str(seed),kind,*map(str,L)],check=True,stderr=subprocess.DEVNULL,env={**os.environ,'A1':'.10','A2':'.09','A3':'.03','A4':'.006','SOFT':'.07','K1':'.10','K2':'.035','K3':'.010'})
    c=load('out/m.raw',W,H); r=shade(c,L,.35,dict(sh=[(0,'#86ABDD'),(.35,'#A9C8EE'),(.65,'#CFE2F8'),(1,'#EDF5FE')],li=[(0,'#F8F1EE'),(.4,'#FFFDFA'),(1,'#FFFFFF')],band='#FFE9DC')); a=r[...,3]; ys,xs=np.where(a>.25); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); m=np.dstack([r[...,:3]*a[...,None],a])[y0:y1+1,x0:x1+1]
    w,h=300,192; tw,th=256,146; m=cv2.resize(m,(tw,th),interpolation=cv2.INTER_AREA); o=np.zeros((h,w,4),np.float32); o[14:14+th,22:22+tw]=m; al=o[...,3]; sh=cv2.GaussianBlur(np.roll(al,14,0),(0,0),9)*.42; oa=al+sh*(1-al); rgb=(o[...,:3]+hexc('#0E2F63')*(sh*(1-al))[...,None])/np.maximum(oa,1e-4)[...,None]; im=np.dstack([np.clip(rgb,0,1),np.clip(oa,0,1)]); return im
if __name__=='__main__':
    T=[]
    for i,s in enumerate((6,14,35)):
        im=cloudmark(i,s); cv2.imwrite(f'page/web/cloud-{i}.webp',(im[...,[2,1,0,3]]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]); T.append(im)
    bg=cv2.imread('shots/wide.png').astype(np.float32)[...,::-1]/255; p=[]
    for i,im in enumerate(T): b=cv2.resize(bg[380:476,380+i*110:530+i*110],(300,192)); p.append(b*(1-im[...,3:])+im[...,:3]*im[...,3:]); print(os.path.getsize(f'page/web/cloud-{i}.webp'))
    o=np.hstack(p); s=cv2.resize(o,(300,64),interpolation=cv2.INTER_AREA); o=np.vstack([o,np.pad(s,((0,0),(0,600),(0,0)))]); cv2.imwrite('/tmp/cm.png',(o[...,::-1]*255).clip(0,255).astype(np.uint8))
