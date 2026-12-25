// Sterling rooms rebuilt from the library's 1931 floor plan and photographs of
// the restored building. Sources:
// onlineexhibits.library.yale.edu/s/architecturalhistorysml (plan, nave, corridor)
// yalealumnimagazine.com/articles/3976 (nave and lounge after the 2014 restoration)
// Every surface is drawn here. No photograph is part of the game.
const smlAshlar=110,smlSheet=111,smlBuff=112;
// One course of random stones around a 512 pixel sheet, without a seam: [start, width].
function stoneCourse(rand,least,most){
 const stones=[],from=rand()*512;let at=0;
 while(512-at>most){const w=Math.min(least+rand()*(most-least),512-at-least);stones.push([from+at,w]);at+=w}
 stones.push([from+at,512-at]);
 return stones.map(([x,w])=>[x%512,w])
}
// Cleaned walls: pale limestone and tan sandstone in level courses, thin joints.
// One sheet covers four metres of wall and repeats.
function sterlingAshlar(){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 let seed=431;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 g.fillStyle='#b9a688';g.fillRect(0,0,512,512);
 const rows=[52,40,58,44,62,48,54,42,60,52];let y=0;
 const tones=['#dccfb5','#d8c8a9','#dfd3bb','#d6c39f','#d2bd98','#d9cbb0','#ddd0b6'];
 rows.forEach((h,j)=>{
  // Whole courses lean toward one stone, which gives the walls their bands.
  const tan=j%3===1;
  for(const [x,w] of stoneCourse(rand,74,162)){
   const tone=tan?tones[3+Math.floor(rand()*2)]:tones[[0,1,2,5,6][Math.floor(rand()*5)]];
   for(const s of [0,-512]){
    g.fillStyle=tone;g.fillRect(x+s+.7,y+.7,w-1.4,h-1.4);
    g.fillStyle='#fff6e018';g.fillRect(x+s+1,y+1,w-2,2);g.fillStyle='#5a432718';g.fillRect(x+s+1,y+h-3,w-2,2)
   }
  }
  y+=h
 });
 for(let i=0;i<9000;i++){g.fillStyle=i%2?'#fff3d820':'#6b4f2c1c';g.fillRect(rand()*512,rand()*512,1+rand()*5,1+rand())}
 return g.getImageData(0,0,512,512).data
}
// Buff brick with raked joints, two metres to a sheet, for the music library.
function sterlingBrick(){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 let seed=613;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 g.fillStyle='#8f7450';g.fillRect(0,0,512,512);
 for(let j=0;j<32;j++)for(let i=0;i<=8;i++){
  const x=i*64-(j%2?32:0),tone=['#c89f62','#d2aa6c','#bd9258','#cba468','#d8b277','#b98c53'][((i%8)*7+j*5+(i%8)*j)%6];
  g.fillStyle=tone;g.fillRect(x+1,j*16+1,62,14);g.fillStyle='#fff0c822';g.fillRect(x+1,j*16+1,62,2)
 }
 for(let i=0;i<6000;i++){g.fillStyle=i%2?'#ffe9b81c':'#5b3b1a22';g.fillRect(rand()*512,rand()*512,1+rand()*6,1.5)}
 return g.getImageData(0,0,512,512).data
}
// Four sheets: catalog drawers, carpet, leaded skylight and exhibition panels.
function sterlingSheet(){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 const fill=(x,y,w,h,C)=>{g.fillStyle=C;g.fillRect(x,y,w,h)};
 let seed=97;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 // Oak drawers with a brass pull and a card in a frame.
 fill(0,0,256,256,'#3d2110');
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const x=i*32,y=j*32;fill(x+1,y+1,30,30,['#a4622d','#9a5a28','#ad6b33','#a0602f'][(i*3+j*5+i*j)%4]);
  fill(x+2,y+2,28,2,'#c98a4a');fill(x+2,y+28,28,2,'#5a3014');
  fill(x+8,y+7,16,9,'#c8a04c');fill(x+9,y+8,14,7,'#efe3c4');fill(x+11,y+10,9,1,'#5b4a35');fill(x+11,y+12,6,1,'#5b4a35');
  fill(x+13,y+19,6,5,'#d8ad55');fill(x+14,y+23,4,2,'#6d4a18')
 }
 // Navy broadloom with cream and sage flowers.
 fill(256,0,256,256,'#1f2a37');
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const x=256+i*32+16,y=j*32+16,flip=(i+j)%2;
  g.strokeStyle=flip?'#8d8a74':'#5f7a72';g.lineWidth=2;g.beginPath();g.arc(x,y,12,flip?0:Math.PI,flip?Math.PI*1.4:Math.PI*2.4);g.stroke();
  for(let k=0;k<5;k++){const a=k*1.2566+i;g.fillStyle=flip?'#cbbd98':'#7f93a0';g.beginPath();g.arc(x+5*Math.cos(a),y+5*Math.sin(a),2.7,0,7);g.fill()}
  g.fillStyle='#b98a4c';g.beginPath();g.arc(x,y,2.2,0,7);g.fill()
 }
 // Old glass between dark cames.
 fill(0,256,256,256,'#3c4246');
 for(let j=0;j<8;j++)for(let i=0;i<8;i++)fill(i*32+1.5,256+j*32+1.5,29,29,['#dfeaf0','#eaf1ef','#c8dde6','#f4efd9','#d6e6ea'][Math.floor(rand()*5)]);
 for(let i=0;i<=256;i+=64){fill(i-2,256,4,256,'#23282b');fill(0,254+i,256,4,'#23282b')}
 for(const x of [64,192])for(const y of [320,448]){g.strokeStyle='#7f8f74';g.lineWidth=5;g.strokeRect(x-22,y-22,44,44);fill(x-9,y-9,18,18,'#d8b765')}
 // Sheets, prints and labels on linen.
 fill(256,256,256,256,'#eee7d6');
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const x=264+i*62,y=264+j*124,w=46+rand()*8,h=60+rand()*30;
  fill(x+2,y+2,w,h,'#00000022');fill(x,y,w,h,['#fbf6e6','#d9c79f','#c9d3cf','#efe0bd'][(i+j*3)%4]);
  if((i+j)%2){fill(x+5,y+6,w-10,h*.5,['#5c6d5c','#7a4b34','#35506b'][(i+j*2)%3]);g.fillStyle='#e6cf9a';g.beginPath();g.arc(x+w/2,y+6+h*.25,h*.13,0,7);g.fill();for(let k=0;k<4;k++)fill(x+6,y+h*.66+k*5,w-14-(k*7)%12,1.6,'#6d6353')}
  else for(let k=0;k<11;k++)fill(x+6,y+7+k*5.4,w-12-(k*11)%14,1.5,'#6d6353');
  fill(x+6,y+h+7,26,12,'#ffffff');fill(x+8,y+h+10,20,1.3,'#777');fill(x+8,y+h+14,14,1.3,'#777')
 }
 return g.getImageData(0,0,512,512).data
}
// A quarter of the sheet across a quad, split so it can repeat.
function smlPatch(A,B,C,D,sheet,u=1,v=1,color=white){
 const ox=sheet%2*.5+.002,oy=(sheet>>1)*.5+.002,mixed=(s,t)=>A.map((a,k)=>(a*(1-s)+B[k]*s)*(1-t)+(D[k]*(1-s)+C[k]*s)*t);
 for(let i=0;i<u;i++)for(let j=0;j<v;j++){
  const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>mixed(a/u,b/v)),t=[[0,1],[1,1],[1,0],[0,0]];
  for(const k of [0,1,2,2,3,0])vertex(p[k],ox+.496*t[k][0],oy+.496*t[k][1],smlSheet,color)
 }
}
// Round, turned or tapered pieces from a list of [height, radius, color].
function smlTurned(P,x,z,n,profile,turn=.5){
 const q=([h,r],j)=>P(x+r*Math.cos((j+turn)*2*PI/n),z+r*Math.sin((j+turn)*2*PI/n),h);
 for(let k=1;k<profile.length;k++)for(let j=0;j<n;j++){
  const lo=profile[k-1],hi=profile[k];if(!hi[2])continue;
  quad(q(lo,j),q(lo,j+1),q(hi,j+1),q(hi,j),13,shade(hi[2],.93+.07*Math.cos(j*2*PI/n)))
 }
}
// A reading room chair: slim legs, a leather seat and a slatted back. Local x
// points away from the table.
function smlChair(box,y,seat,wood,leather){
 for(const z of [-.2,.2]){
  box(-.19,z,y,.045,.045,seat-.02,wood);box(.2,z,y,.045,.045,seat+.5,wood);
  box(0,z,y+.17,.36,.03,.035,wood)
 }
 box(0,0,y+seat-.05,.46,.47,.04,wood);box(-.01,0,y+seat-.01,.41,.42,.05,leather);
 box(.2,0,y+seat+.41,.05,.45,.1,wood);box(.2,0,y+seat+.1,.035,.38,.04,wood);
 for(const z of [-.11,0,.11])box(.2,z,y+seat+.13,.022,.045,.3,wood)
}
const smlPoint=t=>Math.sqrt(Math.max(0,1-Math.abs(t)**1.46));
// Six frosted glasses on an iron ring.
function smlChandelier(P,x,z,y,top,r=.42){
 const iron=[.11,.1,.09],glass=[1.72,1.52,1.08];
 smlTurned(P,x,z,4,[[y+.3,.018],[top,.018,iron]]);
 smlTurned(P,x,z,8,[[y+.1,.02],[y+.16,.1,iron],[y+.3,.05,iron]]);
 smlTurned(P,x,z,12,[[y+.12,r],[y+.17,r,iron]]);
 for(let k=0;k<6;k++){
  const X=x+r*Math.cos(k*PI/3),Z=z+r*Math.sin(k*PI/3);
  smlTurned(P,X,Z,6,[[y-.16,.01],[y-.16,.075,glass],[y+.12,.095,glass],[y+.17,.1,iron]]);
  quad(P(x,z,y+.14),P(X,Z,y+.14),P(X,Z,y+.17),P(x,z,y+.17),13,iron)
 }
}
// The old card catalog beside the nave: a plaster vault with skylights, walls of
// drawers between dark pilasters, wing chairs on a flowered carpet.
function catalogLounge(i,a,b,c,d,t,B,P,slab,stop){
 const plaster=[.93,.79,.5],rib=[.98,.87,.62],oak=[.27,.15,.085],walnut=[.17,.094,.058],gold=[.86,.63,.28],m=(a+c)/2,R=(c-a)/2;
 const spring=4.05,rise=1.62,start=b+10,bays=Math.round((d-start)/4),W=(d-start)/bays;
 const arch=(x,z,lift=0)=>P(m+x*R,z,spring+rise*Math.sqrt(Math.max(0,1-x*x*.985))+lift);
 slab(a,b,c-a,start-b,.063,[.6,.51,.385]);
 for(let k=0;k<bays*2;k++)smlPatch(P(a+.35,start+k*W/2,.07),P(c-.35,start+k*W/2,.07),P(c-.35,start+(k+1)*W/2,.07),P(a+.35,start+(k+1)*W/2,.07),1,3,1);
 for(const x of [a+.2,c-.2])B(x,(start+d)/2,.05,.34,d-start,.03,[.09,.1,.12]);
 for(let k=Math.floor((b-start)/W);k<bays;k++){
  const z=start+k*W,z1=Math.max(b,z),z2=z+W;if(z2<=b)continue;
  const light=k>=0;
  for(let j=0;j<16;j++){
   const l=-1+j/8,r=l+1/8,mid=Math.abs(l+1/16)<.44;
   if(light&&mid){
    // A leaded light sits in the crown of every bay.
    for(const [p,q] of [[z1,z+.72],[z2-.72,z2]])quad(arch(l,p),arch(r,p),arch(r,q),arch(l,q),13,shade(plaster,1.02));
   }else quad(arch(l,z1),arch(r,z1),arch(r,z2),arch(l,z2),13,shade(plaster,.93+.03*(j%3)))
  }
  if(light){
   const x=.4375,y=spring+rise+.12,p=(u,v)=>P(m+u*R,v,y);
   smlPatch(p(-x,z+.72),p(x,z+.72),p(x,z2-.72),p(-x,z2-.72),2,2,2,[1.5,1.62,1.72]);
   for(const s of [-1,1])quad(arch(s*x,z+.72),arch(s*x,z2-.72),p(s*x,z2-.72),p(s*x,z+.72),13,rib);
   for(const v of [z+.72,z2-.72])for(let j=0;j<4;j++){const l=-x+j*x/2,r=l+x/2;quad(arch(l,v),arch(r,v),p(r,v),p(l,v),13,rib)}
   smlChandelier(P,m,z+.34,3.35,spring+rise)
  }
  // A moulded band crosses the vault between bays.
  for(let j=0;j<16;j++){
   const l=-1+j/8,r=l+1/8;
   for(const [w,h] of [[.2,-.07],[.09,-.14]]){
    quad(arch(l,z1-w,h),arch(r,z1-w,h),arch(r,z1+w,h),arch(l,z1+w,h),13,rib);
    for(const s of [-1,1])quad(arch(l,z1+s*w,h),arch(r,z1+s*w,h),arch(r,z1+s*w),arch(l,z1+s*w),13,shade(rib,.8))
   }
  }
 }
 // Plaster closes the space between the vault and the lower aisle ceiling.
 B(c-.07,(b+d)/2,spring+.02,.14,d-b,1.86,[.93,.85,.69],smlAshlar);B(c-.1,(b+d)/2,spring-.1,.24,d-b,.16,rib);
 // Dark casework on the Starr side, left clear at the doors.
 const open=(z,w)=>smlGaps.some(g=>(g.i===i||g.j===i)&&g.vertical&&Math.abs(g.line-a)<.01&&z+w/2>g.l-.12&&z-w/2<g.r+.12);
 for(let k=0;k<bays;k++){
  const z=start+(k+.5)*W;
  for(let n=-2;n<=2;n++){
   const Z=z+n*(W-.5)/5,w=(W-.5)/5;if(open(Z,w))continue;
   B(a+.26,Z,.05,.44,w,2.02,walnut);B(a+.3,Z,.05,.46,w,.2,oak);B(a+.31,Z,2.05,.56,w,.1,oak);
   smlPatch(P(a+.487,Z+w/2,.27),P(a+.487,Z-w/2,.27),P(a+.487,Z-w/2,2),P(a+.487,Z+w/2,2),0,1,2);
   stop(a+.26,Z,.44,w)
  }
  const Z=start+k*W;
  if(!open(Z,.5)){
   B(a+.32,Z,.05,.6,.5,3.2,walnut);B(a+.34,Z,.05,.68,.6,.26,oak);B(a+.36,Z,2.95,.74,.66,.34,oak);B(a+.63,Z,.6,.03,.3,2.05,oak);stop(a+.32,Z,.6,.5);
   for(let j=0;j<5;j++)B(a+.72,Z-.24+j*.12,3.02,.05,.07,.2,gold)
  }
 }
 const chair=(x,z,s,col,wing)=>{
  B(x,z,.17,.76,.74,.26,shade(col,.82));B(x-s*.03,z,.4,.66,.56,.13,col);
  B(x-s*.36,z,.3,.17,.72,wing?.92:.56,col);
  for(const e of [-1,1]){B(x,z+e*.36,.3,.74,.14,.34,shade(col,.93));if(wing)B(x-s*.24,z+e*.35,.64,.24,.1,.52,col);for(const f of [-1,1])B(x+f*.3,z+e*.3,.06,.07,.07,.13,walnut)}
  stop(x,z,.78,.78)
 };
 const lamp=(x,z)=>{
  smlTurned(P,x,z,8,[[.5,.27],[.54,.27,oak]]);B(x,z,.06,.07,.07,.48,walnut);
  smlTurned(P,x,z,8,[[.54,.09,gold],[.6,.05,gold],[.92,.03,gold]]);
  smlTurned(P,x,z,10,[[.92,.2],[1.26,.11,[.12,.13,.15]]]);smlTurned(P,x,z,8,[[.93,.02],[.93,.17,[1.7,1.5,1.05]]]);stop(x,z,.5,.5)
 };
 const yellow=[.83,.66,.22],mauve=[.45,.29,.27];
 for(let k=0;k<bays;k++){
  const z=start+(k+.5)*W,x=m-.9;if(open(z,2.2))continue;
  // A low table with chairs on both sides, as in the restored room.
  const col=k%2?mauve:yellow;
  for(const s of [-1,1])for(const e of [-1,1])chair(x+s*1.12,z+e*.62,-s,s>0&&k%2===0?mauve:col,col===yellow&&!(s>0&&k%2===0));
  B(x,z,.4,.82,1.5,.035,[.45,.52,.44]);for(const s of [-1,1])for(const e of [-1,1])B(x+s*.36,z+e*.68,.06,.035,.035,.34,[.1,.1,.09]);
  B(x+.1,z-.2,.436,.3,.4,.05,[.18,.3,.42]);B(x-.12,z+.34,.436,.26,.34,.03,[.6,.22,.16]);stop(x,z,.82,1.5);
  lamp(x-1.12,z+1.5);
  for(const [s,e,n] of [[-1,-1,0],[1,1,1]])if((k*3+n*2)%5<3){
   const at=P(x+s*1.06,z+e*.62,.05);castAt(at,P(x,z+e*.62,.05),['read','write','talk'][(k+n)%3],{sit:.53,table:.6,when:inRoom(i)})
  }
 }
}
// The exhibit corridor is a stone cloister: ribbed bays, lanterns, windows to the
// courtyard and lit glass cases along the wall.
function smlCloister(i,a,b,c,d,t,B,P,slab,stop){
 const stone=[.84,.765,.63],pale=[.93,.87,.75],iron=[.09,.088,.085],W=c-a,D=d-b,n=(b+d)/2,bays=8,L=W/bays,spring=2.75,rise=2.25;
 floorSlabs(P,a,b,W,D);
 const roof=(k,u,v,lift=0)=>P(a+(k+.5+u/2)*L,n+v*D/2,spring+rise*Math.max(smlPoint(u),smlPoint(v))+lift);
 const strip=(pt,w,h,col,N=16)=>{
  // A rib along pt(s), s from -1 to 1. It returns [point, sideways in plan].
  for(let j=0;j<N;j++){
   const [p,s]=pt(-1+2*j/N),[q,r]=pt(-1+2*(j+1)/N),e=(p,s,k,y)=>[p[0]+s[0]*k*w,p[1]-y,p[2]+s[1]*k*w];
   quad(e(p,s,-1,h),e(p,s,1,h),e(q,r,1,h),e(q,r,-1,h),13,col);
   for(const k of [-1,1])quad(e(p,s,k,0),e(p,s,k,h),e(q,r,k,h),e(q,r,k,0),13,shade(col,.82))
  }
 };
 const dir=(x,z)=>{const p=P(a,b,0),q=P(a+x,b+z,0),l=Math.hypot(q[0]-p[0],q[2]-p[2]);return [(q[0]-p[0])/l,(q[2]-p[2])/l]};
 const along=dir(1,0),over=dir(0,1);
 const open=(line,x,w)=>smlGaps.some(g=>(g.i===i||g.j===i)&&!g.vertical&&Math.abs(g.line-line)<.01&&x+w/2>g.l-.1&&x-w/2<g.r+.1);
 for(let k=0;k<bays;k++){
  const x=a+(k+.5)*L,G=10;
  for(let p=0;p<G;p++)for(let q=0;q<G;q++){
   const u=-1+2*p/G,v=-1+2*q/G,s=2/G,tone=shade(stone,.95+.05*((p*5+q*3)%4)/3);
   quad(roof(k,u,v),roof(k,u+s,v),roof(k,u+s,v+s),roof(k,u,v+s),13,tone)
  }
  for(const s of [-1,1]){const o=dir(L,-s*D);strip(e=>[roof(k,e,s*e),o],.09,.13,pale,12)}
  strip(e=>[roof(k,e,0),over],.06,.09,stone,8);strip(e=>[roof(k,0,e),along],.06,.09,stone,8);
  // Boss and lantern.
  smlTurned(P,x,n,8,[[spring+rise-.26,.05],[spring+rise-.2,.2,pale],[spring+rise-.02,.24,stone]]);
  if(k%2===0){
   smlTurned(P,x,n,4,[[3.62,.014],[spring+rise-.2,.014,iron]]);
   smlTurned(P,x,n,6,[[3.02,.04],[3.06,.16,iron],[3.1,.17,[1.75,1.52,1.02]],[3.44,.17,[1.75,1.52,1.02]],[3.48,.2,iron],[3.66,.03,iron]]);
   for(let j=0;j<6;j++){const A=j*PI/3+PI/6;smlTurned(P,x+.172*Math.cos(A),n+.172*Math.sin(A),4,[[3.08,.014],[3.47,.014,iron]])}
  }
  // Courtyard windows with stone mullions, below the wall arch.
  if(!open(b,x,2.7)){
   B(x,b+.12,.92,2.6,.2,.16,pale);
   for(let j=0;j<8;j++){
    const l=-1.12+j*.28,r=l+.28,y=q=>2.62+1.22*smlPoint(q/1.24);
    const g=(u,h)=>P(x+u,b+.16,h);quad(g(l,1.08),g(r,1.08),g(r,y(r)),g(l,y(l)),18,[1.25,1.32,1.4],1,2.2);
    const f=(u,o,h=0)=>P(x+u*(1+o),b+.24,y(u)+h+o*.9);quad(f(l,0),f(r,0),f(r,.13,.1),f(l,.13,.1),13,pale)
   }
   for(const u of [-1.2,-.56,0,.56,1.2])B(x+u,b+.2,1.08,Math.abs(u)>1?.14:.07,.16,Math.abs(u)>1?1.6:u?2.35:2.7,pale);
   B(x,b+.2,2.45,2.3,.12,.07,pale)
  }
  // Tall lit cases stand against the inner wall.
  if(!open(d,x,2.9)&&k>0&&k<bays-1){
   const z=d-.5,w=2.7;
   for(const s of [-1,1])for(const e of [-1,1])B(x+s*(w/2-.05),z+e*.3,.05,.05,.05,.8,iron);
   B(x,z,.84,w,.68,.07,iron);B(x,z+.31,.9,w-.06,.03,1.16,[1.02,.98,.86]);
   smlPatch(P(x+w/2-.08,z+.285,.96),P(x-w/2+.08,z+.285,.96),P(x-w/2+.08,z+.285,2),P(x+w/2-.08,z+.285,2),3,2,1,[1.02,.99,.9]);
   B(x,z,2.05,w,.68,.07,iron);B(x,z-.1,2.02,w-.2,.1,.03,[1.9,1.75,1.3]);
   for(const u of [-w/2+.03,-w/6,w/6,w/2-.03])B(x+u,z-.32,.9,.035,.035,1.16,iron);
   stop(x,z,w,.72)
  }
  // Sloping table cases down the window side.
  if(!open(b,x,3.2)&&k%2===1){
   const z=b+.78,w=2.5;
   for(const s of [-1,1])for(const e of [-1,1])B(x+s*(w/2-.1),z+e*.24,.05,.05,.05,.8,iron);
   B(x,z,.8,w,.66,.09,iron);const g=(u,v,h)=>P(x+u,z+v,h);
   smlPatch(g(-w/2+.06,.29,.9),g(w/2-.06,.29,.9),g(w/2-.06,-.29,1.06),g(-w/2+.06,-.29,1.06),3,2,1,[1,.97,.88]);
   for(const s of [-1,1])quad(g(s*w/2,.33,.88),g(s*w/2,-.33,.88),g(s*w/2,-.33,1.16),g(s*w/2,.33,.96),13,iron);
   B(x,z-.33,1.12,w,.04,.05,iron);B(x,z+.33,.93,w,.04,.04,iron);stop(x,z,w,.7)
  }
 }
 for(let k=0;k<=bays;k++){
  const x=clamp(a+k*L,a+.16,c-.16);
  strip(e=>[P(x,n+e*D/2,spring+rise*smlPoint(e)),along],.15,.17,pale);
  for(const [line,s] of [[b,1],[d,-1]])if(!open(line,x,.5)){
   // Wall shafts end in carved corbels, one reader each.
   B(x,line+s*.1,.05,.34,.2,2.5,stone);B(x,line+s*.13,.05,.44,.26,.3,pale);
   smlTurned(P,x,line+s*.2,8,[[2.3,.05],[2.5,.14,stone],[2.78,.23,pale]]);
   smlTurned(P,x,line+s*.33,6,[[2.42,.03],[2.47,.075,pale],[2.6,.07,pale],[2.65,.02,pale]])
  }
 }
}
// Large worn flags, laid at a comfortable scale in every hall.
function floorSlabs(P,x,z,w,l,h=.066){
 quad(P(x,z,h),P(x+w,z,h),P(x+w,z+l,h),P(x,z+l,h),82,white,w/4,l/4)
}
// The exhibition room next to Manuscripts keeps its fan vault.
function exhibitionRoom(i,a,b,c,d,t,B,P,slab,stop){
 const stone=[.86,.785,.65],pale=[.95,.89,.77],iron=[.09,.088,.085],gold=[.9,.67,.3],W=c-a,D=d-b,m=(a+c)/2,n=(b+d)/2;
 floorSlabs(P,a,b,W,D);
 const nz=3,L=D/nz,spring=3.6,rise=2.6;
 // Fans spread from every corner. Height grows with distance from the corner.
 for(let j=0;j<nz;j++)for(const s of [-1,1])for(const e of [-1,1]){
  const X=s<0?a:c,Z=b+(j+(e<0?0:1))*L,rx=W/2,rz=L/2,N=10,M=6;
  const p=(k,r)=>{
   const A=k/N*PI/2,q=Math.min(1/Math.max(Math.cos(A),1e-6),1/Math.max(Math.sin(A),1e-6)),f=r/M;
   const u=Math.min(1,f*q*Math.cos(A)),v=Math.min(1,f*q*Math.sin(A)),t=Math.min(1,Math.hypot(u,v));
   return P(X-s*u*rx,Z-e*v*rz,spring+rise*Math.sqrt(1-(1-t)**2))
  };
  for(let k=0;k<N;k++)for(let r=0;r<M;r++)quad(p(k,r),p(k+1,r),p(k+1,r+1),p(k,r+1),13,shade(r===M-1?pale:stone,k%2?.93:1.02))
 }
 for(let j=0;j<nz;j++)smlChandelier(P,m,b+(j+.5)*L,3.2,spring+rise,.5);
 const open=(vertical,line,x,w)=>smlGaps.some(g=>(g.i===i||g.j===i)&&g.vertical===vertical&&Math.abs(g.line-line)<.01&&x+w/2>g.l-.1&&x-w/2<g.r+.1);
 const wallCase=(v,line,s,x,w)=>{
  if(open(v,line,x,w))return;
  const box=(q,o,y,l,e,h,C)=>v?B(line+s*o,q,y,e,l,h,C):B(q,line+s*o,y,l,e,h,C),pt=(q,o,y)=>v?P(line+s*o,q,y):P(q,line+s*o,y);
  box(x,.42,.05,w,.62,.86,[.25,.14,.085]);box(x,.42,.9,w,.66,.05,gold);box(x,.14,.95,w-.06,.04,1.2,[1,.96,.86]);
  smlPatch(pt(x-w/2+.06,.17,1),pt(x+w/2-.06,.17,1),pt(x+w/2-.06,.17,2.08),pt(x-w/2+.06,.17,2.08),3,1,1,[1.02,.99,.9]);
  box(x,.42,2.15,w,.66,.07,iron);for(const e of [-1,1])box(x+e*(w/2-.02),.72,.95,.035,.035,1.2,iron);
  if(v)stop(line+s*.42,x,.66,w);else stop(x,line+s*.42,w,.66)
 };
 for(let k=0;k<5;k++)for(const [line,s] of [[a,1],[c,-1]])wallCase(true,line,s,b+(k+.5)*D/5,D/5-.5);
 for(let k=0;k<3;k++)for(const [line,s] of [[b,1],[d,-1]])wallCase(false,line,s,a+(k+.5)*W/3,W/3-.7);
 // An island of table cases, with room to walk all the way around.
 for(const z of [n-1.2,n+1.2]){
  B(m,z,.05,1.1,2.3,.82,[.25,.14,.085]);B(m,z,.87,1.2,2.4,.05,gold);
  smlPatch(P(m-.5,z+1.05,.94),P(m+.5,z+1.05,.94),P(m+.5,z-1.05,.94),P(m-.5,z-1.05,.94),3,1,1,[1,.97,.88]);
  for(const s of [-1,1])for(const e of [-1,1])B(m+s*.57,z+e*1.17,.92,.03,.03,.34,iron);
  for(const s of [-1,1]){B(m+s*.57,z,1.24,.03,2.36,.03,iron);B(m,z+s*1.17,1.24,1.16,.03,.03,iron)}
  stop(m,z,1.2,2.4)
 }
}
