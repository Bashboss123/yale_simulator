// The York Street front of Davenport: grey sandstone, five pointed gables over stone bays,
// after davenport.yale.edu/about/photos-davenport-college and the photographs at
// en.wikipedia.org/wiki/Davenport_College. Gable places follow their shadows on the 2023
// aerial photograph; the windows between the bays are estimated.
const yorkGables=[-17.5,-6,3.6,13.4,23.6],yorkStone=[106,[1.02,.99,.95],2.6];
const yorkEdge=(o,ring,i)=>o.name==='Davenport College'&&ring===o.p&&i===0;
function dcYork(o){
 const {pad:Y,base}=buildingPad(o.p),h=o.h,low=Math.min(base-Y,-1),trim=[.80,.77,.70],slate=[109,[1.15,1.17,1.18],3];
 group(...center([o.p[0],o.p[1]]));
 const K=hallKit(o,0,{wall:yorkStone,trim,sash:4,reveal:trim,roof:slate,plan:{Y,a:.5,at:dcWorld,local:p=>dcLocal(...p)}});
 const A=dcLocal(...o.p[0]),B=dcLocal(...o.p[1]),f=K.frame(A,B,[9,0]),L=f.len,W=4.1,rise=5;
 const X=v=>{const [,a]=f.at(0),[,b]=f.at(L);return (v-a)/(b-a)*L};
 const gables=yorkGables.map(X).sort((a,b)=>a-b),voids=[];let at=0;
 for(const [v,w,open] of wallRuns(o.p[0],o.p[1],dist(o.p[0],o.p[1]))){
  const l=dist(v,w);if(open){const top=Math.max(ground(...v),ground(...w))+5.34-Y;voids.push({x:at+l/2,w:l,h:low-1,v:top-low+1,top})}at+=l
 }
 // frame() may run the edge the other way round.
 const [p0]=[f.at(0)],flip=dist(p0,A)>1;if(flip)for(const q of voids)q.x=L-q.x;
 const line=[[0,h+.5]];for(const x of gables)line.push([x-W,h+.5],[x,h+rise],[x+W,h+.5]);line.push([L,h+.5]);
 const holes=[],free=(x,w,b,t)=>!voids.some(q=>Math.abs(q.x-x)<(q.w+w)/2+1.9&&b<q.top+1);
 for(const x of gables)holes.push({x,h:h+.75,w:1.44,v:1.7,n:2,hood:1});
 // Pairs of small lights between the bays, and low arched ones on the ground floor.
 const stops=[0,...gables,L];
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1]+(i>1?2.5:.6),b=stops[i]-(i<stops.length-1?2.5:.6),n=Math.max(1,Math.round((b-a)/3.1));
  for(let k=0;k<n;k++){const x=a+(k+.5)*(b-a)/n;
   for(const [y,v,arch] of [[1.1,2,1],[5.1,1.9],[9.1,1.8]])if(free(x,1.5,y,y+v))holes.push(arch?{x,h:y,w:1.5,v,n:2,k:.42}:{x,h:y,w:1.44,v,n:2,hood:1})}
 }
 for(const x of gables)for(const s of [-1,1])if(free(x+s*1.1,1.5,1,3.2))holes.push({x:x+s*1.05,h:1.1,w:1.5,v:2,n:2,k:.42});
 rescoWall(f,0,L,low,line,holes,voids,yorkStone,q=>rescoWindow(f,q,trim));
 K.coping(f,line.map(([x,y])=>[x,y+.02]),.3,trim,{z:.12,back:.5});
 for(const y of [4.3,8.35,h-.25])for(let i=0,a=0;i<=voids.length;i++){const q=voids[i],b=q&&y<q.top+.6?q.x-q.w/2-.7:L;if(b>a)f.box((a+b)/2,y,b-a,.2,0,.12,trim);if(!q)break;a=y<q.top+.6?q.x+q.w/2+.7:L;if(a===L)break}
 // Behind the parapet, and the slate roof of each gable running back to the ridge.
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];f.poly([[a[0],h-.2],[b[0],h-.2],b,a],-.45,...yorkStone)}
 const P=(x,y,z)=>f.pt(x,y,z),tile=(a,b,c,d,x,y)=>quad(a,b,c,d,slate[0],slate[1],x/3,y/3);
 for(const x of gables){
  const depth=5;for(const s of [-1,1])tile(P(x+s*W,h+.1,-.4),P(x+s*W,h+.1,-depth),P(x,h+rise-.4,-depth),P(x,h+rise-.4,-.4),depth,6);
  quad(P(x-W,h,-depth),P(x+W,h,-depth),P(x,h+rise-.4,-depth),P(x,h+rise-.4,-depth),13,rescoTints.lead);
  f.box(x,h+rise+.3,.34,.8,-.3,.5,trim);for(const s of [-1,1])f.box(x+s*(W-.1),h-.3,.6,1.1,-.3,.6,trim);
  // A stone bay of two floors with tracery panels between its lights.
  K.oriel(f,x,voids.some(q=>Math.abs(q.x-x)<3)?6.5:4.3,h-.7,{w:3.5,depth:.95,floors:voids.some(q=>Math.abs(q.x-x)<3)?[[7,1.7],[9.6,1.6]]:[[5,2.1],[8.8,2.1]],n:4,M:rescoWalls.pale,crown:true,q:{cols:2,rows:6,mull:.13,heads:1,transom:.6}})
 }
 // Carved arms between the floors of the bays and in the points of the gables, spouts at their
 // feet, corner stones, and a molded foot along the street.
 gables.forEach((x,i)=>{const gate=voids.some(q=>Math.abs(q.x-x)<3),y=gate?9.12:7.95;carvedShield(f,x,y,.42,.96,trim,i);for(const s of [-1,1])carvedShield(f,x+s*.78,y,.24,.96,trim,i+1+(s>0));carvedShield(f,x,h+3.55,.5,.01,trim,i+2);leafKnob(f.pt(x,(gate?6.5:4.3)-1.1,.18),.32,trim);
  leafKnob(f.pt(x,h+rise+1.2,-.05),.27,trim);leafKnob(f.pt(x,h+rise+1.5,-.05),.15,trim);for(const s of [-1,1])gargoyle(f,x+s*W,h-.35,.25,.75,shade(trim,.9))});
 for(const [x,s] of [[0,1],[L,-1]])for(let y=-.6,i=0;y<h-.3;y+=.44,i++){const l=i%2?.4:.64;f.rect(Math.min(x,x+s*l),Math.max(x,x+s*l),y,y+.425,.03,13,shade(trim,.93+.12*rescoHash(i,x)))}
 {const y=Math.max(...[0,.25,.5,.75,1].map(t=>ground(...dcWorld(...f.at(L*t,.4)))-Y));let a=0;for(const q of voids.concat({x:L+.9,w:0}).sort((p,q)=>p.x-q.x)){const b=q.x-q.w/2-.9;if(b>a&&y<1)dripMold(f,a,b,Math.min(y+.42,.78),0,.13,.2,trim);a=q.x+q.w/2+.9}}
 for(const x of [(gables[0]+gables[1])/2,(gables[3]+gables[4])/2]){const [u,v]=f.at(x,-3.2);K.chimney(u,v,h+.5,h+6.4,1.5,1)}
}
// White lanterns on the ridges of the other ranges.
function dcLanterns(){
 const o=buildings.find(b=>b.name==='Davenport College'&&b.campus),wing=buildings.find(b=>b.range==='side wing');if(!o||!wing)return;
 const green=[.36,.52,.45],copper=[.42,.58,.50];
 {
  // Over the tall north range, with a green dome.
  const Y=alleyFloor(),K=planKit(dcWorld,Y,.5),T=rescoKit({K,trim:rescoWhite}),h=wing.h-dcRise+2.4,u=-54,v=-28.7;group(...dcWorld(u,v));
  K.B(u,v,h,3.1,3.1,.9,rescoWhite);K.B(u,v,h+.9,3.4,3.4,.16,rescoWhite);T.lantern(u,v,1.25,h+1.06,h+3.9,{n:8,k:.5,open:.55});T.cap(u,v,h+3.9,1.3,1.5,copper,8,1.5)
 }
 {
  // Where the ranges between the two courts meet, and a small one toward Pierson.
  const Y=buildingPad(o.p).pad,K=planKit(dcWorld,Y,.5),T=rescoKit({K,trim:rescoWhite});
  let u=-81,v=25,h=o.h+1.2;group(...dcWorld(u,v));K.B(u,v,h-1.4,2.7,2.7,2.5,rescoWhite);K.B(u,v,h+1.1,3,3,.16,rescoWhite);T.lantern(u,v,1.05,h+1.26,h+3.5,{n:8,k:.5,open:.55});T.cap(u,v,h+3.5,1.12,1.25,green,8,1.3);
  u=-33.5;v=27.5;h=o.h+2.2;group(...dcWorld(u,v));T.lantern(u,v,.6,h-1.2,h+1.1,{n:4,k:.5,open:.5,slats:true});T.lathe(u,v,[[h+1.1,.8,green],[h+1.7,.36,green],[h+2.2,.03,green]],4)
 }
}
