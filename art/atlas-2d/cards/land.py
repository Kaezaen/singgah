import ctypes, numpy as np, os
_L=ctypes.CDLL(os.path.join(os.path.dirname(__file__),'..','libland.so')); _p=np.ctypeslib.ndpointer(np.float32,flags='C')
_L.noise2.argtypes=[_p,_p,_p,ctypes.c_int,ctypes.c_float,ctypes.c_int,ctypes.c_float,ctypes.c_float,ctypes.c_int,ctypes.c_int]
_L.erode.argtypes=[_p,_p,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_float,ctypes.c_float,ctypes.c_float]
KIND={'fbm':0,'ridge':1,'billow':2}
def noise(x,y,freq=1.,octv=5,gain=.5,lac=2.03,seed=0,kind='fbm'):
    x,y=np.broadcast_arrays(x,y); s=x.shape; a=np.ascontiguousarray(x,np.float32).ravel().copy(); b=np.ascontiguousarray(y,np.float32).ravel().copy(); o=np.empty_like(a); _L.noise2(a,b,o,a.size,freq,octv,gain,lac,seed*101,KIND[kind]); return o.reshape(s)
def erode(h,drops,seed=1,cap=4.,er=.3,dep=.3):
    h=np.ascontiguousarray(h,np.float32).copy(); fl=np.zeros_like(h); _L.erode(h,fl,h.shape[1],h.shape[0],drops,seed,cap,er,dep); return h,fl
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
