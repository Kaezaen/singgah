"""Exports every picture under the names and sizes that the product uses."""
import cv2,numpy as np,os,shutil,glob
from PIL import Image
A='/home/claude/atlas/'; O=A+'pkg/assets/demo/'; F='/home/claude/cinema/final/'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O)
for f in glob.glob(A+'out/map-*-[0-9]*.webp'): shutil.copy(f,O)
SZ={'danau-maninjau':(460,250),'jam-gadang':(250,300),'istano-basa-pagaruyung':(360,300),'mentawai':(300,170),'pantai-air-manis':(370,240)}
for n,(w,h) in SZ.items():
    p=np.asarray(Image.open(A+f'out/{n}-mark.png').convert('RGBA'),np.float32)/255; p=p.copy(); p[...,:3]*=p[...,3:]
    for k in (1,2,3):
        q=p if k==3 else cv2.resize(p,(w*k,h*k),interpolation=cv2.INTER_AREA); a=q[...,3:]; c=np.where(a>1e-4,q[...,:3]/np.maximum(a,1e-4),0); Image.fromarray((np.clip(np.dstack([c,a]),0,1)*255+.5).astype(np.uint8)).save(O+f'{n}-mark-{w*k}.webp',quality=82,alpha_quality=88,method=6)
OWN={'jam-gadang':'jam','danau-maninjau':'danau','pantai-air-manis':'pantai','istano-basa-pagaruyung':'istano','mentawai':'ombak','masjid-raya-sumatera-barat':'masjid','jembatan-siti-nurbaya':'nurbaya','kelok-sembilan':'kelok','candi-padang-roco':'candi'}
CAT={'scene-'+c:('batu' if c=='heritage' else c) for c in 'building cave coast farm forest heritage island lake landscape museum spring village waterfall wildlife worship'.split()}
AIM=dict(jam=22,istano=44,masjid=43,worship=43,danau=52,museum=50,batu=58,candi=52)
EYE=dict(jam=(.455,.36,.62),istano=(.50,.47,.66),danau=(.30,.44,.80),ombak=(.55,.52,.50),pantai=(.42,.50,.42),masjid=(.50,.52,.62),nurbaya=(.40,.46,.60),kelok=(.52,.58,.60),waterfall=(.50,.60,.56),cave=(.49,.50,.66),coast=(.72,.42,.60),island=(.42,.42,.52),lake=(.60,.40,.80),forest=(.55,.42,.70),heritage=(.36,.42,.56),village=(.36,.48,.56),farm=(.50,.52,.80),museum=(.50,.46,.50),spring=(.48,.62,.70),worship=(.52,.50,.52),building=(.62,.52,.72),wildlife=(.42,.56,.38),landscape=(.50,.62,.72),batu=(.535,.52,.56),candi=(.50,.52,.62))
def cut(im,rw,rh,aim): 
    H,W=im.shape[:2]; h=round(W*rh/rw); y=round((H-h)*aim/100); return im[y:y+h]
def out(n,im,w,h,q): Image.fromarray(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)[...,::-1]).save(O+f'{n}-{w}.webp',quality=q,method=6)
def thumb(n,k):
    im=cv2.imread(F+f'card-{k}.png'); H,W=im.shape[:2]; cx,cy,s=EYE[k]; r=s*H/2; x=int(np.clip(cx*W-r,0,W-2*r)); y=int(np.clip(cy*H-r,0,H-2*r)); c=im[y:y+int(2*r),x:x+int(2*r)]
    for w in (52,104,156): t=cv2.resize(c,(w,w),interpolation=cv2.INTER_AREA).astype(np.float32); t=np.clip(t+(t-cv2.GaussianBlur(t,(0,0),.55+w/240))*.5,0,255).astype(np.uint8); Image.fromarray(t[...,::-1]).save(O+f'thumb-{n}-{w}.webp',quality=82,method=6)
for n,k in {**OWN,**CAT}.items():
    im=cv2.imread(F+f'card-{k}.png'); a=AIM.get(k,58); c=cut(im,840,620,a); [out(n+'-card',c,w,h,q) for w,h,q in ((420,310,78),(840,620,78),(1120,827,76))]; s=cut(im,960,709,a); [out(n+'-story',s,w,h,78) for w,h in ((480,354),(960,709))]; thumb(n[6:] if n.startswith('scene-') else n,k)
thumb('rumah-gadang','heritage')
for i in range(3):
    c=Image.open(A+f'page/web/cloud-{i}.webp').convert('RGBA')
    for w in (100,200,300): (c if w==300 else c.resize((w,round(w*.64)),Image.LANCZOS)).save(O+f'cloud-{i}-{w}.webp',quality=84,alpha_quality=88,method=6)
fs=sorted(os.listdir(O)); print(len(fs),round(sum(os.path.getsize(O+f) for f in fs)/1e6,2),'MB')
t=lambda *p:sum(os.path.getsize(O+f) for f in p)
print('phone 3x first view: map',t('map-tall-1560.webp'),'marks',t('danau-maninjau-mark-920.webp','jam-gadang-mark-500.webp','istano-basa-pagaruyung-mark-720.webp','mentawai-mark-600.webp','pantai-air-manis-mark-740.webp'),'thumbs@156',sum(os.path.getsize(O+f) for f in fs if f.startswith('thumb') and f.endswith('-156.webp')),'clouds@300',t(*[f'cloud-{i}-300.webp' for i in range(3)]))
