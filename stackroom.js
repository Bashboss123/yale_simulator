// Reusable rows of bindings. Four strips per sheet, 1.1 m across, with
// transparent cutouts for the air between the tops of books and shelf above.
function stackBindings(layer){
 const c=canvas(512).getContext('2d');
 let seed=9317+layer*151;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const colors=['#25272a','#252d35','#4b2821','#1b3934','#2c4155','#643132','#603e2a','#312730','#9d793f','#928362','#b6aa88','#904431','#c2beaa','#92662d','#315253','#414639','#b12819'];
 const subjects=['YALE','STUDIES','LETTERS','ESSAYS','HISTORY','LONDON','REVIEW','ARCHIVES','TRANSACTIONS','ANNUAL','POETRY','NOTES','INDEX','OXFORD','REPORT','JEFFERSON'];
 for(let j=0;j<4;j++){
  const y=j*128+125;
  for(let x=0,n=0;x<505;n++){
   const series=layer===75,w=series?28:Math.floor(9+rand()*20);
   const h=series?104+j*3:Math.floor(72+45*rand());
   const col=series?['#802d25','#213747','#534531','#67211d'][j]:colors[Math.floor(rand()**1.4*colors.length)];
   const light=!series&&['#c2beaa','#b6aa88','#928362'].includes(col);
   const slant=!series&&n&&rand()<.13?(rand()-.5)*.22:0;
   if(slant)x+=8;
   c.save();c.translate(x,y);c.transform(1,0,slant,1,0,0);
   fill(c,col,0,-h,w-1,h);
   const g=c.createLinearGradient(0,0,w,0);
   for(const [t,s] of [[0,'#000b'],[.11,'#0004'],[.23,'#fff3'],[.48,'#fff1'],[.82,'#0002'],[1,'#000c']])g.addColorStop(t,s);
   fill(c,g,0,-h,w,h);fill(c,'#ffedce66',1,-h,w-2,1.5);
   const ink=light?'#2c251a':rand()<.7?'#e2c184':'#efead9';
   if(w>12){
    c.save();c.rotate(-PI/2);c.font='bold '+Math.min(10,w*.43)+'px Georgia';c.fillStyle=ink;
    c.fillText(subjects[series?j:Math.floor(rand()*subjects.length)],33,w*.65,h-42);c.restore()
   }
   if(series||rand()<.5)for(const t of [5,8,h-30])fill(c,ink,2,-h+t,w-4,1);
   if(series||rand()<.84){
    fill(c,rand()<.65?'#e3decb':'#b5aa8b',1,-25,w-2,21);c.font='6px monospace';c.fillStyle='#23221f';
    for(const [i,t] of ['PQ',String(100+n),'.B'+(n%8)].entries())c.fillText(t,2,-19+6*i,w-4)
   }
   c.restore();x+=w+(slant?9:0)+(rand()<.04&&!series?11:0)
  }
 }
 return c.getImageData(0,0,512,512).data
}
function rangeCards(){
 const c=canvas(512).getContext('2d');
 for(let i=0;i<16;i++){
  const x=i%2*256,y=Math.floor(i/2)*64;
  fill(c,'#17191a',x,y,256,64);fill(c,'#fff6db',x+6,y+5,244,54);
  c.fillStyle='#171717';c.font='bold 21px monospace';c.textAlign='center';
  c.fillText(smlRanges[i]||'RETURN',x+128,y+40,222)
 }
 return c.getImageData(0,0,512,512).data
}
const rackRows=[];
let stackMesh=null;
function planStacks(){
 rackRows.length=0;
 if(stackMesh){discard(stackMesh);stackMesh=null}
 for(const s of [-1,1]){
  smlStackProps.push([2+s*2.68,56,.38,1.62]);
  for(let j=0;j<10;j++){
   const x=2+s*(1.08+j*1.66);
   if(x< -14.1||x>9.32)continue;
   for(const [lo,hi] of [[j<=1?58.05:54.58,60.46],[62.42,68.34]]){
    rackRows.push({x,lo,hi});smlStackProps.push([x,(lo+hi)/2,.444,(hi-lo)/2+.12])
   }
  }
 }
 smlStackProps.push([-13.98,61.49,.42,.55],[-11.6,69.31,.93,.54],[8.98,59.67,.42,.48])
}
function drawStackRoom(){
 if(!naveFrame||smlTier===nightTier||mode||below||menu==='custom'||!started)return;
 const p=smlXY(player.x,player.z);
 if(!p||(!smlTier&&(p[1]<34||p[0]<-26||p[0]>26)))return;
 if(stackMesh?.level!==smlTier){
  if(stackMesh)discard(stackMesh);
  const saved=batch;batch=[];
  try{stackGeometry(smlTier);stackMesh=mesh(batch);stackMesh.level=smlTier}finally{batch=saved}
 }
 draw(stackMesh)
}
function stackGeometry(n){
 const y=naveFrame.Y+.04+2.78*n;
 function P(x,d,h){const [a,b]=naveXY(x,d);return [a,y+h,b]}
 const cream=[.86,.8,.64],lip=[.97,.93,.8],iron=[.114,.119,.114],silver=[.51,.53,.52],lamp=[1.78,1.84,1.94],wine=[.69,.09,.045];
 const angle=Math.atan2(naveFrame.uz,naveFrame.ux);
 function B(x,d,h,w,l,t,col){const [a,b]=naveXY(x,d);cube(a,y+h,b,w,l,t,13,col,angle)}
 function sheet(a,b,c,d,id,u,v,w,h,tint=white){
  function V(p,x,y){vertex(p,x,y,id,tint)}
  V(a,u,v+h);V(b,u+w,v+h);V(c,u+w,v);V(c,u+w,v);V(d,u,v);V(a,u,v+h)
 }
 function card(x,d){
  B(x,d,2.05,.367,.041,.143,iron);
  for(const t of [-1,1]){
   const q=(i,h)=>P(x+i*.176*t,d+t*.022,h);
   sheet(q(1,2.054),q(-1,2.054),q(-1,2.19),q(1,2.19),76,(n%2)*.5+.002,Math.floor(n/2)/8+.002,.496,.121)
  }
 }
 // Recessed shelf faces in independently offset bays. Sight lines continue
 // across the shelf where shorter volumes leave a gap.
 rackRows.forEach(({x,lo,hi},i)=>{
  const length=hi-lo,d=(lo+hi)*.5,count=Math.round(length/1.12),step=length/count;
  B(x,d,.015,.586,length,.11,cream);
  for(let j=0;j<=count;j++){
   const z=lo+j*step;
   for(const s of [-1,1]){
    B(x+s*.279,z,.06,.051,.058,2.6,cream);
    B(x+s*.302,z+.018,.08,.012,.014,2.54,lip)
   }
   if(j===0||j===count)B(x,z,2.28,.61,.061,.105,cream)
  }
  for(let k=0;k<=7;k++){
   const h=.126+.305*k;
   B(x,d,h,.586,length,.026,iron);
   if(k===7)break;
   for(let j=0;j<count;j++){
    const z=lo+j*step;
    for(const s of [-1,1]){
     const hash=Math.imul(0x45d9f3b,(1+n*509+i*109+k*11+j)*31+s)>>>0;
     const a=x+s*(.216+.012*((hash>>>9)%5));
     const q=(u,v)=>P(a,z+u,h+.025+v);
     const r=s<0?step:0,t=step-r;
     sheet(q(r,0),q(t,0),q(t,.283),q(r,.283),71+(hash>>>26)%4,.001,((hash>>>16)%4)*.25+.001,.998,.248);
    }
   }
  }
  for(const end of [lo,hi]){
   const f=end===lo?-1:1;
   B(x,end,.14,.036,.046,2.54,cream);
   B(x,end,2.115,.29,.034,.028,iron);
   card(x+.118,end+f*.048);
   for(const s of [-1,1]){
    B(x+s*.245,end,.122,.052,.064,2.52,cream);
    B(x+s*.262,end+f*.035,.14,.012,.008,2.39,lip)
   }
  }
 });
 // Cross beams, utility runs, fluorescent fittings and fire bells.
 for(let j=0;j<9;j++)B(-2.4,53.5+1.96*j,2.62,24.55,.116,.116,cream);
 for(const x of [-13.21,-11.55,-9.89,-8.23,-6.57,-4.91,-3.25,-1.59,2,3.91,5.57,7.23,8.89]){
  B(x+.34,61.5,2.54,.042,16.66,.046,silver);
  B(x-.32,61.5,2.56,.046,16.66,.041,lip);
  for(let j=0;j<5;j++){
   const d=55.22+3.12*j;
   B(x,d,2.50,.178,2.19,.085,cream);
   for(const s of [-1,1])B(x+s*.037,d,2.465,.062,2.13,.04,lamp)
  }
 }
 for(const d of [61.18,61.74])B(-2.4,d,2.392,24.37,.044,.051,silver);
 for(let j=0;j<8;j++){
  const x=-12.94+j*3.04;
  B(x,61.48,2.364,2.27,.19,.094,cream);
  B(x,61.48,2.319,2.23,.131,.046,lamp);
  if(j%3===0){B(x,61.77,2.32,.169,.135,.095,wine);B(x,61.77,2.287,.114,.103,.04,lip)}
 }
 function windowBay(x,d,side,width){
  const pos=(u,h,t)=>side?P(x+t,d+u,h):P(x+u,d-t,h);
  const bar=(u,h,w,b,t,col)=>{const [a,,z]=pos(u,h,t);const [U,D]=smlXY(a,z);B(U,D,h,side?.056:w,side?w:.056,b,col)};
  const a=width/2;
  quad(pos(-a,.11,.275),pos(a,.11,.275),pos(a,2.5,.275),pos(-a,2.5,.275),13,[1.58,1.81,2.02]);
  for(let i=0;i<5;i++)bar((i-2)*width/4,.09,i===0||i===4?.06:.019,2.46,.306,iron);
  for(let i=0;i<=8;i++)bar(0,.09+i*.299,width,i%4?.018:.062,.306,iron);
  bar(0,.055,width+.15,.072,.354,cream);bar(0,1.08,width,.035,.392,silver)
 }
 for(const x of [-13.21,-11.55,-9.89,-8.23,-6.57,-4.91,-3.25,-1.59,2,3.91,5.57,7.23,8.89])if((n||Math.abs(x-2)>2.5)&&(n!==14||x!==2))windowBay(x,70,false,1.02);
 windowBay(-14.8,61.5,true,1.45);
 // Open archival cartons beside the short end aisle.
 for(const [x,d,h] of [[8.96,59.6,.01],[9,59.64,.31],[8.95,60.16,.01]]){
  const kraft=[.71,.59,.43];
  B(x,d,h,.48,.39,.29,kraft);B(x,d,h+.29,.45,.37,.005,[.27,.19,.115]);
  for(const s of [-1,1]){
   B(x+s*.236,d,h+.29,.012,.39,.114,kraft);
   B(x,d+s*.19,h+.29,.46,.01,.059,kraft)
  }
  B(x-.242,d,h+.122,.008,.18,.09,lip);
  B(x-.247,d,h+.168,.006,.115,.016,iron)
 }
 // Window study carrel, task chair and returns trolley beside the end wall.
 B(-11.6,69.3,.755,1.55,.61,.055,[.43,.286,.17]);
 for(const s of [-1,1])B(-11.6+s*.68,69.3,.05,.055,.48,.71,iron);
 B(-11.6,68.89,.49,.43,.4,.09,iron);B(-11.6,68.7,.51,.43,.063,.46,iron);B(-11.6,68.89,.05,.055,.055,.46,silver);
 for(const h of [.17,.59,.99])B(-13.98,61.5,h,.49,.86,.04,silver);
 for(const s of [-1,1]){
  B(-13.98,61.5+s*.42,.13,.49,.044,1.05,iron);
  B(-13.98,61.5+s*.32,.04,.34,.114,.13,iron)
 }
 for(let i=0;i<6;i++)B(-13.98,61.28+i*.071,.63,.22,.066,.22+i*.014,[iron,wine,cream][i%3])
}
