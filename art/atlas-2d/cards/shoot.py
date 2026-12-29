import sys,time; sys.path.insert(0,'src2')
from scenes import *; from skylib import save
n,W,H,q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); t=time.time(); o=SC[n+'_'](W,H,q); save(sys.argv[5] if len(sys.argv)>5 else f'/tmp/card-{n}.png',o); print(n,'%.0fs'%(time.time()-t))
