"""The five 2D landmarks, untouched except for a soft contact shadow, in the frames the product uses."""
import cv2,numpy as np,json,os
from PIL import Image
A='/home/claude/atlas/'; PL=json.load(open(A+'in/placement.json'))['landmarks']; MAP={'wide':(1760,1000),'tall':(780,1560)}
# name: frame width and height at 1x in the product, shadow tint (RGB), strength, how far it spreads
F={'danau-maninjau':((460,250),(18,58,44),.42,None),'jam-gadang':((250,300),(20,56,38),.42,None),'istano-basa-pagaruyung':((360,300),(20,56,38),.2,(.86,.9,9)),'mentawai':((300,170),(70,205,226),.0,(.8,.92,13)),'pantai-air-manis':((370,240),(92,66,40),.0,(.7,.8,20))}
# the last entry melts the lower rim into the painted ground: from this height, fully from that height, over so many pixels at 1x/3
info={}
for n,((fw,fh),tint,st,melt) in F.items():
    im=Image.open(A+f'in/2D/{n}.png').convert('RGBA'); K=3; W,H=fw*K,fh*K; s=min(W/im.width,H/im.height); w,h=round(im.width*s),round(im.height*s)
    # premultiplied resize keeps dark fringes away
    a=np.asarray(im,np.float32)/255; a[...,:3]*=a[...,3:]; r=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); c=np.zeros((H,W,4),np.float32); x,y=(W-w)//2,(H-h)//2; c[y:y+h,x:x+w]=r
    al=c[...,3]
    if melt:
        u,d,f=melt; ys=np.where(al.max(1)>.1)[0]; t0,b0=ys[0],ys[-1]; g=np.clip((np.arange(H)-(t0+(b0-t0)*u))/((b0-t0)*(d-u)),0,1)[:,None]
        solid=cv2.copyMakeBorder((al>.5).astype(np.uint8),2,2,2,2,cv2.BORDER_CONSTANT); solid=cv2.morphologyEx(solid,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); dist=cv2.distanceTransform(solid,cv2.DIST_L2,5)[2:-2,2:-2]
        r=np.clip(dist/(f*K/1.5),0,1); r=r*r*(3-2*r); k_=1-g+g*r; c*=k_[...,None]; al=c[...,3]
    # the shadow belongs to the ground: only the lower part of the picture casts it, a little down and to the right
    ys=np.where(al.max(1)>.1)[0]; top,bot=ys[0],ys[-1]; g=np.clip((np.arange(H)-(bot-(bot-top)*.42))/((bot-top)*.25),0,1)[:,None]; base=al*g
    M=np.float32([[1,0,3*K/2],[0,1,3.2*K]]); sh=cv2.warpAffine(base,M,(W,H)); sh=cv2.GaussianBlur(sh,(0,0),3.2*K)*st+cv2.GaussianBlur(cv2.warpAffine(base,np.float32([[1,0,1],[0,1,1.2*K]]),(W,H)),(0,0),1.1*K)*st*.8; sh=np.clip(sh,0,.8)
    out=np.zeros_like(c); oa=al+sh*(1-al); out[...,3]=oa; out[...,:3]=c[...,:3]+np.array(tint,np.float32)/255*(sh*(1-al))[...,None]; q=np.where(oa[...,None]>1e-4,out[...,:3]/np.maximum(oa[...,None],1e-4),0)
    full=Image.fromarray((np.clip(np.dstack([q,oa]),0,1)*255+.5).astype(np.uint8)); full.save(A+f'out/{n}-mark.png')
    for k in (1,2,3):
        t=full if k==K else Image.fromarray((lambda p:np.dstack([np.where(p[...,3:]>1e-4,p[...,:3]/np.maximum(p[...,3:],1e-4),0),p[...,3]]))(cv2.resize(np.dstack([out[...,:3],oa]),(fw*k,fh*k),interpolation=cv2.INTER_AREA)).clip(0,1).__mul__(255).__add__(.5).astype(np.uint8)); f=A+f'out/{n}-mark-{fw*k}.webp'; t.save(f,quality=86,alpha_quality=92,method=6,exact=False)
        if k>1: print(os.path.basename(f),t.size,os.path.getsize(f))
    # rows of the outline, as fractions of the frame, for clearances and hit areas
    m=al>.25; bands=[]; ys=np.where(m.any(1))[0]; t0,b0=ys[0],ys[-1]
    for i in range(6):
        u,d=t0+(b0-t0)*i//6,t0+(b0-t0)*(i+1)//6; xs=np.where(m[u:d+1].any(0))[0]; bands.append([round(v,4) for v in (xs[0]/W,u/H,xs[-1]/W,d/H)])
    e={}
    for side,(MW,MH) in MAP.items():
        l,t,bw,bh=PL['sumbar-'+n][side]; bw,bh=bw/100*MW,bh/100*MH; l,t=l/100*MW,t/100*MH; ps=min(bw/im.width,bh/im.height); pw,ph=im.width*ps,im.height*ps; # his demo: contain, centred
        # my frame drawn so that the picture inside it has exactly his size and place
        z=pw/(w/K); e[side]=[round(l+bw/2-fw*z/2,1),round(t+bh/2-fh*z/2,1),round(fw*z,1),round(fh*z,1)]
    info[n]=dict(frame=[fw,fh],bands=bands,at=e)
json.dump(info,open(A+'marks.json','w'),indent=1); print(json.dumps({k:v['at'] for k,v in info.items()}))
