// ---------- the block: every pixel asks one 3D function which cell it is in ----------
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;out vec4 o;
uniform vec2 res;uniform float k,S,yaw,pit;uniform int aa,flat_,figure;uniform vec3 bg,early,late_;uniform float stain,ring,soft,fw,tr,resin;uniform float er,ed,sp,d0,d1,mul,flame,tyl,halo,line,ribbon,crowd;uniform vec3 ray,big;
const float R0=90.;
float P[11]=float[11](.0457,.0403,.0375,.0353,.0329,.0304,.0271,.0226,.017,.0134,.0134);
float Q[11]=float[11](.0022,.0025,.0027,.0029,.003,.0032,.0034,.0038,.0041,.0047,.0047);
float H(ivec3 v){uvec3 q=uvec3(v)*uvec3(1597334673u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334673u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n>>8)/16777216.;}
float H(int a,int b){return H(ivec3(a,b,7));}
float N(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i.x,i.y),H(i.x+1,i.y),f.x),mix(H(i.x,i.y+1),H(i.x+1,i.y+1),f.x),f.y);}
float sees(float size,float fp){return smoothstep(1.2,3.6,size/fp);}
// rays: spindles in the T,y plane that run on in the radial direction. Below 0 = inside.
float rayAt(float T,float y,vec3 r,int seed){float s=1./r.x,best=1.;int i=int(floor(T/s));float c=(float(i)+.5+.5*(H(i,seed)-.5))*s,per=r.z*1.75;float yy=y/per+H(i,seed+1)*9.;int j=int(floor(yy));float d=(fract(yy)-.5)*per,hh=r.z*(.55+.45*H(ivec3(i,j,seed)))*.5;if(abs(d)<hh)best=abs(T-c)-r.y*.5*sqrt(1.-d*d/hh/hh);return best;}
// pores in a jittered grid. n: where in the pore, -1..1; id: its number
float poreAt(vec2 a,float s,float d,float m,int seed,out vec2 n,out float id,out float rad){float best=1e3;n=vec2(0);id=0.;rad=d*.5;ivec2 g=ivec2(floor(a/s));for(int b=-1;b<2;b++)for(int e=-1;e<2;e++){ivec2 q=g+ivec2(e,b);float h=H(ivec3(q,seed)),h2=H(ivec3(q,seed+5)),h3=H(ivec3(q,seed+9));vec2 c=(vec2(q)+.5+(vec2(h,h2)-.5)*.6)*s;float r=d*.5*(.78+.44*h3);int cnt=h2<m?(h<.4?3:2):1;for(int j=0;j<cnt;j++){vec2 v=a-c-vec2(0,(float(j)-float(cnt-1)*.5)*r*1.72);v.y*=cnt>1?1.:.9;float l=length(v)-r;if(l<best){best=l;n=v/r;id=h*97.+float(j);rad=r;}}}return best;}
vec3 stainWall=vec3(.77,.13,.30),stainRay=vec3(.12,.50,.66);
vec3 wood(vec3 p,int face,float fp){ // face 0 end, 1 tangential, 2 radial
 float y=p.y,T=atan(p.x,p.z+R0)*R0,r=length(vec2(p.x,p.z+R0))-R0;
 float gy=y;
 r+=.10*sin(y*.21+T*.31)+.05*sin(y*.63+2.)+1.1*(N(vec2(T*.07,y*.022))-.5);T+=.10*sin(y*.17+r*.37)+.04*sin(y*.71+r*.9);
 if(figure==3){vec2 g=vec2(T,y)/11.;ivec2 i=ivec2(floor(g));for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){ivec2 q=i+ivec2(a,b);if(H(q.x,q.y)<.55){vec2 c=(vec2(q)+.5+.7*(vec2(H(q.x,q.y+90),H(q.x+90,q.y))-.5))*11.;float l=length((vec2(T,y)-c)*vec2(1,.8));r-=1.5*exp(-l*l/3.2);}}}
 float rq=r/ring+.42+.12*sin(r/ring*1.9);float u=fract(rq);int kr=int(floor(rq));float w=ring,zr=u*w;
 vec3 col;float L; // L: how late in the ring
 vec3 rayC=mix(mix(early,vec3(1),.12),stainRay,stain),lum=mix(early*.16,vec3(.99,.965,.97),stain);
 if(soft>.5){
  L=pow(u,tr*1.3);float x=pow(u,tr)*10.;int i=int(min(x,9.));float a=0.,tot=0.,sc=fw/.040;
  // number of cells up to here: steps through the ring
  float st=.1;for(int j=0;j<10;j++){float ua=pow(float(j)*.1,1./tr),ub=pow(float(j+1)*.1,1./tr),c=(ub-ua)*w/(P[j]*sc);tot+=c;a+=c*clamp((u-ua)/(ub-ua),0.,1.);}
  float f=T/fw;int fi=int(floor(f));float pc=mix(P[i],P[i+1],fract(x))*sc,tw=mix(Q[i],Q[i+1],fract(x))*mix(1.,sc,.6);
  float c=a*floor(tot+.5)/tot+.7*H(fi,3);int ci=int(floor(c));float len=3.2,ye=y/len+H(ivec3(fi,ci,kr));float en=min(fract(ye),1.-fract(ye))*len;
  float dx=(fract(f)-.5)*fw,dz=(fract(c)-.5)*pc;float tap=1.-.92*(1.-smoothstep(0.,.26,en));vec2 hs=max(vec2(fw*.5-tw,pc*.5-tw),vec2(.0006))*vec2(tap,mix(1.,tap,.5));float rd=min(hs.x,hs.y)*.62;vec2 e=abs(vec2(dx,dz))-hs+rd;float sd=length(max(e,0.))+min(max(e.x,e.y),0.)-rd;
  float v=sees(min(pc,fw),fp),m=smoothstep(fp*.7,-fp*.7,sd);
  vec3 wl=mix(mix(early,late_,L*.8)*1.04,stainWall*mix(1.12,.62,L),stain);
  float edge=face==1?fw*.5-abs(dx):face==2?pc*.5-abs(dz):min(fw*.5-abs(dx),pc*.5-abs(dz));wl*=1.-.4*smoothstep(.0005+fp*.6,0.,edge)*sees(tw*2.,fp);
  vec3 ins=lum;if(face>0){float q=face==1?dx/hs.x:dz/hs.y;ins=mix(wl*(.62+.3*q),mix(vec3(1),stainWall,.42+.16*q),stain);
   if(face==2&&L<.5){float yp=(fract(y/.027)-.5)*.027;float l=length(vec2(dz,yp)),on=H(ivec3(ci,int(floor(y/.027)),fi))<.72?1.:0.;float s2=min(1.,fw/.036);float s3=sees(.02*s2,fp)*on;vec3 pitc=mix(wl*1.25,mix(vec3(1),stainWall,.75),stain);ins=mix(ins,pitc,s3*smoothstep(.0098*s2+fp*.5,.0098*s2-fp*.5,l));ins=mix(ins,pitc*.72,s3*smoothstep(.0052*s2+fp*.5,.0052*s2-fp*.5,l));ins=mix(ins,pitc*.35,s3*smoothstep(.0027*s2+fp*.5,.0027*s2-fp*.5,l));}}
  vec3 micro=mix(wl,ins,m),macro=mix(mix(early,late_,L),mix(vec3(.95,.72,.77),stainWall*.8,L),stain);col=mix(macro,micro,v);
  float rs=rayAt(T,y,vec3(4.2,.012,.24),11);float rm=smoothstep(fp*.6,-fp*.6,rs)*sees(.012,fp);
  if(rm>0.){vec2 b=vec2(r/.19+H(int(floor(y/.017)),4),y/.017);vec2 g=abs(fract(b)-.5);float br=face==0?step(.47,g.x):max(step(.47,g.x),smoothstep(.36,.5,g.y));vec3 rc=mix(rayC,rayC*.55,br*sees(.017,fp));if(face==1)rc=mix(rayC*.6,mix(lum,rayC,.35),smoothstep(.5,.2,length(vec2(rs/.012+.5,g.y))));col=mix(col,rc,rm);}
  if(resin>0.){vec2 n;float id,rad;float d=poreAt(vec2(T,zr+float(kr)*17.),1.25,.13,0.,21,n,id,rad);if(fract(id*.37)<resin&&u>.3){float pm=smoothstep(.022+fp,.022-fp,d),pi=smoothstep(fp,-fp,d),pv=max(sees(.13,fp),.0);col=mix(col,rayC,pm*pv*.8);col=mix(col,face==0?lum:mix(early*.5,vec3(.9,.95,.97),stain),pi*pv);col=mix(col,col*.93,pi*(1.-pv));}}
 }else{
  L=smoothstep(.1,1.,u);if(er>.5)L=smoothstep(er*ed*1.05/w-.04,er*ed*1.05/w+.1,u)*.75+.25*u;if(line>.5||crowd>.5||(er<.5&&d0-d1<.03))L=smoothstep(.72,1.,u)*.8;
  float pt=mix(.0185,.0155,L);vec2 f=vec2(T/pt,(zr+float(kr)*9.)/pt);int row=int(floor(f.y));f.x+=.5*float(row&1)+.25*H(row,2);int fi=int(floor(f.x));float hr=H(ivec3(fi,row,1));vec2 dv=(vec2(fract(f.x),fract(f.y))-.5);float en=abs(fract(y/1.1+hr)-.5)*2.;float hw=(.31-.05*L)*(.7+.5*hr)*(1.-.85*smoothstep(.72,1.,en));vec2 e=abs(dv)-hw+.14;float sd=(length(max(e,0.))+min(max(e.x,e.y),0.)-.14)*pt;float v=smoothstep(2.6,6.5,pt/fp),m=smoothstep(fp*.6,-fp*.6,sd);
  vec3 wl=mix(mix(early,late_,L*.8),stainWall*mix(1.05,.78,L),stain);wl*=1.-.32*smoothstep(.06,.0,.5-(face==1?abs(dv.x):face==2?abs(dv.y):max(abs(dv.x),abs(dv.y))))*v;
  vec3 ins=lum;if(face>0){float q=(face==1?dv.x:dv.y)/hw;ins=mix(wl*(.68+.25*q),mix(vec3(1),stainWall,.5+.2*q),stain);}
  vec3 macro=mix(mix(early,late_,L),mix(vec3(.93,.62,.69),stainWall,L),stain);col=mix(macro,mix(wl,ins,m),v);
  if(line>.5){float l=smoothstep(.03+fp,.03-fp,abs(zr-.03));col=mix(col,mix(mix(early,vec3(1,.9,.75),.35),stainRay,stain),l*.75);}
  // rays
  float a1=rayAt(T+.012*sin(r*.8),y,ray,31),am=smoothstep(fp*.6,-fp*.6,a1)*max(sees(ray.y,fp),.12);bool wide=big.x>0.;
  float a2=wide?rayAt(T+big.y*(.62*sin(r*.95+y*.11)+.45*sin(r*.31+1.)+(face==2?.9*(N(vec2(r*1.7,y*.55))-.5)+.35*(N(vec2(r*6.,y*2.5))-.5):0.)),y,big,41):1.,bm=smoothstep(fp*.6,-fp*.6,a2)*(wide?max(sees(big.y,fp),.3):0.);
  float cw=.011;vec2 b=vec2(r/.13+H(int(floor(y/.014)),4),y/.014);vec2 g=abs(fract(b)-.5);float gx=abs(fract(T/cw)-.5);float br=face==0?max(step(.46,g.x),smoothstep(.36,.5,gx)):face==1?max(smoothstep(.34,.5,g.y),smoothstep(.34,.5,gx)):max(step(.465,g.x),smoothstep(.36,.5,g.y));
  vec3 rc=mix(rayC,mix(rayC*.5,stainRay*.45,stain),br*sees(.013,fp)*.8);if(face==2)rc=mix(rc*1.0,rc*(.86+.24*N(vec2(r*.9,y*7.))+.06*N(vec2(r*4.,y*22.))),1.-stain);
  // pores
  vec2 n=vec2(0),n2;float id=0.,id2,rad=.1,rad2,pd=1e3;
  float dl=mix(d0,d1,smoothstep(0.,1.,u)),startLate=er>.5?er*ed*1.02:0.;if(crowd>.5)dl=mix(d0,d1,smoothstep(.86,1.,u));
  bool on=zr>startLate+dl*.5&&zr<w-dl*.6;
  if(on){pd=poreAt(vec2(T,zr+float(kr)*13.),sp,dl,mul,51,n,id,rad);if(flame>0.){float fl=N(vec2(T*1.7,float(kr)*5.+zr*.35))+.18*sin(zr*3.);if(fl<.5*flame)pd=1e3;}}
  float hal=pd;
  if(er>.5){float s=crowd>.5?ed*1.08:ed*1.13;vec2 q=vec2(T+.5*s*float(int(floor(zr/s))&1),zr);int rw=int(floor(zr/s));if(zr<s*ceil(er)){float dd=ed*(1.-.13*float(rw))*(rw>=int(er)?.6:1.);float d=poreAt(q,s,dd,0.,61+kr*7,n2,id2,rad2);if(d<pd){pd=d;n=n2;id=id2;rad=rad2;hal=1e3;}}}
  col=mix(col,rc,am);
  if(halo>.5){float h=smoothstep(.045+fp,.02,hal)*sees(.09,fp);col=mix(col,mix(mix(early,vec3(1,.95,.82),.6),stainRay*1.1,stain),h*.75);}
  float big_=rad*2.,pv=sees(big_,fp),pm=smoothstep(fp*.6,-fp*.6,pd),rim=smoothstep(.0045+fp,.0045-fp*.3,pd);
  col=mix(col,mix(early*.8,stainWall*.9,stain),rim*pv*.8);
  vec3 pin=lum;if(face>0){float q=face==1?n.x:n.y;float sh=.34+.26*q;pin=mix(early*sh,mix(vec3(1),stainWall,.22+.16*q),stain);float pf=abs(fract(y/.42+id)-.5)*.42;pin=mix(pin,pin*.55,smoothstep(.007+fp,.007-fp,pf)*sees(.05,fp)*.7);}
  if(tyl>0.&&fract(id*.31)<tyl*1.2&&rad>.05){vec3 q3=vec3(n*1.25,y/rad*1.1+id);ivec3 gi=ivec3(floor(q3));float f1=9.,f2=9.;for(int c=-1;c<2;c++)for(int b2=-1;b2<2;b2++)for(int a=-1;a<2;a++){ivec3 q=gi+ivec3(a,b2,c);vec3 z=vec3(q)+vec3(H(q),H(q+17),H(q+31))-q3;float l=dot(z,z);if(l<f1){f2=f1;f1=l;}else if(l<f2)f2=l;}float ed_=sqrt(f2)-sqrt(f1);vec3 ty=mix(early*.62,vec3(.80,.92,.95),stain);pin=mix(ty*(1.08-.5*f1),mix(early*1.05,stainRay,stain),smoothstep(.13,.05,ed_));}
  col=mix(col,pin,pm*mix(.34,1.,pv));
  col=mix(col,rc*(face==2&&stain<.5?1.1:1.),bm*(1.-pm*step(.12,rad)*.0));
 }
 // sheen: how the fibres lean towards the light
 float lean=0.;if(ribbon>.5&&figure==0&&face==2)lean=.5*(abs(fract(r/7.5)-.5)*4.-1.);
 if(figure==1)lean=sin(y*1.05+1.6*sin(T*.07)+3.*N(vec2(T*.09,y*.03)));if(figure==2)lean=1.1*(abs(fract(r/8.+.25*N(vec2(y*.02,r*.05)))-.5)*4.-1.);
 if(figure==3){lean=(N(vec2(T,y)*.5)-.5)*.3;vec2 g=vec2(T,y)/11.;ivec2 i=ivec2(floor(g));for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){ivec2 q=i+ivec2(a,b);if(H(q.x,q.y)<.55){vec2 c=(vec2(q)+.5+.7*(vec2(H(q.x,q.y+90),H(q.x+90,q.y))-.5))*11.;vec2 v=(vec2(T,y)-c)*vec2(1,.8);lean+=(v.y+.5*v.x)*1.25*exp(-dot(v,v)/2.6);}}}
 col*=1.+.17*lean*(1.-stain*.6);return col;}
void main(){vec3 sum=vec3(0);vec3 R=vec3(cos(yaw),0,-sin(yaw)),F=vec3(cos(pit)*sin(yaw),sin(pit),cos(pit)*cos(yaw)),U=cross(F,R);float n=float(aa);
 for(int j=0;j<aa;j++)for(int i=0;i<aa;i++){vec2 s=gl_FragCoord.xy+(vec2(i,j)+.5)/n-.5-res*.5;vec3 c=bg;
  if(flat_>0){float mm=S/res.x;vec3 p=flat_==1?vec3(s.x*mm,s.y*mm,-3.):vec3(-4.13,s.y*mm,s.x*mm-20.);c=wood(p,flat_,mm/n*1.2);}
  else{vec3 q=R*s.x/k+U*s.y/k+F*3.;vec3 t0=(vec3(.5)-q)/(-F);float t=max(t0.x,max(t0.y,t0.z));vec3 h=q-F*t;if(all(lessThan(abs(h),vec3(.5002)))){int f=t==t0.y?0:t==t0.z?1:2;vec3 p=(h-.5)*S;float cs=f==0?F.y:f==1?F.z:F.x;float fp=S/k/n*mix(1.,1./max(cs,.25),.45);c=wood(p,f,fp);c*=f==0?1.03:f==1?mix(.93,.97,stain):mix(.80,.90,stain);
    vec3 e=.5-h;float ed_=f==0?min(e.x,e.z):f==1?min(e.x,e.y):min(e.y,e.z);c=mix(c,mix(c*1.25,vec3(1),.25),smoothstep(2.2/k,.6/k,ed_)*.55);}}
  sum+=c;}
 o=vec4(sum/n/n,1);}`;
const cb=$('view');let gl=null,un={};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function setupGL(){gl=cb.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)return false;const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);gl.useProgram(p);const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;un[a]=gl.getUniformLocation(p,a)}gl.bindVertexArray(gl.createVertexArray());return true}
const u1=(k,v)=>un[k]&&gl.uniform1f(un[k],v),ui=(k,v)=>un[k]&&gl.uniform1i(un[k],v),u3=(k,v)=>un[k]&&gl.uniform3f(un[k],...v);
function setWood(s,stain){const h=s.h||{},q=s.s||{};u3('early',rgb(s.c[0]));u3('late_',rgb(s.c[1]));u1('stain',stain);u1('ring',s.ring);u1('soft',s.s?1:0);u1('fw',q.fw||.035);u1('tr',q.tr||1);u1('resin',q.res||0);
  for(const[k,v]of[['er',h.er],['ed',h.ed],['sp',h.sp||.2],['d0',h.d0],['d1',h.d1],['mul',h.m],['flame',h.flame],['tyl',h.ty],['halo',h.halo],['line',h.line],['ribbon',h.ribbon],['crowd',h.crowd]])u1(k,v||0);u3('ray',h.rays||[7,.02,.4]);u3('big',h.big||[0,0,1])}
