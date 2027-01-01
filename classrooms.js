// Teaching interiors. Campus coordinates stay fixed at the door, as with the suites.
// Dimensions, collision boxes and camera paths in each model are local metres.
const academicDoors=[
 {id:'WLH',title:'WLH · Wall Street',build:buildWLH,p:[172.42,17.83],aim:[171.75,19.17],q:'william l. harkness hall william l harkness hall wlh 119'},
 {id:'WLH',south:true,title:'WLH · Cross Campus',build:buildWLH,p:[151.31,57.47],aim:[152.05,56.17]},
 {id:'SSS',title:'SSS 114 · Auditorium',build:buildSSS,p:[312.089,-66.076],aim:[312.9,-67.7],q:'sheffield-sterling-strathcona hall sheffield sterling strathcona sss 114 auditorium'},
 {id:'SSS',title:'SSS 114 · Auditorium',build:buildSSS,p:[293.236,-80.149],aim:[294.6,-81.35]},
 {id:'SPL',title:'SPL · Sloane Physics Laboratory',build:buildSPL,p:[482.19,-708.36],aim:[481.70,-706.68],q:'physics building sloane physics lab laboratory spl 59'},
 {id:'SCL',title:'SCL 110 · Lecture hall',build:buildSCL,q:'sterling chemistry laboratory scl 110',get p(){return hillChem?.at(8,6.92)}}
];
function academicSearch(q,add){
 if(!q||gateMap||!campusActive)return;
 for(const d of academicDoors){
  if(!d.q||!d.p||!(d.q.includes(q)||q===d.id.toLowerCase()||q===d.title.toLowerCase().split(' · ')[0]||d.id==='SPL'&&q==='sloane physics laboratory'||d.id==='WLH'&&/^wlh ?1(1[2-79]|20)$/.test(q)))continue;
  add(d.title,()=>{
   if(d.id==='SCL')return visitSpot(hillChem.at(0,-7.2),hillChem.at(0,1),'SCL 110 · Up the stairs, then right');
   visitSpot(d.p,d.aim,d.title+' · F to enter')
  })
 }
}
function academicNear(){
 if(!campusActive||chamber||dorm||mode!==0||sequence||below||driving||peal.inside||inBass||sciAway||bkRide||bkUp||player.rooftop||resting||player.h>.23||duo?.racing||shuttleRiding()||carShare||inMatch()||runningNave()||circuit)return null;
 for(const door of academicDoors){
  const p=door.p;if(!p)continue;
  if(Math.hypot(player.x-p[0],player.z-p[1])<(door.id==='SCL'?1.98:2.65))return door
 }
}
Object.assign(strokeLetters,{
 M:'0,0 0,4 1.5,2 3,4 3,0',Q:'0,1 0,3 1,4 2,4 3,3 3,1 2,0 1,0 0,1|1.6,1.5 3,0',S:'3,4 .6,4 0,3.5 0,2.5 .6,2 2.4,2 3,1.5 3,.5 2.4,0 0,0',
 W:'0,4 .7,0 1.5,2 2.3,0 3,4',X:'0,4 3,0|0,0 3,4',Z:'0,4 3,4 0,0 3,0',
 0:'0,.7 0,3.3 .7,4 2.3,4 3,3.3 3,.7 2.3,0 .7,0 0,.7',1:'.4,3 1.5,4 1.5,0|.3,0 2.7,0',2:'0,3.2 .7,4 2.3,4 3,3.3 3,2.8 0,0 3,0',3:'0,4 2.4,4 3,3.3 3,2.7 2.3,2 1,2|2.3,2 3,1.3 3,.7 2.3,0 0,0',4:'2.3,0 2.3,4 0,1.2 3,1.2',
 5:'3,4 0,4 0,2 2.3,2 3,1.3 3,.7 2.3,0 0,0',6:'2.7,4 1,4 0,3 0,.7 .7,0 2.3,0 3,.7 3,1.4 2.3,2 0,2',7:'0,4 3,4 1,0',8:'1.5,2 0,2.7 0,3.4 .6,4 2.4,4 3,3.4 3,2.7 1.5,2 0,1.3 0,.6 .6,0 2.4,0 3,.6 3,1.3 1.5,2',9:'3,2 1,2 0,2.8 0,3.4 .6,4 2.3,4 3,3.3 3,1 2,0 .4,0',
 '·':'1.4,2 1.65,2','.':'1.4,0 1.65,0','–':'0,2 3,2','←':'3,2 0,2 1.3,3.5|0,2 1.3,.5','↑':'1.5,0 1.5,4 0,2.4|1.5,4 3,2.4','=':'0,1 3,1|0,3 3,3','+':'0,2 3,2|1.5,.5 1.5,3.5','-':'0,2 3,2'
});
function academicModel(door){
 const blocks=[],spots=[],zones=[],save=batch;
 const box=(x,y,z,w,d,h,c,a=0)=>{
  cube(x,y,z,w,d,h,13,c,a);
  if(y>.76&&w*d>.013)quad(...boxPath(x,z,w,d,a).reverse().map(p=>point(p,y)),13,c)
 };
 const block=(x,z,w,d,a=0)=>blocks.push({x,z,w:w/2+.225,d:d/2+.225,c:Math.cos(a),s:Math.sin(a)});
 function label(text,x,y,z,w,h,a=0,col=[1.58,1.46,1.12]){
  const c=Math.cos(a),s=Math.sin(a),size=Math.min(h*.79,w/(text.length*1.04));
  strokeText((u,v)=>[x+c*u-s*.006,y+v,z+s*u+c*.006],text,-size*(text.length*1.025-.27)/2,-size*.5,size,col)
 }
 const seat=(x,z,a,y)=>spots.push({x,z,a,y,label:'Sit down'});
 const zone=(x,z,w,d,name)=>zones.push({x,z,w,d,name});
 try{
  batch=new Strip();
  const m=door.build({box,block,seat,zone,label,blocks,spots});
  const geometry=new Float32Array(batch.view());
  const clear=(x,z)=>(!m.open||m.open(x,z))&&x>=m.minX&&x<=m.maxX&&z>=m.minZ&&z<=m.maxZ&&!blocks.some(b=>{
   const u=x-b.x,v=z-b.z;
   return Math.abs(u*b.c+v*b.s)<b.w&&Math.abs(v*b.c-u*b.s)<b.d
  });
  const exits=m.exits?m.exits.map(e=>({...e,portal:m.exits.length>1?rescoDoors.find(d=>d.key===door.key&&d.index===e.index):undefined})):[{x:m.x,z:m.z,label:'Leave '+door.id,exit:true}];
  const guests=(m.people||[]).map(q=>({...q,n:Math.abs(q.n)|0})).map(q=>({id:q.n,beat:(q.n*2.37)%17,woman:q.n%2,coat:colors[(q.n*3+1)%colors.length],tone:skins[(q.n*5+2)%skins.length],hair:hairs[(q.n*7+1)%hairs.length],...q}));
  if(door.id==='WLH'){
   exits[0].portal=academicDoors[0];exits.push({x:-1.08,z:38.35,label:'Exit to Cross Campus',exit:true,portal:academicDoors[1]});
   if(door.south)Object.assign(m,{x:-1.08,z:38.35,a:0})
  }
  return {...m,guests,academic:door,geometry,blocks,spots,zones,exits,clear,angle:heading,tilt:look,base:ground(player.x,player.z),seat:null}
 }finally{batch=save}
}
function enterAcademic(door){
 dorm=academicModel(door);heading=dorm.a;look=door.id==='SPL'?.15:door.id==='SSS'?.02:-.09;player.s=0;keys={};joystick=[0,0];dormTick(0);
 toast(door.title+' · F to sit or stand · X to leave',3300)
}
function academicAction(d){
 if(d.house){const q=houseLink(d);if(q)return q}
 for(const e of d.exits)if(Math.hypot(d.x-e.x,d.z-e.z)<1.36)return e;
 if(d.demo&&Math.hypot(d.x-d.demo.x,d.z-d.demo.z)<2.4)return d.demo;
 let best=1.37,out=null;
 for(const q of d.spots){
  const x=q.x-d.x,z=q.z-d.z;
  if(Math.abs(x)>1.36||Math.abs(z)>1.36||Math.abs(q.y-d.floor(d.x,d.z))>1.1)continue;
  const r=Math.hypot(x,z);
  if(x*Math.sin(heading)-z*Math.cos(heading)<-.25||r>=best)continue;
  best=r;out=q
 }
 return out
}
function academicHUD(d){
 const q=d.seat||academicAction(d),p=d.seat||d,b=$('useDoor');
 const zone=d.zones.find(o=>Math.abs(p.x-o.x)<o.w/2&&Math.abs(p.z-o.z)<o.d/2);
 $('place').innerHTML='<small>'+d.name+'</small>'+(d.house?houseName(d)+' · Floor '+d.level:zone?.name||d.academic.title);
 $('tags').innerHTML='';$('speed').textContent=mph(player.s);$('elev').textContent=Math.round(feet(d.base+d.floor(p.x,p.z)));
 b.hidden=!q;b.textContent='F · '+(d.seat?'Stand up':q?.label||'');
 $('goal').hidden=false;$('goal').textContent=d.seat?'Move or press F to stand':d.hint?.(p)||'Walk to a seat · F to sit · X to leave';
 $('chatBtn').hidden=true
}

// WLH main teaching wing. Yale Facilities 2030A001, room photographs from the registrar.
// Origin at the Wall Street entrance. +z goes south toward Cross Campus.
function buildWLH({box:B,block,label,seat,zone}){
 const PI=Math.PI,H=4.32,oak=[.44,.265,.139],walnut=[.265,.15,.084],maple=[.784,.604,.405],ivory=[.96,.917,.808],trim=[.58,.393,.23],ink=[.094,.096,.107],slate=[.138,.153,.18],gold=[.78,.623,.33],light=[1.6,1.53,1.32],pane=[.82,.946,1.08],blue=[.05,.155,.285];
 // The slope stops just short of the two side doors at corridor level.
 const floor=(x,z)=>x<-3.2&&z>6&&z<19.4?Math.max(0,Math.min(1,(-3.2-x)/.95))*Math.max(0,Math.min(.54,(z-7.3)*.047)):0;
 const plank=(x,z,w,d)=>{B(x,-.105,z,w,d,.105,maple);B(x,H,z,w,d,.11,ivory)};
 function wall(x,z,w,d){
  B(x,0,z,w,d,H,ivory);block(x,z,w,d);B(x,0,z,w+.035,d+.035,.16,oak);
  B(x,H-.14,z,w+.046,d+.046,.14,trim)
 }
 // Axis-aligned walls with framed 1.4 metre openings, signage on the corridor side.
 function divide(h,c,lo,hi,doors,side){
  const piece=(u,y,w,d,t,col)=>h?B(u,y,c,w,d,t,col):B(c,y,u,d,w,t,col);
  let b=lo;
  for(const [a,n] of [...doors,[hi+.7,null]]){
   const w=a-.7-b,u=b+w/2;
   if(w>.001)h?wall(u,c,w,.14):wall(c,u,.14,w);
   if(n!==null){
    piece(a,2.59,1.405,.14,H-2.59,ivory);piece(a,2.53,1.58,.22,.13,oak);
    for(const k of [-.735,.735])piece(a+k,0,.1,.22,2.58,oak);
    if(n){
     piece(a,2.735,1.44,.205,.38,blue);
     label('WLH  '+n,h?a:c+side*.115,2.92,h?c+side*.115:a,1.21,.36,h?(side>0?0:PI):-side*PI/2)
    }
   }
   b=a+.7
  }
 }
 plank(-6.65,19.8,10.3,39.6);plank(-.25,19.8,2.5,39.6);plank(13.5,31.8,25,10);
 wall(-11.8,19.8,.14,39.6);wall(-5.4,0,12.94,.14);wall(-5.4,39.6,12.94,.14);
 wall(1,13.4,.14,26.8);wall(1,38.2,.14,2.8);
 divide(false,-1.5,0,6,[[4.94,120]],1);
 wall(-6.62,6,10.45,.14);
 divide(false,-3.2,6,39.6,[[7.25,119],[18.15,119],[28.18,117],[30.97,116]],1);
 wall(-7.5,19.4,8.6,.14);wall(-7.5,22.45,8.6,.14);wall(-7.5,29.67,8.6,.14);
 // Fill the closed storage bay between 117 and 119.
 block(-7.5,20.9,8.58,3);
 wall(13.5,26.8,25,.14);wall(26,31.8,.14,10);wall(13.5,36.8,25,.14);
 divide(true,29.7,1,26,[[2.03,115],[5.48,114],[12.56,113],[19.78,112]],-1);
 for(const x of [1,4.3,11.45,18.65])wall(x,33.25,.14,7.1);
 zone(-.25,14,5.9,28,'Wall Street corridor');zone(13.5,28.25,25,2.89,'Cross Campus corridor');
 // Entrance leaf pair, stone reveals, brass bars and a transom.
 for(const [x,z,s] of [[-.25,0,1],[-1.08,39.6,-1]]){
  for(const dir of [-1,1]){
   B(x+dir*.48,0,z+s*.1,.94,.12,2.64,walnut);B(x+dir*.48,1.11,z+s*.17,.71,.045,1.25,pane);
   B(x+dir*.48,.94,z+s*.2,.79,.07,.053,gold)
  }
  B(x,2.67,z+s*.1,2.12,.12,.44,oak);label(z?'CROSS CAMPUS':'WALL STREET',x,2.89,z+s*.18,1.9,.36,z?PI:0)
 }
 B(-.25,2.72,6,2.5,.13,.48,oak);label('119  ·  117  ·  116    ↑',-.23,2.94,5.912,2.03,.42,PI);
 B(-1.08,2.7,29.7,4.2,.13,.58,oak);label('←   112 – 115',-1.17,2.99,29.58,2.91,.48,PI);
 B(24.14,1.99,26.83,3.52,.1,.588,blue);label('WILLIAM L. HARKNESS HALL',24.14,2.28,26.89,3.28,.45);
 for(let j=0;j<9;j++){
  const z=2.35+j*4.1;
  B(-.38,H-.15,z,.33,1.85,.14,light)
 }
 for(let j=0;j<6;j++)B(2.8+j*4.12,H-.15,28.25,1.82,.33,.14,light);
 for(let i=0;i<3;i++){
  const z=11+i*5.1;
  B(.89,1.08,z,.1,2.1,1.22,oak);B(.825,1.15,z,.05,1.97,1.08,[.58,.47,.32]);
  for(let k=0;k<4;k++)B(.79,1.25+.14*(k%3),z-.71+.47*k,.025,.36,.53,[ivory,blue,gold][(i+k)%3])
 }
 // Each classroom has local coordinates with the front at v=0.
 function room(num,l,r,f,b,reverse=false){
  const W=r-l,D=b-f,X=(l+r)*.5,J=reverse?-1:1,A=reverse?PI:0;
  const x=u=>X+u*J,z=v=>reverse?b-v:f+v;
  const M=(u,y,v,w,d,h,col)=>B(x(u),y,z(v),w,d,h,col);
  const fixed=[116,117,119].includes(num),sem=num===112||num===115;
  zone(X,(f+b)/2,W,D,'WLH '+num+(sem?' · Seminar':fixed?' · Lecture room':' · Classroom'));
  // Narrow maple floorboards and suspended light bars.
  for(let i=1;i<17;i++)M(W*(i/17-.5),.002,D/2,.009,D,.004,[.622,.463,.295]);
  for(const u of [-.26*W,.26*W])for(let i=0;i<(D>9?3:2);i++){
   const v=1.94+i*(D-3.82)/(D>9?2:1);
   M(u,H-.17,v,.32,1.87,.15,ivory);M(u,H-.195,v,.27,1.8,.024,light)
  }
  // Main slate wall, substantial timber rail and chalk tray.
  M(0,.89,.133,W-.47,.114,1.83,oak);M(0,.98,.198,W-.64,.03,1.64,slate);
  M(0,.86,.216,W-.44,.233,.08,trim);M(.34,.941,.245,.23,.045,.035,ivory);
  if(num===120)for(let j=0;j<5;j++)M(0,1.5+j*.11,.222,W-.91,.012,.012,[.68,.69,.64]);
  if([112,114,120].includes(num)){
   const side=num===120?-1:1,t=side*(W/2-.14);
   M(t,.89,2.57,.13,4.7,1.83,oak);M(t-side*.074,.98,2.57,.025,4.57,1.64,slate)
  }
  if(num===119||num===117){
   M(0,.86,D-.15,W-.6,.13,1.84,oak);
   for(const s of [-1,1])M(s*W*.294,.96,D-.228,W*.31,.033,1.65,slate);
   M(0,1.33,D-.22,2.02,.047,1.27,ink);M(0,1.43,D-.26,1.84,.04,.98,[.197,.205,.204]);
   M(-.19,1.54,D-.32,.36,.15,.26,ink);M(-.18,1.63,D-.41,.11,.05,.09,pane)
  }
  // Light-filled divided windows. 119's four bays run along its western wall.
  const west=fixed;
  const N=num===119?4:W<4?1:2;
  for(let j=0;j<N;j++){
   const off=(j+.5)/N;
   const win=(u,y,t,w,d,h,col)=>west?B(l+t,y,f+(b-f)*off+u,d,w,h,col):B(l+W*off+u,y,num===120?f+t:b-t,w,d,h,col);
   const dh=floor(l+.1,f+(b-f)*off);
   win(0,1+dh,.116,2.06,.12,2.65-dh,walnut);win(0,1.1+dh,.188,1.9,.049,2.44-dh,pane);
   for(let k=-2;k<=2;k++)win(k*.31,1.07+dh,.224,k%2?.073:.026,.042,2.5-dh,oak);
   for(let k=1;k<5;k++)win(0,1.07+dh+(2.47-dh)*k/5,.223,1.95,.05,k===3?.068:.024,oak);
   win(0,.98+dh,.17,2.25,.35,.106,trim)
  }
  M(0,3.18,.38,.43,.48,.225,ivory);M(0,3.24,.642,.13,.058,.105,ink);
  M(0,3.406,.325,.055,.054,H-3.406,ink);
  if(!sem){
   M(-.42,.75,1.14,1.67,.73,.083,oak);M(-.42,.02,1.25,1.5,.095,.74,walnut);
   block(x(-.42),z(1.14),1.67,.73);
   M(-.79,.835,1.12,.58,.39,.19,trim);M(.072,.84,1.13,.065,.074,.2,ink);
   M(.072,1.01,1.13,.43,.05,.262,ink);M(.072,1.042,1.096,.39,.026,.205,blue)
  }
  function chair(u,v,angle=A,tablet=true){
   const px=x(u),pz=z(v),h=floor(px,pz),sn=Math.sin(angle),cs=Math.cos(angle);
   const C=(a,y,t,w,d,H,c)=>B(px+a*cs-t*sn,h+y,pz+a*sn+t*cs,w,d,H,c,angle);
   C(0,.428,0,.436,.438,.048,fixed?walnut:oak);
   if(fixed){
    C(0,-.01,0,.125,.125,.45,ink);C(0,0,0,.268,.235,.052,ink);
    C(0,.462,.206,.445,.055,.453,walnut)
   }else{
    for(const side of [-1,1]){C(side*.185,0,-.173,.047,.047,.44,walnut);C(side*.185,0,.18,.047,.047,.884,walnut)}
    C(0,.795,.18,.444,.054,.102,oak);
    for(const offset of [-.083,.083])C(offset,.464,.18,.035,.036,.336,oak)
   }
   if(tablet){
    C(.234,.671,-.15,.236,.481,.045,fixed?walnut:oak);
    C(.218,.437,-.084,.041,.039,.246,fixed?ink:walnut)
   }
   seat(px,pz,angle,h+.476)
  }
  if(sem){
   const w=Math.min(3.23,W-2.35),d=3.67;
   M(0,.738,D*.5,w,d,.084,trim);block(X,(b+f)/2,w+.76,d+.66);
   for(const j of [-1,1]){
    for(const k of [-1,1])M(j*(w*.5-.14),0,D*.5+k*1.62,.11,.12,.74,oak);
    for(let k=-2;k<=2;k++)chair(j*(w*.5+.32),D*.5+k*.716,A-j*PI/2,false);
    for(let k=-1;k<=1;k++)if(!k||w>2.1)chair(k*.71,D*.5+j*2.13,A+(j>0?0:PI),false);
    M(.18*j,.827,D*.5+j*1.36,.23,.32,.016,ivory)
   }
  }else{
   const [rows,cols,missing]=({119:[12,9,1],116:[7,10,4],117:[6,8,2],120:[4,8,0]})[num]||[5,7,0];
   const gap=(W-2.48)/(cols-1),pitch=(D-3.39)/(rows-1);
   for(let j=0;j<rows;j++){
    const v=2.34+j*pitch,count=cols-(j===0?missing:0);
    for(let i=0;i<count;i++)chair((i-(count-1)/2)*gap,v);
    block(X,z(v),(count-1)*gap+.55,.48);
    if(num===119)for(let k=0;k<2;k++){
     const t=v+(k-.5)*pitch*.5;
     M(-.43,-.04,t,W-.93,pitch*.5+.005,.04+floor(X,z(t)),maple)
    }
   }
   if(num===119){
    const tail=1.05-pitch*.5;M(-.43,-.04,D-tail/2,W-.93,tail+.001,.58,maple)
   }
  }
 }
 room(120,-11.8,-1.5,0,6,true);room(119,-11.8,-3.2,6,19.4);
 room(117,-11.8,-3.2,22.45,29.67,true);room(116,-11.8,-3.2,29.67,39.6);
 room(115,1,4.3,29.7,36.8);room(114,4.3,11.45,29.7,36.8);room(113,11.45,18.65,29.7,36.8);room(112,18.65,26,29.7,36.8);
 return {x:-.24,z:1.31,a:PI,minX:-11.8,maxX:26,minZ:0,maxZ:39.6,name:'William L. Harkness Hall',floor}
}

// Yale's SSS 114 front and rear photographs, locations.yale.edu/location-gallery/auditoriums.
// Stage measurements and seat totals from Yale Undergraduate Production.
function buildSSS({box,block,label,seat,zone}){
 const B=box,Q=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
 const oak=[.53,.294,.156],trim=[.68,.411,.214],shadow=[.255,.121,.072],panel=[.427,.219,.112],
  lime=[.92,.854,.72],brass=[.86,.645,.31],ink=[.092,.095,.113],blue=[.142,.21,.31],
  copper=[.319,.233,.16],lamp=[1.68,1.48,1.09],red=[.353,.078,.098],sage=[.258,.315,.309];
 const H=9.44,W=7.76,F=-13.25,R=11.4,stage=F+3.9624,sw=4.1148;
 const floor=(x,z)=>Math.abs(x)>sw?0:z<stage?.51:z<stage+.3?.34:z<stage+.6?.17:0;
 B(0,-.19,(R+F)/2,2*W,R-F,.176,oak);
 for(let i=0;i<66;i++)B(-W+(i+.5)*W/33,-.018,(R+F)/2,W/33-.004,R-F,.019,shade([.66,.453,.296],.958+(i*13%7)*.013));
 // Draw a Gothic arch on any vertical plane, using (along, height, offset).
 function arch(at,u,y,r,rise,w,col){
  const v=(i,d)=>{const a=i*Math.PI/16;return at(u+(r+d)*Math.cos(a),y+(rise+d)*(1-Math.pow(1-Math.sin(a),.68)))};
  for(let i=0;i<16;i++)Q(v(i,0),v(i+1,0),v(i+1,w),v(i,w),col)
 }
 function bay(at,u,y,w,h){
  const rect=(x,b,L,v,col,d)=>Q(at(x-L/2,b,d),at(x+L/2,b,d),at(x+L/2,b+v,d),at(x-L/2,b+v,d),col);
  rect(u,y,w-.018,h,oak,.011);
  rect(u,y+.11,w-.103,h-.23,panel,.018);
  rect(u,y+.15,w-.157,h-.34,shade(oak,.91),.022);
  for(const k of [-1,1])rect(u+k*(w/2-.046),y,.036,h,trim,.03);
  arch((a,b)=>at(a,b,.033),u,y+h-.35,w/2-.095,.24,.031,trim)
 }
 const rear=(x,y,d)=>[x,y,R-.05-d],front=(x,y,d)=>[x,y,F+.05+d];
 for(const z of [F,R]){
  const sign=z===F?1:-1;
  B(0,0,z-.12*sign,W*2+.44,.24,H,lime);
  B(0,0,z+.024*sign,W*2,.05,2.75,panel);
  for(let i=0;i<20;i++)bay(z===F?front:rear,-W+(i+.5)*W/10,.11,W/10,2.54);
  for(const y of [0,2.66])B(0,y,z+sign*.06,W*2,.12,.105,shadow)
 }
 for(const k of [-1,1]){
  const X=k*W,side=(a,y,d)=>[X-k*d,y,a];
  B(X+.11*k,0,(R+F)/2,.22,R-F,H,lime);
  for(let i=0;i<32;i++)bay(side,F+(i+.5)*(R-F)/32,.1,(R-F)/32,2.54);
  for(const y of [0,2.66])B(X-.06*k,y,(R+F)/2,.12,R-F,.105,shadow);
  for(let i=0;i<4;i++){
   const z=-9.23+5.1*i;
   B(X-k*.08,1.72,z,.14,2.33,5.47,shadow);
   B(X-k*.16,1.83,z,.04,2.06,5.4,[1.52,1.53,1.44]);
   for(let j=0;j<16;j++){
    const p=n=>side(z+1.03*Math.cos(n*Math.PI/16),7.2+1.37*Math.sin(n*Math.PI/16),.17);
    Q(p(j),p(j+1),side(z,7.18,.17),side(z,7.18,.17),[1.49,1.51,1.46])
   }
   arch((a,b)=>side(a,b,.2),z,7.18,1.03,1.37,.106,shadow);
   for(const s of [-1,1]){
    arch((a,b)=>side(a,b,.209),z+s*.505,7,.45,.77,.085,copper);
    for(let j=0;j<4;j++)B(X-k*(.221+j%2*.05),1.61,z+s*(1.03+j*.084),.094,.093,7.19,shade(red,.76+j%2*.41))
   }
   B(X-k*.19,1.8,z,.074,.093,6.56,copper);
   B(X-k*.225,8.78,z,.11,2.93,.065,copper);
   for(let j=1;j<8;j++)B(X-k*.191,1.8+j*.686,z,.034,2.06,.024,sage);
   if(i>2)continue;
   // Oil portraits with a gilt inner lip, above small reading lights.
   const m=z+2.55;
   B(X-k*.074,3.46,m,.133,1.45,1.9,shadow);
   B(X-k*.15,3.53,m,.04,1.32,1.76,brass);
   B(X-k*.183,3.568,m,.04,1.24,1.684,[.182,.148,.121]);
   Q(side(m-.5,3.65,.21),side(m-.28,4.43,.21),side(m+.27,4.43,.21),side(m+.5,3.65,.21),ink);
   Q(side(m-.15,4.49,.22),side(m-.2,4.9,.22),side(m+.14,4.87,.22),side(m+.11,4.5,.22),[.62,.409,.284]);
   B(X-k*.128,2.05,m,.15,.22,.356,copper);B(X-k*.212,2.09,m,.065,.13,.27,lamp)
  }
 }
 // Blue-gold stencilled rafters and faceted tapered pendants.
 B(0,H,(F+R)/2,W*2,R-F,.15,trim);
 for(let i=0;i<22;i++){
  const z=F+.49+i*1.119;
  B(0,H-.237,z,W*2,.295,.24,shadow);B(0,H-.25,z,W*2,.215,.025,sage);
  for(let j=-11;j<=11;j++){
   const x=j*.658,p=(u,v)=>[x+u,H-.254,z+v];
   Q(p(-.216,0),p(0,.096),p(.216,0),p(0,-.096),j%2?brass:lime)
  }
 }
 for(const z of [-8.08,-2.49,3.11])for(const x of [-4.18,4.18]){
  B(x,7.33,z,.038,.038,2.11,copper);
  const p=(i,h,r)=>[x+Math.sin(i*Math.PI/3)*r,h,z+Math.cos(i*Math.PI/3)*r];
  for(let j=0;j<6;j++){
   Q(p(j,6.43,.48),p(j+1,6.43,.48),p(j+1,7.38,.042),p(j,7.38,.042),shade(copper,.8+.18*(j%3)));
   Q(p(j,6.4,.47),p(j+1,6.4,.47),p(j+1,6.28,.31),p(j,6.28,.31),lamp);
   Q(p(j,6.28,.31),p(j+1,6.28,.31),[x,6.28,z],[x,6.28,z],lamp)
  }
 }
 // Two longitudinal aisles and shortened rows at the front and back.
 function bank(x,z,count,y){
  const pitch=.544,w=count*pitch;
  B(x,y+.16,z,w-.072,.125,.14,ink);
  if(!y)block(x,z+.02,w-.038,.385);
  for(let i=0;i<count;i++){
   const u=x+(i-(count-1)/2)*pitch;
   B(u,y+.356,z,.472,.414,.092,blue);
   B(u,y+.303,z+.207,.483,.075,.564,oak);
   B(u,y+.433,z+.15,.443,.055,.413,shade(blue,.93+(i%3)*.055));
   B(u+.252,y,z,.045,.18,.604,ink);
   B(u+.252,y+.584,z-.028,.067,.36,.056,trim);
   if(i%6===2)B(u+.139,y+.644,z-.19,.27,.216,.026,trim);
   if(!y)seat(u,z-.035,0,.446)
  }
 }
 for(let r=0;r<16;r++){
  const z=-6.72+1.024*r;
  bank(0,z,r===15?7:10,0);
  if(r)for(const s of [-1,1])bank(s*5.75,z,r===15?5:6,0)
 }
 // Choir-style gallery rail and glazed projection booth over the paired rear doors.
 const rail=6.68;
 B(0,3.09,9.04,W*2,4.72,.37,shadow);
 B(0,3.26,rail,W*2,.24,1.05,panel);
 for(let j=0;j<24;j++)bay((x,y,d)=>[x,y,rail-.13-d],-W+(j+.5)*W/12,3.27,W/12,.966);
 for(const y of [3.17,4.25])B(0,y,rail,W*2,.37,.098,trim);
 for(let i=0;i<2;i++){
  const z=7.55+i*1.062,y=3.46+.275*i;
  if(i)B(0,3.46,z,W*2,1.07,.275,panel);
  bank(0,z,11,y);for(const s of [-1,1])bank(s*5.356,z,7,y)
 }
 B(1.73,5.51,R-.1,4.48,.17,1.42,shadow);
 B(1.73,5.6,R-.21,4.31,.067,1.24,ink);
 B(1.73,6.65,R-.25,3.42,.028,.032,brass);
 for(const k of [-1,1]){
  const x=k*3.409;
  for(const y of [0,4.42]){
   if(y&&k>0)continue;
   B(x,y,R-.17,1.69,.16,2.46,shadow);
   for(const j of [-1,1]){
    B(x+j*.372,y,R-.263,.719,.07,2.31,panel);
    B(x+j*.372,y+1.23,R-.304,.25,.035,.75,ink);
    B(x+j*.127,y+.95,R-.346,.041,.066,.26,brass)
   }
  }
  B(x,2.59,R-.18,.58,.2,.232,ink);label('EXIT',x,2.71,R-.293,.51,.192,Math.PI);
  for(const z of [8,10.6])B(x,3.024,z,.72,.72,.069,lamp)
 }
 // Raised lecture platform, board rails, projector case, AV podium and monitor.
 const centerZ=(F+stage)/2;
 B(0,0,centerZ,sw*2,stage-F,.48,panel);B(0,.48,centerZ,sw*2,stage-F,.03,trim);
 for(let i=0;i<2;i++)B(0,0,stage+.15+i*.3,sw*2,.3,.34-i*.17,oak);
 B(0,1.07,F+.209,4.73,.27,4.77,shadow);
 for(const h of [1.18,2.95,4.17])B(0,h,F+.36,4.51,.097,1.19,[.16,.176,.187]);
 B(0,2.39,F+.36,4.51,.095,.54,[.93,.923,.88]);
 B(0,1.12,F+.48,4.67,.19,.06,trim);
 B(0,8,F+.38,6.36,.41,.14,ink);
 B(0,7.72,F+.44,6.17,.15,.28,lime);
 for(const k of [-1,1]){
  B(k*3.648,2.92,F+.17,.845,.3,6.26,[.821,.738,.632]);
  for(let j=0;j<5;j++)for(const a of [-1,1]){
   const x=k*3.648+a*.128,y=5.3+j*.59;
   Q([x-.078,y,F+.34],[x,y-.094,F+.34],[x+.078,y,F+.34],[x,y+.095,F+.34],copper)
  }
  B(k*6.47,4.79,F+.35,.548,.51,.821,[.713,.686,.626]);
  B(k*6.47,4.87,F+.62,.415,.056,.63,sage);
  B(k*5.77,0,F+.21,1.57,.26,2.36,shadow);
  B(k*5.77,0,F+.36,1.36,.075,2.19,oak);
  B(k*5.33,1,F+.46,.13,.12,.12,brass)
 }
 B(-1.185,1.25,-11.26,2.15,.87,.08,oak);block(-1.185,-11.26,2.15,.87);
 for(const x of [-2.16,-.21])for(const z of [-11.63,-10.89])B(x,.51,z,.067,.067,.75,ink);
 B(2.36,.51,-10.65,1.08,.744,1.044,oak);
 B(2.36,1.55,-10.65,1.16,.791,.058,shadow);
 B(2.36,1.61,-10.55,.59,.095,.348,ink);
 B(2.36,1.65,-10.603,.513,.018,.268,blue);
 B(2.755,1.6,-10.62,.026,.026,.434,ink);
 B(2.755,2.02,-10.7,.065,.201,.056,ink);
 block(2.36,-10.65,1.16,.79);
 label('SSS 114',2.36,1.166,-10.267,.75,.192);
 zone(0,centerZ,sw*2,stage-F,'SSS 114 · Lecture stage');
 return {name:'SSS 114 · Sheffield-Sterling-Strathcona Hall',x:-3.41,z:10.32,a:0,minX:-7.19,maxX:7.19,minZ:F+.92,maxZ:R-.78,floor}
}

// SCL 110. Curved tiers and a paneled demonstration bench based on Yale's
// anniversary coverage, the Chemistry Magic Show gallery and the 1923 plans.
function buildSCL({box,block,label,seat,zone}){
 const tan=[.71,.52,.345],wall=[.89,.818,.696],plaster=[.945,.925,.858],oak=[.456,.256,.145],edge=[.61,.354,.179],dark=[.24,.128,.084],recess=[.34,.187,.114],black=[.105,.107,.105],gun=[.218,.211,.19],brass=[.84,.63,.294],steel=[.65,.672,.651],light=[1.46,1.39,1.17],slate=[.115,.168,.167],chalk=[.92,.938,.879],white=[1.08,1.11,1.115],red=[.76,.185,.098];
 const lo=-12,hi=14,w=11.375,step=1.3,rise=.208;
 const bend=x=>.031*x*x,at=x=>bend(.65*Math.round(x/.65));
 const floor=(x,z)=>Math.min(12,Math.max(0,1+Math.floor((z+2.65+at(x))/step)))*rise;
 // The mesh and walking surface use the same strip boundaries.
 box(0,-.19,1,w*2,.001+hi-lo,.19,[.702,.613,.517]);
 for(let i=-17;i<=17;i++){
  const x=i*.65;
  for(let j=0;j<12;j++){
   const start=-2.65+j*step-at(x),length=j===11?hi-start:step;
   box(x,-.013,start+length*.5,.65,length,(j+1)*rise+.013,(j+i)%2?[.607,.52,.425]:[.621,.533,.44]);
   if([6,16].includes(Math.abs(i)))box(x,(j+1)*rise-.033,start+.011,.65,.035,.03,brass)
  }
 }
 // 11 central seats and two 7-chair wings per tier. Two radial aisles
 // and the side passages stay open from the back doors to the stage.
 for(let row=0;row<12;row++){
  const y=(row+1)*rise;
  for(let i=-14;i<=14;i++){
   if(Math.abs(i)===6||Math.abs(i)===7)continue;
   const x=i*.65,z=-2+row*step-bend(x),a=-Math.atan(.062*x),s=Math.sin(a),c=Math.cos(a);
   const part=(u,h,d,W,D,H,col)=>box(x+u*c-d*s,y+h,z+u*s+d*c,W,D,H,col,a);
   const grain=(row+i)%3?edge:[.553,.31,.154];
   part(0,0,.045,.12,.235,.425,gun);
   part(0,.389,0,.558,.444,.075,grain);
   part(0,.465,.2,.552,.058,.43,grain);
   part(0,.878,.203,.562,.066,.047,tan);
   part(.296,.023,.04,.033,.096,.628,gun);
   part(.296,.631,.025,.067,.388,.045,dark);
   part(.204,.675,-.124,.214,.3,.024,oak);
   seat(x,z,a,y+.465)
  }
  for(const [first,last] of [[-14,-12],[-11,-8],[-5,-2],[-1,1],[2,5],[8,11],[12,14]]){
   const x=(first+last)*.325,a=-Math.atan(.062*x);
   block(x,-2+row*step-bend(x)-.022,(last-first+1)*.65/Math.cos(a),.52,a)
  }
 }
 // Cork bays with raised oak stiles, inset panels, cornices and indirect light.
 for(const k of [-1,1]){
  box(w*k,0,1,.18,26,8.64,tan);
  for(let j=0;j<13;j++){
   const z=-11+2*j;
   box((w-.105)*k,0,z,.075,1.96,4.08,oak);
   box((w-.145)*k,.19,z,.027,1.7,3.68,recess);
   box((w-.17)*k,0,z-1,.16,.13,7.93,dark);
   box((w-.186)*k,4.33,z,.11,1.8,3.11,[.76,.605,.414]);
   if(j%2){
    box((w-.255)*k,5.01,z,.17,.52,.18,brass);
    box((w-.251)*k,5.19,z,.16,.437,.57,light);
    box((w-.261)*k,5.76,z,.18,.5,.066,brass)
   }
  }
  for(const [y,d,h,col] of [[3.99,.38,.13,edge],[4.125,.29,.094,dark],[7.5,.5,.29,dark],[7.79,.62,.095,light],[7.91,.67,.14,plaster]])
   box((w-.06)*k,y,1,d,26,h,col)
 }
 box(0,0,hi,22.87,.18,8.6,oak);box(0,0,lo,22.87,.18,8.6,wall);
 for(let j=-6;j<=6;j++){
  box(j*1.7,2.55,13.88,1.58,.08,4.96,recess);
  box(j*1.7,.01,-11.87,1.67,.12,4.98,oak);
  box(j*1.7,5.28,-11.88,1.58,.13,1.96,tan)
 }
 for(const k of [-1,1]){
  const x=k*4.225;
  for(const side of [-1,1]){
   const u=x+.488*side;
   box(u,2.5,13.79,.96,.128,2.42,dark);
   box(u,2.67,13.708,.79,.05,2.11,oak);
   box(u,3.59,13.65,.72,.1,.068,brass);
   box(u,4,13.652,.42,.073,.614,[.27,.32,.323])
  }
  box(x,5.06,13.72,.89,.16,.325,[.49,.065,.04]);
  label('EXIT',x,5.22,13.622,.76,.255,Math.PI);
  box(9.44*k,0,-11.68,1.93,.19,2.91,dark);
  for(const side of [-1,1]){
   box(9.44*k+.474*side,.043,-11.552,.889,.08,2.77,oak);
   box(9.44*k+.124*side,1.09,-11.488,.077,.09,.367,brass)
  }
 }
 box(0,0,13.75,4.86,.21,6.41,dark);box(0,4.65,13.58,4.15,.17,1.18,[.139,.173,.174]);
 for(const i of [-1,0,1])box(i*1.35,4.57,13.454,.094,.07,1.38,edge);
 box(0,8.54,1,22.91,26,.14,plaster);
 for(let j=0;j<6;j++){
  const z=-9+j*4;
  box(0,8.024,z,22.68,.418,.53,wall);
  for(let i=-1;i<=1;i++){
   const x=i*6.94;
   box(x,8.45,z+1.98,5.72,2.94,.076,[1.16,1.14,1.03]);
   for(const k of [-1,1])box(x+3.42*k,8.16,z+1.98,.216,4,.38,wall)
  }
 }
 box(0,6.33,5.46,.12,.12,2.23,gun);
 box(0,6.21,5.46,.8,.53,.217,plaster);box(.19,6.265,5.16,.15,.154,.125,black);
 // Retractable center and auxiliary screens in front of the chalkboards.
 box(0,.59,-11.58,13.3,.205,3.425,slate);
 for(const y of [.61,3.99])box(0,y,-11.459,13.57,.233,.104,edge);
 for(const k of [-1,1]){
  box(7.18*k,2.91,-11.284,3.38,.071,2.34,[.84,.832,.799]);
  box(7.18*k,5.22,-11.279,3.57,.17,.166,steel);
  box(7.18*k,2.89,-11.267,3.4,.086,.04,gun);
  box(9.51*k,4.29,-11.422,.64,.61,1.28,black);
  for(let j=0;j<6;j++)box(9.51*k,4.45+.165*j,-11.1,.5,.053,.035,gun)
 }
 box(0,1.48,-11.172,9.74,.139,5.57,black);
 box(0,1.57,-11.073,9.52,.086,5.37,white);
 box(0,1.626,-11.01,9.5,.053,.063,red);
 box(0,7.044,-11.16,10.1,.27,.176,steel);
 label('PERIODIC TABLE OF THE ELEMENTS',0,6.484,-10.994,5.59,.394);
 const palette=[[.92,.659,.112],[.85,.367,.165],[.878,.488,.159],[.383,.68,.442],[.122,.609,.692],[.262,.431,.786],[.506,.28,.693],[.671,.419,.553]];
 for(let r=0;r<9;r++)for(let i=0;i<18;i++){
  if(r===0&&i>0&&i<17||r>=1&&r<=2&&i>1&&i<12||r>6&&(i<2||i>16))continue;
  const col=r>6?7:i<2?i:i<12?2:i===17?6:i===16?5:i+r<18?3:4;
  const x=(i-8.5)*.465,y=5.76-.425*r-(r>6?.169:0);
  box(x,y,-10.984,.438,.035,.398,palette[col]);
  box(x-.11,y+.3,-10.954,.12,.033,.03,white)
 }
 // A long paneled demonstration bench with a black work surface and AV station.
 block(0,-8.4,10.46,1.12);
 box(0,0,-8.4,10.34,1.06,1.014,oak);
 for(let i=-5;i<=5;i++){
  box(i*.92,.128,-7.846,.829,.062,.733,dark);
  box(i*.92,.18,-7.801,.731,.048,.626,edge);
  box(i*.92,.213,-7.763,.668,.04,.551,oak)
 }
 box(0,1.01,-8.4,10.51,1.168,.063,edge);box(0,1.073,-8.4,10.57,1.182,.053,black);
 box(-2.75,1.136,-8.37,.632,.412,.045,steel);box(-2.75,1.177,-8.535,.632,.057,.419,gun);
 box(-2.75,1.218,-8.494,.586,.034,.328,[.14,.29,.39]);
 box(2.85,1.134,-8.45,.907,.612,.047,steel);box(2.85,1.175,-8.45,.818,.518,.022,black);
 box(2.85,1.174,-8.788,.055,.055,.481,steel);box(2.85,1.62,-8.656,.055,.31,.053,steel);
 for(let j=0;j<5;j++){
  const x=4.02+.201*j;
  box(x,1.13,-8.51,.154,.142,.257,chalk);box(x,1.384,-8.51,.072,.074,.109,white);
  box(x,1.248,-8.43,.125,.015,.056,palette[j])
 }
 zone(0,-8,21,7,'Demonstration bench');
 return {name:'SCL 110 · Sterling Chemistry Laboratory',x:-4.225,z:13.05,a:.19,minX:-10.83,maxX:10.83,minZ:-11.02,maxZ:13.27,floor}
}

// SPL 59. Foyer, second-floor hall and demonstration bench. See classrooms.html.
function buildSPL({box:B,block,seat,label,zone}){
 const ivory=[.946,.912,.827],oak=[.49,.254,.115],maple=[.739,.479,.262],deep=[.274,.143,.085],steel=[.155,.164,.16],brass=[.838,.603,.268],light=[1.51,1.46,1.29],slate=[.102,.146,.148],white=[1.07,1.095,1.11],stone=[.742,.723,.679],ink=[.063,.12,.184];
 const start=9.5,step=.32,low=-1.85,rise=4.05/23;
 const floor=(x,z)=>z>=start?2.2-rise*clamp(Math.floor((z-start)/step)+1,0,23):clamp(Math.floor((z+4.4)/1.03)+1,0,11)*.2;
 const wall=(x,z,w,d,y,h)=>{B(x,y,z,w,d,h,ivory);block(x,z,w,d)};
 const leaf=(x,z,y,side)=>{
  B(x,y,z,2.44,.15,2.92,deep);
  for(const i of [-1,1]){
   const a=x+i*.566;
   B(a,y+.07,z+.09*side,1.094,.08,2.74,oak);
   B(a,y+.16,z+.14*side,.84,.042,.83,deep);B(a,y+.23,z+.163*side,.71,.022,.7,maple);
   for(const j of [-1,1])B(a+.225*j,y+1.19,z+.14*side,.373,.03,1.45,[.51,.63,.69]);
   B(x+i*.16,y+.96,z+.22*side,.043,.046,.46,brass)
  }
  B(x,y+3,z,.79,.16,.31,[.69,.047,.056]);label('EXIT',x,y+3.15,z+.11*side,.68,.23,side>0?0:PI)
 };
 // Checkered terrazzo in the exhibition foyer, instrument cases and paired lights.
 // One surface. Split every grid square between its two nearest diamond
 // centres, using identical vertices along every seam and the stair nosing.
 const tile=(i,j)=>[i*.59,low,start+23*step+j*.59],greyTile=[.61,.623,.613];
 for(let i=-9;i<9;i++)for(let j=0;j<9;j++){
  const a=tile(i,j),b=tile(i+1,j),c=tile(i+1,j+1),d=tile(i,j+1);
  const left=i%2?greyTile:ivory,right=i%2?ivory:greyTile;
  if((i+j)%2){
   quad(a,b,c,c,13,right);quad(c,d,a,a,13,left)
  }else{
   quad(a,b,d,d,13,left);quad(b,c,d,d,13,right)
  }
 }
 for(const k of [-1,1]){
  const side=(x,z)=>[k*x,low,z];
  quad(side(2,16.73),side(5.31,16.73),side(5.31,16.86),side(2,16.86),13,ivory)
 }
 wall(0,21.8,10.6,.2,low,8.9);leaf(0,21.62,low,-1);
 B(0,7,15.32,10.6,13.3,.21,ivory);
 for(const k of [-1,1]){
  wall(k*5.24,15.35,.18,13,low,9);
  wall(k*3.59,16.7,3.23,.17,low,8.9);
  wall(k*2.01,12.97,.14,7.45,low,8.87);
  for(const z of [17.71,19,20.29]){
   B(k*5.13,low+1.14,z,.064,1.14,2.16,stone);
   B(k*5.095,low+1.22,z,.033,1.01,2.01,ivory)
  }
  B(k*5.02,low+1.04,19,.31,5.24,.1,white);
  const x=k*3.52;
  B(x,low,17.27,2.86,.91,.92,oak);block(x,17.27,2.86,.98);
  B(x,low+.91,17.27,2.91,.99,.078,deep);
  B(x,low+1,16.92,2.86,.1,1.42,ink);
  for(const a of [-1.37,0,1.37])B(x+a,low+.94,17.72,.054,.056,1.45,brass);
  B(x,low+2.37,17.27,2.96,.96,.105,oak);
  for(const a of [-.67,.67]){
   B(x+a,low+1,17.28,.75,.47,.105,deep);
   for(let j=0;j<5;j++)B(x+a+(j-2)*.094,low+1.13,17.28,.049,.25,.39+.12*j,brass);
   B(x+a,low+1.09,17.28,.64,.31,.078,steel)
  }
  label(k>0?'OPTICS':'WAVES',x,low+.64,17.74,1.46,.24);
  B(k*2.77,5.32,18.57,2.14,.55,.12,light)
 }
 B(0,5.14,13.08,3.99,7.21,.2,ivory);
 for(let i=0;i<23;i++){
  const y=2.2-(i+1)*rise,z=start+(i+.5)*step;
  B(0,y-.2,z,4,step,.2,i%2?stone:[.799,.779,.742]);
  B(0,y-.018,z+step/2-.024,3.99,.046,.021,brass);
  for(const k of [-1,1]){
   const rail=(a,b,c)=>[k*1.81+a,y+.91+b-c*rise/step,z+c];
   for(const side of [-1,1]){
    const a=side*.05;
    quad(rail(a,0,-.16),rail(a,0,.16),rail(a,.08,.16),rail(a,.08,-.16),13,oak);
    const h=.04+a*.8;
    quad(rail(-.05,h,-.16),rail(-.05,h,.16),rail(.05,h,.16),rail(.05,h,-.16),13,maple)
   }
   if(i%2===0)B(k*1.81,y,z,.043,.046,.92,steel)
  }
  if(i%6===2)B(0,5.105,z,1.51,.29,.05,light)
 }
 B(0,2.11,8.215,15.64,2.57,.09,oak);
 for(const k of [-1,1])wall(k*4.91,9.44,5.91,.16,0,7.2);
 B(0,4.62,9.46,4.08,.39,2.59,ivory);B(0,4.68,9.68,3.66,.09,.42,ink);
 label('SPL 59   LECTURE HALL',0,4.897,9.75,3.19,.35);
 // Tiered straight-backed chairs and writing rails. Aisles on both sides and down the centre.
 B(0,-.12,-1,15.7,20.9,.12,[.459,.336,.25]);
 for(let j=0;j<11;j++){
  const z=-4.4+(j+.5)*1.03,y=(j+1)*.2;
  B(0,y-.22,z,15.62,1.031,.22,shade(oak,1.12+.065*(j%2)));
  for(const k of [-1,1]){
   block(3.59*k,z,5.48,.7);
   B(k*3.59,y+.69,z-.32,5.52,.223,.055,maple);
   B(k*3.59,y+.38,z-.36,5.52,.07,.323,oak);
   for(let i=0;i<9;i++){
    const x=k*(1.15+i*.61);
    B(x,y+.39,z,.557,.45,.082,maple);
    B(x,y+.43,z+.207,.555,.064,.462,oak);
    B(x,y+.864,z+.208,.567,.079,.067,maple);
    B(x,y,z,.114,.224,.394,steel);
    seat(x,z,0,y+.472)
   }
  }
 }
 wall(0,-11.3,15.98,.23,0,7.4);
 B(0,7.28,-.8,15.96,21.01,.156,ivory);
 for(const k of [-1,1]){
  wall(k*7.87,-.96,.19,20.94,0,7.4);
  for(let j=0;j<7;j++){
   const z=-9.4+2.83*j;
   B(k*7.72,0,z,.24,.19,7.25,stone);
   B(k*7.734,3.46,z+1.36,.11,2.25,2.82,[.649,.755,.804]);
   for(const a of [-1.14,0,1.14])B(k*7.655,3.38,z+1.36+a,.08,.05,2.98,deep);
   for(const h of [3.4,4.91,6.33])B(k*7.66,h,z+1.36,.116,2.36,.073,deep);
   B(k*3.92,7.1,z,4.6,.32,.2,light)
  }
  leaf(6.26*k,-11.07,0,1)
 }
 B(0,.62,-11,9.73,.43,4.12,oak);
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
  const y=.79+1.91*j,x=3.16*i;
  B(x,y,-10.76,3.055,.091,1.825,slate);
  B(x,y,-10.64,3.15,.22,.058,maple)
 }
 label('E = K + U',-3.16,2.08,-10.69,2.18,.31,0,white);
 label('U = M G H',-3.16,1.55,-10.69,1.92,.25,0,white);
 label('T = 2 PI',2.38,2.09,-10.69,1.51,.28,0,white);
 label('L / G',4.12,2.095,-10.69,.88,.24,0,white);
 strokeText((u,v)=>[u,v,-10.69],'V',3.12,1.887,.39,white);
 B(4.04,2.274,-10.689,1.19,.01,.019,white);
 for(let i=-10;i<=10;i++){
  const x=i*.116,y=1.27+.0028*i*i;
  B(x,y,-10.687,.093,.01,.023,white);
  if(!(i%5))for(let l=0;l<8;l++)B(x*l/8,2.33-(2.33-y)*l/8,-10.687,.016,.013,.077,white)
 }
 B(0,0,-8.69,7.89,.91,.95,oak);block(0,-8.69,7.89,.91);
 for(let i=-4;i<=4;i++){
  B(i*.85,.099,-8.23,.76,.045,.72,deep);B(i*.85,.155,-8.199,.656,.033,.611,maple)
 }
 B(0,.94,-8.69,8.1,1.12,.094,steel);
 B(-2.79,1.03,-8.59,.72,.49,.07,ink);B(-2.79,1.1,-8.72,.69,.08,.44,steel);
 B(-2.79,1.134,-8.67,.62,.026,.371,[.21,.45,.62]);
 zone(0,19,10.4,5.3,'Instrument gallery');zone(0,13,4,7.39,'Stairs to SPL 59');zone(0,-7.9,15,6.88,'Demonstration floor');
 // Only the pendulum's vertices get a dynamic upload while it swings.
 const pivot=6.85,L=5.52;
 B(0,pivot,-7.7,.36,.28,.49,steel);
 const first=batch.length;
 B(0,pivot-L,-7.7,.023,.023,L,steel);
 for(let j=0;j<9;j++){
  const point=(a,b)=>[.176*Math.sin(a)*Math.cos(b),pivot-L+.176*Math.cos(a),-7.7+.176*Math.sin(a)*Math.sin(b)];
  for(let i=0;i<16;i++){
   const a=j*PI/9,b=i*PI/8;
   quad(point(a,b),point(a+PI/9,b),point(a+PI/9,b+PI/8),point(a,b+PI/8),13,shade([.683,.124,.088],.68+.06*j))
  }
 }
 const rest=batch.view().slice(first);
 const demo={x:0,z:-7.65,label:'Release pendulum',first,age:null,update(d,dt){
  if(this.age===null)return;
  this.age+=dt;
  const a=this.age>=32?0:.456*Math.exp(-.14*this.age)*Math.cos(Math.sqrt(9.81/L)*this.age),s=Math.sin(a),c=Math.cos(a);
  for(let i=0;i<rest.length;i+=9){
   const u=rest[i],v=rest[i+1]-pivot;
   d.geometry[first+i]=u*c-v*s;d.geometry[first+i+1]=pivot+u*s+v*c
  }
  this.dirty=true;if(this.age>=32){this.age=null;this.label='Release pendulum'}
 }};
 return {name:'Sloane Physics Laboratory',x:0,z:20.34,a:0,minX:-7.59,maxX:7.59,minZ:-10.79,maxZ:21.44,floor,demo,
  hint:p=>p.z>9?'Up the stairs to SPL 59 · X to leave':p.z> -5?'Follow the centre aisle to the pendulum · X to leave':'F by the pendulum · X to leave'}
}
