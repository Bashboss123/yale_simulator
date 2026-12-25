// Tapered, faceted cross sections for the player and nearby guests.
// Positions are local right, up, forward, using the same animated joints as pedestrians.
let daypack=true,womanAvatar=false;
function avatarRig(pos,torso,lean,jacket,tone,hairColor,motor,guest=null){
 const suite=guest?.suite,runner=guest?.runner;if(runner)jacket=tone;
 const female=guest?!!guest.woman:womanAvatar,pack=guest?guest.pack!==false:daypack;
 const bandana=guest?!!guest.bandana:questDone(4);
 const navy=[.055,.105,.18],trim=[.84,.88,.91],tan=[.68,.39,.17],black=[.035,.031,.03],denim=suite?suite.pants:runner?tone:[.14,.195,.27];
 const dark=shade(jacket,.67),thread=(guest?guest.j:hood)===4?navy:shoe;
 const pt=p=>pos(...p);
 function loft(r,y,f,rings,col,n=12){
  let old;
  for(let j=0;j<rings.length;j++){
   const [h,w,d,o=0,shift=0,light=1]=rings[j];
   const row=Array.from({length:n},(_,i)=>{
    const a=2*PI*(i+.5)/n;
    return pos(r+shift+w*Math.sin(a),y+h,f+o+d*Math.cos(a))
   });
   if(old)for(let i=0;i<n;i++){
    const k=(i+1)%n;
    quad(old[i],old[k],row[k],row[i],13,shade(col,light*(.86+.16*Math.cos(2*PI*(i+1)/n-.61))))
   }
   if(j===0||j===rings.length-1)for(let i=1;i<n-1;i++)quad(row[0],row[i],row[i+1],row[0],13,shade(col,j?1.09:.64));
   old=row
  }
 }
 function tube(a,b,r,t,col,n=8){
  const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],D=Math.hypot(X,Y,Z)||1,K=Math.hypot(Y,Z);
  const u=K?[0,Z/K,-Y/K]:[0,0,1],v=[(Y*u[2]-Z*u[1])/D,-X*u[2]/D,X*u[1]/D];
  const ring=(p,w)=>Array.from({length:n},(_,i)=>pt(p.map((q,j)=>q+w*(u[j]*Math.cos(i*2*PI/n)+v[j]*Math.sin(i*2*PI/n)))));
  let A=ring(a,r),B=ring(b,t);
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   quad(A[i],A[k],B[k],B[i],13,shade(col,.88+.16*Math.sin(i*2*PI/n)));
   quad(B[i],B[k],pt(b),pt(b),13,col)
  }
 }
 const ball=(r,y,f,w,h,d,c,n=8)=>loft(r,y,f,[[-h,w*.46,d*.46],[-h*.38,w,d],[h*.42,w,d],[h,w*.52,d*.52]],c,n);
 const P=(x,h,z)=>[x,torso+h,z+lean*clamp((h-.07)/.49,0,1)];
 const line=(a,b,r,c)=>tube(P(...a),P(...b),r,r,c,6);
 const coat=(rings,c)=>loft(0,torso,0,rings.map(([h,w,d,z=0])=>[h,w,d,P(0,h,z)[2]]),c);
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
 }else{
 coat([[-.063,.172,.109],[.035,.194,.129],[.126,.174,.11]],denim);
 coat(female?[[.03,.189,.136],[.096,.195,.145],[.19,.173,.14],[.415,.209,.159],[.49,.223,.142],[.55,.171,.125],[.59,.106,.092]]:[[.03,.183,.136],[.096,.2,.145],[.19,.19,.144],[.415,.231,.159],[.49,.246,.142],[.55,.189,.125],[.59,.106,.092]],jacket);
 coat([[.018,.19,.134],[.075,.201,.146]],dark);
 coat([[.055,.204,.149],[.064,.204,.149]],shade(jacket,1.26));
 // Kangaroo pocket, stitched edge, drawstrings and appliqué lettering.
 const patch=(a,b,c,d,col)=>quad(...[a,b,c,d].map(p=>pt(P(...p))),13,col);
 patch([-.145,.105,.136],[.145,.105,.136],[.094,.237,.151],[-.094,.237,.151],shade(jacket,.87));
 for(const k of [-1,1]){
  line([k*.145,.11,.14],[k*.094,.23,.154],.006,dark);
  line([k*.041,.557,.118],[k*.064,.446,.154],.005,trim);
  line([k*.064,.448,.155],[k*.067,.426,.158],.006,tan)
 }
 const glyphs=[[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]],[[0,0,.5,1],[.5,1,1,0],[.2,.38,.8,.38]],[[0,1,0,0],[0,0,1,0]],[[0,0,0,1],[0,1,1,1],[0,.5,.84,.5],[0,0,1,0]]];
 glyphs.forEach((g,i)=>{for(const [a,b,c,d] of g)line([.114-i*.062-a*.042,.315+b*.078,.159],[.114-i*.062-c*.042,.315+d*.078,.159],.008,thread)});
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
 if(pack){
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
 }else{
  for(const k of [-1,1])line([k*.081,.35,-.154],[0,.272,-.158],.019,thread);
  line([0,.272,-.158],[0,.165,-.154],.019,thread)
 }
 }
 if(!motor){
  const y=torso+.594;
  loft(0,y,lean,female?[[.003,.052,.079,.029],[.038,.095,.118,.018],[.111,.134,.14,.006],[.24,.142,.136],[.301,.111,.114],[.334,.054,.067]]:[[.003,.061,.079,.029],[.038,.107,.118,.018],[.111,.142,.14,.006],[.24,.145,.136],[.301,.111,.114],[.334,.054,.067]],tone,14);
  for(const k of [-1,1]){
   ball(k*.139,y+.134,lean-.002,.029,.048,.028,tone);
   ball(k*.149,y+.134,lean+.013,.014,.028,.015,shade(tone,.77));
   if(female)ball(k*.149,y+.098,lean+.017,.015,.016,.011,[.99,.787,.37],6);
   const x=k*.056;
   const blink=(time%4.73)>4.59;
   ball(x,y+.151,lean+.132,.023,blink?.004:.018,.009,white);
   ball(x,y+.151,lean+.14,.012,blink?.004:.017,.007,black);
   if(!blink)ball(x-.004,y+.159,lean+.146,.0036,.004,.003,white,5);
   tube([k*.033,y+.193,lean+.136],[k*.084,y+.19,lean+.111],.008,.006,hairColor);
   tube([0,y+.064,lean+.142],[k*.029,y+.071,lean+.136],.004,.003,shade(tone,.49))
  }
  ball(0,y+.111,lean+.142,.017,.023,.017,shade(tone,.95));
  if(suite)suiteHair(suite,y,loft,ball,tube);else{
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
 }
 function leg(i,kh,kf,fh,ff){
  const x=i*.113;
  tube([i*.093,torso+.045,-.018],[x,kh,kf],.103,.082,denim);
  ball(x,kh,kf,.084,.084,.085,denim);
  tube([x,kh,kf],[x,fh+.045,ff],.082,.057,shade(denim,.92));
  if(suite&&(suite.style==="crew"||suite.style==="fringe"))suitePlaid(suite,x,kh,kf,fh,ff,torso,tube);
  loft(x,fh,ff,[[.011,.064,.069],[.07,.066,.069]],navy,8);
  loft(x,fh,ff,[[-.083,.084,.151,.046],[-.049,.088,.152,.046]],trim,10);
  loft(x,fh,ff,[[-.048,.087,.148,.046],[-.007,.081,.14,.047],[.04,.069,.083,.002]],shoe,10);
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
  ball(...a,.09,.091,.096,jacket);tube(a,e,.091,.072,jacket);
  ball(...e,.074,.075,.074,jacket);tube(e,c,.072,.062,shade(jacket,.94));
  tube(c,w,.063,.053,dark);ball(...w,.054,.074,.061,tone);
  ball(w[0]-i*.042,w[1]+.008,w[2]+.034,.023,.043,.026,tone);
  if(i<0)tube(c,c.map((p,j)=>.47*w[j]+.53*p),.065,.064,ink)
 }
 return {leg,arm}
}
// Low-poly silhouettes for the ambient pedestrians. Every section uses the
// same shoulder and head anchors as person(), so falls also move the hair.
function womanExtras(pos,torso,lean,hairColor,jacket,cycle,variant){
 function locks(x,rows,color=hairColor){
  let last;
  for(const [h,w,d,f,s=0] of rows){
   const row=[];
   for(let i=0;i<8;i++){
    const a=PI*i/4;
    row.push(pos(x+s+w*Math.sin(a),torso+h,lean+f+d*Math.cos(a)))
   }
   if(last)for(let i=0;i<8;i++){
    const j=(i+1)%8;
    quad(last[i],last[j],row[j],row[i],13,shade(color,.83+.05*(i%4)))
   }
   last=row
  }
 }
 const sway=.035*Math.sin(cycle*.86),gold=[.93,.723,.264];
 if(variant===1){
  locks(0,[[.881,.051,.051,-.121],[.972,.125,.128,-.11],[1.074,.088,.098,-.101],[1.109,0,0,-.101]]);
  locks(0,[[.964,.127,.126,-.108],[.98,.126,.132,-.108]],shade(jacket,1.4))
 }else if(variant===2){
  locks(0,[[.424,.018,.017,-.264,sway],[.535,.089,.076,-.26,sway],[.789,.091,.093,-.231],[.906,.054,.058,-.181]]);
  locks(0,[[.848,.084,.077,-.215],[.885,.082,.081,-.208]],gold)
 }else{
  locks(0,[[.393,.092,.02,-.19,sway*.34],[.453,.197,.071,-.181],[.717,.19,.112,-.14],[.922,.181,.101,-.097]])
 }
 for(const k of [-1,1]){
  const bob=variant===3;
  locks(k*.161,[[bob?.428:.683,.013,.023,bob?.152:.069],[bob?.512:.739,.043,.063,bob?.116:.063],[.874,.032,.118,.019],[.947,.028,.11,-.013]]);
  if(!bob)locks(k*.173,[[.638,0,0,.012],[.66,.019,.019,.012],[.683,.01,.01,.012]],gold)
 }
}

// A single animated skeleton drives both the high-detail model and these
// lighter meshes. Precompute profile samples and soft directional shading.
const campusProfiles=[5,8].map(n=>Array.from({length:n},(_,i)=>{
 const a=2*Math.PI*(i+.5)/n;
 return [Math.cos(a),Math.sin(a),.885+.175*Math.cos(a+Math.PI/n-.58)]
}));
function crowdRig(pos,torso,lean,jacket,tone,hair,woman,cycle,near,pack){
 const samples=campusProfiles[+near],n=samples.length;
 const dark=shade(jacket,.72),rim=shade(jacket,1.13),denim=[.125,.176,.246];
 // Each ring is [height, half-width, depth, forward, lateral, panel color].
 function shell(base,offset,c,rows){
  let lower;
  for(const [y,w,d,z=0,x=0,paint=c] of rows){
   const ring=[];
   for(const [u,v] of samples)ring.push(pos(x+w*v,base+y,offset+z+d*u));
   if(lower)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    quad(lower[i],lower[j],ring[j],ring[i],13,shade(paint,samples[i][2]))
   }
   lower=ring
  }
 }
 function limb(a,b,w,d,c){
  // Build an orthogonal frame around the animated segment. Extending it
  // slightly at both ends keeps cuffs and knees joined through the stride.
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1,l=Math.hypot(dy,dz);
  const uy=l?dz/l:0,uz=l?-dy/l:1,vx=(dy*uz-dz*uy)/len,vy=-dx*uz/len,vz=dx*uy/len;
  let A,B;
  for(let i=0;i<=n;i++){
   const [u,v,k]=samples[i%n],r=v*vx,h=u*uy+v*vy,f=u*uz+v*vz;
   const p=pos(a[0]+w*r-.09*dx,a[1]+w*h-.09*dy,a[2]+w*f-.09*dz);
   const q=pos(b[0]+d*r+.08*dx,b[1]+d*h+.08*dy,b[2]+d*f+.08*dz);
   if(i)quad(A,B,q,p,13,shade(c,k));
   A=p;B=q
  }
 }
 function patch(x,h,f,w,t,c){
  quad(pos(x-w,torso+h-t,lean+f),pos(x+w,torso+h-t,lean+f),
       pos(x+w,torso+h+t,lean+f),pos(x-w,torso+h+t,lean+f),13,c)
 }
 shell(torso,0,jacket,[[-.058,.135,.09],[.045,.201,.15,0,0,denim],[.105,.209,.149,0,0,dark],
  [.22,woman?.177:.196,.137,lean*.3],[.46,woman?.222:.245,.166,lean*.8],
  [.535,.211,.133,lean,0,rim],[.589,.113,.098,lean],[.659,.079,.081,lean,0,tone]]);
 shell(torso,lean,tone,[[.606,.055,.085,.023],[.694,.137,.141,.006],
  [.82,.154,.142],[.871,.166,.165,-.017,0,hair],[.945,.118,.137,-.017,0,hair],[.973,0,0,-.02,0,hair]]);
 shell(torso,lean,hair,[[.655,.089,.06,-.085],[.751,.137,.102,-.069],[.887,.155,.123,-.044]]);
 if(woman){
  if(near)womanExtras(pos,torso,lean,hair,jacket,cycle,woman);
  else shell(torso,lean,hair,[[.426,0,0,-.24],[.535,.088,.067,-.235],[.854,.067,.055,-.129]])
 }
 if(pack)shell(torso,lean*.5,[.115,.19,.27],[[.066,0,0,-.18],[.104,.17,.101,-.186],[.37,.175,.117,-.184],[.519,.094,.07,-.135],[.529,0,0,-.12]]);
 if(near){
  for(const k of [-1,1]){
   patch(k*.054,.744,.145,.014,.017,ink);
   patch(k*.055,.78,.138,.024,.005,hair);
   limb([k*.04,torso+.546,lean+.126],[k*.074,torso+.423,lean*.75+.161],.006,.005,shoe);
   limb([k*.066,torso+.409,lean*.73+.167],[0,torso+.343,lean*.57+.166],.012,.011,jacket===colors[4]?ink:shoe)
  }
  patch(0,.672,.14,.023,.005,shade(tone,.4));
  limb([0,torso+.346,lean*.57+.166],[0,torso+.281,lean*.42+.154],.012,.011,jacket===colors[4]?ink:shoe);
  shell(torso,lean,dark,[[.36,.085,.066,-.137],[.497,.195,.113,-.123],[.591,.162,.128,-.078],[.614,.088,.073,-.07]])
 }
 function leg(i,kh,kf,fh,ff){
  const x=i*.109,knee=[x,kh,kf];
  limb([i*.093,torso+.023,0],knee,.102,.085,denim);
  limb(knee,[x,fh+.017,ff],.087,.057,pants);
  shell(fh,ff,shoe,[[-.08,0,0,.044,x],[-.079,.079,.142,.044,x],[-.039,.087,.152,.044,x],[.036,.066,.083,0,x,near?ink:shoe],[.045,0,0,0,x]])
 }
 function arm(i,e,w){
  const a=[i*.203,torso+.462,lean*.82],c=w.map((v,j)=>v*.8+e[j]*.2);
  if(near)shell(a[1],a[2],jacket,[[-.055,.085,.086,0,a[0]],[.029,.098,.098,0,a[0]],[.084,.049,.058,0,i*.194],[.089,0,0,0,i*.194]]);
  limb(a,e,.101,.074,jacket);limb(e,near?c:w,.077,.06,jacket);
  if(near)limb(c,w,.063,.051,dark);
  shell(w[1],w[2],tone,[[-.075,0,0,0,w[0]],[-.014,.061,.067,0,w[0]],[.078,.052,.052,0,w[0]]])
 }
 return {leg,arm}
}
function drawNetworkAvatar(r,h){
 if(r.m===3&&typeof drawNetworkVehicle==='function')return drawNetworkVehicle(r,h);
 person(r.x,r.z,r.a,r.cycle,r.m===1,colors[r.j],skins[r.t],hairs[r.k],r.moving,h,r.m===2,null,false,r)
}
