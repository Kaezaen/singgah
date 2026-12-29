"""Continues the painted sky of the phone map upwards, so the header has air and the volcano stands below the search field."""
import cv2,numpy as np
from PIL import Image
import os
A='/home/claude/atlas/out/'; EXT=280  # pixels at 1560 wide, 140 map units
im=cv2.imread(A+'map-tall.png')[:3120].astype(np.float32); H,W=im.shape[:2]
top=im[:5].mean(0); top=cv2.GaussianBlur(top[None],(0,0),26,borderType=cv2.BORDER_REPLICATE)[0]
# the sun stands in the corner: colour by distance from it, then a deeper blue with height
prof=np.minimum.accumulate(top.sum(1)); order=top.copy()
for c in range(3): order[:,c]=cv2.GaussianBlur(top[:,c][None],(0,0),40,borderType=cv2.BORDER_REPLICATE)[0]
yy,xx=np.mgrid[0:EXT,0:W].astype(np.float32); d=EXT-yy; r=np.hypot(xx,d*1.05); i=np.clip(r,0,W-1.001); a=i.astype(int); f=(i-a)[...,None]; ring=order[a]*(1-f)+order[np.minimum(a+1,W-1)]*f
near=np.exp(-d/46)[...,None]; col=ring+(top[None]-order[None])*near
deep=np.array((190,100,9),np.float32); t=(.62*(1-np.exp(-d/150)))[...,None]*np.clip(r/520,0,1)[...,None]; col=col*(1-t)+deep*t
# a breath of the same brush texture
g=im[:40]-cv2.GaussianBlur(im[:40],(0,0),6); rng=np.random.default_rng(4); n=cv2.GaussianBlur(rng.normal(0,1,(EXT,W,1)).astype(np.float32),(0,0),2.2)[...,None]; col+=n*2.2
o=np.vstack([col,im]); s=EXT; band=18
for y in range(-band,band): # soften the seam itself
    pass
m=cv2.GaussianBlur(o[s-40:s+40],(0,0),5); w=np.exp(-((np.arange(80)-40)/12.)**2)[:,None,None]; o[s-40:s+40]=o[s-40:s+40]*(1-w)+m*w
o=np.clip(o,0,255).astype(np.uint8); cv2.imwrite(A+'map-tall-sky.png',o,[cv2.IMWRITE_PNG_COMPRESSION,3]); p=Image.fromarray(o[...,::-1])
for k in (1560,1170,780):
    f=A+f'map-tall-{k}.webp'; (p if k==1560 else p.resize((k,round(3400*k/1560)),Image.LANCZOS)).save(f,quality=80 if k==1560 else 82,method=6); print(f,Image.open(f).size,os.path.getsize(f))
cv2.imwrite('/tmp/top.png',cv2.resize(o[:920],None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
