// One model for everybody. The main character wears the hoodie and backpack drawn here.
// Other people pass a look with their own hair, clothes and accessories (see looks.js).
// Rounded cross sections (see bodies.js). Positions are local right, up, forward.
let daypack=true,womanAvatar=false;
const yaleGlyphs=[[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]],[[0,0,.5,1],[.5,1,1,0],[.2,.38,.8,.38]],[[0,1,0,0],[0,0,1,0]],[[0,0,0,1],[0,1,1,1],[0,.5,.84,.5],[0,0,1,0]]];
// lod 0 is the full model, 1 is for the middle distance and 2 for far away.
function avatarRig(put,torso,lean,jacket,tone,hairColor,motor,guest=null,look=null,lod=0,pose=null,cycle=0,stride=0,fine=true){
 const suite=guest?.suite,runner=guest?.runner;if(runner)jacket=tone;
 const female=guest?!!guest.woman:womanAvatar,pack=guest?guest.pack!==false:daypack;
 const bandana=guest?!!guest.bandana:questDone(4);
 const navy=[.055,.105,.18],trim=[.84,.88,.91],tan=[.68,.39,.17],black=[.035,.031,.03],denim=suite?suite.pants:runner?tone:look?look.legs:[.14,.195,.27],shoes=look?look.shoes:shoe;
 const dark=shade(jacket,.67),thread=(guest?guest.j:hood)===4?navy:shoe;
 // Only the few people right in front of the camera get every polygon.
 const st={put,frame:null,plain:false,hair:false,fine:!lod&&fine},tools=bodyTools(st,lod,tone,hairColor),{loft,limb,tube,ball}=tools;
 const pos=(r,h,f)=>{const q=[0,0,0];put(q,0,r,h,f);return q},pt=p=>{const q=[0,0,0],m=st.frame;if(m)put(q,0,m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]);else put(q,0,p[0],p[1],p[2]);return q};
 const P=(x,h,z)=>[x,torso+h,z+lean*clamp((h-.07)/.49,0,1)];
 const line=(a,b,r,c)=>tube(P(...a),P(...b),r,r,c,6);
 const coat=(rings,c)=>loft(0,torso,0,rings.map(([h,w,d,z=0])=>[h,w,d,P(0,h,z)[2]]),c,18,2.35);
 const patch=(a,b,c,d,col)=>{
  // Sewn-on pieces face the way the chest does under them.
  const [i,j,k,l]=[a,b,c,d].map(p=>pt(P(...p))),x=(a[0]+b[0]+c[0]+d[0])/4,z=(a[2]+b[2]+c[2]+d[2])/4,o=pos(0,torso+.3,0),q=pos(x*1.3,torso+.3,z<0?-.14:.14),n=[q[0]-o[0],0,q[2]-o[2]],L=Math.hypot(n[0],n[2])||1;
  bodyPatch(i,j,k,l,[n[0]/L,0,n[2]/L],col)
 };
 function backpack(){
  const bag=[.12,.195,.245],y=torso+.08,f=lean*.41-.193;
  if(lod<2)for(const k of [-1,1]){
   limb([[...P(k*.155,.12,-.119),.012,.026],[...P(k*.172,.24,.03),.012,.026],[...P(k*.15,.36,.118),.013,.026],[...P(k*.137,.47,.108),.013,.028],[...P(k*.128,.55,.02),.013,.03],[...P(k*.135,.52,-.17),.014,.03]],bag,8,2);
   line([k*.15,.362,.118],[k*.15,.386,.121],.022,tan)
  }
  loft(0,y,f,[[0,.137,.078],[.046,.177,.096],[.31,.171,.091],[.392,.142,.09],[.44,.094,.067]],bag);
  loft(0,y,f,[[.041,.139,.034,-.088],[.16,.149,.047,-.086],[.18,.131,.037,-.089]],navy);
  if(!lod)tube([-.119,y+.156,f-.123],[.119,y+.156,f-.123],.006,.006,tan);
  if(lod)return;
  tube([-.107,y+.156,f-.128],[-.107,y+.115,f-.136],.009,.009,trim);
  for(const k of [-1,1])tube([k*.069,y+.344,f-.088],[0,y+.286,f-.102],.016,.016,trim);
  tube([0,y+.286,f-.102],[0,y+.222,f-.106],.016,.016,trim)
 }
 // The seat of the trousers and the tops of both legs.
 const hips=c=>coat(female?[[-.1,.125,.085,-.004],[-.05,.16,.12,-.008],[.02,.162,.125,-.006],[.09,.12,.09]]:[[-.1,.12,.085,-.004],[-.05,.156,.116,-.006],[.02,.161,.124,-.004],[.09,.12,.09]],c);
 const neck=c=>loft(0,torso+.49,lean,[[-.03,.11,.09,-.012],[.03,.074,.07,-.008],[.09,.058,.062,0],[.16,.057,.06,.006]],c,12);
 if(suite)suiteShirt(suite,coat,pt,torso,navy);
 else if(runner){
  // Stylized silhouette with solid, wraparound black censor bands built into the mesh.
  hips(tone);coat([[.0,.17,.122],[.12,.156,.112],[.25,.166,.116],[.4,.192,.124],[.48,.186,.112],[.55,.115,.085],[.603,.066,.066]],tone);neck(tone);
  for(const [lo,hi] of [[-.148,.13],[.297,.528]]){
   const b=(r,h,f)=>pos(r,torso+h,f);
   const corners=[[-.32,-.223],[.32,-.223],[.32,.223],[-.32,.223]];
   const band=[.014,.017,.021];
   const row=h=>corners.map(([r,f])=>b(r,h,f));
   const m=row(lo),n=row(hi);
   quad(...m,13,band);quad(...n,13,band);
   for(let k=0;k<4;k++)quad(m[k],m[(k+1)%4],n[(k+1)%4],n[k],13,band)
  }
 }else if(look)dressUp(look,{hips,neck,loft,tube,ball,line,coat,patch,pt,P,torso,lean,jacket,tone,female,lod,pose,stride,backpack:pack?backpack:null});
 else{
 hips(denim);
 coat(trunkRows[+female],jacket);
 coat([[.012,.166,.128,-.004],[.02,.174,.138,-.004],[.062,.176,.14,-.002],[.072,.172,.134,-.002]],dark);
 coat([[.068,.176,.139,-.002],[.074,.176,.139,-.002]],shade(jacket,1.2));
 // Kangaroo pocket, stitched edge, drawstrings and appliqué lettering.
 patch([-.145,.105,.136],[.145,.105,.136],[.094,.237,.151],[-.094,.237,.151],shade(jacket,.87));
 for(const k of [-1,1]){
  line([k*.145,.11,.14],[k*.094,.23,.154],.006,dark);
  line([k*.041,.557,.118],[k*.064,.446,.154],.005,trim);
  line([k*.064,.448,.155],[k*.067,.426,.158],.006,tan)
 }
 yaleGlyphs.forEach((g,i)=>{for(const [a,b,c,d] of g)line([.114-i*.062-a*.042,.315+b*.078,.159],[.114-i*.062-c*.042,.315+d*.078,.159],.008,thread)});
 neck(tone);
 if(bandana){
  const blue=!guest&&goldScarf?[1,.64,.064]:[.035,.225,.58],hem=[.94,.962,1];
  coat([[.524,.187,.148],[.573,.163,.143],[.612,.123,.119]],blue);
  patch([-.136,.55,.148],[-.012,.423,.172],[.012,.423,.172],[.136,.55,.148],blue);
  for(const side of [-1,1])line([side*.104,.54,.154],[0,.438,.174],.004,hem);
  ball(.137,torso+.566,lean-.165,.052,.053,.049,blue);
  for(const side of [-1,1]){
   const tip=[.139+side*.087,torso+.46,lean-.267];
   tube([.137,torso+.566,lean-.165],tip,.028,.045,blue);
   ball(...tip,.043,.011,.044,hem)
  }
 }
 // Folded hood behind the neck, with a rolled rim.
 loft(0,torso,lean,[[.352,.069,.04,-.168],[.48,.198,.109,-.122],[.592,.18,.128,-.072],[.624,.152,.108,-.068]],dark);
 loft(0,torso,lean,[[.535,.198,.137,-.078],[.591,.197,.143,-.068],[.622,.141,.127,-.054]],jacket);
 if(pack)backpack();
 else{
  for(const k of [-1,1])line([k*.081,.35,-.154],[0,.272,-.158],.019,thread);
  line([0,.272,-.158],[0,.165,-.154],.019,thread)
 }
 }
 if(!motor){
  const y=torso+.594,gaze=clamp(pose?.gaze||0,-1.15,1.15),nod=pose?.nod||0;
  // The head is drawn larger than life and narrowed to its real size on the neck, together
  // with hair, hats and glasses. It turns toward whatever has this person's attention.
  const cg=Math.cos(gaze),sg=Math.sin(gaze),cn=Math.cos(nod),sn=Math.sin(nod),wide=female?.735:.765,tall=female?.8:.825,deep=.8;
  st.frame=bodyFrame((r,h,f)=>{r*=wide;const v=(h-y)*tall-.004,q=(f-lean)*deep+.012,u=v*cn-q*sn,w=q*cn+v*sn;return [r*cg+w*sg,y+u,lean+w*cg-r*sg]});
  headShape(loft,ball,y,lean,tone,female,lod);
  if(lod<2)for(const k of [-1,1]){
   // Ears: a shell with its hollow.
   ball(k*.146,y+.146,lean-.006,.016,.043,.027,tone,9);
   if(!lod)ball(k*.156,y+.15,lean+.003,.008,.026,.014,shade(tone,.7),7);
   if(female&&!lod){const r=look?.earring||.015;st.plain=true;ball(k*(.15+r*.4),y+.112-r,lean-.002,r,r*1.07,r*.73,[.99,.787,.37],r>.015?9:6);if(r>.015)ball(k*(.152+r*1.2),y+.114-r,lean,r*.5,r*.55,r*.42,[1,.9,.6],7);st.plain=false}
  }
  drawFace(lod?{...calmFace,smile:pose?.smile?1:0,lid:pose?.sleep?.06:1}:faceOf(look,pose,runner,!guest&&!look),y,lean,{tube,ball,loft,tone,hairColor,st,near:!lod,far:lod===2,female,iris:look?.iris,lips:look?.lips,bright:look?.warm});
  st.hair=true;
  if(suite)suiteHair(suite,y,loft,ball,tube);else if(look)styleHair(look,{loft,tube,ball,y,lean,torso,hairColor,tone,jacket,female,lod,cycle,stride});else{
  loft(0,y,lean,[[.062,.099,.063,-.091],[.16,.157,.109,-.055],[.232,.165,.16,-.018],[.316,.144,.145,-.018],[.363,.093,.103,-.015,-.023],[.377,.043,.056,0,-.04]],hairColor);
  if(female){
   // Parted front locks and a gathered ponytail. Relative offsets keep the
   // tie attached to the head while the torso bends over the bicycle.
   const sway=.034*Math.sin(time*2.3)+.021*Math.sin(time*6.1);
   ball(0,y+.232,lean-.158,.082,.084,.072,hairColor);
   ball(0,y+.228,lean-.209,.063,.06,.038,thread);
   loft(0,y,lean,[
    [-.147,.028,.022,-.31,sway*1.7],[-.079,.074,.056,-.312,sway*1.55],
    [.03,.082,.066,-.29,sway],[.153,.076,.075,-.263,sway*.48],
    [.226,.051,.049,-.24],[.25,.039,.029,-.215]
   ],hairColor,10);
   for(const k of [-1,1]){
    for(let j=0;j<3;j++){
     const t=j*.024;
     tube([-.039,y+.32+t*.69,lean+.102-t],[k*(.128+t*.35),y+.24,lean+.069-t],.036,.031,shade(hairColor,1.16-j*.1));
    }
    tube([k*.134,y+.244,lean+.069],[k*.142,y+.053,lean+.071],.029,.007,hairColor);
    tube([k*.142,y+.207,lean-.06],[k*.031,y+.23,lean-.167],.035,.043,shade(hairColor,1.15));
   }
  }else{
  for(let j=-3;j<=3;j++){
   const x=j*.039,z=lean+.127-.006*j*j,h=y+.262+.012*Math.sin(j*1.73);
   tube([x-.024,h+.055,z-.048],[x+.023,h-.031,z+.007],.051,.019,shade(hairColor,1.03+.13*Math.sin(j*4)))
  }
  for(let j=-3;j<=3;j++)tube([j*.037,y+.24,lean-.127+j*j*.006],[j*.031,y+.071+Math.abs(j)*.011,lean-.141+j*j*.005],.035,.015,shade(hairColor,.81+.12*Math.cos(j)))
 }
 }
  st.frame=null;st.hair=false
 }
 // One trouser leg from the hip to the hem, bending at the knee. The calf is fuller behind.
 function leg(i,kh,kf,fh,ff,knee=i*.113,x=knee,tip=0){
  const bare=runner,k=(look?.skirt?.86:female?.95:1)*(bare?.9:1),hip=[i*.08,torso+.03,-.01],kn=[knee*.94,kh,kf],an=[x*.96,fh+.05,ff-.006],mid=(a,b,t,f=0)=>[blend(a[0],b[0],t),blend(a[1],b[1],t),blend(a[2],b[2],t)+f];
  // Where the back of the calf is: across the shin, away from the way the knee points.
  const sy=an[1]-kn[1],sz=an[2]-kn[2],sl=Math.hypot(sy,sz)||1,back=mid(kn,an,.3);back[1]+=.012*sz/sl;back[2]-=-.014*sy/sl;
  const loose=look?.skirt||bare?0:.007;
  limb([[...hip,.084*k,.1*k],[...mid(hip,kn,.38,.006),.083*k+loose,.092*k+loose],[...mid(hip,kn,.82),.067*k+loose,.07*k+loose],[...kn,.062*k+loose,.064*k+loose],[...mid(kn,back,.6),.061*k+loose,.064*k+loose],[...back,.06*k+loose,.066*k+loose],[...mid(kn,an,.72),.047*k+loose*1.6,.051*k+loose*1.6],[...an,.043*k+loose*(bare?0:2),.047*k+loose*(bare?0:2.4)]],denim,12,lod?1:3);
  if(!lod&&suite&&(suite.style==="crew"||suite.style==="fringe"))suitePlaid(suite,hip,kn,an,tube);
  if(tip){
   // Roll the foot about the ankle.
   const c=Math.cos(tip),s=Math.sin(tip),y=fh+.04;
   st.frame=bodyFrame((r,h,f)=>[r,y+(h-y)*c-(f-ff)*s,ff+(f-ff)*c+(h-y)*s]);footwear(i,fh,ff,x);st.frame=null
  }else footwear(i,fh,ff,x)
 }
 function footwear(i,fh,ff,x){
  const suited=look?.suit;
  if(lod){loft(x,fh,ff,lod===2?[[-.083,.052,.14,.044],[-.02,.05,.115,.024],[.05,.045,.058,-.014]]:[[-.083,.052,.142,.044],[-.052,.055,.144,.043],[-.01,.05,.11,.016],[.05,.044,.056,-.015]],shoes);return}
  // Sole, upper and tongue, narrow at the heel and turned out a little.
  loft(x,fh,ff,[[-.083,.05,.138,.044,i*.004],[-.074,.056,.146,.044,i*.004],[-.05,.054,.144,.043,i*.004]],suited?shade(shoes,.6):trim,14,2.6);
  loft(x,fh,ff,[[-.052,.053,.141,.043,i*.004],[-.03,.053,.132,.036,i*.003],[-.004,.049,.103,.012],[.022,.045,.07,-.012],[.05,.043,.055,-.016]],shoes,14,2.3);
  if(!suited&&st.fine)for(let j=0;j<4;j++)tube([x-.026,fh+.026-j*.0125,ff+.04+j*.02],[x+.028,fh+.026-j*.0125,ff+.04+j*.02],.0042,.0042,trim,5);
  if(st.fine)loft(x,fh,ff,[[.03,.036,.045,-.014],[.075,.036,.041,-.01]],suited?shoes:navy,10)
 }
 // A sleeve from the shoulder to the wrist, bending at the elbow, and the hand.
 function arm(i,e,w){
  const a=P(i*.17,.474,-.004),bare=runner||suite||look?.top==='tee',puffy=look?.top==='puffer',mid=(a,b,t)=>a.map((v,j)=>blend(v,b[j],t)),slim=female?.82:.92;
  const r=bare?0:puffy?.018:look&&(kindOf(look)==='coat'||look.top==='jacket')?.007:.005,root=P(i*.12,.492,-.006);
  const reach=[w[0]-e[0],w[1]-e[1],w[2]-e[2]],L=Math.hypot(...reach)||1,d=reach.map(v=>v/L),wrist=w.map((v,j)=>v-d[j]*.052);
  const upper=[[...root,.062*slim+r,.07*slim+r],[...a,.066*slim+r,.074*slim+r],[...mid(a,e,.45),.056*slim+r,.061*slim+r]];
  const lower=[[...e,.047*slim+r,.05*slim+r],[...mid(e,wrist,.35),.047*slim+r,.048*slim+r],[...mid(e,wrist,.75),.036*slim+r*1.3,.037*slim+r*1.3],[...wrist,.028+r*1.5,.031+r*1.5]];
  if(bare){
   limb([[...a,.05*slim,.055*slim],[...mid(a,e,.5),.05*slim,.055*slim],[...mid(a,e,.88),.043*slim,.045*slim],...lower.map((q,j)=>j<3?q:[...wrist,.026,.029])],tone,10,lod?1:3);
   if(!runner){const hem=mid(a,e,.56);limb([[...root,.068*slim,.076*slim],[...a,.077*slim,.085*slim],[...mid(a,e,.3),.073*slim,.079*slim],[...hem,.073*slim,.077*slim]],jacket,10,lod?1:3,false)}
  }else{
   limb([...upper,...lower],jacket,11,lod?1:3,false);
   if(puffy&&!lod)for(const t of [.22,.5,.78,1.15,1.42,1.7]){const q=t<1?mid(a,e,t):mid(e,wrist,t-1),b=t<1?mid(a,e,t+.05):mid(e,wrist,t-.95),R=t<1?.088-.014*t:.076-.018*(t-1);limb([[...q,R-.012],[...mid(q,b,.5),R],[...b,R-.012]],shade(jacket,.74),9,1,false)}
   // A ribbed cuff.
   if(!lod)limb([[...mid(e,wrist,.83),.04+r],[...mid(e,wrist,.9),.041+r],[...wrist,.036+r]],look?.cuff||dark,10,1)
  }
  hand(i,w,d,wrist);
  if(!lod&&i<0&&(!look||look.watch)&&(bare||!look)){const q=mid(e,wrist,.9);limb([[...q,.036+r],[...mid(q,wrist,.35),.036+r]],ink,8,1)}
 }
 // The palm faces the thigh while the arm hangs, and down when it reaches forward.
 function hand(i,w,d,wrist){
  if(lod===2){tube(wrist,w.map((v,j)=>v+d[j]*.075),.032,.022,tone);return}
  const flat=smoothGrade(clamp((Math.abs(d[2])-.35)/.45,0,1)),n0=[-i*(1-flat),-flat,0],dot=n0[0]*d[0]+n0[1]*d[1]+n0[2]*d[2];
  let N=n0.map((v,j)=>v-dot*d[j]);const l=Math.hypot(...N)||1;N=N.map(v=>v/l);
  // S points to the thumb: ahead of a hanging hand, inward on a desk.
  let S=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]];if(S[2]*(1-flat)-S[0]*i*flat<0)S=S.map(v=>-v);
  const at=(u,s,n)=>[0,1,2].map(j=>w[j]+d[j]*u+S[j]*s+N[j]*n);
  // The hand is drawn in its own axes: across the palm, along the fingers, through the palm.
  st.frame=bodyFrame((r,h,f)=>at(h,r,f));
  if(lod){loft(0,0,0,[[-.058,.024,.021],[.0,.04,.017,.002],[.05,.037,.012,.01],[.092,.02,.008,.022]],tone);tube([.03,-.02,.006],[.055,.028,.014],.013,.01,tone);st.frame=null;return}
  loft(0,0,0,[[-.058,.024,.021],[-.03,.033,.019],[.004,.04,.016,.002],[.032,.041,.0135,.004]],tone,10,2.3);
  if(!st.fine)loft(0,0,0,[[.018,.037,.012,.004],[.055,.036,.011,.01],[.086,.026,.008,.02],[.098,.012,.005,.025]],tone,8,2.6);
  else for(let j=0;j<4;j++){const s=.029-j*.0193,k=[.95,1.06,1,.8][j];limb([[s,.026,.004,.0098],[s*1.03,.026+.027*k,.007,.0092],[s*1.02,.026+.05*k,.015,.0084],[s,.026+.066*k,.025,.0072]],tone,6,1)}
  limb([[.026,-.03,.004,.0135],[.047,-.006,.009,.0125],[.055,.018,.013,.0105],[.054,.034,.017,.0088]],tone,7,1);
  st.frame=null
 }
 return {leg,arm}
}
const kindOf=q=>q.suit?'suit':q.belt?'shirt':q.top;
// Skull, cheeks and jaw as rings from the chin up: height, half width, half depth and offset.
function headShape(loft,ball,y,f,tone,female,lod){
 loft(0,y,f,female?[[.0,.03,.03,.088],[.014,.056,.07,.058],[.04,.086,.1,.036],[.075,.111,.119,.022],[.12,.132,.13,.012],[.17,.14,.134,.004],[.225,.142,.137,-.004],[.28,.127,.127,-.008],[.322,.088,.094,-.012],[.342,.036,.04,-.014]]:[[-.004,.04,.034,.086],[.012,.07,.074,.056],[.036,.099,.103,.034],[.075,.119,.121,.021],[.12,.135,.13,.012],[.17,.142,.134,.004],[.225,.144,.138,-.004],[.28,.129,.128,-.008],[.324,.09,.096,-.012],[.346,.036,.04,-.014]],tone,16,2.15);
 if(lod===2)return;
 // The nose grows out of the brow, with nostrils either side of its tip.
 loft(0,y,f,[[.096,.0125,.009,.137],[.104,.0205,.0185,.141],[.116,.0195,.0215,.1405],[.134,.0135,.018,.137],[.16,.0105,.0135,.132],[.186,.0125,.008,.131]],shade(tone,1.015),lod?6:10);
 if(!lod)for(const k of [-1,1])ball(k*.0165,y+.106,f+.139,.0105,.0095,.0125,tone,7)
}
// Everyone who isn't the player: dress the same model from a number that stays with them.
function crowdRig(put,torso,lean,jacket,tone,hair,woman,cycle,lod,pack,pose,stride=0,look=null,fine=true){
 const base=dressed(jacket,tone,hair,woman),q=look?{...base,...look}:base;
 return avatarRig(put,torso,lean,jacket,tone,q.hair||hair,!!pose?.motor,{woman,pack:pack??q.pack,j:0},q,lod,pose,cycle,stride,fine)
}
function drawNetworkAvatar(r,h){
 if(r.m===3&&typeof drawNetworkVehicle==='function')return drawNetworkVehicle(r,h);
 if(r.m===1&&r.motor){
  drawScooter({x:r.x,z:r.z,a:r.a});
  return person(r.x,r.z,r.a,0,false,colors[r.j],skins[r.t],hairs[r.k],0,h+scooterDeck,false,{scoot:true,hands:scooterPose().hands},false,r)
 }
 const from=batch.length;
 person(r.x,r.z,r.a,r.step,r.m===1,colors[r.j],skins[r.t],hairs[r.k],r.go,h,r.m===2,null,false,r);
 flipAround(from,r.x,ground(r.x,r.z)+h+.88,r.z,r.a,r.leap?.flip||0)
}
