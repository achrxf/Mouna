// Runs the little network in cut.bin: finds the thing in a photo. Plain C, compiled to WebAssembly.
#include <wasm_simd128.h>
#define V v128_t
#define L wasm_v128_load
#define F wasm_f32x4_splat
#define MA(a,b,c) wasm_f32x4_add(a,wasm_f32x4_mul(b,c))
extern unsigned char __heap_base;
static float *A,*P,*W; static const int *H,*T,*O; static const float *B; static int wi,bi,at;
static float half(unsigned short h){unsigned s=(h&0x8000)<<16,e=(h>>10)&31,m=h&1023;union{unsigned u;float f;}x;if(!e){x.f=m*(1.f/16777216.f);x.u|=s;return x.f;}x.u=s|((e+112)<<23)|(m<<13);return x.f;}
__attribute__((export_name("base"))) unsigned char*base(void){return &__heap_base;}
// how many bytes are needed after the file
__attribute__((export_name("room"))) int room(int*f){return (f[0]>0)?((f[3+3]+f[3+4])+f[2]/2+64)*4+64:0;}
__attribute__((export_name("start"))) float*start(int*f){
  int ni=f[0],nf=f[1],nb=f[2];H=f+3;T=H+6;O=T+4*H[1];B=(float*)(f+3+ni);unsigned short*w=(unsigned short*)(B+nf);
  W=(float*)(((unsigned long)((char*)w+nb)+63)&~63ul);for(int i=0;i<nb/2;i++)W[i]=half(w[i]);
  A=(float*)(((unsigned long)(W+nb/2)+63)&~63ul);P=A+H[3]+16;wi=bi=at=0;return A+T[3];}
static void conv(const int*o,const int*a,const int*b){
  int c=a[0],h=a[1],w=a[2],n=b[0],k=o[3],d=o[4],relu=o[5];const float*in=A+a[3];float*out=A+b[3];
  int p=k==3?d:0,pw=w+2*p+8,ph=h+2*p;long ps=(long)pw*ph;
  if(p){for(int i=0;i<c;i++){float*q=P+i*ps;const float*s=in+(long)i*w*h;
      for(int y=0;y<ph;y++){float*r=q+(long)y*pw;if(y<p||y>=h+p){for(int x=0;x<pw;x++)r[x]=0;continue;}
        for(int x=0;x<p;x++)r[x]=0;const float*z=s+(long)(y-p)*w;int x=0;for(;x+4<=w;x+=4)wasm_v128_store(r+p+x,L(z+x));for(;x<w;x++)r[p+x]=z[x];for(x=w+p;x<pw;x++)r[x]=0;}}
  }else{ps=(long)w*h;pw=w;}
  const float*S=p?P:in;V zero=F(0);long g1=(long)c*k*k;static float spare[640];
  for(int j=0;j<n;j+=2){const float*g=W+wi+(long)j*g1;int two=j+1<n;V b0=F(B[bi+j]),b1=F(two?B[bi+j+1]:0);if(!two)g1=0;
    for(int y=0;y<h;y++){float*q=out+((long)j*h+y)*w,*q2=two?q+(long)w*h:spare;
      for(int x=0;x<w;x+=8){V u=b0,v=b0,r=b1,t=b1;const float*m=g;const float*s=S+(long)y*pw+x;
        if(k==3){for(int i=0;i<c;i++,s+=ps,m+=9){const float*s1=s+(long)d*pw,*s2=s1+(long)d*pw,*m2=m+g1;int e=d,f=2*d;
            #define TAP(z,o_,l) {V c_=F(m[l]),e_=F(m2[l]),y0=L(z+o_),y1=L(z+o_+4);u=MA(u,c_,y0);v=MA(v,c_,y1);r=MA(r,e_,y0);t=MA(t,e_,y1);}
            TAP(s,0,0)TAP(s,e,1)TAP(s,f,2)TAP(s1,0,3)TAP(s1,e,4)TAP(s1,f,5)TAP(s2,0,6)TAP(s2,e,7)TAP(s2,f,8)}}
        else for(int i=0;i<c;i++,s+=ps,m++){V c_=F(m[0]),e_=F(m[g1]),y0=L(s),y1=L(s+4);u=MA(u,c_,y0);v=MA(v,c_,y1);r=MA(r,e_,y0);t=MA(t,e_,y1);}
        if(relu){u=wasm_f32x4_max(u,zero);v=wasm_f32x4_max(v,zero);r=wasm_f32x4_max(r,zero);t=wasm_f32x4_max(t,zero);}
        if(x+8<=w){wasm_v128_store(q+x,u);wasm_v128_store(q+x+4,v);wasm_v128_store(q2+x,r);wasm_v128_store(q2+x+4,t);}else{float z[16];wasm_v128_store(z,u);wasm_v128_store(z+4,v);wasm_v128_store(z+8,r);wasm_v128_store(z+12,t);for(int i=0;x+i<w;i++){q[x+i]=z[i];q2[x+i]=z[8+i];}}}}}
  wi+=n*c*k*k;bi+=n;}
static float ex(float x){if(x<-30)return 0;if(x>30)x=30;float r=x/1024;r=1+r+r*r/2+r*r*r/6;for(int i=0;i<10;i++)r*=r;return r;}
/** One more step. Gives 0 when everything is done, so the page can breathe in between. */
__attribute__((export_name("step"))) int step(void){
  if(at>=H[2])return 0;const int*o=O+6*at++;const int*a=T+4*o[1],*b=T+4*o[2];const float*in=A+a[3];float*out=A+b[3];int c=a[0],h=a[1],w=a[2],H2=b[1],W2=b[2];long n=(long)c*h*w;
  switch(o[0]){
    case 0:conv(o,a,b);break;
    case 1:for(int i=0;i<c;i++)for(int y=0;y<H2;y++)for(int x=0;x<W2;x++){const float*s=in+((long)i*h+2*y)*w+2*x;float m=s[0];int r=2*x+1<w,d=2*y+1<h;if(r&&s[1]>m)m=s[1];if(d&&s[w]>m)m=s[w];if(r&&d&&s[w+1]>m)m=s[w+1];*out++=m;}break;
    case 2:for(int i=0;i<c;i++)for(int y=0;y<H2;y++){float fy=H2>1?(y+.5f)*h/H2-.5f:0;if(fy<0)fy=0;int y0=(int)fy;if(y0>h-1)y0=h-1;int y1=y0+1<h?y0+1:h-1;fy-=y0;const float*s0=in+((long)i*h+y0)*w,*s1=in+((long)i*h+y1)*w;
        for(int x=0;x<W2;x++){float fx=W2>1?(x+.5f)*w/W2-.5f:0;if(fx<0)fx=0;int x0=(int)fx;if(x0>w-1)x0=w-1;int x1=x0+1<w?x0+1:w-1;fx-=x0;float t=s0[x0]+(s0[x1]-s0[x0])*fx,u=s1[x0]+(s1[x1]-s1[x0])*fx;*out++=t+(u-t)*fy;}}break;
    case 3:out+=(long)o[3]*h*w;for(long i=0;i<n;i++)out[i]=in[i];break;
    case 4:{const float*q=A+T[4*o[3]+3];for(long i=0;i<n;i++)out[i]=in[i]+q[i];}break;
    case 5:for(long i=0;i<n;i++)out[i]=1/(1+ex(-in[i]));break;}
  return H[2]-at+1;}
__attribute__((export_name("result"))) float*result(void){return A+T[4*H[5]+3];}
