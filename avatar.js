// One model for everybody. The main character wears the hoodie and backpack drawn here.
// Other people pass a look with their own hair, clothes and accessories (see looks.js).
// Tapered, faceted cross sections. Positions are local right, up, forward.
let daypack=true,womanAvatar=false;
const yaleGlyphs=[[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]],[[0,0,.5,1],[.5,1,1,0],[.2,.38,.8,.38]],[[0,1,0,0],[0,0,1,0]],[[0,0,0,1],[0,1,1,1],[0,.5,.84,.5],[0,0,1,0]]];
// Flat faces written straight into the frame's buffer. Without a fourth corner it is a triangle.
const facetRings=[];
function facetRing(n){
 return facetRings[n]||(facetRings[n]=(at=>({side:at(i=>Math.sin(2*PI*(i+.5)/n)),ahead:at(i=>Math.cos(2*PI*(i+.5)/n)),tint:at(i=>.86+.16*Math.cos(2*PI*(i+1)/n-.61)),
  turn:at(i=>Math.cos(i*2*PI/n)),rise:at(i=>Math.sin(i*2*PI/n)),round:at(i=>.88+.16*Math.sin(i*2*PI/n))}))(f=>Array.from({length:n},(_,i)=>f(i))))
}
function facet(a,b,c,d,col,light){
 const r=col[0]*light,g=col[1]*light,h=col[2]*light;
 if(!batch.data){const k=[r,g,h];vertex(a,0,1,13,k);vertex(b,1,1,13,k);vertex(c,1,0,13,k);if(d){vertex(c,1,0,13,k);vertex(d,0,0,13,k);vertex(a,0,1,13,k)}return}
 batch.reserve(54);const v=batch.data;let t=batch.length;
 v[t]=a[0];v[t+1]=a[1];v[t+2]=a[2];v[t+3]=0;v[t+4]=1;v[t+5]=13;v[t+6]=r;v[t+7]=g;v[t+8]=h;
 v[t+9]=b[0];v[t+10]=b[1];v[t+11]=b[2];v[t+12]=1;v[t+13]=1;v[t+14]=13;v[t+15]=r;v[t+16]=g;v[t+17]=h;
 v[t+18]=c[0];v[t+19]=c[1];v[t+20]=c[2];v[t+21]=1;v[t+22]=0;v[t+23]=13;v[t+24]=r;v[t+25]=g;v[t+26]=h;t+=27;
 if(d){
  v[t]=c[0];v[t+1]=c[1];v[t+2]=c[2];v[t+3]=1;v[t+4]=0;v[t+5]=13;v[t+6]=r;v[t+7]=g;v[t+8]=h;
  v[t+9]=d[0];v[t+10]=d[1];v[t+11]=d[2];v[t+12]=0;v[t+13]=0;v[t+14]=13;v[t+15]=r;v[t+16]=g;v[t+17]=h;
  v[t+18]=a[0];v[t+19]=a[1];v[t+20]=a[2];v[t+21]=0;v[t+22]=1;v[t+23]=13;v[t+24]=r;v[t+25]=g;v[t+26]=h;t+=27
 }
 batch.length=t
}
// lod 0 is the full model, 1 is for the middle distance and 2 for far away.
function avatarRig(pos,torso,lean,jacket,tone,hairColor,motor,guest=null,look=null,lod=0,pose=null,cycle=0,stride=0){
 const suite=guest?.suite,runner=guest?.runner;if(runner)jacket=tone;
 const female=guest?!!guest.woman:womanAvatar,pack=guest?guest.pack!==false:daypack;
 const bandana=guest?!!guest.bandana:questDone(4);
 const navy=[.055,.105,.18],trim=[.84,.88,.91],tan=[.68,.39,.17],black=[.035,.031,.03],denim=suite?suite.pants:runner?tone:look?look.legs:[.14,.195,.27],shoes=look?look.shoes:shoe;
 const dark=shade(jacket,.67),thread=(guest?guest.j:hood)===4?navy:shoe;
 let place=pos;
 const pt=p=>place(...p),sides=lod===1?7:5;
 function loft(r,y,f,rings,col,n=12){
  if(lod)n=Math.min(n,sides);
  const {side,ahead,tint}=facetRing(n),last=rings.length-1;let old;
  for(let j=0;j<=last;j++){
   const [h,w,d,o=0,shift=0,light=1]=rings[j],row=new Array(n);
   for(let i=0;i<n;i++)row[i]=place(r+shift+w*side[i],y+h,f+o+d*ahead[i]);
   if(old)for(let i=0;i<n;i++){const k=i+1<n?i+1:0;facet(old[i],old[k],row[k],row[i],col,light*tint[i])}
   if(j===0||j===last)for(let i=1;i<n-1;i++)facet(row[0],row[i],row[i+1],null,col,j?1.09:.64);
   old=row
  }
 }
 function tube(a,b,r,t,col,n=8){
  if(lod)n=Math.min(n,sides-1);
  const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],D=Math.hypot(X,Y,Z)||1,K=Math.hypot(Y,Z),{turn,rise,round}=facetRing(n);
  // Two axes across the tube.
  const u1=K?Z/K:0,u2=K?-Y/K:1,v0=(Y*u2-Z*u1)/D,v1=-X*u2/D,v2=X*u1/D,A=new Array(n),B=new Array(n),end=lod?null:pt(b);
  for(let i=0;i<n;i++){
   const c=turn[i],s=rise[i],x=v0*s,y=u1*c+v1*s,z=u2*c+v2*s;
   A[i]=place(a[0]+r*x,a[1]+r*y,a[2]+r*z);B[i]=place(b[0]+t*x,b[1]+t*y,b[2]+t*z)
  }
  for(let i=0;i<n;i++){
   const k=i+1<n?i+1:0;facet(A[i],A[k],B[k],B[i],col,round[i]);
   if(end)facet(B[i],B[k],end,null,col,1)
  }
 }
 const ball=(r,y,f,w,h,d,c,n=8)=>loft(r,y,f,[[-h,w*.46,d*.46],[-h*.38,w,d],[h*.42,w,d],[h,w*.52,d*.52]],c,n);
 const P=(x,h,z)=>[x,torso+h,z+lean*clamp((h-.07)/.49,0,1)];
 const line=(a,b,r,c)=>tube(P(...a),P(...b),r,r,c,6);
 const coat=(rings,c)=>loft(0,torso,0,rings.map(([h,w,d,z=0])=>[h,w,d,P(0,h,z)[2]]),c);
 const patch=(a,b,c,d,col)=>quad(...[a,b,c,d].map(p=>pt(P(...p))),13,col);
 function backpack(){
  const bag=[.12,.195,.245],y=torso+.08,f=lean*.41-.193;
  for(const k of [-1,1]){
   line([k*.165,.14,-.119],[k*.157,.353,.115],.025,bag);
   line([k*.157,.353,.115],[k*.155,.552,.085],.029,bag);
   line([k*.155,.552,.085],[k*.158,.537,-.19],.031,bag);
   line([k*.157,.359,.127],[k*.157,.389,.131],.027,tan)
  }
  loft(0,y,f,[[0,.137,.078],[.046,.177,.096],[.31,.171,.091],[.392,.142,.09],[.44,.094,.067]],bag);
  loft(0,y,f,[[.041,.139,.034,-.088],[.16,.149,.047,-.086],[.18,.131,.037,-.089]],navy);
  tube([-.119,y+.156,f-.123],[.119,y+.156,f-.123],.006,.006,tan);
  tube([-.107,y+.156,f-.128],[-.107,y+.115,f-.136],.009,.009,trim);
  for(const k of [-1,1])tube([k*.069,y+.344,f-.088],[0,y+.286,f-.102],.016,.016,trim);
  tube([0,y+.286,f-.102],[0,y+.222,f-.106],.016,.016,trim)
 }
 if(suite)suiteShirt(suite,coat,pt,torso,navy);
 else if(runner){
  // Stylized silhouette with solid, wraparound black censor bands built into the mesh.
  coat([[.035,.17,.116],[.25,.165,.115],[.5,.2,.12],[.603,.071,.07]],tone);
  for(const [lo,hi] of [[-.148,.13],[.297,.528]]){
   const b=(r,h,f)=>pos(r,torso+h,f);
   const corners=[[-.32,-.223],[.32,-.223],[.32,.223],[-.32,.223]];
   const band=[.014,.017,.021];
   const row=h=>corners.map(([r,f])=>b(r,h,f));
   const m=row(lo),n=row(hi);
   quad(...m,13,band);quad(...n,13,band);
   for(let k=0;k<4;k++)quad(m[k],m[(k+1)%4],n[(k+1)%4],n[k],13,band)
  }
 }else if(look)dressUp(look,{loft,tube,ball,line,coat,patch,pt,P,torso,lean,jacket,tone,female,lod,pose,stride,backpack:pack?backpack:null});
 else{
 coat([[-.063,.172,.109],[.035,.194,.129],[.126,.174,.11]],denim);
 coat(female?[[.03,.189,.136],[.096,.195,.145],[.19,.173,.14],[.415,.209,.159],[.49,.223,.142],[.55,.171,.125],[.59,.106,.092]]:[[.03,.183,.136],[.096,.2,.145],[.19,.19,.144],[.415,.231,.159],[.49,.246,.142],[.55,.189,.125],[.59,.106,.092]],jacket);
 coat([[.018,.19,.134],[.075,.201,.146]],dark);
 coat([[.055,.204,.149],[.064,.204,.149]],shade(jacket,1.26));
 // Kangaroo pocket, stitched edge, drawstrings and appliqué lettering.
 patch([-.145,.105,.136],[.145,.105,.136],[.094,.237,.151],[-.094,.237,.151],shade(jacket,.87));
 for(const k of [-1,1]){
  line([k*.145,.11,.14],[k*.094,.23,.154],.006,dark);
  line([k*.041,.557,.118],[k*.064,.446,.154],.005,trim);
  line([k*.064,.448,.155],[k*.067,.426,.158],.006,tan)
 }
 yaleGlyphs.forEach((g,i)=>{for(const [a,b,c,d] of g)line([.114-i*.062-a*.042,.315+b*.078,.159],[.114-i*.062-c*.042,.315+d*.078,.159],.008,thread)});
 loft(0,torso+.49,lean,[[-.03,.086,.085],[.176,.078,.072]],tone);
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
  if(gaze||nod){
   // Turn the head on the neck, toward whatever has this person's attention.
   const cg=Math.cos(gaze),sg=Math.sin(gaze),cn=Math.cos(nod),sn=Math.sin(nod);
   place=(r,h,f)=>{const v=h-y,q=f-lean,u=v*cn-q*sn,w=q*cn+v*sn;return pos(r*cg+w*sg,y+u,lean+w*cg-r*sg)}
  }
  loft(0,y,lean,female?[[.003,.052,.079,.029],[.038,.095,.118,.018],[.111,.134,.14,.006],[.24,.142,.136],[.301,.111,.114],[.334,.054,.067]]:[[.003,.061,.079,.029],[.038,.107,.118,.018],[.111,.142,.14,.006],[.24,.145,.136],[.301,.111,.114],[.334,.054,.067]],tone,14);
  for(const k of [-1,1]){
   ball(k*.139,y+.134,lean-.002,.029,.048,.028,tone);
   ball(k*.149,y+.134,lean+.013,.014,.028,.015,shade(tone,.77));
   if(female&&!lod){const r=look?.earring||.015;ball(k*(.134+r),y+.114-r,lean+.017,r,r*1.07,r*.73,[.99,.787,.37],r>.015?9:6);if(r>.015)ball(k*(.137+r*1.5),y+.114-r,lean+.019,r*.5,r*.55,r*.42,[1,.9,.6],7)}
  }
  ball(0,y+.111,lean+.142,.017,.023,.017,shade(tone,.95));
  drawFace(lod?{...calmFace,smile:pose?.smile?1:0,lid:pose?.sleep?.06:1}:faceOf(look,pose,runner,!guest&&!look),y,lean,{tube,ball,tone,hairColor,near:!lod,iris:look?.iris,lips:look?.lips,bright:look?.warm});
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
  place=pos
 }
 function leg(i,kh,kf,fh,ff,knee=i*.113,x=knee,tip=0){
  const slim=look?.skirt?.84:1;
  tube([i*.093,torso+.045,-.018],[knee,kh,kf],.103*slim,.082*slim,denim);
  ball(knee,kh,kf,.084*slim,.084*slim,.085*slim,denim);
  tube([knee,kh,kf],[x,fh+.045,ff],.082*slim,.057*slim,shade(denim,.92));
  if(!lod&&suite&&(suite.style==="crew"||suite.style==="fringe"))suitePlaid(suite,x,kh,kf,fh,ff,torso,tube);
  if(tip){
   // Roll the foot about the ankle.
   const c=Math.cos(tip),s=Math.sin(tip),y=fh+.04,was=place;
   place=(r,h,f)=>was(r,y+(h-y)*c-(f-ff)*s,ff+(f-ff)*c+(h-y)*s);footwear(i,kh,kf,fh,ff,x);place=was
  }else footwear(i,kh,kf,fh,ff,x)
 }
 function footwear(i,kh,kf,fh,ff,x){
  if(lod){loft(x,fh,ff,[[-.083,.084,.151,.046],[-.045,.087,.15,.046],[.04,.069,.083,.002]],shoes);return}
  loft(x,fh,ff,[[.011,.064,.069],[.07,.066,.069]],navy,8);
  loft(x,fh,ff,[[-.083,.084,.151,.046],[-.049,.088,.152,.046]],look?.suit?shade(shoes,.6):trim,10);
  loft(x,fh,ff,[[-.048,.087,.148,.046],[-.007,.081,.14,.047],[.04,.069,.083,.002]],shoes,10);
  tube([x-.048,fh-.024,ff-.093],[x+.048,fh-.024,ff-.093],.017,.017,navy);
  for(let j=0;j<3;j++)tube([x-.046,fh+.032-j*.009,ff+.066+j*.023],[x+.046,fh+.032-j*.009,ff+.066+j*.023],.005,.005,navy,5)
 }
 function arm(i,e,w){
  const a=P(i*.209,.472,0),c=w.map((p,j)=>p*.81+e[j]*.19);
  if(suite){
   const hem=a.map((v,i)=>v*.36+e[i]*.64);
   ball(...a,.092,.091,.098,jacket);tube(a,hem,.096,.089,jacket);
   tube(hem,e,.073,.066,tone);ball(...e,.069,.068,.067,tone);
   tube(e,w,.068,.048,tone);ball(...w,.054,.074,.06,tone);return
  }
  if(look?.top==='tee'){
   const hem=a.map((v,j)=>v*.36+e[j]*.64);
   ball(...a,.09,.091,.096,jacket);tube(a,hem,.094,.088,jacket);tube(hem,e,.071,.064,tone);if(!lod)ball(...e,.067,.067,.066,tone);tube(e,w,.066,.048,tone);
   ball(...w,.054,.074,.06,tone);if(!lod)ball(w[0]-i*.042,w[1]+.008,w[2]+.034,.023,.043,.026,tone);return
  }
  if(lod){ball(...a,.09,.091,.096,jacket);tube(a,e,.091,.072,jacket);tube(e,w,.072,.055,shade(jacket,.94));ball(...w,.054,.074,.061,tone);return}
  if(look?.top==='puffer')for(const t of [.3,.62,.95]){const q=a.map((v,j)=>v+t*(e[j]-v));tube(q.map((v,j)=>v-.06*(e[j]-a[j])),q.map((v,j)=>v+.06*(e[j]-a[j])),.1-.016*t,.1-.018*t,shade(jacket,.86),8)}
  ball(...a,.09,.091,.096,jacket);tube(a,e,.091,.072,jacket);
  ball(...e,.074,.075,.074,jacket);tube(e,c,.072,.062,shade(jacket,.94));
  tube(c,w,.063,.053,look?.cuff||dark);ball(...w,.054,.074,.061,tone);
  ball(w[0]-i*.042,w[1]+.008,w[2]+.034,.023,.043,.026,tone);
  if(i<0&&(!look||look.watch))tube(c,c.map((p,j)=>.47*w[j]+.53*p),.065,.064,ink)
 }
 return {leg,arm}
}
// Everyone who isn't the player: dress the same model from a number that stays with them.
function crowdRig(pos,torso,lean,jacket,tone,hair,woman,cycle,lod,pack,pose,stride=0,look=null){
 const base=dressed(jacket,tone,hair,woman),q=look?{...base,...look}:base;
 return avatarRig(pos,torso,lean,jacket,tone,q.hair||hair,!!pose?.motor,{woman,pack:pack??q.pack,j:0},q,lod,pose,cycle,stride)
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
