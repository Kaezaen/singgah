"""Real-ESRGAN x4plus anime 6B (BSD-3-Clause) on the CPU. Weights are read without running any pickled code."""
import zipfile,pickle,io,collections,sys,time,os,numpy as np,onnx,onnxruntime as ort
from onnx import helper as H,TensorProto as T,numpy_helper as N
def load(p):
    z=zipfile.ZipFile(p); root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
    class St: 
        def __init__(s,k): s.k=k
    class FloatStorage: pass
    class HalfStorage: pass
    def rebuild(st,off,size,stride,*a): 
        d=np.frombuffer(z.read(f'{root}data/{st[0]}'),np.float32 if st[1] is FloatStorage else np.float16)
        return np.lib.stride_tricks.as_strided(d[off:],size,[s*d.itemsize for s in stride]).astype(np.float32).copy()
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            ok={('collections','OrderedDict'):collections.OrderedDict,('torch._utils','_rebuild_tensor_v2'):rebuild,('torch','FloatStorage'):FloatStorage,('torch','HalfStorage'):HalfStorage}
            if (m,n) not in ok: raise pickle.UnpicklingError(f'refused {m}.{n}')
            return ok[(m,n)]
        def persistent_load(s,pid): return (pid[2],pid[1])
    d=U(io.BytesIO(z.read(root+'data.pkl'))).load(); return d.get('params_ema') or d.get('params') or d
def graph(W,blocks=6):
    nodes=[];init=[];c=[0]
    def nm(): c[0]+=1; return 'n%d'%c[0]
    def conv(x,k): 
        for s in ('weight','bias'): init.append(N.from_array(W[k+'.'+s],k+'.'+s))
        o=nm(); nodes.append(H.make_node('Conv',[x,k+'.weight',k+'.bias'],[o],kernel_shape=[3,3],pads=[1,1,1,1])); return o
    def lr(x): o=nm(); nodes.append(H.make_node('LeakyRelu',[x],[o],alpha=.2)); return o
    def op(t,i,**a): o=nm(); nodes.append(H.make_node(t,i,[o],**a)); return o
    init.append(N.from_array(np.float32(.2),'k')); init.append(N.from_array(np.float32([1,1,2,2]),'sc')); init.append(N.from_array(np.zeros(0,np.float32),'roi'))
    f=conv('x','conv_first'); b=f
    for i in range(blocks):
        r0=b
        for j in (1,2,3):
            p=f'body.{i}.rdb{j}.conv'; q=[b]
            for m in (1,2,3,4): q.append(lr(conv(op('Concat',q,axis=1) if len(q)>1 else q[0],p+str(m))))
            b=op('Add',[op('Mul',[conv(op('Concat',q,axis=1),p+'5'),'k']),b])
        b=op('Add',[op('Mul',[b,'k']),r0])
    f=op('Add',[f,conv(b,'conv_body')]); up=lambda x:op('Resize',[x,'roi','sc'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor')
    f=lr(conv(up(f),'conv_up1')); f=lr(conv(up(f),'conv_up2')); o=conv(lr(conv(f,'conv_hr')),'conv_last'); nodes.append(H.make_node('Identity',[o],['y']))
    g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],init); m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]); m.ir_version=8; return m
def session(p='/home/claude/atlas/up/RealESRGAN_x4plus_anime_6B.pth'):
    f=p[:-4]+'.onnx'
    if not os.path.exists(f): onnx.save(graph(load(p)),f)
    o=ort.SessionOptions(); o.intra_op_num_threads=2; return ort.InferenceSession(f,o,providers=['CPUExecutionProvider'])
def run(s,im,tile=192,pad=12,log=True):
    """im: float32 RGB 0..1 (h,w,3) -> four times larger."""
    h,w=im.shape[:2]; x=np.pad(im,((pad,pad),(pad,pad),(0,0)),'reflect'); out=np.zeros((h*4,w*4,3),np.float32); t=time.time(); k=0; n=-(-h//tile)*-(-w//tile)
    for a in range(0,h,tile):
        for b in range(0,w,tile):
            hh,ww=min(tile,h-a),min(tile,w-b); p=x[a:a+hh+2*pad,b:b+ww+2*pad].transpose(2,0,1)[None].astype(np.float32); y=s.run(None,{'x':p})[0][0].transpose(1,2,0); out[a*4:(a+hh)*4,b*4:(b+ww)*4]=y[pad*4:(pad+hh)*4,pad*4:(pad+ww)*4]; k+=1
            if log and k%8==0: print(k,'/',n,round(time.time()-t),'s',flush=True)
    return np.clip(out,0,1)
