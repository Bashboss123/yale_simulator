// One actor per profile per simulated campus. No real-world location data.
const suiteProfiles=[
 {name:'Bulldogs tee',places:[4,8],coat:[0.78, 0.78, 0.76],skin:[0.47, 0.283, 0.192],hair:[0.08, 0.055, 0.046],pants:[0.075, 0.129, 0.224],style:'crew',pin:'#77c9ff',gear:'Bulldogs tee · navy plaid',
 line:'I’m heading to Payne Whitney. Want to come?',ask:'Is it leg day?',reply:'It’s a fifteen-minute walk. That counts.'},
 {name:'Black tee',places:[15,5],coat:[0.132, 0.136, 0.148],skin:[0.86, 0.589, 0.446],hair:[0.125, 0.084, 0.053],pants:[0.372, 0.526, 0.643],style:'fringe',pin:'#ff9086',gear:'Black tee · blue plaid',
 line:'I made a playlist for the walk from Commons to Woolsey.',ask:'How many songs?',reply:'One. You only get through the intro.'},
 {name:'Crest tee',places:[1,6],coat:[0.385, 0.39, 0.37],skin:[0.88, 0.655, 0.524],hair:[0.211, 0.137, 0.084],pants:[0.092, 0.121, 0.21],style:'sweep',pin:'#b7eb73',gear:'Gray crest tee · glasses',
 line:'I found a shortcut across Old Campus.',ask:'How much time does it save?',reply:'Negative three minutes. But you get to see a dog.'},
 {name:'White tee',places:[2,3],coat:[0.96, 0.934, 0.861],skin:[0.87, 0.585, 0.437],hair:[0.085, 0.065, 0.055],pants:[0.59, 0.573, 0.551],style:'waves',pin:'#ffb358',gear:'White tee · gray pants',
 line:'I booked a study room for all six of us.',ask:'When?',reply:'Thursday at six. Unfortunately, it’s the six before breakfast.'},
 {name:'Light jeans',places:[7,14],coat:[0.938, 0.922, 0.887],skin:[0.644, 0.426, 0.308],hair:[0.086, 0.068, 0.059],pants:[0.594, 0.707, 0.802],style:'curl',pin:'#c29aff',gear:'White tee · light jeans',
 line:'I’m curating an exhibition of everything left in our common room.',ask:'What’s the centerpiece?',reply:'A single sock. Mixed media. Artist unknown.'}
];
const roommates=[];
function campusPeople(){return visibleRoamers().concat(roommates)}
function spawnRoommates(){
 roommates.length=0;buildLife();
 if(!campusActive||!pathNodes.length)return;
 const nearest=id=>{
  const s=sites[id],distance=n=>(s[4]-n.x)**2+(s[5]-n.z)**2;
  return pathNodes.reduce((a,b)=>distance(a)<distance(b)?a:b)
 };
 suiteProfiles.forEach((profile,index)=>{
  const [n,end]=profile.places.map(nearest);
  const out=itinerary(n,end);
  // Path nodes form an undirected graph. Reverse the same walk on the way back.
  const back=[n,...out.slice(1).reverse()];
  roommates.push({profile,name:profile.name,i:index+3,x:n.x,z:n.z,n,a:0,cycle:0,speed:1.21+.06*index,
   pause:3+index,route:out.slice(),paths:[back,out],leg:0,moving:false})
 })
}
function roommateModel(v){
 const {x,z,a,profile:p,hit:h}=v,start=batch.length;
 const y=ground(x,z),offset=h?Math.max(0,h.y-y)-.66*Math.abs(Math.sin(h.angle))*(h.bounced?1:.22):0;
 const close=Math.hypot(cam[0]-x,cam[2]-z)<19;
 person(x,z,a,v.cycle,false,p.coat,p.skin,p.hair,+v.moving,offset,false,h&&!v.moving||v.flinch>time?{spread:.92}:null,false,{pack:false,j:0,suite:close?p:null});
 if(h)rotateFall(start,x,y+.91+offset,z,h.dx,h.dz,h.angle)
}
// The shirt graphics follow the torso, and each plaid band follows its own leg segment.
function suiteShirt(p,coat,pt,torso,navy){
 const white=[.99,.97,.9],ink=[.066,.071,.081];
 coat([[-.07,.177,.125],[.08,.19,.13]],p.pants);
 coat([[-.009,.209,.153],[.033,.212,.156],[.24,.204,.149],[.44,.233,.157],[.513,.231,.143],[.578,.095,.091]],p.coat);
 coat([[.002,.213,.157],[.014,.213,.157]],shade(p.coat,.84));
 coat([[.561,.14,.108],[.58,.103,.1]],shade(p.coat,.71));
 coat([[.572,.086,.081],[.622,.078,.078]],p.skin);
 const at=(x,h,o)=>pt([-x,torso+h,.163-1.62*x*x+o]);
 const patch=(x,h,w,t,col,o=0)=>quad(at(x,h,o),at(x+w,h,o),at(x+w,h+t,o),at(x,h+t,o),13,col);
 const alphabet={Y:[5,5,2,2,2],A:[2,5,7,5,5],L:[4,4,4,4,7],E:[7,4,6,4,7],B:[6,5,6,5,6],U:[5,5,5,5,7],D:[6,5,5,5,6],O:[7,5,5,5,7],G:[7,4,5,5,7],S:[7,4,7,1,7]};
 function text(word,h,size,col){
  [...word].forEach((ch,i)=>alphabet[ch].forEach((bits,j)=>{
   for(let k=0;k<3;k++)if(bits&(4>>k))patch((i*4+k-word.length*2+.5)*size,h-j*size*1.25,size*1.03,size*1.27,col,.006)
  }))
 }
 if(p.style==='crew'){
  text('YALE',.455,.008,navy);text('BULLDOGS',.401,.0102,navy);text('Y',.307,.022,navy)
 }else if(p.style==='fringe'){
  for(let i=-5;i<5;i++)patch(i*.033,.26,.034,.148,white);
  for(let i=0;i<3;i++)for(let j=0;j<7;j++)patch(-.119+i*.064+j*.007,.279+j*.014,.039,.015,ink,.005)
 }else if(p.style==='sweep'){
  text('YALE',.456,.013,ink);
  for(let i=0;i<11;i++){
   const w=.076*Math.min(1,(i+1)/5);
   patch(-w,.178+i*.014,w*2,.015,white,.004)
  }
  text('Y',.28,.014,ink)
 }else if(p.style==='waves')text('YALE',.385,.007,[.52,.48,.38])
}
function suiteHair(p,y,loft,ball,tube){
 const dark=p.hair,black=[.055,.047,.045],crop=p.style==='crew',short=crop||p.style==='curl';
 if(!crop)loft(0,y,0,[[.08,.103,.068,-.094],[.185,.156,.117,-.044],[.246,.167,.16,-.015],[.338,.133,.14,-.017],[.37,.064,.076]],dark);
 else loft(0,y,0,[[.165,.146,.082,-.06],[.245,.147,.14],[.316,.112,.117],[.349,.046,.06]],dark,14);
 if(!crop){
  const waves=p.style==='waves',sweep=p.style==='sweep';
  for(let k=-4;k<=4;k++){
   const x=k*.035,t=.014*Math.sin(3.8*k),s=sweep?-.066:Math.sin(k*2.2)*.021;
   const h=(short?.294:waves?.26:sweep?.277+.012*k:.237)-.002*k*k;
   const z=.135-.003*k*k;
   if(waves||short)ball(x,y+h+t,z,waves?.066:.037,waves?.06:.041,.047,shade(dark,1.18+t*9),6);
   if(!short)tube([x,y+.326+t-.003*k*k,z-.049],[x+s,y+h+t,z+.019],.054,.028,shade(dark,1.15+Math.sin(k*2)*.24),7);
   if(waves||sweep)ball(x+s*.6,y+.345+t-.0035*k*k,.026,.064,.06,.115,shade(dark,1.12+.19*Math.cos(k)),7)
  }
 }
 for(const k of [-1,1]){
  if(p.style==='sweep'||p.style==='curl'){
   const col=p.style==='curl'?black:[.31,.211,.145],w=p.style==='curl'?.006:.004;
   const rim=(x,h)=>[k*(.062+x),y+.151+h,.158];
   const outline=[[-.054,.027],[-.04,.038],[.046,.038],[.059,.026],[.05,-.023],[.032,-.036],[-.034,-.036],[-.05,-.022]];
   outline.forEach((q,i)=>tube(rim(...q),rim(...outline[(i+1)%8]),w,w,col,5));
   tube(rim(-.054,.014),[0,y+.169,.16],w,w,col);
   tube(rim(.057,.021),[k*.152,y+.167,.004],w,w,col)
  }
  if(p.style==='fringe'){
   tube([0,y+.084,.149],[k*.052,y+.074,.126],.009,.006,dark);
   tube([0,y+.009,.107],[k*.05,y+.018,.098],.012,.005,dark)
  }
 }
}
function suitePlaid(p,x,kh,kf,fh,ff,torso,tube){
 const light=p.style==='fringe',stripe=light?[.89,.91,.89]:[.41,.51,.65];
 function segment(a,b,r,s){
  const point=t=>a.map((v,i)=>v+t*(b[i]-v)),radius=t=>r+(s-r)*t+.002;
  for(const t of [.14,.22,.64,.72]){
   const u=t+(light?.06:.025);
   tube(point(t),point(u),radius(t),radius(u),stripe,10)
  }
  for(const k of [-1,1])tube([a[0]+k*r*.44,a[1],a[2]+r*.86],[b[0]+k*s*.44,b[1],b[2]+s*.86],.004,.004,stripe,5)
 }
 segment([x*.823,torso+.045,-.018],[x,kh,kf],.103,.082);
 segment([x,kh,kf],[x,fh+.045,ff],.082,.057)
}
function talkRoommate(v){
 chatWith([{v,kind:'room',name:'Roommate'}],0)
}
