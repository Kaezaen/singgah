"""Sky, haze and light for the finished map."""
import sys; sys.path.insert(0,'src'); from grade import *; from skylib import *
import OpenEXR, land
def readexr(p):
    ch={}
    with OpenEXR.File(p,separate_channels=True) as f:
        for q in f.parts:
            for n,v in q.channels.items(): ch[n.split('.',1)[1]]=v.pixels
    return ch
def load(p):
    import json,os
    if not os.path.exists(p+'-parts.json'): return readexr(p+'.exr')
    J=json.load(open(p+'-parts.json')); c=J['cuts']; ax=0 if J['v'] else 1; R=[{k:v for k,v in readexr(p+'-%d.exr'%i).items() if k.split('.')[0] in ('Combined','Depth','Normal')} for i in range(len(c))]; out={}
    for k in R[0]:
        parts=[]
        for i,(a,b) in enumerate(c): lo=0 if i==0 else (a+c[i-1][1])//2; hi=J['n'] if i==len(c)-1 else (b+c[i+1][0])//2; parts.append(np.take(R[i][k],range(lo-a,hi-a),axis=ax))
        out[k]=np.concatenate(parts,ax)
    return out
def fin(kind,p,out,q=None):
    ch=load(p); m=np.load(p+'-meta.npz'); H,W,hz=float(m['H']),float(m['W']),float(m['hz']); h,w=ch['Combined.A'].shape; s=w/W; Y=np.arange(h,dtype=np.float32)[:,None]/s*np.ones((1,w),np.float32); X=np.arange(w,dtype=np.float32)[None]/s*np.ones((h,1),np.float32)
    if kind=='wide': it=[('r2',-.04,(hz+10)/H,.62,.55),('r1',.50,(hz+8)/H,.60,.55),('b2',.58,(hz+14)/H,.20,.30),('b3',-.03,(hz+16)/H,.24,.22),('t2',.145,(hz+22)/H,.25,.10),('b1',.355,(hz+14)/H,.20,.22),('t4',.815,(hz+24)/H,.27,.06)]
    else: it=[('r2',-.1,(hz+10)/H,1.2,.55),('b3',.60,(hz+16)/H,.50,.25),('t2',-.16,(hz+26)/H,.62,.10),('t4',.60,(hz+30)/H,.66,.06)]
    sk=sky(w,h,hz*s*1.03,it,seed=12,sun=(.02,-.02 if kind=='wide' else .0),wisps=.75,wsc=.8)
    a=np.clip(ch['Combined.A'],0,1)[...,None]; rgb=np.dstack([ch['Combined.'+q_] for q_ in 'RGB']); c=anime(tone(rgb/np.maximum(a,1e-3)*1.13),1.20)
    Z=ch['Depth.Z']-40.; N=np.dstack([ch['Normal.'+q_] for q_ in 'XYZ']); c=c+(edges(N,np.maximum(Z+40,1),a[...,0],(-.66,-.34,.68))*.16)[...,None]*(1-c)
    # cloud shadows drift over the land and sea
    n=land.noise(X,Y*1.5,.0042,4,seed=77); sh=smooth(.06,.30,n)*.40*(.35+.65*smooth(hz+20,hz+160,Y)); c=c*(1-sh[...,None]*np.array([.62,.50,.26],np.float32))
    d=np.clip(Z,0,None); hz_=np.interp(d,m['keys'],[0.,.04,.12,.21,.35,.47,.50,.55]).astype(np.float32); c=c*(1-hz_[...,None])+hexc('#9CCAF1')*hz_[...,None]
    # thin mist in the valleys below the range
    mn=land.noise(X,Y*3.2,.0075,5,seed=33)*.5+.5; ms=(np.exp(-((Y-hz-78)/20.)**2)*.42+np.exp(-((Y-hz-46)/12.)**2)*.30+np.exp(-((Y-hz-24)/9.)**2)*.24)*smooth(.38,.74,mn); c=c*(1-ms[...,None])+hexc('#F1F8FE')*ms[...,None]
    o=np.clip(c,0,1)*a+sk*(1-a); o=post(o,.34,(.0,-.04,.30,'#FFEFC8',.42),0.,.42); save(out,o,q); return o
if __name__=='__main__': fin(sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]) if len(sys.argv)>4 else None)
