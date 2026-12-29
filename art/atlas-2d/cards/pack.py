"""Turns the finished pictures into the files the page loads, and writes the numbers it needs."""
import sys,os,json,glob; sys.path.insert(0,'src'); import cv2,numpy as np
W='page/web/'; os.makedirs(W,exist_ok=True)
def save(n,im,q): cv2.imwrite(W+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); return os.path.getsize(W+n+'.webp')
# where the small round window looks: centre and size, as parts of the picture (size of its height)
EYE=dict(jam=(.455,.36,.62),istano=(.50,.47,.66),danau=(.30,.44,.80),ombak=(.55,.52,.50),pantai=(.42,.50,.42),masjid=(.50,.52,.62),nurbaya=(.40,.46,.60),kelok=(.52,.58,.60),waterfall=(.50,.60,.56),cave=(.49,.50,.66),coast=(.72,.42,.60),island=(.42,.42,.52),lake=(.60,.40,.80),forest=(.55,.42,.70),heritage=(.36,.42,.56),village=(.36,.48,.56),farm=(.50,.52,.80),museum=(.50,.46,.50),spring=(.48,.62,.70),worship=(.52,.50,.52),building=(.62,.52,.72),wildlife=(.42,.56,.38),landscape=(.50,.62,.72))
def cards():
    t=0
    for f in sorted(glob.glob('final/card-*.png')):
        n=os.path.basename(f)[5:-4]; im=cv2.imread(f); t+=save('card-'+n,im,79); H,Wd=im.shape[:2]; cx,cy,s=EYE.get(n,(.5,.5,.6)); r=s*H/2; x=int(np.clip(cx*Wd-r,0,Wd-2*r)); y=int(np.clip(cy*H-r,0,H-2*r)); c=im[y:y+int(2*r),x:x+int(2*r)]; c=cv2.resize(c,(132,132),interpolation=cv2.INTER_AREA).astype(np.float32); c=c+(c-cv2.GaussianBlur(c,(0,0),1.1))*.5; save('th-'+n,np.clip(c,0,255).astype(np.uint8),82)
    print('cards',round(t/1e6,2),'MB')
# canvas anchor and the solid part (touch area, label sits under it), in map pixels
SPR=dict(jam=((150,268),(88,46,214,318)),istano=((225,254),(66,44,384,318)),danau=((250,152),(42,42,458,228)),ombak=((196,150),(24,44,300,178)),pantai=((200,172),(56,36,352,226)),kerbau=((82,130),None))
def sprites():
    P='page/info.json'; I=json.load(open(P)) if os.path.exists(P) else {}
    for n,((ax,ay),box) in SPR.items():
        f=f'spr/{n}.png'
        if not os.path.exists(f): continue
        im=cv2.imread(f,cv2.IMREAD_UNCHANGED); s=float(open(f'spr/{n}.txt').read()) if os.path.exists(f'spr/{n}.txt') else im.shape[0]/dict(jam=350,istano=340,danau=280,ombak=230,pantai=260,kerbau=150)[n]; a=im[...,3]; ys,xs=np.where(a>2); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; c=im[y0:y1,x0:x1].copy(); c[c[...,3]==0]=0; b=save('mk-'+n if n!='kerbau' else 'calf',c,86); pic=[x0/s-ax,y0/s-ay,(x1-x0)/s,(y1-y0)/s]; r=lambda l:[round(float(v),1) for v in l]
        if n=='kerbau': I['calf']=dict(x=1238,y=694,w=round((x1-x0)/s*.92,1),h=round((y1-y0)/s*.92,1))
        else: I[n]=dict(pic=r(pic),box=r([box[0]-ax,box[1]-ay,box[2]-box[0],box[3]-box[1]]))
        print(n,c.shape,b)
    I['scale']=[.78,.62]; json.dump(I,open(P,'w'))
def maps(q=70):
    for k_,f in (('wide','final/map-wide.png'),('tall','final/map-tall.png')):
        if os.path.exists(f): im=cv2.imread(f); print(k_,im.shape,save('map-'+k_,im,q))
if __name__=='__main__':
    w=sys.argv[1:] or ['cards','sprites','maps']; [globals()[x]() for x in w]
