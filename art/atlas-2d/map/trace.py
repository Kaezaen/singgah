"""Finds the sea, the shoreline and the islands in both painted maps, in product units."""
import cv2,numpy as np,json
out={}
for n,(W,H) in (('wide',(1760,1000)),('tall',(780,1560))):
    im=cv2.resize(cv2.imread(f'/home/claude/atlas/in/Peta/sumatera-barat-{n}.png'),(W,H),interpolation=cv2.INTER_AREA); h,s,v=cv2.split(cv2.cvtColor(im,cv2.COLOR_BGR2HSV)); b,g,r=[c.astype(int) for c in cv2.split(im)]
    blue=((b>r+38)&(b>g-14)&(s>70)).astype(np.uint8)
    if n=='tall': blue[:200]=0
    blue=cv2.morphologyEx(blue,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); k,lab,st,_=cv2.connectedComponentsWithStats(blue); 
    seed=lab[H-60,60] if lab[H-60,60] else np.argmax(st[1:,4])+1; sea=(lab==seed).astype(np.uint8)
    # holes in the sea that do not touch the mainland are islands or glitter
    land=1-sea; k,lab,st,ce=cv2.connectedComponentsWithStats(land); main=lab[H//2,int(W*.62)]; isl=[]
    for i in range(1,k):
        if i!=main and st[i,4]>900: isl.append([int(v) for v in st[i]]+[round(float(c)) for c in ce[i]])
    mm=(lab==main); coast=[]
    for y in range(0,H,10):
        # the shoreline is the last sea pixel left of the mainland
        xs=np.where(sea[y])[0]
        if not len(xs): continue
        row=np.where(mm[y])[0]; run=row[0] if len(row) else W
        coast.append([y,int(run)])
    out[n]=dict(coast=coast,islands=isl); np.save(f'/tmp/main-{n}.npy',mm); np.save(f'/tmp/sea-{n}.npy',sea)
    S=1.2 if n=='wide' else 1.4; o=cv2.resize(im,None,fx=S,fy=S); 
    for y,x in coast: cv2.circle(o,(int(x*S),int(y*S)),3,(0,0,255),-1)
    for x,y,w,hh,a,cx,cy in isl: cv2.rectangle(o,(int(x*S),int(y*S)),(int((x+w)*S),int((y+hh)*S)),(0,0,255),2); cv2.putText(o,f'{x},{y} {w}x{hh}',(int(x*S),int(y*S)-4),0,.45,(255,255,255),1,cv2.LINE_AA)
    cv2.imwrite(f'/tmp/co-{n}.png',o); print(n,[c for c in coast][::4]); print(isl)
json.dump(out,open('/home/claude/atlas/shore.json','w'))
