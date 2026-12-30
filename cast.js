// People with something to do: typing, reading, serving, shelving and talking.
// Places add them while the world is built. They are drawn fresh every frame.
const cast=[];
function castMember(x,z,a,job,o={}){
 const n=cast.length;
 const m={x,z,a,job,id:n,beat:(n*2.37)%17,y:null,sit:0,table:.88,woman:n%2,coat:colors[(n*3+1)%colors.length],tone:skins[(n*5+2)%skins.length],hair:hairs[(n*7+1)%hairs.length],...o};
 cast.push(m);return m
}
// Stand or seat somebody at one point facing another. Points are [x,y,z].
function castAt(p,q,job,o={}){
 return castMember(p[0],p[2],Math.atan2(q[0]-p[0],p[2]-q[2]),job,{y:p[1],...o})
}
// Readers in Sterling only move while someone is in the room with them.
const inRoom=i=>()=>smlHere()===i;
const deskJobs=['type','read','write','type','read','sip','write','phone'];
// A slow in-and-out gesture: 0 at rest, 1 while held, repeating every period.
function castBeat(t,period,hold){
 const p=t%period/period;
 return easeAt(p,0,.07)*(1-easeAt(p,.07+hold,.14+hold))
}
// Hand positions in the person's own right, up and forward coordinates.
function castAction(m,t){
 const T=m.sit?.083+m.sit:.86,desk=m.table+.035,q={hands:null,lean:0,show:{}};
 const rest=[[-.17,desk+.02,.42],[.17,desk+.02,.42]],mouth=[.07,T+.67,.24];
 const mix=(a,b,k)=>a.map((v,i)=>blend(v,b[i],k));
 const sip=(hand,k)=>{const cup=mix([.31,desk+.09,.52],mouth,k);q.show.cup=k>.02?cup:[.31,desk,.55];return k>.02?cup:hand};
 if(m.job==='type'){
  const busy=t%13<9.4,tap=f=>busy?.017*Math.abs(Math.sin(t*f)):0;
  q.hands=[[-.1+.035*Math.sin(t*2.1),desk+.045+tap(9.3),.41],[.1+.035*Math.sin(t*1.7+1),desk+.045+tap(11.1),.41]];
  q.lean=.05+.018*Math.sin(t*.7);q.show.laptop=true;
  q.hands[1]=sip(q.hands[1],busy?0:castBeat(t%13-9.4,3.6,.5))
 }else if(m.job==='read'){
  const turn=clamp((t%8.5)/.9,0,1),over=turn<1?Math.sin(PI*turn):0,h=desk+.17;
  q.hands=[[-.17,h,.4],[blend(.17,-.13,over),h+.07*over,.4+.03*over]];
  q.lean=.06+.012*Math.sin(t*.8);q.show.book=[h-.02,turn<1?turn:-1]
 }else if(m.job==='write'){
  const go=t%11<8,line=(t*.31)%1;
  q.hands=[[-.18,desk+.02,.4],go?[.02+.13*line+.011*Math.sin(t*13),desk+.04+.008*Math.sin(t*17),.44+.012*Math.cos(t*9)]:[.2,desk+.14,.36]];
  q.lean=go?.1:.02;q.show.notes=q.hands[1]
 }else if(m.job==='eat'){
  const k=castBeat(t,4.6,.16);
  q.hands=[rest[0],mix([.12,desk+.06,.5],[.05,T+.63,.23],k)];q.lean=.03+.05*(1-k);q.show.tray=true;q.show.fork=q.hands[1]
 }else if(m.job==='sip'){
  q.hands=[rest[0],sip(rest[1],castBeat(t,7.3,.24))];q.lean=.015*Math.sin(t*.6)
 }else if(m.job==='talk'){
  const on=.5+.5*Math.sin(t*.53),w=Math.sin(t*3.1);
  q.hands=[[-.23-.07*on*w,desk+.05+.17*on+.03*on*w,.4],[.23+.09*on*Math.sin(t*2.6),desk+.05+.21*on*Math.abs(Math.sin(t*1.9)),.42]];
  q.lean=.05*Math.sin(t*.9);if(m.sit)q.show.cup=[.31,desk,.55]
 }else if(m.job==='guard'){
  // Both hands on the desk, fingers tapping, with a wave for whoever comes in.
  const near=Math.hypot(player.x-m.x,player.z-m.z)<6.5,k=near?castBeat(t,6.4,.3):0,tap=t%9<4?.014*Math.abs(Math.sin(t*5.3)):0;
  q.hands=[[-.2,desk+.02+tap,.44],mix([.2,desk+.02,.44],[.36+.07*Math.sin(t*9),T+.62,.2],k)];q.lean=.03*(1-k)+.012*Math.sin(t*.6)
 }else if(m.job==='phone'){
  q.hands=[[-.07,T+.33,.29],[.07+.02*Math.sin(t*4),T+.34+.012*Math.sin(t*6),.29]];q.lean=.04;q.show.phone=[0,T+.36,.31]
 }else if(m.job==='serve'){
  // Tap the order in, then hold the drink out over the counter.
  const p=t%8,give=castBeat(t%8,8,.24),tap=p>4?Math.abs(Math.sin(t*5)):0;
  q.hands=[[-.15,1.15,.36],give>.02?[.12,1.12+.1*give,.32+.28*give]:[.13,1.2+.05*tap,.42+.03*tap]];
  q.show.cup=give>.02?[.12,1.14+.1*give,.36+.28*give]:null;q.lean=.03+.07*give
 }else if(m.job==='brew'){
  // Tamp, lock the handle in, then swirl the milk.
  const p=t%9;
  q.hands=p<3?[[-.12,1.02,.42],[.12,1.02+.07*Math.abs(Math.sin(t*4)),.42]]:p<5?[[-.12,1.1,.44],[.22*Math.cos(t*2),1.13,.45]]:[[-.13,1.12+.03*Math.sin(t*5),.39],[.09+.05*Math.sin(t*6),1.14,.39+.05*Math.cos(t*6)]];
  q.show.jug=p>=5?q.hands[1]:null;q.lean=.06
 }else if(m.job==='shelve'||m.job==='browse'){
  // Take a book from hand height and slide it onto the shelf.
  const p=t%7,out=easeAt(p,.6,1.8)*(1-easeAt(p,3.6,4.6)),high=m.job==='shelve'?1.28+.32*((t/7|0)%3)/2:1.3;
  q.hands=[m.job==='shelve'?[-.18,1.05,.32]:[-.15,1.1,.3],mix([.12,1.06,.29],[.14,high,.52],out)];
  q.show.volume=m.job==='shelve'?p<3.1?q.hands[1]:null:p>3||p<.6?q.hands[1]:null;q.lean=.02+.07*out
 }else if(m.job==='cheer'){
  // Both arms up and waving, for whoever just got candy from the Naked Run.
  const w=Math.sin(time*9+m.id);q.hands=[[-.34-.05*w,T+.8,.12],[.34-.05*w,T+.8+.04*w,.12]];q.lean=-.04
 }else if(m.job==='sing'){
  // The choir breathes and sways together, music folder held open.
  const b=Math.sin(time*1.15),h=T+.27+.012*Math.sin(time*2.3);
  q.hands=[[-.13,h,.3],[.13,h,.3]];q.lean=.025+.022*b;q.show.folder=h
 }else if(m.job==='conduct'){
  // Four beats to the bar: down, in, out, up, with the left hand shaping the phrase.
  const p=time*1.15%4,i=p|0,k=smoothGrade(p-i),beat=[[.2,T+.42,.42],[.17,T+.08,.46],[.06,T+.14,.46],[.42,T+.18,.4]];
  q.hands=[[-.26-.08*Math.sin(time*.6),T+.2+.12*Math.sin(time*.6),.4],mix(beat[i],beat[(i+1)%4],k)];q.lean=.03+.03*Math.sin(time*.6);q.show.baton=q.hands[1]
 }else if(m.job==='play'){
  const h=f=>.02*Math.abs(Math.sin(time*f));
  q.hands=[[-.2+.16*Math.sin(time*.5),desk+h(6.1),.43],[.2+.18*Math.sin(time*.7+1),desk+h(7.3),.43]];q.lean=.07+.04*Math.sin(time*.8)
 }else if(m.job==='listen'){
  q.hands=[[-.1,m.sit+.2,.3],[.1,m.sit+.2,.3]];q.lean=-.02+.012*Math.sin(t*.5)
 }else{
  // Waiting: shift weight and glance down at a phone now and then.
  const k=castBeat(t,11,.45);
  q.hands=[[-.3,.8,.03+.02*Math.sin(t)],mix([.3,.8,.03],[.1,T+.33,.29],k)];q.lean=.012*Math.sin(t*.7);q.show.phone=k>.4?[.08,T+.36,.31]:null
 }
 return q
}
// Staff with a route walk between posts and carry on working at each one.
function castPlace(m){
 if(!m.route)return {x:m.x,z:m.z,a:m.a,job:m.job,walk:false,t:time+m.beat};
 const stay=m.stay||8,legs=m.route.map((p,i)=>{const q=m.route[(i+1)%m.route.length];return Math.hypot(q.x-p.x,q.z-p.z)/1.05});
 let t=(time+m.beat*3)%(legs.reduce((a,b)=>a+b,0)+stay*legs.length);
 for(let i=0;i<legs.length;i++){
  const p=m.route[i],q=m.route[(i+1)%legs.length];
  // Turn toward the next post before setting off, and to the work after arriving.
  const last=m.route[(i+legs.length-1)%legs.length],out=Math.atan2(q.x-p.x,p.z-q.z),into=Math.atan2(p.x-last.x,last.z-p.z),swing=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*easeAt(k,0,1);
  if(t<stay)return {...p,a:t<.7?swing(into,p.a,t/.7):t>stay-.7?swing(p.a,out,(t-stay+.7)/.7):p.a,job:p.job||m.job,walk:false,t:t+.01};
  t-=stay;
  if(t<legs[i]){const k=t/legs[i];return {x:blend(p.x,q.x,k),z:blend(p.z,q.z,k),a:out,job:null,walk:true,gone:k*legs[i]*1.05,t}}
  t-=legs[i]
 }
 return {...m.route[0],job:m.job,walk:false,t:0}
}
// What a job does to the face.
function castFace(job,t){
 if(job==='talk')return t%9<5?{talk:true}:{smile:t%9<7};
 if(job==='cheer')return {face:'grin'};
 if(job==='sing')return {face:'sing'};
 if(job==='serve'||job==='guard')return {smile:true};
 if(job==='phone')return {face:t%14<9?'focus':'smile'};
 return ['type','read','write','brew','conduct','play'].includes(job)?{face:t%17<11?'focus':t%17<14?'think':'calm'}:{}
}
function drawCast(list=cast){
 if(!list.length)return;
 const seen=[];
 for(const m of list){
  if(inMatch()&&onPitch(m.x,m.z))continue;
  const dx=m.x-cam[0],dz=m.z-cam[2],d=Math.hypot(dx,dz);
  if(d>(m.reach||34)||m.y!==null&&Math.abs(m.y+1-cam[1])>(m.near||7)||m.when&&!m.when())continue;
  if(d>4&&dx*dir[0]+dz*dir[2]<-3)continue;
  // Nobody stands inside the camera.
  if(d<1&&(m.y===null||Math.abs(m.y+1-cam[1])<1.6))continue;
  seen.push([d,m])
 }
 seen.sort((a,b)=>a[0]-b[0]);
 for(const [d,m] of seen.slice(0,marshHere()?40:26)){
  const treat=runCrowd(m);if(treat?.away)continue;
  const p=castPlace(m),y=m.y??ground(p.x,p.z),lift=y-ground(p.x,p.z);
  m.at=p;
  const look=[m.coat,m.tone,m.hair];
  if(p.walk){person(p.x,p.z,p.a,p.gone*3.3+m.id,false,...look,1,lift,false,{easy:true,woman:m.woman},false,{woman:m.woman,pack:false,j:m.id%colors.length});continue}
  const q=castAction({...m,job:treat?.fed?'cheer':p.job},p.t);
  person(p.x,p.z,p.a,0,false,...look,0,lift,false,{sit:m.sit||undefined,hands:q.hands,lean:q.lean,woman:m.woman,look:m.look,...castFace(treat?.fed?'cheer':p.job,p.t)},false,d<9?{woman:m.woman,pack:false,j:m.id%colors.length}:null);
  castProps(m,p,q.show,y)
 }
}
function castProps(m,{x,z,a},show,y){
 const s=Math.sin(a),c=Math.cos(a),pt=(r,h,f)=>[x+r*c+f*s,y+h,z+r*s-f*c],desk=m.table+.035;
 const box=(r,h,f,w,d,t,col,turn=0)=>{const q=pt(r,h,f);cube(q[0],q[1],q[2],w,d,t,13,col,a+turn)};
 const paper=[.95,.93,.87],dark=[.1,.11,.125],cover=[[.55,.12,.1],[.09,.2,.38],[.12,.32,.22],[.5,.34,.12]][m.id%4];
 if(show.laptop){
  box(0,desk-.02,.52,.36,.25,.018,[.7,.72,.75]);box(0,desk,.5,.31,.13,.004,dark);
  const A=pt(-.18,desk,.645),B=pt(.18,desk,.645),C=pt(.18,desk+.235,.72),D=pt(-.18,desk+.235,.72);
  const E=pt(-.165,desk+.014,.643),F=pt(.165,desk+.014,.643),G=pt(.165,desk+.222,.711),H=pt(-.165,desk+.222,.711);
  quad(A,B,C,D,13,[.62,.64,.67]);
  const lit=.95+.1*Math.sin(time*.4+m.id);
  quad(E,F,G,H,13,[.78*lit,.9*lit,1.1*lit]);
  for(let j=0;j<4;j++){
   const u=k=>[-.145+k*.29*(.55+.4*Math.sin(m.id*3+j*2)**2),desk+.18-j*.04,.7-j*.0135];
   const p0=u(0),p1=u(1);quad(pt(...p0),pt(...p1),pt(p1[0],p1[1]+.014,p1[2]+.003),pt(p0[0],p0[1]+.014,p0[2]+.003),13,[.2,.3,.5])
  }
 }
 if(show.book){
  const [h,turn]=show.book,leaf=(k,lift,col)=>quad(pt(0,h-.01,.33),pt(0,h+.05,.52),pt(k*.17,h+.09+lift,.53),pt(k*.17,h+.03+lift,.34),13,col);
  leaf(-1,-.008,cover);leaf(1,-.008,cover);leaf(-1,.003,paper);leaf(1,.003,shade(paper,.96));
  if(turn>=0){const k=Math.cos(PI*turn);leaf(k,.13*Math.sin(PI*turn),[1,.99,.95])}
 }
 if(show.folder){
  const h=show.folder,leaf=(k,lift,col)=>quad(pt(0,h-.03+lift,.36),pt(0,h+.2+lift,.46),pt(k*.2,h+.23+lift,.43),pt(k*.2,h+lift,.33),13,col);
  for(const k of [-1,1]){leaf(k,-.008,dark);leaf(k,.004,paper)}
 }
 if(show.baton){const [r,h,f]=show.baton;box(r,h,f+.16,.012,.32,.012,paper)}
 if(show.notes){
  box(.03,desk-.025,.46,.3,.22,.012,paper);for(let j=0;j<5;j++)box(.03,desk-.012,.38+j*.035,.24,.004,.002,[.35,.42,.6]);
  const [r,h,f]=show.notes;box(r+.02,h-.01,f+.02,.012,.012,.12,cover);
  box(-.3,desk-.025,.55,.17,.23,.05,cover)
 }
 if(show.tray&&m.tray!==false){box(0,desk-.025,.55,.42,.3,.012,[.16,.17,.18]);box(-.04,desk-.012,.55,.23,.23,.016,paper);box(-.05,desk,.55,.13,.11,.04,[.78,.5,.24]);box(.02,desk,.57,.08,.09,.035,[.32,.52,.2])}
 if(show.fork){const [r,h,f]=show.fork;box(r,h,f+.05,.01,.13,.008,[.8,.82,.84])}
 if(show.cup){const [r,h,f]=show.cup;box(r,h,f,.075,.075,.11,paper);box(r,h+.03,f,.08,.08,.045,[.62,.38,.2]);box(r,h+.11,f,.08,.08,.014,dark)}
 if(show.jug){const [r,h,f]=show.jug;box(r,h-.05,f+.03,.09,.09,.12,[.78,.8,.82])}
 if(show.phone){const [r,h,f]=show.phone;box(r,h,f,.075,.012,.14,dark);box(r,h+.01,f-.008,.064,.004,.12,[.75,.95,1.25])}
 if(show.volume){const [r,h,f]=show.volume;box(r,h-.06,f+.05,.045,.17,.23,cover)}
}
