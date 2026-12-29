"""Renders the cloud library once: shaded for day. Stored as 8-bit straight-alpha PNG."""
import sys,os,subprocess; sys.path.insert(0,'src')
from skylib import *
L=(-.8,.5,.05)
JOBS=[('t1','tower',8,2000,1640),('t2','tower',21,2000,1640),('t3','tower',33,2000,1640),('t4','tower',47,2000,1640),('t5','tower',62,2000,1640),('b1','bank',4,2400,1200),('b2','bank',11,2400,1200),('b3','bank',19,2400,1200),('r1','row',5,3000,900),('r2','row',9,3000,900),('p1','puff',6,1300,820),('p2','puff',14,1300,820),('p3','puff',27,1300,820),('p4','puff',35,1300,820)]
for n,k,s,w,h in JOBS:
    if os.path.exists(f'clouds/{n}.npy'): continue
    subprocess.run(['./cloud','out/c.raw',str(w),str(h),str(s),k,*map(str,L)],check=True,stderr=subprocess.DEVNULL)
    c=load('out/c.raw',w,h).astype(np.float16); np.save(f'clouds/{n}.npy',c); print(n,flush=True)
