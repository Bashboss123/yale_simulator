// Life on the lawns and paths: friends talking, students reading in the sun, a game
// of frisbee, joggers, dog walkers and a campus tour. Every scene follows the clock,
// so people carry on while nobody is watching.
let lifeGroup=null;
const lifeFalls=new Set();
function drawLifeFall(q){
 const h=q.hit,start=batch.length,y=ground(q.x,q.z),wait=h.rest?h.age-h.rest:0;
 const lift=Math.max(0,h.y-y)-.69*Math.abs(Math.sin(h.angle))*(h.bounced?1:.22);
 person(q.x,q.z,q.face,time*8,false,...lifeLook(q.seed),wait>2.2,lift,false,{woman:q.seed%2?1+q.seed%3:0,spread:wait>2.2?0:.74});
 if(h.angle)rotateFall(start,q.x,y+.91+lift,q.z,h.dx,h.dz,h.angle)
}
const lifeScenes=[],lifePeople=[];
let lifeQueue=[];
const lifeLook=n=>[colors[(n*3+1)%colors.length],skins[(n*5+n%3)%skins.length],hairs[(n*7+(n>>1))%hairs.length]];
// The nearest open patch of grass, away from paths, trees and walls.
function lawnSpot(x,z,room=2.2,reach=16){
 const paths=pathNodes.filter(n=>Math.abs(n.x-x)<reach+room+2&&Math.abs(n.z-z)<reach+room+2),near=trees.filter(t=>Math.hypot(t[0]-x,t[1]-z)<reach+room+3);
 for(let r=0;r<=reach;r+=.9)for(let k=0,n=r?Math.ceil(r*4):1;k<n;k++){
  const a=2*PI*k/n,X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
  if(paths.some(p=>Math.hypot(p.x-X,p.z-Z)<room+1.2)||near.some(t=>Math.hypot(t[0]-X,t[1]-Z)<1.1+room*.6))continue;
  let open=true;for(let j=0;j<8&&open;j++)for(const q of [.5,1])if(heightAt(X+q*room*Math.cos(j*PI/4),Z+q*room*Math.sin(j*PI/4)))open=false;
  if(open&&Math.abs(ground(X+room,Z)-ground(X-room,Z))<.5*room)return [X,Z]
 }
 return null
}
// The nearest stretch of path with room for a few people to stand.
function pavedSpot(x,z,room=1.5){
 const list=pathNodes.map(n=>[(n.x-x)**2+(n.z-z)**2,n]).filter(q=>q[0]<484).sort((a,b)=>a[0]-b[0]);
 for(const [,n] of list){
  let open=true;for(let j=0;j<8&&open;j++)for(const q of [.5,1])if(heightAt(n.x+q*room*Math.cos(j*PI/4),n.z+q*room*Math.sin(j*PI/4)))open=false;
  if(open)return [n.x,n.z]
 }
 return null
}
// Open ground beside a path for a group that stands in a ring, clear of whoever walks by.
function besidePath(x,z,ring){
 const list=pathNodes.map(n=>[(n.x-x)**2+(n.z-z)**2,n]).filter(q=>q[0]<784).sort((a,b)=>a[0]-b[0]).slice(0,40);
 const legs=[];for(const n of pathNodes)if(Math.hypot(n.x-x,n.z-z)<48)for(const m of n.adj)if(n.x<m.x||n.x===m.x&&n.z<m.z)legs.push([n,m]);
 const off=(X,Z)=>{let d=99;for(const [a,b] of legs){const u=b.x-a.x,v=b.z-a.z,t=clamp(((X-a.x)*u+(Z-a.z)*v)/(u*u+v*v||1),0,1);d=Math.min(d,Math.hypot(a.x+u*t-X,a.z+v*t-Z))}return d};
 for(const [,n] of list)for(const r of [ring+1.3,ring+1.9,ring+2.6])for(let k=0;k<16;k++){
  const b=k*PI/8,X=n.x+r*Math.cos(b),Z=n.z+r*Math.sin(b);
  if(off(X,Z)<ring+1.05||streetGap(X,Z)<ring+.8||trees.some(t=>Math.hypot(t[0]-X,t[1]-Z)<ring+.6))continue;
  let open=true;for(let j=0;j<16&&open;j++)for(const q of [.4,.8,1.05,1.25]){const u=X+q*ring*Math.cos(j*PI/8),v=Z+q*ring*Math.sin(j*PI/8);if(footSolid(u,v)||heightAt(u,v)||Math.abs(ground(u,v)-ground(X,Z))>.3)open=false}
  if(open)return [X,Z,Math.atan2(n.x-X,Z-n.z)]
 }
 return null
}
// A walk along the paths through several places and back, with distances.
function lifeRoute(places){
 const nearest=([x,z])=>pathNodes.reduce((a,b)=>(a.x-x)**2+(a.z-z)**2<(b.x-x)**2+(b.z-z)**2?a:b),nodes=places.map(nearest),points=[],stops=[];
 nodes.forEach((n,i)=>{
  stops.push(points.length);points.push([n.x,n.z]);
  for(const q of itinerary(n,nodes[(i+1)%nodes.length]).reverse().slice(0,-1))points.push([q.x,q.z])
 });
 points.push(points[0].slice());
 // Rounded corners read better than turning on the spot.
 const soft=turnLoops(footLoop(points.map((p,i)=>i&&i<points.length-1?[0,1].map(k=>(points[i-1][k]+2*p[k]+points[i+1][k])/4):p))),length=[0];
 for(let i=1;i<soft.length;i++)length.push(length[i-1]+Math.hypot(soft[i][0]-soft[i-1][0],soft[i][1]-soft[i-1][1]));
 let from=0;const marks=nodes.map(n=>{
  let best=from,d=Infinity;for(let i=from;i<soft.length;i++){const e=Math.hypot(soft[i][0]-n.x,soft[i][1]-n.z);if(e<d-.01){d=e;best=i}if(d<1.2&&e>14)break}
  from=best;return length[best]
 });
 return {points:soft,length,total:length[length.length-1],stops:marks}
}
// Where a walk turns back on itself, go around in a small loop instead of on the spot.
function turnLoops(points){
 // The last point repeats the first. Turn there once, then close the walk again.
 const out=[],closed=points.length>3&&dist(points[0],points.at(-1))<.05;if(closed)points=points.slice(0,-1);
 points.forEach((p,i)=>{
  const a=out.at(-1)||points.at(-1),b=points[(i+1)%points.length];let c=b;if(c===p||dist(c,p)<.05)c=points[(i+2)%points.length];
  const u=p[0]-a[0],v=p[1]-a[1],L=Math.hypot(u,v),U=c[0]-p[0],V=c[1]-p[1],M=Math.hypot(U,V);
  if(L>.05&&M>.05&&(u*U+v*V)/L/M<-.6){
   const s=u/L,k=v/L;
   for(const r of [1.25,.85,.5])for(const side of [1,-1]){
    const loop=[[0,.8],[.75,.95],[1.45,.7],[1.75,0],[1.45,-.7],[.75,-.95],[0,-.8]].map(([f,q])=>[p[0]+(s*f-k*q*side)*r,p[1]+(k*f+s*q*side)*r]);
    if(loop.every(q=>footFree(...q,.2))||r===.5&&side<0){out.push(...loop);return}
   }
  }
  out.push(p)
 });
 if(closed)out.push([...out[0]]);return out
}
function routeAt(r,s){
 s=((s%r.total)+r.total)%r.total;
 let a=0,b=r.length.length-1;while(b-a>1){const m=a+b>>1;if(r.length[m]<=s)a=m;else b=m}
 const k=(s-r.length[a])/Math.max(.001,r.length[b]-r.length[a]),p=r.points[a],q=r.points[b];
 return [blend(p[0],q[0],k),blend(p[1],q[1],k)]
}
function routeStep(r,s,side=0){
 const p=routeAt(r,s-.6),q=routeAt(r,s+.6),a=Math.atan2(q[0]-p[0],p[1]-q[1]),[x,z]=routeAt(r,s);
 return [x+side*Math.cos(a),z+side*Math.sin(a),a]
}
function buildLife(){
 lifeFalls.clear();lifeScenes.length=0;lifePeople.length=0;lifeQueue=[];
 if(!campusActive||pathNodes.length<3)return;
 const add=scene=>{if(scene)lifeScenes.push(scene)},later=make=>lifeQueue.push(()=>add(make()));
 const chat=(x,z,n,seed)=>later(()=>{const p=besidePath(x,z,.7+.1*n)||pavedSpot(x,z);return p&&{kind:'chat',x:p[0],z:p[1],n,seed,reach:70}});
 const lawn=(kind,x,z,seed,o={})=>later(()=>{const p=lawnSpot(x,z,o.room||1.7);if(p&&kind!=='disc')flattenTurf(...p,kind==='picnic'?1.3:.3);return p&&{kind,x:p[0],z:p[1],seed,reach:80,...o}});
 // Cross Campus, Old Campus, Beinecke Plaza and Science Hill.
 chat(94,73,3,4);chat(63,248,4,11);chat(163,-12,3,19);chat(27,226,2,23);chat(136,-18,2,31);chat(431,-610,3,37);chat(180,-22,4,41);
 lawn('picnic',101,42,5,{n:3,room:2.2});lawn('read',113,55,8);lawn('laptop',97,57,13);lawn('lie',119,46,15);
 lawn('read',30,277,17);lawn('picnic',52,215,21,{n:4,room:2.2});lawn('laptop',2,262,26);lawn('lie',22,205,28);lawn('read',470,-590,33);lawn('laptop',455,-585,36);
 lawn('disc',34,258,44,{n:3,room:6,reach:95});lawn('disc',400,-585,52,{n:2,room:6,reach:95});
 // Sterling's courtyard.
 if(naveFrame)for(const [kind,u,d,seed] of [['read',18.0,23.2,19],['laptop',25.6,12.6,29],['lie',30.6,20.6,47]]){const [x,z]=naveXY(u,d);flattenTurf(x,z,.3);add({kind,x,z,seed,reach:30})}
 later(()=>({kind:'photo',x:clearPoint(-14,206)[0],z:clearPoint(-14,206)[1],seed:61,reach:60,at:[-48,189]}));
 later(()=>{const [x,z]=clearPoint(roseCenter[0]+7,roseCenter[1]+5);return {kind:'photo',x,z,seed:64,reach:60,at:roseCenter}});
 const loop=(kind,places,speed,seed,o={})=>later(()=>{const route=lifeRoute(places);return route.total>40&&{kind,route,speed,seed,reach:o.reach||90,...o}});
 loop('jog',[[115,60],[79,203],[60,300],[-10,240]],3.1,71);loop('jog',[[200,3],[168,-34],[105,-190],[300,-420]],2.9,74,{n:2});loop('jog',[[431,-623],[540,-725],[593,-511]],3.2,77);
 loop('dog',[[48,274],[79,203],[115,60]],1.15,81,{breed:0});loop('dog',[[180,363],[160,300],[230,330]],1.05,84,{breed:1});loop('dog',[[283,-589],[431,-623],[400,-520]],1.2,87,{breed:2});
 loop('scoot',[[300,-420],[105,-190],[168,-34],[200,3]],4.3,95);loop('scoot',[[60,300],[79,203],[115,60]],4.1,98);
 loop('cycle',[[540,-725],[431,-623],[400,-520]],5.2,102);loop('cycle',[[27,226],[115,60],[200,3],[79,203]],4.8,105);loop('cycle',[[230,330],[160,300],[60,300]],4.9,109);
 later(()=>{const p=besidePath(112,96,1.4)||pavedSpot(112,96,2);return p&&{kind:'busk',x:p[0],z:p[1],face:p[2],n:4,seed:113,reach:75}});
 lawn('rake',70,262,117,{room:2.4});lawn('rake',452,-600,121,{room:2.4});
 loop('tour',[[35,62],[153,-42],[79,203],[48,274],[0,215]],1.1,91,{n:7,sights:[[12,-18,30],[132,-54,14],[112,187,20],[24,248,4],[-48,189,55]]})
}
// Draw one person and remember where they are, for talking and for making way.
function lifePerson(seed,x,z,a,pose,cycle=0,moving=0,name='Student'){
 const woman=seed%2?1+seed%3:0,look=lifeLook(seed);
 if(inMatch()&&onPitch(x,z))return;
 const group=lifeGroup,people=group.members??=new Map();
 const q=people.get(seed)||{seed,group};people.set(seed,q);
 if(q.hit)return;
 Object.assign(q,{x,z,a,name,face:a});lifePeople.push(q);
 // Anyone close by glances over at the player.
 const dx=player.x-x,dz=player.z-z,d=Math.hypot(dx,dz);
 if(started&&d<3.4&&!pose.busy&&!first&&Math.sin(time*.7+seed)>-.2){
  let turn=Math.atan2(dx,-dz)-a;turn=Math.atan2(Math.sin(turn),Math.cos(turn));
  if(Math.abs(turn)<1.5)pose={...pose,gaze:turn,smile:true}
 }
 // Everybody looks round at a crash, and a good flip gets some applause.
 const e=d<45&&campusEvents.length&&recentEvent(x,z,26,2.6,'hit','crash','flip');
 if(e&&e.who!==q){
  let turn=Math.atan2(e.x-x,z-e.z)-a;turn=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-1.1,1.1);
  if(e.kind!=='flip')pose={...pose,gaze:turn,nod:0,talk:false,smile:false,face:'shock',...(moving||pose.ground?{}:{hands:[[-.1,1.38,.17],[.1,1.38,.17]]})};
  else if(d<14&&!moving&&!pose.ground){const k=.075+.075*Math.abs(Math.sin(time*9+seed));pose={...pose,gaze:turn,smile:true,hands:[[-k,1.22,.32],[k,1.22,.32]]}}
 }
 person(x,z,a,cycle,!!pose.bike,...look,moving,pose.lift||0,false,{easy:true,...pose,woman})
}
const lifePoint=(x,z,a,lift=0)=>{const s=Math.sin(a),c=Math.cos(a),y=ground(x,z)+lift;return (r,h,f)=>[x+r*c+f*s,y+h,z+r*s-f*c]};
function lifeBox(pt,a,r,h,f,w,d,t,col,id=13){const q=pt(r,h,f);cube(q[0],q[1],q[2],w,d,t,id,col,a)}
function lifeCup(pt,a,[r,h,f]){
 const ring=(y,R)=>Array.from({length:9},(_,i)=>pt(r+R*Math.cos(2*PI*i/9),h+y,f+R*Math.sin(2*PI*i/9)));
 smoothRows([ring(-.05,.028),ring(.05,.037),ring(.053,.04),ring(.064,.038),ring(.066,0)],[[.95,.93,.88],[.95,.93,.88],[.95,.93,.88],[.12,.12,.13],[.12,.12,.13]]);
 smoothRows([ring(-.025,.0325),ring(.025,.0365)],[.52,.33,.18])
}
// A backpack set down on the grass.
function lifeBag(pt,r,h,f,col){
 const ring=(y,w,d,o)=>Array.from({length:10},(_,i)=>{const b=2*PI*i/10,c=Math.cos(b),s=Math.sin(b);return pt(r+w*Math.sign(c)*Math.sqrt(Math.abs(c)),h+y,f+o+d*Math.sign(s)*Math.sqrt(Math.abs(s)))});
 smoothRows([ring(.01,.12,.08,0),ring(.05,.14,.1,0),ring(.25,.135,.09,-.03),ring(.36,.1,.06,-.06),ring(.39,0,0,-.07)],col);
 smoothRows([ring(.05,.1,.03,.1),ring(.18,.1,.03,.085),ring(.2,0,0,.07)],shade(col,.8))
}
const lifeDraw={
 // Somebody on a shared scooter, and somebody on a bicycle.
 scoot(s,t){
  t-=sceneManners(s,t*s.speed+s.seed*31,.35);const d=t*s.speed+s.seed*31,[x,z,a]=routeStep(s.route,d,.35+(s.aside||0));if(Math.hypot(x-cam[0],z-cam[2])>s.reach||s.members?.get(s.seed)?.hit)return;
  drawScooter({x,z,a});lifePerson(s.seed,x,z,a,{...scooterPose(),easy:false,busy:true,lift:scooterDeck,pack:true},0,0,'Scooter rider')
 },
 cycle(s,t){
  t-=sceneManners(s,t*s.speed+s.seed*31,.35);const d=t*s.speed+s.seed*31,[x,z,a]=routeStep(s.route,d,.35+(s.aside||0));if(Math.hypot(x-cam[0],z-cam[2])>s.reach||s.members?.get(s.seed)?.hit)return;
  lifePerson(s.seed,x,z,a,{bike:true,easy:false,busy:true,pack:true},d*1.7,0,'Cyclist')
 },
 // A guitarist, an open case and a few people who stopped to listen.
 busk(s,t){
  const a=s.face??=.6,pt=lifePoint(s.x,s.z,a),strum=Math.sin(t*9.2),lead=s.members?.get(s.seed)?.hit,wood=[.62,.33,.12],dark=[.12,.07,.05];
  lifePerson(s.seed,s.x,s.z,a,{busy:true,talk:t%26<17,nod:.08+.05*Math.sin(t*4.6),lean:.02*Math.sin(t*2.3),hands:[[-.42,1.13+.02*Math.sin(t*1.1),.24],[.12,1.0+.035*strum,.27]],pack:false},0,0,'Guitarist');
  if(!lead){
   // Outline of the body: a wide lower bout, a waist and a smaller upper bout.
   const form=[[.3,0],[.285,.1],[.22,.165],[.13,.17],[.055,.125],[0,.1],[-.06,.115],[-.13,.13],[-.19,.1],[-.215,0]],edge=[...form,...form.slice(1,-1).reverse().map(([r,h])=>[r,-h])];
   const shell=(k,f)=>edge.map(([r,h])=>pt(.04+(r-.04)*k,1.01+h*k,f)),disk=(q,f)=>Array.from({length:12},(_,i)=>pt(.0+q*Math.cos(i*PI/6),1.01+q*Math.sin(i*PI/6),f));
   smoothRows([shell(0,.16),shell(.97,.16),shell(1,.17),shell(1,.24),shell(.97,.25),shell(.9,.251),shell(0,.252)],[wood,wood,wood,shade(wood,.7),[.3,.15,.07],[.86,.6,.3],[.86,.6,.3]],matte);
   smoothRows([disk(.046,.2535),disk(0,.254)],dark);lifeBox(pt,a,.17,1.0,.255,.03,.012,.1,dark);
   lifeBox(pt,a,-.4,1.06,.22,.5,.03,.045,dark);lifeBox(pt,a,-.68,1.06,.22,.12,.03,.07,wood);
  }
  lifeBox(pt,a,0,.02,1.15,1.1,.42,.1,[.08,.08,.09]);lifeBox(pt,a,0,.115,1.15,1.0,.33,.012,[.5,.09,.12]);
  for(let i=0;i<7;i++)lifeBox(pt,a+i,.35*Math.sin(i*2.4),.128,1.15+.11*Math.cos(i*3.7),.07,.035,.006,i%3?[.45,.6,.42]:[.85,.7,.3]);
  for(let i=0;i<s.n;i++){
   const b=a+(i-(s.n-1)/2)*.46,r=2.5+.35*(i%2),x=s.x+r*Math.sin(b),z=s.z-r*Math.cos(b),clap=t%26>18&&t%26<22,k=.075+.075*Math.abs(Math.sin(t*8.5+i));
   if(!heightAt(x,z))lifePerson(s.seed+3+i*4,x,z,b+PI,{hands:clap?[[-k,1.2,.32],[k,1.2,.32]]:i===1?[[-.06,1.45,.37],[.07,1.45,.37]]:null,smile:true,lean:.03*Math.sin(t*2.3+i),nod:.05*Math.sin(t*4.6+i),pack:i%2===0},0,0,'Listener')
  }
 },
 // The grounds crew keeps up with the leaves.
 rake(s,t){
  // He works his way around the pile, always facing it.
  const walk=Math.floor(t/7),shift=ease(clamp((t%7)/1.7,0,1)),b=s.seed+(walk+shift)*1.1,a=b+PI,moving=shift>0&&shift<1,pull=moving?.4:.5+.5*Math.sin(t*2.6),x=s.x+1.45*Math.sin(b),z=s.z-1.45*Math.cos(b),pt=lifePoint(x,z,a);
  lifePerson(s.seed,x,z,a,{busy:true,nod:.33,lean:.1+.07*pull,hands:[[-.1,1.1,.3+.12*pull],[.16,.92,.42+.2*pull]],pack:false,look:{top:'jacket',tote:false,skirt:false}},t*5,moving?.8:0,'Grounds crew');
  if(s.members?.get(s.seed)?.hit)return;
  const top=pt(-.16,1.22,.2+.1*pull),tip=pt(.24,.04,.95+.38*pull),w=.012;
  for(const [u,v] of [[w,0],[0,w]])quad([top[0]-u,top[1]-v,top[2]-u],[top[0]+u,top[1]+v,top[2]+u],[tip[0]+u,tip[1]+v,tip[2]+u],[tip[0]-u,tip[1]-v,tip[2]-u],13,[.72,.55,.32]);
  lifeBox(pt,a,.24,.03,.97+.38*pull,.46,.05,.04,[.2,.42,.24]);
  const leaf=season===2?[[.72,.33,.08],[.8,.55,.12],[.55,.2,.08]]:[[.3,.42,.14],[.42,.47,.18],[.5,.44,.2]];
  for(let i=0;i<26;i++){const r=.42*Math.sqrt((i+.5)/26),b=i*2.4;lifeBox(lifePoint(s.x,s.z,s.seed),i,r*Math.cos(b),.02+.16*(1-r/.42),r*Math.sin(b),.11,.08,.02,leaf[i%3])}
 },
 // Friends in a circle. One talks with their hands while the others listen.
 chat(s,t){
  const speaker=Math.floor((t+s.seed)/5.2)%s.n,laugh=((t+s.seed*3)%19)<2.1,R=.52+.1*s.n;
  for(let i=0;i<s.n;i++){
   const b=2*PI*i/s.n+s.seed,x=s.x+R*Math.sin(b),z=s.z-R*Math.cos(b),a=b+PI+.12*Math.sin(t*.31+i*2),on=i===speaker&&!laugh,w=t*2.7+i;
   const j=speaker===i?(i+1+Math.floor(t/2.3)%Math.max(1,s.n-1))%s.n:speaker,c=2*PI*j/s.n+s.seed;
   let gaze=Math.atan2(s.x+R*Math.sin(c)-x,z-(s.z-R*Math.cos(c)))-a;gaze=Math.atan2(Math.sin(gaze),Math.cos(gaze));
   const kind=(i+s.seed)%4,hold=[.13,1.13+.02*Math.sin(t*.8+i),.27];
   const hands=on?[[-.2-.07*Math.sin(w*.7),1.08+.13*Math.abs(Math.sin(w)),.29+.05*Math.cos(w)],[.2+.08*Math.sin(w*.9),1.1+.15*Math.abs(Math.cos(w*.8)),.3]]
    :kind===0?[null,hold]:kind===1?[[.13,1.12,.2],[-.13,1.16,.23]]:kind===2?[null,[.17,1.31,.13]]:null;
   if(kind===0&&hands&&!s.members?.get(s.seed*7+i)?.hit)lifeCup(lifePoint(x,z,a),a,on?[hands[1][0],hands[1][1]+.06,hands[1][2]+.05]:[.13,hold[1]+.06,.33]);
   lifePerson(s.seed*7+i,x,z,a,{hands,gaze,talk:on,smile:laugh||kind===0,nod:laugh?-.1+.07*Math.sin(t*9+i):on?.03*Math.sin(w):.05+.06*Math.max(0,Math.sin(t*1.9+i*2)),lean:.014*Math.sin(t*.6+i*2),pack:kind===2})
  }
 },
 read(s,t){
  const a=s.seed*1.7,pt=lifePoint(s.x,s.z,a),turn=clamp((t%9)/.9,0,1),over=turn<1?Math.sin(PI*turn):0;
  lifePerson(s.seed,s.x,s.z,a,{ground:'cross',busy:true,hands:[[-.15,.42,.36],[blend(.15,-.1,over),.42+.07*over,.36]],nod:.42,lean:.13});
  const leaf=(k,lift,col)=>quad(pt(0,.37,.31),pt(0,.44,.46),pt(k*.16,.47+lift,.46),pt(k*.16,.4+lift,.31),13,col);
  for(const k of [-1,1]){leaf(k,-.01,[.14,.25,.42]);leaf(k,.003,[.95,.93,.87])}
  if(turn<1)leaf(Math.cos(PI*turn),.12*over,[1,.99,.95]);
  lifeBag(pt,.6,0,.08,[[.2,.24,.3],[.42,.2,.14],[.18,.28,.22]][s.seed%3])
 },
 laptop(s,t){
  const a=s.seed*2.3,pt=lifePoint(s.x,s.z,a),busy=t%13<9,tap=f=>busy?.014*Math.abs(Math.sin(t*f)):0;
  lifePerson(s.seed,s.x,s.z,a,{ground:'cross',busy,hands:busy?[[-.09,.33+tap(9.3),.36],[.09,.33+tap(11.1),.36]]:[[-.09,.33,.36],[.09,.72,.17]],nod:busy?.36:.12,lean:.12});
  lifeBox(pt,a,0,.27,.37,.34,.24,.018,[.7,.72,.75]);
  const w=.165;quad(pt(-w,.29,.49),pt(w,.29,.49),pt(w,.5,.57),pt(-w,.5,.57),13,[.62,.64,.67]);quad(pt(-w+.012,.3,.488),pt(w-.012,.3,.488),pt(w-.012,.49,.562),pt(-w+.012,.49,.562),13,[.8,.92,1.1]);
  lifeCup(pt,a,[.45,.05,.3])
 },
 // Flat on the back, looking at the sky.
 lie(s,t){
  const a=s.seed*1.3,start=batch.length,y=ground(s.x,s.z);
  lifePerson(s.seed,s.x,s.z,a,{busy:true,pack:false,look:{skirt:false,tote:false,top:'hoodie'},sleep:t%23>9,hands:[[-.2,1.02,.17],[.2,1.02,.17]],nod:-.05+.02*Math.sin(t*1.4)});
  rotateFall(start,s.x,y+.1,s.z,Math.sin(a),-Math.cos(a),-1.47);
  // The back rests on the grass. Hair and heels sink in a little.
  let low=Infinity;const v=rawBatch();
  for(let i=start;i<batch.length;i+=9){const up=(s.z-v[i+2])*-Math.cos(a)-(v[i]-s.x)*Math.sin(a);if(up>.85&&up<1.2)low=Math.min(low,v[i+1])}
  for(let i=start+1;i<batch.length;i+=9)v[i]+=y+.02-low;
  const pt=lifePoint(s.x,s.z,a);lifeBox(pt,a,0,0,-1.72,.4,.28,.12,[.5,.13,.12])
 },
 picnic(s,t){
  const R=1.3,n=12,cloth=[[.52,.09,.09],[.8,.77,.7]];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=k=>-R+2*R*k/n,q=(u,v)=>[s.x+u,ground(s.x+u,s.z+v)+.02,s.z+v];quad(q(p(i),p(j)),q(p(i+1),p(j)),q(p(i+1),p(j+1)),q(p(i),p(j+1)),13,(i+j)%2?cloth[0]:cloth[1])}
  const speaker=Math.floor((t+s.seed)/4.7)%s.n;
  for(let i=0;i<s.n;i++){
   const b=2*PI*i/s.n+.6,x=s.x+1.02*Math.sin(b),z=s.z-1.02*Math.cos(b),a=b+PI,on=i===speaker,w=t*2.5+i,eat=castBeat(t+i*2.1,6.3,.2);
   let gaze=Math.atan2(Math.sin(2*PI*speaker/s.n+.6-a),Math.cos(2*PI*speaker/s.n+.6-a));if(on)gaze=.4*Math.sin(t*.8);
   lifePerson(s.seed*5+i,x,z,a,{ground:i%2?'knees':'cross',gaze:clamp(gaze,-.8,.8),talk:on,smile:i===(speaker+1)%s.n,nod:.08,hands:on?[[-.2,.5+.12*Math.abs(Math.sin(w)),.3],[.2,.52+.14*Math.abs(Math.cos(w*.8)),.32]]:[[-.2,.3,.27],[blend(.2,.06,eat),blend(.32,.72,eat),blend(.34,.2,eat)]]})
  }
  const pt=lifePoint(s.x,s.z,0);
  lifeBox(pt,.3,-.12,.02,.05,.42,.3,.22,[.62,.42,.22]);lifeBox(pt,.3,-.12,.24,.05,.44,.32,.02,[.5,.32,.16]);
  for(const [u,v,col] of [[.35,.2,[.83,.62,.3]],[.3,-.3,[.4,.62,.24]],[-.4,-.28,[.86,.3,.2]]])lifeBox(pt,.5,u,.02,v,.2,.2,.045,col);
  lifeCup(pt,0,[.55,.07,-.05]);lifeCup(pt,0,[-.5,.07,.28])
 },
 // Two or three friends throwing a disc. The catcher drifts to meet it.
 disc(s,t){
  const period=3.1,round=Math.floor(t/period),k=t%period,from=round%s.n,to=(round+1)%s.n,R=s.n===2?5.2:4.6;
  const drift=(i,r)=>[1.1*Math.sin(r*2.7+i*1.9),1.1*Math.cos(r*1.9+i*2.3)];
  const spot=(i,r)=>{const b=2*PI*i/s.n+s.seed,[u,v]=drift(i,r);return [s.x+R*Math.sin(b)+u,s.z-R*Math.cos(b)+v]};
  // A catch happens at the spot for that round; everyone else eases between spots.
  const now=(i,time)=>{const r=Math.floor(time/period),f=ease(clamp((time%period-1.0)/1.25,0,1)),a=spot(i,r),b=spot(i,r+1);return [blend(a[0],b[0],f),blend(a[1],b[1],f)]};
  const A=now(from,round*period+1.05),B=now(to,round*period+2.35),fly=clamp((k-1.05)/1.3,0,1);
  let disc=null;
  for(let i=0;i<s.n;i++){
   const [x,z]=now(i,t),[X,Z]=now(i,t-.05),speed=Math.hypot(x-X,z-Z)/.05,look=i===from?B:k<1.05?A:[blend(A[0],B[0],fly),blend(A[1],B[1],fly)],a=Math.atan2(look[0]-x,z-look[1]);
   let hands=null,lean=0;
   if(i===from){
    // Wind up across the body, then snap the wrist open.
    const wind=ease(clamp((k-.25)/.5,0,1)),snap=ease(clamp((k-.86)/.2,0,1))*(1-ease(clamp((k-1.5)/.6,0,1)));
    hands=[null,[blend(blend(.22,-.27,wind),.52,snap),blend(1.0,1.13,wind),blend(.24,.42,snap)]];lean=.12*wind*(1-snap);
    if(k<1.05){const pt=lifePoint(x,z,a);disc=pt(hands[1][0],hands[1][1]+.02,hands[1][2]+.12)}
   }else if(i===to&&k>1.35){const up=ease(clamp((k-1.5)/.6,0,1));hands=[[-.17,blend(.95,1.24,up),blend(.15,.44,up)],[.17,blend(.95,1.28,up),blend(.15,.46,up)]]}
   lifePerson(s.seed*3+i,x,z,a,{hands,lean,smile:true,run:speed>1.3},t*9+i,clamp(speed/1.7,0,1.1),'Frisbee player')
  }
  if(!disc){const y0=ground(...A)+1.15,y1=ground(...B)+1.27;disc=[blend(A[0],B[0],fly),blend(y0,y1,fly)+1.25*Math.sin(PI*fly)*(1-.25*fly),blend(A[1],B[1],fly)]}
  const tip=.16*Math.sin(PI*fly),ring=(r,h)=>Array.from({length:14},(_,i)=>{const b=2*PI*i/14;return [disc[0]+r*Math.cos(b),disc[1]+h+r*tip*Math.sin(b),disc[2]+r*Math.sin(b)]});
  smoothRows([ring(.128,-.012),ring(.137,0),ring(.12,.016),ring(.06,.022),ring(0,.023)],[[.93,.95,.97],[.93,.95,.97],[.1,.24,.5],[.93,.95,.97],[.93,.95,.97]],gloss)
 },
 photo(s,t){
  const a=Math.atan2(s.at[0]-s.x,s.z-s.at[1]),snap=t%11<7.5,pt=lifePoint(s.x,s.z,a);
  lifePerson(s.seed,s.x,s.z,a,{busy:snap,hands:snap?[[-.07,1.5,.4],[.07,1.5,.4]]:[null,[.09,1.18,.3]],nod:(snap?-.14:.32)+.02*Math.sin(t*1.3),lean:.012*Math.sin(t*.9),pack:true},0,0,'Visitor');
  const q=snap?[0,1.51,.44]:[.07,1.24,.34];
  if(snap)quad(pt(-.075,1.475,.445),pt(.075,1.475,.445),pt(.075,1.555,.44),pt(-.075,1.555,.44),13,[.08,.085,.095]);else lifeBox(pt,a,q[0],q[1],q[2],.075,.14,.01,[.08,.085,.095])
 },
 jog(s,t){
  t-=sceneManners(s,t*s.speed+s.seed*37);const still=s.held;
  for(let i=0;i<(s.n||1);i++){
   const [x,z,a]=routeStep(s.route,t*s.speed+s.seed*37-i*.25,(i?.85:0)+(s.aside||0));
   if(Math.hypot(x-cam[0],z-cam[2])<s.reach)lifePerson(s.seed+i*3,x,z,a,{run:!still,busy:true,look:{top:'tee',tote:false,scarf:false,skirt:false,legs:[.07,.075,.09],shoes:[[.95,.45,.1],[.3,.8,.6],[.92,.92,.95]][(s.seed+i)%3]},talk:s.n>1&&Math.floor(t/4)%2===i,gaze:s.n>1&&Math.floor(t/3)%3===0?(i?-.7:.7):0},t*10.4+i*2,still?0:1.15,'Jogger')
  }
 },
 dog(s,t){
  // Now and then the dog finds something worth a sniff and everybody waits.
  const along=()=>(Math.floor(t/31)*26+Math.min(t%31,26))*s.speed+s.seed*41;t-=sceneManners(s,along());
  const d=along(),still=t%31>26||!!s.held,[x,z,a]=routeStep(s.route,d,s.aside||0),step=still?0:1;
  if(Math.hypot(x-cam[0],z-cam[2])>s.reach)return;
  if(inMatch()&&onPitch(x,z,3))return;
  const [X,Z,b]=routeStep(s.route,d+1.35,.55+(s.aside||0)),hand=[.24,.98,.2];
  lifePerson(s.seed,x,z,a,{hands:[null,hand],gaze:still?.35:0,nod:still?.25:0},t*6.8,step,'Dog walker');
  lifeDog(X,Z,b+(still?.5*Math.sin(t*.6):0),t*11,step,s.breed,still);
  if(s.members?.get(s.seed)?.hit)return;
  const p=lifePoint(x,z,a)(hand[0],hand[1]-.04,hand[2]+.05),q=lifePoint(X,Z,b)(0,.44,.1);
  let last=p;for(let i=1;i<=6;i++){const k=i/6,c=[0,1,2].map(j=>blend(p[j],q[j],k));c[1]-=.16*Math.sin(PI*k);const w=.008;quad(last,c,[c[0],c[1]+w,c[2]],[last[0],last[1]+w,last[2]],13,[.68,.12,.12]);last=c}
 },
 // The guide leads the way, then stops to talk about each building.
 tour(s,t){
  const stay=24,legs=s.route.stops.map((p,i)=>((s.route.stops[i+1]??s.route.total)-p)/s.speed),total=legs.reduce((a,b)=>a+b,0)+stay*legs.length;
  let u=(t+s.seed*7)%total,i=0;while(u>=stay+legs[i]){u-=stay+legs[i];i++}
  const halt=u<stay,ahead=s.route.stops[i]+(halt?0:(u-stay)*s.speed),at=halt?ahead:ahead-s.speed*sceneManners(s,ahead);if(halt)s.held=false;const [x,z,a]=routeStep(s.route,at),paused=halt||s.held;
  if(Math.hypot(x-cam[0],z-cam[2])>s.reach)return;
  if(inMatch()&&onPitch(x,z,8))return;
  const sight=s.sights[i],face=Math.atan2(sight[0]-x,z-sight[1]),settle=halt?ease(Math.min(u,stay-u)/2.6):0;
  const back=halt?face+PI:a,gx=x,gz=z,point=halt&&u%9<5;
  // Hands: a raised arm toward the building, or a small flag while walking.
  let turn=Math.atan2(Math.sin(back-a),Math.cos(back-a));const ga=a+turn*settle;
  lifePerson(s.seed,gx,gz,ga,{hands:halt?[point?[-.42,1.48+.03*Math.sin(t*2),-.12]:[-.21,1.1+.1*Math.abs(Math.sin(t*2.4)),.3],[.2,1.12+.12*Math.abs(Math.cos(t*2.1)),.3]]:[null,[.26,1.62,.12]],talk:halt||t%7<4,smile:true,gaze:halt?.5*Math.sin(t*.5):0},t*6.6,halt?1-settle>.4?.6:0:paused?0:1,'Tour guide');
  if(!halt){const pt=lifePoint(gx,gz,ga);lifeBox(pt,ga,.26,1.62,.12,.015,.015,.62,[.5,.5,.52]);const w=.03*Math.sin(t*5);quad(pt(.26,2.0,.12),pt(.26,2.22,.12),pt(.58,2.2,.12+w),pt(.58,2.02,.12+w),13,[.035,.16,.42])}
  for(let j=0;j<s.n;j++){
   const [wx,wz,wa]=routeStep(s.route,at-1.5-.72*j,(j%2?.55:-.5)+.12*Math.sin(j*3)),b=face+PI+(j-(s.n-1)/2)*.34,r=2.3+.75*(j%2);
   // The group gathers behind the guide's back and looks up at the building.
   const hx=gx+r*Math.sin(b),hz=gz-r*Math.cos(b),X=blend(wx,hx,settle),Z=blend(wz,hz,settle),toward=Math.atan2(gx-hx,hz-gz),va=settle>.5?toward+.12*Math.sin(t*.4+j):wa;
   const up=halt&&point,camera=up&&j%3===1;
   lifePerson(s.seed*3+j*2+(j>3),X,Z,va,{hands:camera?[[-.07,1.5,.36],[.07,1.5,.36]]:null,nod:up?-.22:.02,pack:j%3===0,smile:j%2===0,busy:up},t*6.4+j,settle>.95||s.held?0:1,'Visitor');
   if(camera){const pt=lifePoint(X,Z,va);quad(pt(-.07,1.475,.405),pt(.07,1.475,.405),pt(.07,1.55,.4),pt(-.07,1.55,.4),13,[.08,.085,.095])}
  }
 }
};
// A small dog on a leash: golden, black or a short-legged corgi.
function lifeDog(x,z,a,cycle,moving,breed,sniff){
 const [coat,chest,size,low]=[[[.83,.62,.34],[.93,.82,.62],1,0],[[.09,.085,.09],[.13,.12,.12],1.05,0],[[.8,.48,.2],[.96,.94,.9],.78,.1]][breed],pt0=lifePoint(x,z,a),pt=(r,h,f)=>pt0(r*size,(h-(h>.2?low:low*.5))*size,f*size);
 const tube=(rows,col,id=matte)=>smoothRows(rows.map(([w,d,h,f])=>Array.from({length:10},(_,i)=>{const b=2*PI*(i+.5)/10;return pt(w*Math.sin(b),h+d*Math.cos(b),f)})),col,id);
 const bob=.012*moving*Math.sin(cycle*2);
 tube([[0,0,.5,-.36],[.075,.085,.5,-.345],[.105,.12,.5,-.24],[.1,.115,.49+bob,-.05],[.12,.145,.48+bob,.16],[.1,.12,.53+bob,.27],[.07,.08,.6+bob,.34]],(k,i)=>i>2&&i<7&&k>3?chest:coat);
 const H=sniff?[.3,.56,.35]:[.72+bob,.36,.12],y=H[0],f=H[1];
 tube([[.07,.08,.6+bob,.31],[.075,.08,(y+.6)/2,(f+.34)/2],[.086,.088,y,f],[.088,.09,y+.012,f+.055],[.07,.07,y,f+.1],[.05,.052,y-.022,f+.13],[.045,.044,y-.03,f+.175],[.034,.032,y-.03,f+.205],[0,0,y-.028,f+.213]],(k)=>k>4?chest:coat);
 smoothRows([[.02,0],[.022,.014],[0,.02]].map(([r,o])=>Array.from({length:7},(_,i)=>pt(r*Math.sin(2*PI*i/7),y-.012+r*Math.cos(2*PI*i/7),f+.2+o))),[.05,.05,.05],gloss);
 for(const k of [-1,1]){
  smoothRows([[.02,.03,0,0],[.012,.045,.035,-.05*(breed<2)],[0,0,.05*(breed===2)+.045,breed===2?.1:-.12]].map(([w,d,out,h])=>Array.from({length:6},(_,i)=>{const b=2*PI*i/6;return pt(k*(.055+out)+w*Math.cos(b),y+.07+h,f+d*Math.sin(b))})),shade(coat,.75));
  flatPanel(pt(k*.045-.011,y+.022,f+.112),pt(k*.045+.011,y+.022,f+.112),pt(k*.045+.011,y+.044,f+.1),pt(k*.045-.011,y+.044,f+.1),[.03,.025,.02],gloss);
  for(const e of [-1,1]){
   const swing=.13*moving*Math.sin(cycle+(k*e>0?0:PI)),F=e*.22,up=.05*moving*Math.max(0,Math.cos(cycle+(k*e>0?0:PI)));
   smoothRows([[.05,.44,0],[.036,.27,.35*swing],[.027,.1+up,swing],[.03,.03+up,swing+.01],[.034,.012+up,swing+.03],[0,.008+up,swing+.03]].map(([r,h,o])=>Array.from({length:7},(_,i)=>pt(k*.065+r*Math.cos(2*PI*i/7),h,F+o+r*Math.sin(2*PI*i/7)))),(j)=>j>3&&breed!==1?chest:coat)
  }
 }
 const wag=.09*Math.sin(time*13+breed);
 smoothRows([[.03,.53,-.33,0],[.034,.6,-.42,.4],[.026,.68,-.47,.8],[0,.74,-.48,1]].map(([r,h,g,k])=>Array.from({length:7},(_,i)=>pt(k*wag+r*Math.cos(2*PI*i/7),h,g+r*Math.sin(2*PI*i/7)))),coat);
 const collar=Array.from({length:10},(_,i)=>2*PI*i/10);
 smoothRows([-.012,.012].map(o=>collar.map(b=>pt(.079*Math.sin(b),.63+bob+.08*Math.cos(b)+o,.335+o))),[.05,.2,.5])
}
function drawLife(){
 if(lifeQueue.length)lifeQueue.shift()();
 // Lawns and paths empty out at night and in the rain.
 if(!campusActive||weather===2||dorm||below||inBass||sciAway||duel)return;
 const night=(campusSky?.night||0)>.6;
 for(const s of lifeScenes){
  if(night&&!['chat','jog','dog'].includes(s.kind))continue;
  if(!s.route){
   const dx=s.x-cam[0],dz=s.z-cam[2],d=Math.hypot(dx,dz);
   if(d>s.reach||d>9&&dx*dir[0]+dz*dir[2]<-7)continue
  }
  // Keep entire groups, pets and picnic props off the active field.
  const t=lifeNow()-(s.delay||0);
  if(inMatch()){
   if(!s.route&&onPitch(s.x,s.z,s.kind==='disc'?10:4))continue;

  }
  lifeGroup=s;lifeDraw[s.kind](s,t);lifeGroup=null
 }
}
// People standing around are solid, so step around them rather than through.
function makeWay(p){
 for(const q of lifePeople){
  const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
  if(q.hit||d>.46||d<.001)continue;
  const x=q.x+dx/d*.46,z=q.z+dz/d*.46;if(walkable(x,z,x,z,ground(x,z)+p.h)){p.x=x;p.z=z}
 }
}
// Habits of the people walking by. A person keeps the same habit all day: checking
// a phone, carrying coffee, walking with a friend or waving hello.
function walkerHabit(w,n,run){
 const q={pose:{pack:n%5<2}},rain=weather===2,now=lifeNow(),dx=player.x-w.x,dz=player.z-w.z,d=Math.hypot(dx,dz);
 let turn=Math.atan2(dx,-dz)-w.face;turn=Math.atan2(Math.sin(turn),Math.cos(turn));
 q.kind=rain?n%3?'umbrella':'hurry':['phone','coffee','friend','wave','plain','friend','phone','plain'][n%8];
 if(q.kind==='umbrella')q.pose.hands=[null,[.19,1.22,.22]];
 else if(q.kind==='hurry')q.pose.hands=[[-.12,1.55,.16],[.12,1.55,.16]];
 else if(q.kind==='phone'&&(now*.13+n)%1<.62){q.reading=true;q.pose.hands=[null,[.07,1.2+.006*Math.sin(now*7),.31]];q.pose.nod=.34}
 else if(q.kind==='coffee'){const sip=castBeat(now+n,8.5,.16);q.cup=[blend(.2,.05,sip),blend(1.1,1.49,sip),blend(.29,.17,sip)];q.pose.hands=[null,[q.cup[0],q.cup[1]-.05,q.cup[2]-.05]]}
 else if(q.kind==='friend'){const mine=Math.floor(now/3.4+n)%2===0;q.pose.gaze=(Math.sin(now*.6+n)>-.3?.75:.1)*Math.sign(w.mate?.r||1);q.pose.talk=mine;q.mine=mine;if(mine&&run)q.pose.hands=[[-.2,1.05+.1*Math.abs(Math.sin(now*2.6)),.3],null]}
 if(d<4.2&&Math.abs(turn)<1.5&&!q.reading&&!rain){
  q.pose.gaze=turn;q.pose.smile=true;
  if(q.kind==='wave'&&started&&!first)q.pose.hands=[null,[.36+.07*Math.sin(now*9),1.62,.12]]
 }
 return q
}
function walkerThings(w,q,n,run){
 const d=Math.hypot(w.x-cam[0],w.z-cam[2]);if(d>45&&q.kind!=='friend')return;
 const pt=lifePoint(w.x,w.z,w.face);
 if(q.reading)lifeBox(pt,w.face,.07,1.21,.36,.072,.13,.01,[.08,.085,.095]);
 if(q.cup&&d<25)lifeCup(pt,w.face,q.cup);
 if(q.kind==='umbrella'){
  const color=[[.09,.1,.13],[.05,.18,.42],[.62,.12,.13],[.8,.66,.2]][n%4],ring=(r,h)=>Array.from({length:12},(_,i)=>pt(.17+r*Math.sin(2*PI*i/12),h-(i%2?0:.03*r),.14+r*Math.cos(2*PI*i/12)));
  smoothRows([ring(.56,1.93),ring(.5,2.02),ring(.33,2.12),ring(.13,2.17),ring(0,2.18)],color);lifeBox(pt,w.face,.18,1.2,.17,.014,.014,.96,[.2,.2,.22])
 }
 if(q.kind==='friend'&&weather!==2){
  // The friend keeps pace alongside.
  const m=footMate(w,run),k=n*3+2;if(m)lifePerson(k,m.x,m.z,w.face+m.turn,{gaze:run&&Math.sin(time*.6+n)>-.3?-.75*Math.sign(m.r):0,talk:!q.mine,smile:q.mine,pack:k%2===0},(w.trip?w.trip.cycle:time*5+(w.off||0))+.5,+!!run)
 }
}
