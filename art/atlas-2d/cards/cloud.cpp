// Volumetric cumulus renderer. Spheres give the big shape, inverted cell noise gives the crisp billows.
// Writes raw float32, 8 values: lit, sky, alpha, depth, normal xyz (fine), wide normal along the light. Colour is decided later, so one render can serve many skies.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <cstring>
#include <cstdint>
#include <string>
using namespace std;
typedef float f32;
struct V{f32 x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,f32 s){return{a.x*s,a.y*s,a.z*s};}
static inline f32 dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V nrm(V a){f32 l=1.f/sqrtf(dot(a,a)+1e-12f);return a*l;}
static inline f32 cl(f32 a,f32 b=0,f32 c=1){return a<b?b:a>c?c:a;}
static inline f32 mix(f32 a,f32 b,f32 t){return a+(b-a)*t;}
static uint32_t S=1; static inline uint32_t rn(){S^=S<<13;S^=S>>17;S^=S<<5;return S;} static inline f32 R(){return (rn()&0xffffff)/16777216.f;} static inline f32 R(f32 a,f32 b){return a+(b-a)*R();}
// tiling 3D cell noise
const int N=96; static vector<f32> W1,W2,PN;
static inline uint32_t h3(int x,int y,int z,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u+(uint32_t)s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static vector<f32> cells(int k,int seed){vector<f32> o(N*N*N);f32 c=(f32)N/k;
 auto job=[&](int a,int b){for(int z=a;z<b;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){f32 px=x/c,py=y/c,pz=z/c;int ix=px,iy=py,iz=pz;f32 m=9;
  for(int dz=-1;dz<2;dz++)for(int dy=-1;dy<2;dy++)for(int dx=-1;dx<2;dx++){int cx=(ix+dx+k)%k,cy=(iy+dy+k)%k,cz=(iz+dz+k)%k;uint32_t h=h3(cx,cy,cz,seed);
   f32 qx=ix+dx+(h&1023)/1023.f-px,qy=iy+dy+((h>>10)&1023)/1023.f-py,qz=iz+dz+((h>>20)&1023)/1023.f-pz;m=min(m,qx*qx+qy*qy+qz*qz);}
  o[(z*N+y)*N+x]=1.f-min(1.f,sqrtf(m)*1.0f);}};
 thread t(job,0,N/2);job(N/2,N);t.join();return o;}
static vector<f32> perl(int k,int seed){vector<f32> o(N*N*N);f32 c=(f32)N/k;auto g=[&](int x,int y,int z,f32 a,f32 b,f32 d){uint32_t h=h3((x+k)%k,(y+k)%k,(z+k)%k,seed)&15;f32 u=h<8?a:b,v=h<4?b:(h==12||h==14)?a:d;return((h&1)?-u:u)+((h&2)?-v:v);};
 auto job=[&](int A,int B){for(int z=A;z<B;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){f32 px=x/c,py=y/c,pz=z/c;int X=px,Y=py,Z=pz;f32 a=px-X,b=py-Y,d=pz-Z;auto f=[](f32 t){return t*t*t*(t*(t*6-15)+10);};f32 u=f(a),v=f(b),w=f(d);
  f32 r=mix(mix(mix(g(X,Y,Z,a,b,d),g(X+1,Y,Z,a-1,b,d),u),mix(g(X,Y+1,Z,a,b-1,d),g(X+1,Y+1,Z,a-1,b-1,d),u),v),mix(mix(g(X,Y,Z+1,a,b,d-1),g(X+1,Y,Z+1,a-1,b,d-1),u),mix(g(X,Y+1,Z+1,a,b-1,d-1),g(X+1,Y+1,Z+1,a-1,b-1,d-1),u),v),w);o[(z*N+y)*N+x]=r;}};
 thread t(job,0,N/2);job(N/2,N);t.join();return o;}
static inline f32 tex(const vector<f32>&T,f32 x,f32 y,f32 z){x=x-floorf(x);y=y-floorf(y);z=z-floorf(z);x*=N;y*=N;z*=N;int a=(int)x%N,b=(int)y%N,c=(int)z%N;f32 u=x-(int)x,v=y-(int)y,w=z-(int)z;int a1=(a+1)%N,b1=(b+1)%N,c1=(c+1)%N;const f32*t=T.data();
 auto q=[&](int X,int Y,int Z){return t[(Z*N+Y)*N+X];};
 return mix(mix(mix(q(a,b,c),q(a1,b,c),u),mix(q(a,b1,c),q(a1,b1,c),u),v),mix(mix(q(a,b,c1),q(a1,b,c1),u),mix(q(a,b1,c1),q(a1,b1,c1),u),v),w);}
struct Sp{V c;f32 r;};
static vector<Sp> sp; static vector<f32> G; static int gx,gy,gz; static V lo,hi; static f32 cs; 
static inline f32 grid(V p){f32 x=(p.x-lo.x)/cs,y=(p.y-lo.y)/cs,z=(p.z-lo.z)/cs;f32 ox=max(0.f,max(-x,x-(gx-1.01f))),oy=max(0.f,max(-y,y-(gy-1.01f))),oz=max(0.f,max(-z,z-(gz-1.01f)));x=cl(x,0,gx-1.01f);y=cl(y,0,gy-1.01f);z=cl(z,0,gz-1.01f);int a=x,b=y,c=z;f32 u=x-a,v=y-b,w=z-c;const f32*t=G.data();auto q=[&](int X,int Y,int Z){return t[(size_t)(Z*gy+Y)*gx+X];};
 return mix(mix(mix(q(a,b,c),q(a+1,b,c),u),mix(q(a,b+1,c),q(a+1,b+1,c),u),v),mix(mix(q(a,b,c+1),q(a+1,b,c+1),u),mix(q(a,b+1,c+1),q(a+1,b+1,c+1),u),v),w)+cs*sqrtf(ox*ox+oy*oy+oz*oz);}
static f32 A1=.05f,A2=.07f,A3=.038f,A4=.014f,F1=.8f,F2=1.5f,F3=3.3f,F4=7.5f,DEN=30,SOFT=.050f,BASE=0.f;
static inline f32 dist(V p,bool fine){f32 d=grid(p);if(d>.31f)return d-.2f;
 f32 wx=tex(PN,p.x*.21f,p.y*.21f,p.z*.21f)*.16f,wy=tex(PN,p.x*.21f+.4f,p.y*.21f+.1f,p.z*.21f+.7f)*.16f;p.x+=wx;p.y+=wy;
 f32 b=tex(W1,p.x*F1*.33f,p.y*F1*.33f,p.z*F1*.33f);d-=A1*(b*2-.6f);
 f32 b2=tex(W2,p.x*F2*.25f,p.y*F2*.25f+.3f,p.z*F2*.25f);d-=A2*(b2*2-.6f);
 if(fine){f32 b3=tex(W2,p.x*F3*.25f+.2f,p.y*F3*.25f,p.z*F3*.25f+.6f);d-=A3*(b3*2-.6f);f32 b4=tex(W2,p.x*F4*.25f+.5f,p.y*F4*.25f+.1f,p.z*F4*.25f);d-=A4*(b4*2-.6f);}
 // flat, slightly ragged base
 f32 e=BASE+tex(PN,p.x*.3f,.5f,p.z*.3f)*.10f-p.y;return max(d,e*1.0f);}
static inline f32 dens(V p,bool fine){return cl(-dist(p,fine)/SOFT);}
static f32 K1=.13f,K2=.045f,K3=.013f,ER=.8f;static f32 env(const char*n,f32 d){const char*e=getenv(n);return e?atof(e):d;}
int main(int c,char**v){A1=env("A1",A1);A2=env("A2",A2);A3=env("A3",A3);A4=env("A4",A4);F1=env("F1",F1);F2=env("F2",F2);F3=env("F3",F3);F4=env("F4",F4);DEN=env("DEN",DEN);SOFT=env("SOFT",SOFT);K1=env("K1",K1);K2=env("K2",K2);K3=env("K3",K3);ER=env("ER",ER);
 // cloud out.raw W H seed kind sunx suny sunz [scale]
 const char*out=v[1];int W=atoi(v[2]),H=atoi(v[3]);int seed=atoi(v[4]);string kind=v[5];V L=nrm({(f32)atof(v[6]),(f32)atof(v[7]),(f32)atof(v[8])});
 S=seed*2654435761u+7;for(int i=0;i<9;i++)rn();
 W1=cells(3,seed+1);W2=cells(6,seed+2);{auto a=perl(4,seed+3),b=perl(9,seed+4);PN.resize(N*N*N);for(size_t i=0;i<PN.size();i++)PN[i]=a[i]+.5f*b[i];}
 f32 wx=6,wy=wx*H/W; // view is 6 units wide, base sits at y=.25
 auto puff=[&](V c,f32 r){sp.push_back({c,r});};
 auto lump=[&](f32 x,f32 y,f32 z,f32 r){puff({x,y,z},r);int k=3;for(int i=0;i<k;i++){f32 t=R(0,6.2832f);puff({x+cosf(t)*r*.55f,y+R(-.15f,.45f)*r,z+sinf(t)*r*.4f},r*R(.55f,.8f));}};
 // a rising column: a random walk of lumps that narrows, then swells into a crown
 auto tower=[&](f32 x,f32 z,f32 h,f32 r,f32 lean){f32 y=r*.35f,px=x;while(y<h-r*.3f){f32 t=y/h;f32 w=r*(1.12f-.52f*t+.26f*exp(-powf((t-.90f)/.13f,2)))*R(.86f,1.12f);px+=R(-.22f,.22f)*w;lump(px+lean*t*h,y,z+R(-.2f,.2f)*r,w);y+=w*R(.62f,.92f);}lump(px+lean*h,h-r*.2f,z,r*R(.50f,.62f));};
 if(kind=="tower"){f32 h=wy*.74f;tower(3.0f+R(-.25f,.25f),0,h,.78f,R(.0f,.07f));tower(2.25f+R(-.2f,.2f),.35f,h*R(.62f,.78f),.60f,R(-.10f,.0f));tower(3.85f+R(-.2f,.2f),.25f,h*R(.50f,.68f),.62f,R(.0f,.10f));tower(1.55f,.1f,h*R(.34f,.48f),.48f,-.04f);tower(4.55f,.1f,h*R(.26f,.40f),.46f,.04f);tower(1.0f,-.1f,h*R(.14f,.22f),.34f,0);tower(5.1f,-.1f,h*R(.10f,.18f),.30f,0);tower(2.6f,-.6f,h*R(.22f,.34f),.42f,0);tower(3.5f,-.6f,h*R(.20f,.30f),.40f,0);}
 else if(kind=="bank"){for(int i=0;i<11;i++){f32 x=.6f+4.8f*i/10.f+R(-.18f,.18f);f32 e=1-powf(fabsf(x-3)/3.0f,2);tower(x,R(-.4f,.5f),wy*(.14f+.55f*e*R(.25f,1.f)),R(.28f,.50f),R(-.1f,.1f));}}
 else if(kind=="puff"){for(int i=0;i<8;i++){f32 x=1.5f+3.0f*i/7.f+R(-.2f,.2f);f32 e=1-powf(fabsf(x-3)/2.2f,2);tower(x,R(-.4f,.4f),wy*(.14f+.42f*e*R(.45f,1.f)),R(.30f,.50f),0);}}
 else {for(int i=0;i<16;i++){f32 x=.4f+5.2f*i/15.f+R(-.2f,.2f);tower(x,R(-.5f,.5f),wy*R(.07f,.34f),R(.16f,.34f),0);}}
 // children: billows on billows on billows
 {size_t a=0,b=sp.size();const int K[3]={12,7,4};for(int l=0;l<3;l++){vector<Sp> n;for(size_t i=a;i<b;i++){Sp s=sp[i];if(s.r<.045f)continue;for(int j=0;j<K[l];j++){f32 t=R(0,6.2832f),u=R(-.30f,1.f);f32 q=sqrtf(1-u*u);V d={q*cosf(t),u,q*sinf(t)};if(d.z>.5f&&l)continue;f32 r=s.r*R(.26f,.50f);n.push_back({s.c+d*(s.r*R(.74f,.98f)),r});}}a=sp.size();for(auto&q:n)sp.push_back(q);b=sp.size();}}
 lo={1e9,1e9,1e9};hi={-1e9,-1e9,-1e9};for(auto&s:sp){lo.x=min(lo.x,s.c.x-s.r);lo.y=min(lo.y,s.c.y-s.r);lo.z=min(lo.z,s.c.z-s.r);hi.x=max(hi.x,s.c.x+s.r);hi.y=max(hi.y,s.c.y+s.r);hi.z=max(hi.z,s.c.z+s.r);}
 V pad={.3f,.3f,.3f};lo=lo-pad;hi=hi+pad;cs=.022f;gx=(hi.x-lo.x)/cs+2;gy=(hi.y-lo.y)/cs+2;gz=(hi.z-lo.z)/cs+2;G.assign((size_t)gx*gy*gz,.32f);
 // smooth union on the grid
 {const f32 k=.03f;auto job=[&](int a,int b){for(int z=a;z<b;z++){f32 Z=lo.z+z*cs;for(auto&s:sp){f32 rz=s.r+.30f;if(fabsf(Z-s.c.z)>rz)continue;int x0=max(0,(int)((s.c.x-rz-lo.x)/cs)),x1=min(gx-1,(int)((s.c.x+rz-lo.x)/cs)+1),y0=max(0,(int)((s.c.y-rz-lo.y)/cs)),y1=min(gy-1,(int)((s.c.y+rz-lo.y)/cs)+1);
   for(int y=y0;y<=y1;y++){f32 dy=lo.y+y*cs-s.c.y,dz=Z-s.c.z;f32 q=dy*dy+dz*dz;f32*row=&G[(size_t)(z*gy+y)*gx];for(int x=x0;x<=x1;x++){f32 dx=lo.x+x*cs-s.c.x;f32 d=sqrtf(q+dx*dx)-s.r;f32 o=row[x];f32 h=max(0.f,k-fabsf(o-d))/k;row[x]=min(o,d)-h*h*k*.25f;}}}}};
  thread t(job,0,gz/2);job(gz/2,gz);t.join();}
 fprintf(stderr,"%zu balls, grid %dx%dx%d\n",sp.size(),gx,gy,gz);
 vector<f32> O((size_t)W*H*8,0.f);atomic<int> row(0);f32 px=wx/W;
 V up={0,1,0};
 auto work=[&](){int y;while((y=row++)<H)for(int x=0;x<W;x++){V p={(x+.5f)*px,wy-(y+.5f)*px-.25f,lo.z-.01f};f32 z1=hi.z;f32 T=1,lit=0,sky=0,dep=0;V n={0,0,0};f32 nw=0;bool got=false;
  if(p.x<lo.x-.2f||p.x>hi.x+.2f||p.y<lo.y-.2f||p.y>hi.y+.2f)continue;
  f32 st=.012f;uint32_t j=h3(x,y,0,3);p.z+=st*((j&255)/255.f);
  while(p.z<z1&&T>.01f){f32 d=dist(p,true);if(d>SOFT){p.z+=max(st,d*.7f);continue;}f32 q=cl(-d/SOFT);if(q<=0){p.z+=st;continue;}if(q<1&&ER>0){f32 e=tex(W2,p.x*1.9f,p.y*1.9f,p.z*1.9f)*.6f+tex(PN,p.x*2.3f,p.y*2.3f,p.z*2.3f)*.5f+.25f;q=cl(q-(1-q)*e*ER);if(q<=0){p.z+=st;continue;}}
   f32 a=1-expf(-q*DEN*st*2.2f);
   // sunlight that reaches this point
   f32 tau=0,s=.02f;V o=p;for(int i=0;i<11;i++){o=o+L*s;f32 dd=dist(o,i<5);tau+=cl(-dd/SOFT)*s;if(dd>.6f&&i>4)break;s*=1.42f;}
   f32 l=.62f*expf(-tau*DEN*K1)+.27f*expf(-tau*DEN*K2)+.11f*expf(-tau*DEN*K3);
   // open sky: how free is the way up and out
   f32 ao=0;{V n1=p+V{0,.07f,-.05f},n2=p+V{0,.18f,-.14f},n3=p+V{-.10f,.36f,-.26f},n4=p+V{.10f,.36f,-.26f};ao=.30f*cl(dist(n1,false)/.07f+.35f)+.30f*cl(dist(n2,false)/.18f+.35f)+.20f*cl(dist(n3,false)/.40f+.35f)+.20f*cl(dist(n4,false)/.40f+.35f);}
   if(!got&&T*(1-a)<.55f){got=true;auto g=[&](f32 e,bool fi){return nrm({dist(p+V{e,0,0},fi)-dist(p+V{-e,0,0},fi),dist(p+V{0,e,0},fi)-dist(p+V{0,-e,0},fi),dist(p+V{0,0,e},fi)-dist(p+V{0,0,-e},fi)});};n=g(.016f,true);nw=dot(g(.10f,false),L);}
   lit+=T*a*l;sky+=T*a*ao;dep+=T*a*p.z;T*=1-a;p.z+=st;}
  f32 al=1-T;f32*o=&O[((size_t)y*W+x)*8];if(al>.003f){o[0]=lit/al;o[1]=sky/al;o[2]=al;o[3]=dep/al;o[4]=n.x;o[5]=n.y;o[6]=n.z;o[7]=nw;}}};
 thread t(work);work();t.join();FILE*f=fopen(out,"wb");fwrite(O.data(),4,O.size(),f);fclose(f);}
