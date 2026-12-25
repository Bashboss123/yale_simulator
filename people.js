// The people around campus. One model with natural proportions, dressed and styled
// from a number that stays the same for each person. Positions are local right,
// up and forward, using the same joints as person().
const skullRings=[[0,.026,.03,.05],[.018,.047,.056,.034],[.055,.066,.081,.017],[.11,.077,.096,.005],[.165,.08,.102,-.001],[.21,.072,.095,-.007],[.245,.049,.068,-.012],[.262,0,0,-.014]];
const pantsColors=[[.12,.17,.26],[.3,.4,.53],[.085,.088,.098],[.58,.49,.36],[.3,.31,.33],[.17,.2,.19]];
const shoeColors=[[.93,.92,.88],[.1,.1,.11],[.42,.26,.15],[.88,.89,.92],[.55,.13,.13]];
const layerColors=[[.92,.91,.87],[.13,.14,.16],[.52,.6,.68],[.74,.2,.2],[.83,.77,.62],[.24,.33,.29]];
// Hair rows are height, half width, half depth, forward shift and how far the
// front is tucked behind the hairline.
const hairCuts={
 short:[[.07,.07,.09,-.012,1],[.11,.081,.102,-.01,1],[.17,.087,.109,-.01,1],[.198,.087,.109,-.007,.55],[.224,.083,.107,-.002,0],[.252,.068,.09,-.002,0],[.276,.042,.056,-.004,0],[.284,0,0,-.006,0]],
 swept:[[.075,.07,.09,-.012,1],[.115,.081,.102,-.01,1],[.175,.087,.109,-.01,1],[.2,.087,.11,-.006,.45],[.23,.084,.111,.001,0],[.262,.07,.095,.002,0],[.287,.043,.06,0,0],[.295,0,0,-.004,0]],
 buzz:[[.08,.074,.094,-.007,1],[.14,.082,.103,-.004,1],[.19,.08,.102,-.005,.8],[.215,.074,.097,-.007,0],[.249,.05,.069,-.012,0],[.267,0,0,-.014,0]],
 curls:[[.06,.076,.096,-.016,1],[.11,.094,.113,-.016,1],[.17,.102,.122,-.013,1],[.2,.104,.124,-.007,.4],[.235,.1,.121,-.001,0],[.272,.083,.101,-.002,0],[.302,.05,.062,-.004,0],[.313,0,0,-.006,0]],
 cap:[[.15,.087,.109,-.005,0],[.158,.093,.115,-.005,0],[.198,.094,.116,-.005,0],[.206,.088,.11,-.005,0],[.245,.078,.099,-.006,0],[.282,.05,.063,-.008,0],[.296,0,0,-.01,0]],
 tied:[[.05,.06,.085,-.018,1],[.1,.081,.102,-.012,1],[.17,.086,.108,-.009,1],[.2,.085,.107,-.005,.6],[.226,.079,.103,-.003,0],[.253,.062,.083,-.006,0],[.274,.036,.05,-.009,0],[.281,0,0,-.011,0]],
 bob:[[-.03,.086,.06,-.05,2],[.0,.098,.084,-.032,1],[.06,.1,.108,-.02,1],[.13,.095,.112,-.014,1],[.185,.09,.111,-.009,.9],[.21,.087,.11,-.004,.4],[.236,.078,.102,-.002,0],[.262,.058,.078,-.004,0],[.282,.03,.042,-.006,0],[.288,0,0,-.007,0]],
 long:[[-.27,.05,.014,-.107,2],[-.2,.092,.026,-.106,2],[-.09,.1,.04,-.085,2],[.0,.097,.075,-.044,1],[.07,.094,.103,-.02,1],[.14,.091,.111,-.013,1],[.187,.089,.111,-.008,.9],[.212,.087,.11,-.004,.4],[.238,.078,.102,-.002,0],[.263,.058,.078,-.004,0],[.283,.03,.042,-.006,0],[.289,0,0,-.007,0]]
};
const lookCache=new Map();
function dressed(jacket,tone,hair,woman){
 const key=jacket[0]*7.13+jacket[2]*3.7+tone[0]*11.9+hair[0]*23.3+hair[1]*5.1+(woman||0)*1.37;
 let q=lookCache.get(key);
 if(!q){
  const pick=n=>{const v=Math.sin(key*91.7+n*37.3)*43758.55;return v-Math.floor(v)},of=(list,n)=>list[Math.floor(pick(n)*list.length)];
  const cut=woman?['long','tied','bob','tied','long','cap'][Math.floor(pick(1)*6)]:['short','swept','curls','buzz','short','swept','cap'][Math.floor(pick(1)*7)];
  q={cut,tail:cut==='tied'?pick(2)>.42?'pony':'bun':cut==='cap'&&woman?'loose':'',top:['hoodie','jacket','sweater','puffer','coat','jacket'][Math.floor(pick(3)*6)],
   legs:of(pantsColors,4),shoes:of(shoeColors,5),under:of(layerColors,6),knit:of(layerColors,7),skirt:!!woman&&pick(8)>.78,glasses:pick(9)>.76,scarf:pick(10)>.84,phones:pick(11)>.9,tote:pick(12)>.8,beard:!woman&&pick(13)>.72,height:.965+.07*pick(14)};
  lookCache.set(key,q)
 }
 return q
}
function crowdRig(world,torso,lean,jacket,tone,hair,woman,cycle,lod,pack,pose,stride=0,look=null){
 const q=look?{...dressed(jacket,tone,hair,woman),...look}:dressed(jacket,tone,hair,woman),near=lod===0,n=near?12:lod===1?8:6;
 const twist=-.13*stride*Math.sin(cycle),hips=.06*stride*Math.sin(cycle),mix=(a,b,t)=>a+(b-a)*t,between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 // Shoulders swing against the hips.
 const pos=(r,h,f)=>{
  const t=(h-torso)/.42,k=t<0?hips:t>1?twist:hips+(twist-hips)*t,c=1-k*k*.5;
  return world(r*c+f*k,h,f*c-r*k)
 };
 const circle=Array.from({length:n},(_,i)=>{const a=2*PI*(i+.5)/n;return [Math.sin(a),Math.cos(a)]});
 const slope=h=>lean*clamp((h-.05)/.5,0,1);
 // Rows are height above the hips, half width, half depth and forward shift.
 function shell(rows,color,id=matte){smoothRows(rows.map(([h,w,d,z=0])=>circle.map(([u,v])=>pos(w*u,torso+h,slope(h)+z+d*v))),color,id)}
 const thin=rows=>!lod?rows:rows.filter((_,i)=>i%2===0||i===rows.length-1);
 // A skin along a chain of joints, so elbows and knees bend without a break.
 function limb(points,radii,color,flat=1){
  const P=points[0],Q=points[points.length-1],along=Math.abs(Q[0]-P[0])>.7*Math.hypot(Q[1]-P[1],Q[2]-P[2]),m=near?9:lod===1?6:5;
  smoothRows(points.map((p,k)=>{
   const a=points[Math.max(0,k-1)],b=points[Math.min(points.length-1,k+1)],X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],D=Math.hypot(X,Y,Z)||1,x=X/D,y=Y/D,z=Z/D;
   // Two axes across the limb, kept steady along its whole length.
   let u=along?[0,z,-y]:[1-x*x,-x*y,-x*z];const l=Math.hypot(...u)||1;u=u.map(v=>v/l);
   const v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]],r=radii[k];
   return Array.from({length:m},(_,i)=>{const c=r*Math.cos(2*PI*i/m),s=r*flat*Math.sin(2*PI*i/m);return pos(p[0]+c*u[0]+s*v[0],p[1]+c*u[1]+s*v[1],p[2]+c*u[2]+s*v[2])})
  }),color)
 }
 // Hips and top.
 const seated=pose?.sit||pose?.motor||pose?.ground,dark=shade(jacket,.7),coat=q.top==='coat'&&!seated,puffy=q.top==='puffer',open=!q.suit&&(q.top==='jacket'||q.top==='coat');
 if(lod<2||!coat)shell(woman?[[-.09,.09,.085],[-.045,.148,.112],[.02,.168,.121],[.09,.152,.112]]:[[-.09,.09,.085],[-.045,.15,.11],[.02,.162,.116],[.09,.16,.112]],q.legs);
 const chest=woman?[[.045,.17,.124],[.07,.171,.125],[.18,.141,.108],[.3,.156,.128,.008],[.39,.166,.123,.006],[.46,.16,.099],[.515,.112,.08],[.55,.066,.063],[.562,.054,.054]]
  :[[.03,.172,.122],[.06,.174,.124],[.19,.165,.119],[.31,.186,.126,.004],[.41,.2,.124,.003],[.475,.19,.104],[.522,.135,.083],[.552,.076,.067],[.566,.058,.056]];
 const swell=puffy?.018:coat?.012:.004,top=thin(chest.map(([h,w,d,z],i)=>[h,w+swell+(puffy&&i%2?.012:0),d+swell+(puffy&&i%2?.012:0),z]));
 smoothRows(top.map(([h,w,d,z=0])=>circle.map(([u,v])=>pos(w*u,torso+h,slope(h)+z+d*v))),(k,i)=>open&&lod<2&&i===n-1?q.under:k===1&&!open&&q.top!=="tee"&&!q.belt&&!q.suit?dark:jacket);
 // A point on the clothes: across, up from the hips, and off the cloth.
 const clothAt=(x,h,o=.004,back=1)=>{
  let k=1;while(k<chest.length-1&&chest[k][0]<h)k++;
  const a=chest[k-1],b=chest[k],t=clamp((h-a[0])/(b[0]-a[0]),0,1),w=mix(a[1],b[1],t)+swell,d=mix(a[2],b[2],t)+swell;
  return [x,torso+h,slope(h)+mix(a[3]||0,b[3]||0,t)+back*(d*Math.sqrt(Math.max(.03,1-(x/w)**2))+o)]
 },cloth=(x,h,o,back)=>pos(...clothAt(x,h,o,back));
 if(coat)shell([[-.36,.17,.15,-.01],[-.2,.176,.142,-.006],[.05,.178,.13]],jacket);
 if(q.skirt&&!coat&&!seated)shell([[-.3,.19,.155],[-.12,.178,.137],[.07,.165,.12]],q.knit);
 smoothRows([[.53,.052,.053,.002],[.592,.049,.051,.008],[.612,.049,.051,.01],[.64,.05,.053,.012]].map(([h,w,d,z])=>circle.map(([u,v])=>pos(w*u,torso+h,slope(h)+z+d*v))),(k,i)=>shade(tone,k>1?.72:.88));
 if(lod<2){
  if(q.top==='hoodie'){shell([[.4,.09,.028,-.115],[.47,.13,.062,-.085],[.535,.128,.082,-.045],[.565,.092,.07,-.022],[.55,.06,.05,-.01]],dark);if(near)for(const k of [-1,1])flatPanel(cloth(k*.026,.5),cloth(k*.034,.5),cloth(k*.04,.395),cloth(k*.032,.395),[.9,.9,.88])}
  else if(q.top==='sweater')shell([[.545,.067,.066],[.572,.061,.061],[.575,.052,.052]],dark);
  else if(open)shell([[.5,.128,.08,-.012],[.556,.08,.073,-.01],[.59,.066,.064,-.012],[.575,.055,.05,-.012]],dark);
  if(q.scarf)shell([[.525,.085,.082,.006],[.55,.094,.092,.01],[.585,.084,.083,.01],[.602,.062,.062,.01]],q.knit)
 }
 if(q.suit&&lod<2){
  // Shirt front, lapels, tie or necklace.
  const lapel=shade(jacket,1.35),{shirt,tie,necklace}=q.suit,rows=[.535,.47,.4,.33,.26,.19],wide=[.058,.05,.04,.029,.017,.002];
  shell([[.53,.074,.071],[.566,.062,.062],[.586,.057,.058],[.58,.05,.05]],shirt);
  for(let k=1;k<rows.length;k++)for(const s of [-1,1]){
   const h=rows[k-1],g=rows[k],a=s*wide[k-1],b=s*wide[k],A=s*(wide[k-1]+[.03,.052,.05,.042,.032][k-1]),B=s*(wide[k]+[.052,.05,.042,.032,.012][k-1]);
   flatPanel(cloth(0,h,.012),cloth(a,h,.012),cloth(b,g,.012),cloth(0,g,.012),shirt);
   flatPanel(cloth(a,h,.018),cloth(A,h,.015),cloth(B,g,.015),cloth(b,g,.018),lapel);
   if(tie){const w=[.013,.012,.016,.02,.022,.024];flatPanel(cloth(0,h,.021),cloth(s*w[k-1],h,.018),cloth(s*w[k],g,.018),cloth(0,g,.021),tie)}
  }
  if(tie)flatPanel(cloth(-.017,.553,.012),cloth(.017,.553,.012),cloth(.012,.518,.024),cloth(-.012,.518,.024),shade(tie,.85));
  for(const h of [.15,.07])flatPanel(cloth(.004,h,.009),cloth(.016,h,.009),cloth(.016,h-.012,.009),cloth(.004,h-.012,.009),shade(jacket,.5));
  if(necklace)limb([-1,-.7,-.35,0,.35,.7,1].map(k=>clothAt(k*.05,.55-.045*(1-k*k),.017)),Array(7).fill(.0055),necklace)
 }
 if(q.belt){
  // Duty belt with pouches, a badge, a tie and a shoulder radio.
  shell([[.028,.17,.122],[.034,.181,.133],[.078,.181,.133],[.084,.17,.122]],q.belt);
  if(lod<2){
   for(const [k,w,h] of [[.62,.028,.075],[1.25,.032,.15],[-.62,.028,.075],[-1.3,.03,.09],[2.4,.028,.07],[-2.4,.028,.07]])
    smoothRows([[.075-h,0],[.077-h,1],[.088,1],[.09,0]].map(([y,m])=>circle.map(([u,v])=>pos(.192*Math.sin(k)+w*m*u,torso+y,slope(y)+.142*Math.cos(k)+w*m*v))),q.belt);
   const strip=(x,w,h,k,color,o=.007,id=matte)=>flatPanel(cloth(x-w,h,o),cloth(x+w,h,o),cloth(x+w*.8,k,o),cloth(x-w*.8,k,o),color,id);
   strip(0,.021,.2,.36,q.belt);strip(0,.018,.36,.5,q.belt);strip(-.09,.02,.36,.41,q.metal,.009,gloss);strip(.085,.026,.4,.412,q.metal,.009,gloss);
   strip(.105,.02,.44,.51,q.belt,.018);for(const k of [-1,1])strip(k*.085,.032,.31,.335,shade(jacket,.75))
  }
 }
 if(pack){
  shell([[.05,.0,.0,-.18],[.08,.115,.06,-.185],[.2,.13,.085,-.195],[.34,.128,.08,-.19],[.45,.095,.055,-.165],[.475,0,0,-.155]],[.12,.17,.23]);
  if(lod<2){
   shell([[.1,.0,.0,-.25],[.115,.085,.03,-.258],[.23,.085,.03,-.258],[.245,0,0,-.25]],[.1,.14,.19]);
   for(const k of [-1,1])limb([[k*.135,torso+.13,slope(.13)-.12],[k*.17,torso+.17,slope(.17)-.01],clothAt(k*.135,.24,.004),clothAt(k*.12,.34,.004),clothAt(k*.108,.45,.004),[k*.1,torso+.535,slope(.5)+.03],[k*.092,torso+.53,slope(.5)-.05],[k*.085,torso+.44,slope(.44)-.13]],[.012,.014,.017,.02,.02,.019,.018,.014],[.1,.13,.17],.45)
  }
 }else if(q.tote&&lod<2){
  const sway=.012*Math.sin(cycle)*stride,x=(woman?.17:.19)+.055;
  limb([[.08,torso+.53,slope(.5)],[x-.02,torso+.3,-.05],[x,torso+.06,-.06+sway]],[.011,.011,.011],shade(q.knit,.8),.5);
  smoothRows([[-.19,.022,.0],[-.18,.03,.12],[.03,.034,.14],[.06,.02,.135]].map(([h,w,d])=>circle.map(([u,v])=>pos(x+.02+w*u,torso+h,-.06+sway+d*clamp(v*1.5,-1,1)))),q.knit)
 }
 // Head, turned toward whatever has the person's attention.
 if(!q.headless){
 const size=1.1*(woman?.97:1),chin=torso+.588,axis=slope(.6),gaze=clamp(pose?.gaze||0,-1.15,1.15),nod=pose?.nod||0,cg=Math.cos(gaze),sg=Math.sin(gaze),cn=Math.cos(nod),sn=Math.sin(nod);
 const skull=(r,h,f)=>{const y=h*size*cn-f*size*sn,z=f*size*cn+h*size*sn;return pos(r*size*cg+z*sg,chin+y,axis+.012+z*cg-r*size*sg)};
 const profile=h=>{let k=1;while(k<skullRings.length-1&&skullRings[k][0]<h)k++;const a=skullRings[k-1],b=skullRings[k],t=clamp((h-a[0])/(b[0]-a[0]),0,1);return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]};
 smoothRows(thin(skullRings).map(([h,w,d,z])=>circle.map(([u,v])=>skull(w*u,h,z+d*v))),(k,i)=>q.beard&&k<=2&&lod<2?shade(hair,1.3).map((v,j)=>mix(v,tone[j],.35)):tone);
 const color=q.cut==='cap'?q.knit:hair;
 function mop(rows,color,bump=0){
  smoothRows(rows.map(([h,w,d,z,tuck],row)=>{
   const [W,D,Z]=profile(h);
   return circle.map(([u,v],i)=>{
    const k=1+bump*Math.sin(i*2.4+row*1.9),x=w*u*k,f=z+d*v*k;
    if(!tuck||tuck>1)return skull(x,h,f);
    // The hairline rises above the forehead, higher on the side of the part.
    if(tuck<1){const lift=.031*ease((v-.3)/.6)*(1+.55*u);return skull(mix(x,W*u*.93,tuck*ease((v+.05)/.42)),h+lift,mix(f,Z+D*v*.93,tuck*ease((v+.05)/.42)))}
    // Behind the hairline the front of each row hides inside the face.
    const t=tuck*ease((v+.05)/.42);
    return skull(mix(x,W*u*.93,t),h,mix(f,Z+D*v*.93,t))
   })
  }),color)
 }
 const rows=hairCuts[q.cut];mop(lod<2?rows:rows.filter((_,i)=>i%2||i===rows.length-1),color,q.cut==='curls'?.055:q.cut==='cap'?0:.012);
 if(q.cut==='cap'){mop(woman?hairCuts.long.slice(0,7):hairCuts.short.slice(0,3),hair,.01)}
 if(q.tail==='pony'){
  const s=.03*Math.sin(cycle)*stride;
  smoothRows([[.17,.02,.02,-.1,0],[.18,.034,.034,-.135,0],[.12,.036,.036,-.165,.2],[.02,.03,.03,-.17,.6],[-.07,.018,.018,-.16,1],[-.1,0,0,-.155,1]].map(([h,w,d,z,k])=>circle.map(([u,v])=>skull(w*u+s*k,h,z+d*v))),hair)
 }else if(q.tail==='bun')smoothRows([[.17,0,0],[.178,.03,.03],[.205,.046,.046],[.235,.043,.043],[.258,.025,.025],[.264,0,0]].map(([h,w,d])=>circle.map(([u,v])=>skull(w*u,h,-.1+d*v))),hair);
 if(near){
  // Features sit on the curve of the face.
  const face=(x,h,o=0)=>{const [w,d,z]=profile(h);return skull(x,h,z+d*Math.sqrt(Math.max(.02,1-(x/w)**2))*.985+o)};
  const patch=(points,color,o,id=matte)=>{const c=points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);points.forEach((p,i)=>{const r=points[(i+1)%points.length];flatPanel(face(...p,o),face(...r,o),face(...c,o),face(...c,o),color,id)})};
  const oval=(x,h,w,t,m=8)=>Array.from({length:m},(_,i)=>[x+w*Math.cos(2*PI*i/m),h+t*Math.sin(2*PI*i/m)]);
  const shut=pose?.sleep||(time*.9+q.height*77)%4.3>4.17,brow=shade(hair,.85),lip=[tone[0]*.8,tone[1]*.56,tone[2]*.55],talk=pose?.talk?.5+.5*Math.sin(time*13+q.height*90):0,smile=pose?.smile?.004:.0015;
  for(const k of [-1,1]){
   const x=k*.031,h=.133;
   if(shut)patch(oval(x,h-.002,.0135,.0022,6),shade(tone,.55),.0025);
   else{
    patch(oval(x,h,.0142,.0074),[.96,.95,.93],.002);
    const g=clamp(-gaze*.004,-.004,.004);
    patch(oval(x+g,h+.0004,.0066,.0068),q.height*100%3<1?[.2,.3,.36]:[.2,.12,.075],.0035);patch(oval(x+g,h+.0004,.0033,.0034,6),[.02,.02,.022],.0045);
    patch([[x-.0155,h+.0045],[x,h+.0095],[x+.0155,h+.0045],[x,h+.0063]],shade(hair,.6),.0045)
   }
   patch([[x-k*.013,h+.018],[x+k*.006,h+.0235],[x+k*.018,h+.019],[x+k*.006,h+.0275],[x-k*.013,h+.0235]],brow,.0035);
   // Ears.
   smoothRows([[.098,.004,.006],[.108,.008,.014],[.13,.01,.018],[.147,.007,.014],[.155,0,0]].map(([y,w,d])=>circle.map(([u,v])=>skull(k*.079+w*u,y,-.008+d*v))),shade(tone,.96))
  }
  // Nose.
  smoothRows([[.139,.0055,.001],[.115,.0075,.009],[.097,.0115,.017],[.088,.011,.0125],[.084,.006,.004]].map(([h,w,o])=>[-1,-.55,0,.55,1].map(u=>face(w*u*1.25,h,Math.abs(u)>.9?-.003:o*(1-u*u*.7)))),shade(tone,1.02),matte,false);
  const m=.058,wide=pose?.smile?.024:.02;
  patch([[-wide,m+smile*1.6],[-.008,m+.0055],[0,m+.004],[.008,m+.0055],[wide,m+smile*1.6],[0,m-.0005-talk*.004]],lip,.003);
  patch([[-wide*.9,m+smile],[0,m-.001-talk*.003],[wide*.9,m+smile],[.008,m-.0075-talk*.007],[-.008,m-.0075-talk*.007]],shade(lip,1.13),.0035);
  if(talk>.45)patch(oval(0,m-.0015-talk*.002,.011,.0028*talk,6),[.16,.04,.04],.005);
  if(q.moustache){
   const dark=shade(hair,.9);
   for(const k of [-1,1])patch([[0,m+.0145],[k*.012,m+.0155],[k*.027,m+.004],[k*.024,m+.002],[k*.01,m+.0095],[0,m+.0105]],dark,.0045);
   patch(oval(0,.017,.014,.012),dark,.004)
  }
  if(q.glasses){
   const at=(x,h)=>skull(x,h,.107),frame=q.frame||[.05,.045,.045];
   for(const k of [-1,1]){
    for(let i=0;i<10;i++){const p=(j,r)=>at(k*.032+r*.0205*Math.cos(2*PI*j/10),.132+r*.0165*Math.sin(2*PI*j/10));flatPanel(p(i,1),p(i+1,1),p(i+1,.86),p(i,.86),frame,gloss)}
    flatPanel(at(k*.0525,.139),at(k*.0525,.134),skull(k*.082,.136,.0),skull(k*.082,.141,.0),frame,gloss)
   }
   flatPanel(at(-.0125,.137),at(.0125,.137),at(.0125,.1335),at(-.0125,.1335),frame,gloss)
  }
 }
 if(q.phones&&lod<2&&q.cut!=='cap'){
  const col=[.13,.13,.14],arc=Array.from({length:9},(_,i)=>{const a=PI*i/8;return [.1*Math.cos(a),.15+.142*Math.sin(a)]});
  smoothRows(arc.map(([x,h])=>[[-1,-.011],[1,-.011],[1,.011],[-1,.011]].map(([o,f])=>skull(x*(1+o*.04),.15+(h-.15)*(1+o*.03),f-.005))),col,gloss);
  for(const k of [-1,1])smoothRows([[.078,.026],[.1,.034],[.112,.026],[.114,0]].map(([x,r])=>circle.map(([u,v])=>skull(k*x,.135+r*1.2*u,-.004+r*v))),col,gloss)
 }
 }
 function leg(i,kh,kf,fh,ff,kx=i*(woman?.082:.088),fx=kx){
  const x=fx,hip=[i*.078,torso-.015,0],knee=[kx,kh,kf],foot=[x,fh+.03,ff-.01],slim=woman?.9:1,bare=q.skirt&&!coat&&!seated,col=bare?shade(tone,.96):q.legs;
  if(lod===1)limb([hip,between(hip,knee,.55),between(knee,foot,.02),between(knee,foot,.42),between(knee,foot,.93)],[.092,.074,.059,.056,bare?.036:.047].map(v=>v*slim),col);
  else if(near)limb([hip,between(hip,knee,.4),between(hip,knee,.82),between(knee,foot,.1),between(knee,foot,.42),between(knee,foot,.93)],[.092,.082,.061,.057,.056,bare?.036:.047].map(v=>v*slim),col);
  else limb([hip,knee,foot],[.09*slim,.06*slim,.048],col);
  // Shoes roll from heel to toe as each foot leaves the ground.
  const lift=clamp((fh-.085)*7,0,.65)*(ff<kf?1:-.35),c=Math.cos(lift),s=Math.sin(lift),y=fh-.083,boot=q.shoes[0]<.5&&q.shoes[0]>.3;
  const sole=(u,h,f)=>{const g=f-.115;return pos(x+u,y+Math.max(0,h*c-g*s+(lift>0?0:0)),ff+.115+g*c+h*s)};
  const m=near?10:6,last=near?[[-.084,.026,.05],[-.074,.041,.085],[-.02,.046,boot?.138:.1],[.035,.049,boot?.125:.095],[.085,.055,.074],[.13,.053,.064],[.155,.043,.055],[.168,.024,.036],[.171,.008,.02]]:[[-.08,.036,.075],[.02,.048,.095],[.11,.053,.066],[.165,.028,.04]];
  smoothRows(last.map(([f,w,h])=>Array.from({length:m},(_,j)=>{const a=2*PI*(j+.5)/m,v=Math.sin(a);return sole(w*Math.cos(a)*(v<0?1.06:1),v<0?0:h*Math.pow(v,.75),f)})),(k,j)=>j*2>=m-1||j===0?shade(q.shoes,.62):q.shoes)
 }
 function arm(i,e,w){
  const a=[i*(woman?.155:.178),torso+.462,slope(.46)],sleeve=q.top==='tee'?5:9,thick=(puffy?1.28:coat?1.12:1)*(woman?.86:1);
  if(lod===2){limb([[a[0]*.8,a[1]+.035,a[2]],a,e,w],[.03,.058*thick,.047*thick,.038],sleeve<9?[jacket,jacket,jacket,tone]:jacket);const d=between(e,w,1.2);limb([w,d],[.032,.018],tone);return}
  if(near)limb([[a[0]*.72,a[1]+.045,a[2]],[a[0]*.95,a[1]+.026,a[2]],between(a,e,.12),between(a,e,.5),between(a,e,.86),between(e,w,.14),between(e,w,.5),between(e,w,.8),between(e,w,.81)].slice(0,sleeve),[.03,.05,.06,.054,.049,.047,.044,.041,.031].slice(0,sleeve).map((v,k)=>v*thick*(sleeve<9&&k>2?1.08:1)),jacket);
  if(lod===1){
   if(sleeve>5)limb([[a[0]*.76,a[1]+.04,a[2]],between(a,e,.1),between(a,e,.86),between(e,w,.14),between(e,w,.8)],[.034,.06,.049,.047,.041].map(v=>v*thick),jacket);
   else{limb([[a[0]*.76,a[1]+.04,a[2]],between(a,e,.1),between(a,e,.55)],[.034,.06,.056].map(v=>v*thick),jacket);limb([between(a,e,.5),between(a,e,.86),between(e,w,.14),between(e,w,.8)],[.043,.042,.041,.027].map(v=>v*thick),tone)}
   const D=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2])||1,go=l=>w.map((v,j)=>v+(v-e[j])/D*l);limb([between(e,w,.76),go(0),go(.06),go(.1)],[.025,.034,.031,.008],tone,.62);return
  }
  if(q.top==='tee'||q.top==='bare')limb([between(a,e,.5),between(a,e,.6),between(a,e,.86),between(e,w,.14),between(e,w,.5),between(e,w,.8)],[.035,.045,.042,.041,.037,.027].map(v=>v*thick),tone);
  // Hand with a thumb, relaxed along the line of the forearm.
  const D=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2])||1,go=l=>w.map((v,j)=>v+(v-e[j])/D*l),curl=(l,f)=>{const p=go(l);return [p[0],p[1],p[2]+f]};
  limb([between(e,w,.76),go(-.035),go(0),curl(.035,.004),curl(.07,.012),curl(.098,.024),curl(.104,.028)],[.025,.025,.034,.036,.031,.021,.006].map(v=>v*(woman?.88:1)),tone,.62);
  if(near)limb([go(-.012),[go(.02)[0]-i*.012,go(.02)[1],go(.02)[2]+.035],[go(.052)[0]-i*.014,go(.052)[1],go(.052)[2]+.044]],[.013,.012,.006],tone)
 }
 return {leg,arm,cloth,limb,pos,slope}
}
