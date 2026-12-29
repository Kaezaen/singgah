// Height fields: gradient noise, ridges, and rain that carves valleys. Called from Python through ctypes.
#include <cmath>
#include <vector>
#include <cstdint>
#include <thread>
#include <algorithm>
using namespace std; typedef float f;
static inline uint32_t hh(int x,int y,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline f gr(int x,int y,int s,f a,f b){f t=(hh(x,y,s)&1023)*(6.2831853f/1024);return cosf(t)*a+sinf(t)*b;}
static f pn(f x,f y,int s){int X=floorf(x),Y=floorf(y);f a=x-X,b=y-Y;auto q=[](f t){return t*t*t*(t*(t*6-15)+10);};f u=q(a),v=q(b);auto m=[](f p,f r,f t){return p+(r-p)*t;};return 1.5f*m(m(gr(X,Y,s,a,b),gr(X+1,Y,s,a-1,b),u),m(gr(X,Y+1,s,a,b-1),gr(X+1,Y+1,s,a-1,b-1),u),v);}
extern "C"{
// kind 0 fbm, 1 ridged, 2 billow
void noise2(const f*x,const f*y,f*o,int n,f freq,int oct,f gain,f lac,int seed,int kind){auto job=[&](int a,int b){for(int i=a;i<b;i++){f X=x[i]*freq,Y=y[i]*freq,am=1,s=0,w=1,t=0;for(int k=0;k<oct;k++){f v=pn(X,Y,seed+k);if(kind==1){v=1-fabsf(v)*1.6f;v=max(v,0.f);v*=v;s+=v*am*w;w=min(1.f,v*1.6f);}else if(kind==2)s+=fabsf(v)*am;else s+=v*am;t+=am;am*=gain;X=X*lac+17.3f;Y=Y*lac-9.1f;}o[i]=s/t;}};thread t(job,0,n/2);job(n/2,n);t.join();}
// droplet erosion after Hans Theobald Beyer; also returns where water gathers
void erode(f*h,f*flow,int W,int H,int drops,int seed,f cap,f er,f dep){uint32_t S=seed*7919+13;auto R=[&](){S^=S<<13;S^=S>>17;S^=S<<5;return(S&0xffffff)/16777216.f;};const int rad=3;
 for(int d=0;d<drops;d++){f x=1+R()*(W-3),y=1+R()*(H-3),dx=0,dy=0,sp=1,wt=1,sd=0;for(int l=0;l<72;l++){int X=x,Y=y;f u=x-X,v=y-Y;size_t i=(size_t)Y*W+X;f a=h[i],b=h[i+1],c=h[i+W],e=h[i+W+1];f gx=(b-a)*(1-v)+(e-c)*v,gy=(c-a)*(1-u)+(e-b)*u;dx=dx*.05f-gx*.95f;dy=dy*.05f-gy*.95f;f n=sqrtf(dx*dx+dy*dy);if(n<1e-9f)break;dx/=n;dy/=n;f h0=(a*(1-u)+b*u)*(1-v)+(c*(1-u)+e*u)*v;f nx=x+dx,ny=y+dy;if(nx<1||ny<1||nx>=W-2||ny>=H-2)break;flow[i]+=wt;int A=nx,B=ny;f p=nx-A,q=ny-B;size_t j=(size_t)B*W+A;f h1=(h[j]*(1-p)+h[j+1]*p)*(1-q)+(h[j+W]*(1-p)+h[j+W+1]*p)*q;f dh=h1-h0;f C=max(-dh,.0008f)*sp*wt*cap;
   if(sd>C||dh>0){f am=dh>0?min(dh,sd):(sd-C)*dep;sd-=am;h[i]+=am*(1-u)*(1-v);h[i+1]+=am*u*(1-v);h[i+W]+=am*(1-u)*v;h[i+W+1]+=am*u*v;}
   else{f am=min((C-sd)*er,-dh);f sw=0;f ws[49];int k=0;for(int yy=-rad;yy<=rad;yy++)for(int xx=-rad;xx<=rad;xx++){f w=max(0.f,rad-sqrtf((f)(xx*xx+yy*yy)));int PX=X+xx,PY=Y+yy;if(PX<0||PY<0||PX>=W||PY>=H)w=0;ws[k++]=w;sw+=w;}k=0;for(int yy=-rad;yy<=rad;yy++)for(int xx=-rad;xx<=rad;xx++){f w=ws[k++];if(w>0)h[(size_t)(Y+yy)*W+X+xx]-=am*w/sw;}sd+=am;}
   sp=sqrtf(max(0.f,sp*sp-dh*40.f));wt*=.985f;x=nx;y=ny;}}}
}
