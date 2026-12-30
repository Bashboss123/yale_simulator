// Crash damage. Every hard knock leaves a dent where it landed, and the knocks add
// up: lamps go out, glass cracks, the hood folds, a bumper sags and the engine smokes.
// Bodies are shared between cars, so a damaged car gets its own bent copy, made once
// after each hit and then placed like any other.
const hurtCars=new Set(),crashBits=[];
const lampDead=[.06,.062,.07],crackColor=[.74,.8,.83],bareMetal=[.66,.67,.68];
const chaos=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const hurtTotal=D=>D.front+D.rear+D.left+D.right;
// r and f: where on the car, right and forward of its middle. nr and nf: which way that
// side faces. speed: how fast the two came together. sharp: a pole or a trunk.
function markCar(c,r,f,nr,nf,speed,sharp=false){
 if(!c||c.motor||c.next||!(speed>3))return;
 const D=c.dmg||={front:0,rear:0,left:0,right:0,hits:[],lamps:[0,0,0,0],seed:((c.id||0)*7.31+3.7)%97,at:-9,last:0,mesh:new Map(),smoke:0};
 // One crash can touch for several frames. Only the first or a harder blow counts.
 if(time-D.at<.3&&time>=D.at&&speed<D.last*1.35)return;
 const q=carStyle(c),l=Math.hypot(nr,nf)||1;nr/=l;nf/=l;
 r=clamp(r,-.9,.9);f=clamp(f,.1-q.rear,q.front-.1);
 const end=Math.abs(nf)>Math.abs(nr),power=clamp((speed-2)/22,.045,1),k=power*(end?.46:.2)*(sharp?1.2:1);
 if(end)f=nf>0?q.front-.05:.05-q.rear;else r=nr>0?.9:-.9;
 D.at=time;D.last=speed;
 const zone=end?nf>0?'front':'rear':nr>0?'right':'left';
 D[zone]=Math.min(1.25,D[zone]+power*1.1);
 const near=D.hits.find(h=>h.end===end&&Math.hypot(h.r-r,h.f-f)<.5);
 if(near){near.k=Math.min(end?.6:.24,near.k+k*.7);near.r=(near.r+r)/2;near.f=(near.f+f)/2}
 else{
  if(D.hits.length>7)D.hits.shift();
  D.hits.push({r,f,nr,nf,end,k,wide:sharp?.62:end?1.15:.95,n:D.seed+D.hits.length*5.3+f})
 }
 if(end)for(const s of [0,1]){
  const gap=Math.abs(r-(s?.6:-.6)),i=(nf>0?0:2)+s;
  if(k>.05+gap*.2)D.lamps[i]=1
 }
 D.mesh.clear();hurtCars.add(c);
 scatterBits(c,r,f,nr,nf,speed,end);
 return D
}
// Two vehicles met along the normal n. Mark both where their faces overlap.
function bruise(c,o,{nx,nz,closing},scale=1){
 const wide=k=>k.motor?.35:k.next?1.22:.91,away=k=>Math.abs(Math.sin(k.a)*nx-Math.cos(k.a)*nz),level=k=>Math.abs(Math.cos(k.a)*nx+Math.sin(k.a)*nz);
 const span=k=>wide(k)*away(k)+halfLength(k)*level(k),deep=halfLength(c)*away(c)+wide(c)*level(c);
 const off=(o.z-c.z)*nx-(o.x-c.x)*nz,a=span(c),b=span(o),arm=(Math.max(-a,off-b)+Math.min(a,off+b))/2;
 const x=c.x+nx*deep-nz*arm,z=c.z+nz*deep+nx*arm;
 for(const [k,s] of [[c,1],[o,-1]]){
  const S=Math.sin(k.a),C=Math.cos(k.a),u=x-k.x,v=z-k.z;
  markCar(k,u*C+v*S,u*S-v*C,s*(nx*C+nz*S),s*(nx*S-nz*C),closing*scale)
 }
}
// A car ran into something fixed at x, z, or along dx, dz when there is no one spot.
function markAt(c,x,z,speed,sharp){
 const S=Math.sin(c.a),C=Math.cos(c.a),u=x-c.x,v=z-c.z,r=u*C+v*S,f=u*S-v*C;
 const end=Math.abs(f)>1.5&&Math.abs(r)<1.25;
 markCar(c,r,f,end?0:Math.sign(r)||1,end?Math.sign(f):0,speed,sharp)
}
const lampsLeft=c=>c?.dmg?1-.5*(c.dmg.lamps[0]+c.dmg.lamps[1]):1;
// A battered engine gives up a fifth of its top speed.
const engineLeft=c=>c?.dmg?1-.2*easeAt(c.dmg.front+.35*hurtTotal(c.dmg),.75,1.7):1;
function repairCar(c){if(c)delete c.dmg;hurtCars.delete(c)}
// Where a point of the body ends up.
function dentPoint(D,q,g,r,h,f,out){
 const wheel=Math.abs(Math.abs(f)-q.axle),side=Math.abs(r);
 out[0]=r;out[1]=h;out[2]=f;
 if(side>.6&&side<.907&&wheel*wheel+(h-g.axleY)**2<(q.tire*1.03)**2)return 0;
 let x=0,y=0,z=0;
 const high=h>g.deck+.04?.35:1;
 for(const p of D.hits){
  const a=(r-p.r)/p.wide,b=(f-p.f)/(p.end?.95:p.wide),e=(h-.55)/1.5,d=a*a+b*b+e*e;
  if(d>=1)continue;
  const w=(1-d)*(1-d),fold=1+.42*Math.sin(r*11+p.n)*Math.sin(h*13+p.n*1.7+f*5);
  const push=p.k*w*high*fold;
  x-=p.nr*push;z-=p.nf*push;y+=p.k*w*high*.16*Math.sin(f*15+r*7+p.n)
 }
 // The hood or trunk lid folds up in the middle as its end is pushed back.
 const ahead=f>g.cowl-.04,behind=f<g.tail+.02&&!q.bed;
 if((ahead?D.front>.28:behind&&D.rear>.4)&&side<.84&&h>g.hood(f)-.05&&h<g.deck+.1){
  const t=ahead?(f-g.cowl+.04)/(g.F-g.cowl-.1):(g.tail-f)/Math.max(.2,g.tail-g.B-.1),k=ahead?D.front-.2:(D.rear-.3)*.5;
  if(t>0&&t<1)y+=.2*k*Math.sin(PI*Math.pow(t,.8))*(1-.4*r*r)*(1+.25*Math.sin(r*6+D.seed))
 }
 // One end of the bumper comes loose.
 const tip=f>0?f-g.F+.24:g.B+.24-f,loose=f>0?D.front:D.rear;
 if(tip>0&&h<.46&&loose>.5){
  const s=chaos(D.seed,f>0?1:2)>.5?1:-1,k=(loose-.35)*Math.max(0,.35+s*r)*(1-h/.5);
  y-=.17*k;z+=(f>0?1:-1)*.1*k
 }
 // Metal stops at the tires and the seats.
 const stop=q.axle+q.tire*1.04;
 if(f>stop)z=Math.max(z,stop-f);else if(f<-stop)z=Math.min(z,-stop-f);else z=clamp(z,-.12,.12);
 const give=wheel<g.arch+.05&&h<g.axleY+g.arch?.025:.17;x=clamp(x,-give,give);
 out[0]=r+x;out[1]=Math.max(Math.min(h,.045),h+y);out[2]=f+z;
 return Math.hypot(x,y,z)
}
function bendMesh(c,m,fine){
 const D=c.dmg,q=carStyle(c),g=carShape(q),out=new Float32Array(m),p=[0,0,0],dead=packColor(lampDead),glass=packColor(carGlass),moved=[0,0,0];
 for(let i=0;i<m.length;i+=27){
  let far=0;
  const lampAt=Math.abs(m[i+5]-lens)<.05;
  for(let k=0;k<3;k++){
   const j=i+k*9;moved[k]=dentPoint(D,q,g,m[j],m[j+1],m[j+2],p);far=Math.max(far,moved[k]);
   out[j]=p[0];out[j+1]=p[1];out[j+2]=p[2]
  }
  if(lampAt&&D.lamps[(m[i+2]>0?0:2)+(m[i]>0?1:0)])for(let k=0;k<3;k++){out[i+k*9+3]=dead;out[i+k*9+5]=matte}
  if(far<.012)continue;
  // Bent metal catches the light in facets.
  const ax=out[i+9]-out[i],ay=out[i+10]-out[i+1],az=out[i+11]-out[i+2],bx=out[i+18]-out[i],by=out[i+19]-out[i+1],bz=out[i+20]-out[i+2];
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z);if(l<1e-7)continue;
  const s=(x*m[i+6]+y*m[i+7]+z*m[i+8]<0?-1:1)/l;x*=s;y*=s;z*=s;
  for(let k=0;k<3;k++){
   const j=i+k*9+6,t=Math.min(.85,moved[k]*8),u=out[j]*(1-t)+x*t,v=out[j+1]*(1-t)+y*t,w=out[j+2]*(1-t)+z*t,n=Math.hypot(u,v,w)||1;
   out[j]=u/n;out[j+1]=v/n;out[j+2]=w/n
  }
 }
 if(!fine)return out;
 const extra=crashMarks(D,g,out,glass);
 const all=new Float32Array(out.length+extra.length);all.set(out);all.set(extra,out.length);
 return all
}
// Cracks and scratches are drawn on the bent surface: look along one axis and keep the
// outermost piece of glass or paint at each point of the line.
function crashMarks(D,g,m,glass){
 const kept=batch;batch=[];
 const panes=[],metal=[];
 for(let i=0;i<m.length;i+=27)if(m[i+5]===clear&&m[i+3]===glass&&Math.max(m[i+1],m[i+10],m[i+19])>g.deck+.06)panes.push(i);else if(m[i+3]===paintSlot)metal.push(i);
 // axis 2 looks along the car, axis 0 across it.
 const touch=(list,axis,sign,u,h)=>{
  const o=axis?0:2;let best=null;
  for(const i of list){
   const a=m[i+o],b=m[i+1],p=m[i+9+o]-a,q=m[i+10]-b,r=m[i+18+o]-a,s=m[i+19]-b,det=p*s-q*r;
   if(Math.abs(det)<1e-7)continue;
   const x=u-a,y=h-b,v=(x*s-y*r)/det,w=(p*y-q*x)/det;
   if(v<0||w<0||v+w>1)continue;
   const e=m[i+axis]*(1-v-w)+m[i+9+axis]*v+m[i+18+axis]*w;
   if(best===null||e*sign>best*sign)best=e
  }
  return best===null||best*sign<0?null:axis?[u,h,best+sign*.007]:[best+sign*.007,h,u]
 };
 const line=(list,axis,sign,pts,w,color)=>{
  let last=null;
  for(let k=1;k<pts.length;k++){
   const [a,b]=pts[k-1],[c,d]=pts[k],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.09)),l=Math.hypot(c-a,d-b)||1,x=-(d-b)/l*w,y=(c-a)/l*w;
   for(let i=k===1?0:1;i<=n;i++){
    const t=i/n,p=touch(list,axis,sign,a+(c-a)*t,b+(d-b)*t);
    if(p&&last&&Math.abs(p[axis]-last[axis])<.14){
     const o=axis?0:2,e=(q,s)=>{const v=[...q];v[o]+=s*x;v[1]+=s*y;return v};
     flatPanel(e(last,-1),e(last,1),e(p,1),e(p,-1),color)
    }
    last=p
   }
  }
 };
 let n=D.seed;const rnd=()=>chaos(n+=1.37);
 // A star of cracks around the point where the glass gave way.
 const star=(axis,sign,u,h,reach)=>{
  const count=8+Math.floor(rnd()*3),turn=rnd()*PI,arms=[];
  for(let i=0;i<count;i++){
   const a=turn+(i+.5*(rnd()-.5))*2*PI/count,l=reach*(.45+.75*rnd()),pts=[[u,h]];
   for(let k=1;k<=3;k++){const b=a+(rnd()-.5)*.35;pts.push([u+Math.cos(b)*l*k/3,h+Math.sin(b)*l*k/3*.62])}
   arms.push(pts);line(panes,axis,sign,pts,.0045,crackColor)
  }
  for(const k of [1,2])for(let i=0;i<count;i++)if(rnd()>.28*k)line(panes,axis,sign,[arms[i][k],arms[(i+1)%count][k]],.0035,crackColor)
 };
 const T=g.top-g.deck,ends=[['front',2,1],['rear',2,-1]];
 for(const [zone,axis,sign] of ends){
  const v=D[zone],hit=D.hits.find(h=>h.end&&h.nf*sign>0);
  if(v>.34)star(axis,sign,clamp((hit?.r||0)*.55,-.42,.42),g.deck+T*.5,.3+.3*v);
  if(v>.8)star(axis,sign,clamp(-(hit?.r||0)*.5-.24+.48*rnd(),-.45,.45),g.deck+T*.62,.45)
 }
 for(const [zone,sign] of [['left',-1],['right',1]]){
  const v=D[zone],hit=D.hits.find(h=>!h.end&&h.nr*sign>0);
  if(v>.34)star(0,sign,clamp(hit?.f||0,g.back+.35,g.roof-.05),g.deck+T*.45,.22+.2*v)
 }
 // Paint scraped off along the direction of the blow.
 for(const p of D.hits){
  const count=3+Math.round(p.k*(p.end?10:22));
  for(let i=0;i<count;i++){
   const color=rnd()>.35?bareMetal:lampDead,w=.003+.006*rnd();
   if(p.end){const r=p.r+(rnd()-.5)*1.1,h=g.sill+.2+rnd()*.42;line(metal,2,p.nf>0?1:-1,[[r,h],[r+(rnd()-.5)*.35,h+(rnd()-.5)*.09]],w,color)}
   else{const f=p.f+(rnd()-.5)*.9,h=g.sill+.16+rnd()*(g.deck-g.sill-.24),l=.18+.55*rnd();line(metal,0,p.nr>0?1:-1,[[f-l/2,h],[f+l/2,h+(rnd()-.5)*.06]],w,color)}
  }
 }
 const made=batch;batch=kept;return made
}
// The bent copy that stands in for the shared body.
function hurtMesh(c,m,key,fine){
 const D=c.dmg;let own=D.mesh.get(key);
 if(!own){own=bendMesh(c,m,fine);own.wheels=m.wheels;D.mesh.set(key,own)}
 return own
}
// Glass, paint chips and sparks fly off and stay on the road for a while.
function scatterBits(c,r,f,nr,nf,speed,glassy){
 const S=Math.sin(c.a),C=Math.cos(c.a),x=c.x+r*C+f*S,z=c.z+r*S-f*C;
 if(Math.hypot(x-cam[0],z-cam[2])>90)return;
 const ox=nr*C+nf*S,oz=nr*S-nf*C,n=Math.min(16,3+Math.round(speed*.6)),y=ground(x,z);
 for(let i=0;i<n+6;i++){
  const spark=i>=n,a=(Math.random()-.5)*2.6,go=(.6+Math.random())*(spark?3.4:1.1+speed*.09),u=Math.cos(a),v=Math.sin(a);
  crashBits.push({x,y:y+.4+.35*Math.random(),z,vx:(ox*u-oz*v)*go,vz:(oz*u+ox*v)*go,up:1+2.4*Math.random(),age:0,life:spark?.32+.25*Math.random():16+8*Math.random(),
   size:spark?.02:.025+.05*Math.random(),spark,turn:Math.random()*6.3,color:spark?[2,1.25,.42]:glassy&&i%3?[.62,.72,.76]:i%4===3?[.08,.08,.09]:c.paint||[.5,.5,.5]})
 }
 if(crashBits.length>110)crashBits.splice(0,crashBits.length-110)
}
let mendClock=0;
function stepDamage(dt){
 for(let i=crashBits.length-1;i>=0;i--){
  const p=crashBits[i];p.age+=dt;
  if(p.age>p.life){crashBits.splice(i,1);continue}
  if(p.rest)continue;
  p.up-=11*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.up*dt;p.turn+=dt*9;
  const low=ground(p.x,p.z)+.02;
  if(p.y<low){p.y=low;p.up=p.up<-1.6?-.28*p.up:0;p.vx*=.45;p.vz*=.45;if(!p.up)p.rest=true}
 }
 // Cars left far behind come back from the body shop.
 mendClock+=dt;if(mendClock<2)return;mendClock=0;
 for(const c of hurtCars){
  if(c===driving||c===circuit?.me)continue;
  if(!c.dmg||time-c.dmg.at>45&&Math.hypot(c.x-player.x,c.z-player.z)>170)repairCar(c)
 }
 if(hurtCars.size>36)for(const c of hurtCars){if(hurtCars.size<=36)break;if(c!==driving&&c!==circuit?.me&&Math.hypot(c.x-player.x,c.z-player.z)>90)repairCar(c)}
}
function drawDamage(){
 smokeCount=0;
 for(const p of crashBits){
  if(Math.hypot(p.x-cam[0],p.z-cam[2])>45)continue;
  const s=p.size*Math.min(1,(p.life-p.age)*(p.spark?6:1)),a=p.turn,u=Math.cos(a)*s,v=Math.sin(a)*s,h=p.rest?0:Math.sin(a*1.7)*s,k=p.spark?1.8:1;
  flatPanel([p.x-u,p.y+h,p.z-v],[p.x+v,p.y,p.z-u],[p.x+u*k,p.y-h,p.z+v*k],[p.x-v*.6,p.y+h*.3,p.z+u*.6],p.color,p.spark?lens:p.color[2]>.7?clear:matte)
 }
 for(const c of hurtCars){
  const D=c.dmg;if(!D||c.wreck||c===driving&&menu==='custom'||D.front<.68&&hurtTotal(D)<1.9)continue;
  const d=Math.hypot(c.x-cam[0],c.z-cam[2]);
  if(d>70||(c.x-cam[0])*dir[0]+(c.z-cam[2])*dir[2]<-4)continue;
  const q=carStyle(c),S=Math.sin(c.a),C=Math.cos(c.a),bad=easeAt(D.front,.65,1.2),y=ground(c.x,c.z)+q.low+.02,n=d<35?12:6,dark=.8-.3*bad,f=(q.cowl+q.front)/2-.1;
  const vx=S*(c.s||0),vz=-C*(c.s||0);
  for(let i=0;i<n;i++){
   const t=(time*.42+i/n)%1,w=chaos(i,D.seed)-.5,rise=t*(2+.8*bad),lag=Math.min(3.4,t*1.6)*.55;
   const x=c.x+S*f+C*w*.7+w*t*.9-vx*lag*.24+.35*t*t,z=c.z-C*f+S*w*.7-vz*lag*.24+.3*t*Math.sin(i*2.1+D.seed),r=.34+(.95+.4*bad)*t;
   smokePuff(x,y+rise,z,r,(.55+.33*bad)*Math.min(1,t*7)*(1-t)**.8*(c===driving?.8:1),dark,chaos(i,D.seed+Math.floor(time*.42+i/n))*6.28+t)
  }
 }
}
// Smoke is a handful of soft cards that face the camera, blended over the finished scene.
const smokeCards=new Float32Array(96*8);
let smokeCount=0,smokeKit=null;
function smokePuff(x,y,z,r,thick,shade,turn){
 if(smokeCount<96)smokeCards.set([x,y,z,r,thick,shade,turn,0],8*smokeCount++)
}
function drawSmoke(){
 const n=smokeCount;smokeCount=0;if(!n)return;
 if(!smokeKit){
  const p=program(`#version 300 es
precision highp float;
layout(location=0) in vec4 spot;layout(location=1) in vec4 look;
uniform vec3 dir,side,up,cam;uniform vec2 screen;out vec2 at;out vec3 puff;
void main(){
 int k=gl_VertexID%6;vec2 c=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.);at=c;puff=look.xyz;
 vec3 v=spot.xyz-cam+(side*c.x+up*c.y)*spot.w;float d=dot(dir,v);
 gl_Position=vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,${clipRange?nearEdge:'(log2(1.+max(0.,d))/6.-1.)*d'},d);
}`,`#version 300 es
precision highp float;
uniform float night;in vec2 at;in vec3 puff;out vec4 color;
float rough(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1.,0.),vec2(12.99,78.23)),dot(i+vec2(0.,1.),vec2(12.99,78.23)),dot(i+1.,vec2(12.99,78.23))))*43758.55);
 return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){
 float c=cos(puff.z),s=sin(puff.z);vec2 q=mat2(c,s,-s,c)*at;
 float n=rough(q*2.3+puff.z*7.)*.65+rough(q*5.1-puff.z*3.)*.35,r=length(at)+.42*(n-.5);
 float a=puff.x*(1.-smoothstep(.12,1.,r))*step(length(at),1.);if(a<.004)discard;
 color=vec4(vec3(puff.y*(.82+.3*n+.12*at.y))*mix(1.,.16,night),a);
}`),vao=gl.createVertexArray(),buffer=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,smokeCards.byteLength,gl.DYNAMIC_DRAW);
  for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);gl.vertexAttribDivisor(i,1)}
  smokeKit={p,vao,buffer}
 }
 const u=k=>worldLocation(smokeKit.p,k);
 gl.useProgram(smokeKit.p);for(const [k,v] of Object.entries({side,up,dir,cam}))gl.uniform3fv(u(k),v);
 gl.uniform2f(u('screen'),1/(aspect*fov),1/fov);gl.uniform1f(u('night'),campusSky.night);
 gl.bindVertexArray(smokeKit.vao);gl.bindBuffer(gl.ARRAY_BUFFER,smokeKit.buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,smokeCards,0,n*8);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
 gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);frameMetrics.calls++;frameMetrics.triangles+=2*n;
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
