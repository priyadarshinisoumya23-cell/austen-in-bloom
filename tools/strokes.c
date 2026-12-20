// Repaints a picture in curved, bristled brushstrokes, broad ones first, fine ones only where they are needed.
// usage: strokes w h in.rgb detail.gray out.rgb seed
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static int W,H; static unsigned sd;
static float rf(){ sd^=sd<<13; sd^=sd>>17; sd^=sd<<5; return (sd&0xffffff)/16777216.f; }
static float *ref,*cv,*hgt,*lum,*sx,*sy,*blr,*tmp; static unsigned char *det;
static void blur(float*s,float*d,int ch,float sig){ int r=(int)(sig*2.5f)+1; float k[200],t=0; for(int i=-r;i<=r;i++){k[i+r]=expf(-i*i/(2*sig*sig));t+=k[i+r];} for(int i=0;i<=2*r;i++)k[i]/=t;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)for(int c=0;c<ch;c++){float a=0;for(int i=-r;i<=r;i++){int q=x+i;q=q<0?0:q>=W?W-1:q;a+=k[i+r]*s[(y*W+q)*ch+c];}tmp[(y*W+x)*ch+c]=a;}
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)for(int c=0;c<ch;c++){float a=0;for(int i=-r;i<=r;i++){int q=y+i;q=q<0?0:q>=H?H-1:q;a+=k[i+r]*tmp[(q*W+x)*ch+c];}d[(y*W+x)*ch+c]=a;} }
static float h1(int a,int b){ unsigned n=a*374761393u+b*668265263u; n=(n^(n>>13))*1274126177u; return ((n^(n>>16))&0xffff)/65535.f; }
static float n1(float x,int b){ int i=(int)floorf(x); float f=x-i; f=f*f*(3-2*f); return h1(i,b)*(1-f)+h1(i+1,b)*f; }
typedef struct{float x,y;}P;
static void stroke(P*p,int n,float R,float*col,int id){
 float x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(int i=0;i<n;i++){ if(p[i].x<x0)x0=p[i].x; if(p[i].x>x1)x1=p[i].x; if(p[i].y<y0)y0=p[i].y; if(p[i].y>y1)y1=p[i].y; }
 int ax=fmaxf(0,x0-R-2),ay=fmaxf(0,y0-R-2),bx=fminf(W-1,x1+R+2),by=fminf(H-1,y1+R+2);
 float L=0; float cum[64]; cum[0]=0; for(int i=1;i<n;i++){L+=hypotf(p[i].x-p[i-1].x,p[i].y-p[i-1].y);cum[i]=L;}
 float load=.75f+.4f*rf();
 for(int y=ay;y<=by;y++)for(int x=ax;x<=bx;x++){ float best=1e9,lat=0,al=0;
  for(int i=1;i<n;i++){ float dx=p[i].x-p[i-1].x,dy=p[i].y-p[i-1].y,l2=dx*dx+dy*dy+1e-6f,t=((x-p[i-1].x)*dx+(y-p[i-1].y)*dy)/l2; t=t<0?0:t>1?1:t; float ex=x-p[i-1].x-t*dx,ey=y-p[i-1].y-t*dy,d=ex*ex+ey*ey; if(d<best){best=d; lat=(ex*dy-ey*dx)/sqrtf(l2); al=cum[i-1]+t*sqrtf(l2);} }
  float d=sqrtf(best); if(d>R+1) continue;
  float b=n1(lat/R*(2.2f+R*.28f)+50,id), b2=n1(al*.05f+b*3,id+9);
  float rr=R*(.84f+.2f*n1(al/R*1.3f+7,id+3)); float a=(rr-d)/(R>4?1.6f:1.f)+.5f; a=a<0?0:a>1?1:a;
  float u=al/(L+1); if(u>.6f&&R>3){ a*= b>(u-.6f)*1.5f*load ? 1:.12f; }
  if(a<=0) continue; int q=y*W+x; float g=(b-.5f)*.075f+(b2-.5f)*.035f;
  for(int c=0;c<3;c++){ float v=col[c]+g; cv[q*3+c]=cv[q*3+c]*(1-a)+v*a; } hgt[q]=hgt[q]*(1-a)+a*(.5f*hgt[q]+b*R*.09f+ (d>rr*.7f?R*.04f:0)); } }
int main(int c,char**v){ W=atoi(v[1]);H=atoi(v[2]);int N=W*H; sd=atoi(v[6])*7919+13;
 ref=malloc(N*12);cv=malloc(N*12);blr=malloc(N*12);tmp=malloc(N*12);hgt=calloc(N,4);lum=malloc(N*4);sx=malloc(N*4);sy=malloc(N*4);det=malloc(N);
 unsigned char*b=malloc(N*3); FILE*f=fopen(v[3],"rb"); if(fread(b,1,N*3,f)!=N*3)return 1; fclose(f); f=fopen(v[4],"rb"); if(fread(det,1,N,f)!=N)return 1; fclose(f);
 for(int i=0;i<N*3;i++)ref[i]=b[i]/255.f; blur(ref,cv,3,40); for(int i=0;i<N;i++){cv[i*3]=cv[i*3]*.8f+.14f;cv[i*3+1]=cv[i*3+1]*.8f+.10f;cv[i*3+2]=cv[i*3+2]*.8f+.07f;}
 float Rs[6]={26,14,8,4.6f,2.7f,1.5f},Ts[6]={0,.05f,.055f,.06f,.06f,.05f}; int id=0;
 for(int l=0;l<6;l++){ float R=Rs[l]; blur(ref,blr,3,fmaxf(.6f,R*.45f)); for(int i=0;i<N;i++)lum[i]=.3f*blr[i*3]+.59f*blr[i*3+1]+.11f*blr[i*3+2];
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int l0=x?x-1:0,r0=x<W-1?x+1:x,u=y?y-1:0,d=y<H-1?y+1:y; sx[y*W+x]=lum[y*W+r0]-lum[y*W+l0]; sy[y*W+x]=lum[d*W+x]-lum[u*W+x];}
  blur(sx,sx,1,R*.7f+1.f); blur(sy,sy,1,R*.7f+1.f);
  int G=(int)fmaxf(2,R*.95f); int gw=W/G+1,gh=H/G+1,M=gw*gh; int*o=malloc(M*4); for(int i=0;i<M;i++)o[i]=i; for(int i=M-1;i>0;i--){int j=rf()*(i+1);int t=o[i];o[i]=o[j];o[j]=t;}
  for(int k=0;k<M;k++){ int cx=(o[k]%gw)*G+rf()*G,cy=(o[k]/gw)*G+rf()*G; if(cx>=W||cy>=H)continue;
   int dd=det[cy*W+cx]; if(l==4&&dd<70)continue; if(l==5&&dd<150)continue;
   float er=0,mx=-1;int px=cx,py=cy,n=0; for(int y=cy-G/2;y<=cy+G/2;y++)for(int x=cx-G/2;x<=cx+G/2;x++){ if(x<0||y<0||x>=W||y>=H)continue; int q=(y*W+x)*3; float e=fabsf(cv[q]-blr[q])+fabsf(cv[q+1]-blr[q+1])+fabsf(cv[q+2]-blr[q+2]); er+=e;n++; if(e>mx){mx=e;px=x;py=y;} }
   float T=Ts[l]*(dd>70?.6f:1.5f); if(n&&er/n/1.5f<T&&l)continue;
   float col[3]; int q=(py*W+px)*3; float j=(rf()-.5f)*(dd>70?.03f:.075f),w=(rf()-.5f)*(dd>70?.015f:.05f); col[0]=blr[q]+j+w;col[1]=blr[q+1]+j;col[2]=blr[q+2]+j-w;
   P p[24]; int m=1; p[0].x=px;p[0].y=py; float ldx=0,ldy=0; int mxl=R>10?5:R>4?7:8; float bl=0;
   for(int s=0;s<mxl;s++){ int ix=p[m-1].x,iy=p[m-1].y; ix=ix<0?0:ix>=W?W-1:ix; iy=iy<0?0:iy>=H?H-1:iy; float gx=sx[iy*W+ix],gy=sy[iy*W+ix],dx,dy,mg=hypotf(gx,gy);
     float th=(n1(ix*.006f,3)+n1(iy*.008f,5)-1)*1.5f+.12f; float fx=cosf(th),fy=sinf(th); if(mg>.004f){dx=-gy/mg;dy=gx/mg;}else{dx=fx;dy=fy;}
     if(s==0&&rf()<.5f){dx=-dx;dy=-dy;} if(ldx*dx+ldy*dy<0){dx=-dx;dy=-dy;} if(s){dx=.55f*dx+.45f*ldx;dy=.55f*dy+.45f*ldy;float z=hypotf(dx,dy)+1e-6f;dx/=z;dy/=z;}
     float nx=p[m-1].x+dx*R*1.05f,ny=p[m-1].y+dy*R*1.05f; if(nx<0||ny<0||nx>=W||ny>=H)break; int z=((int)ny*W+(int)nx)*3; bl=fabsf(blr[z]-blr[q])+fabsf(blr[z+1]-blr[q+1])+fabsf(blr[z+2]-blr[q+2]); if(s>1&&bl>.16f)break;
     p[m].x=nx;p[m].y=ny;m++;ldx=dx;ldy=dy; }
   if(m<2){p[1].x=p[0].x+R*.5f;p[1].y=p[0].y;m=2;} stroke(p,m,R*(.8f+.35f*rf()),col,id++); }
  free(o); }
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){ int q=y*W+x; float e=0; if(x>1&&y>1&&x<W-1&&y<H-1) e=(hgt[q]-hgt[q-1])+(hgt[q]-hgt[q-W]); e=e>.5f?.5f:e<-.5f?-.5f:e; float wv=((x>>1)+(y>>1))&1?.006f:-.006f; for(int k=0;k<3;k++){ float u=cv[q*3+k]+e*.075f+wv; u=u<0?0:u>1?1:u; b[q*3+k]=u*255+.5f; } }
 f=fopen(v[5],"wb");fwrite(b,1,N*3,f);fclose(f); return 0; }
