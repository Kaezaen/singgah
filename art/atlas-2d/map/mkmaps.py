"""Final maps: crisp where there are edges, the original paint texture where the picture is calm. Colours stay those of the original."""
import cv2,numpy as np,sys
A='/home/claude/atlas/'
for n,W,H,sizes in (('wide',3080,1750,(3080,1760)),('tall',1560,3120,(1560,1170,780))):
    nat=cv2.imread(A+f'in/Peta/sumatera-barat-{n}.png'); hi=cv2.resize(cv2.imread(A+f'up/{n}-x4.png'),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); cub=np.clip(cv2.resize(nat,(W,H),interpolation=cv2.INTER_CUBIC),0,255).astype(np.float32)
    hi+=cv2.GaussianBlur(cub-hi,(0,0),14)                       # the enlarger drifts a little towards blue
    g=cv2.cvtColor(cub,cv2.COLOR_BGR2GRAY); m=cv2.GaussianBlur(g,(0,0),5); sd=np.sqrt(np.maximum(cv2.GaussianBlur(g*g,(0,0),5)-m*m,0)); w=np.clip((sd-3.5)/11,0,1); w=cv2.GaussianBlur(.28+.46*w,(0,0),4)[...,None]
    o=np.clip(hi*w+cub*(1-w),0,255).astype(np.uint8); cv2.imwrite(A+f'out/map-{n}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,3])
    from PIL import Image
    im=Image.fromarray(o[...,::-1])
    for s in sizes:
        t=im if s==W else im.resize((s,round(H*s/W)),Image.LANCZOS); f=A+f'out/map-{n}-{s}.webp'; t.save(f,quality=80 if s==W else 82,method=6); import os; print(f,t.size,os.path.getsize(f))
