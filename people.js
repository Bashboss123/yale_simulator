// The people around campus. One model with natural proportions, dressed and styled
// from a number that stays the same for each person. Positions are local right,
// up and forward, using the same joints as person().
const pantsColors=[[.12,.17,.26],[.3,.4,.53],[.085,.088,.098],[.58,.49,.36],[.3,.31,.33],[.17,.2,.19]];
const shoeColors=[[.9,.89,.86],[.12,.12,.13],[.4,.25,.15],[.8,.81,.83],[.16,.2,.31],[.62,.6,.56]];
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
  const cut=woman?['long','tied','bob','tied','long','bob','tied','long','cap'][Math.floor(pick(1)*9)]:['short','swept','curls','buzz','short','swept','curls','short','swept','buzz','cap'][Math.floor(pick(1)*11)];
  q={cut,tail:cut==='tied'?pick(2)>.42?'pony':'bun':cut==='cap'&&woman?'loose':'',top:['hoodie','jacket','sweater','puffer','coat','jacket'][Math.floor(pick(3)*6)],
   legs:of(pantsColors,4),shoes:of(shoeColors,5),under:of(layerColors,6),knit:of(layerColors,7),skirt:!!woman&&pick(8)>.78,fit:Math.floor(pick(15)*3),keep:true,glasses:pick(9)>.76,scarf:pick(10)>.84,phones:pick(11)>.9,tote:pick(12)>.8,beard:!woman&&pick(13)>.72,height:.965+.07*pick(14)};
  if(q.top==='hoodie'&&cut==='long')q.top='sweater';
  lookCache.set(key,q)
 }
 return q
}
// The body under the clothes: height above the hips, half width, half depth and
// forward shift, from the seat to the base of the neck.
const bodyRows=[
 [[-.085,.115,.092],[-.03,.163,.117],[.02,.17,.12],[.1,.159,.113],[.18,.153,.108],[.27,.163,.115,.003],[.36,.177,.122,.005],[.43,.186,.121,.002],[.482,.187,.108,-.005],[.518,.168,.09,-.01],[.546,.122,.075,-.01],[.572,.077,.064,-.004],[.592,.059,.056,.002]],
 [[-.085,.118,.094],[-.03,.17,.121],[.02,.173,.123],[.1,.151,.11],[.17,.138,.1],[.26,.146,.108,.006],[.34,.157,.122,.013],[.4,.162,.117,.011],[.455,.162,.1,0],[.5,.149,.083,-.007],[.533,.107,.07,-.01],[.562,.068,.059,-.004],[.585,.053,.051,.002]]].map(rows=>rows.map(([h,w,d,z=0])=>[h,w,d,z]));
// How far each kind of top stands off the body, and how its sleeves hang.
const topCut={tee:[.009,1.02],bare:[0,.92],hoodie:[.021,1.16],sweater:[.015,1.1],jacket:[.022,1.14],coat:[.024,1.18],puffer:[.032,1.34]};
const legCut=[[.094,.087,.071,.062,.061,.061,.055,.047],[.096,.091,.079,.071,.069,.068,.065,.062],[.099,.096,.088,.082,.08,.081,.08,.079]],bareLeg=[.082,.074,.057,.05,.052,.054,.042,.034];
const shoeRows=[[-.086,0,.02,.014],[-.083,.016,.034,.02],[-.079,.031,.07,.026],[-.06,.038,.094,.027],[-.02,.0405,.1,.027],[.02,.0425,.095,.026],[.055,.045,.079,.026],[.09,.048,.063,.026],[.125,.0485,.054,.025],[.153,.043,.047,.024],[.173,.031,.037,.022],[.184,.014,.027,.017],[.187,0,.012,.012]];
// Skin a little less orange than the picked swatch.
const skinTone=t=>{const g=t[0]*.4+t[1]*.4+t[2]*.2;return [t[0]*.87+g*.12,t[1]*.88+g*.125,t[2]*.9+g*.13]};
const softStep=(a,b,v)=>ease((v-a)/(b-a)),roundBox=(a,p)=>{const s=Math.sin(a),c=Math.cos(a);return [Math.sign(s)*Math.pow(Math.abs(s),p),Math.sign(c)*Math.pow(Math.abs(c),p)]};
// Points around a body, starting at the back so the seam stays out of sight.
const ringAt=new Map();
function bodyRing(n,p=.86){
 const key=n+p;let r=ringAt.get(key);
 if(!r)ringAt.set(key,r=Array.from({length:n},(_,i)=>roundBox(2*PI*(i+.5)/n+PI,p)));
 return r
}
function crowdRig(world,torso,lean,jacket,tone,hair,woman,cycle,lod,pack,pose,stride=0,look=null){
 const base=dressed(jacket,tone,hair,woman),q=look?{...base,...look,keep:false}:base,fine=lod<0,near=lod<1,n=fine?22:near?14:lod===1?9:6;
 // Bright campus colors, worn in and washed.
 if(!look){const g=(jacket[0]+jacket[1]+jacket[2])/3;jacket=jacket.map(v=>(v+(g-v)*.22)*.93)}
 if(!look&&tone[0]<.6&&hair[0]>.25)hair=[.13,.085,.065];
 tone=skinTone(tone);
 const twist=-.13*stride*Math.sin(cycle),hips=.06*stride*Math.sin(cycle),mix=(a,b,t)=>a+(b-a)*t,between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 // Shoulders swing against the hips.
 const pos=(r,h,f)=>{
  const t=(h-torso)/.42,k=t<0?hips:t>1?twist:hips+(twist-hips)*t,c=1-k*k*.5;
  return world(r*c+f*k,h,f*c-r*k)
 };
 const circle=bodyRing(n),oval=bodyRing(near?12:7,1),slope=h=>lean*clamp((h-.05)/.5,0,1),shape=bodyRows[woman?1:0],bodyAt=h=>{
  let k=1;while(k<shape.length-1&&shape[k][0]<h)k++;
  const a=shape[k-1],b=shape[k],t=clamp((h-a[0])/(b[0]-a[0]),0,1);return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]
 };
 // Light that reaches the body: less under the arms, the chin and the hem.
 const shadeAt=(h,u)=>1-.3*Math.exp(-(((h-.33)/.17)**2))*softStep(.72,1,Math.abs(u))-.22*softStep(.555,.6,h);
 const dip=h=>.034*softStep(.47,.56,h);
 const cloth117=near?woven:matte;
 // Rows are height above the hips, half width, half depth and forward shift.
 function shell(rows,color,id=cloth117,light=1){
  smoothRows(rows.map(([h,w,d,z=0])=>{const t=dip(h);return circle.map(([u,v])=>pos(w*u,torso+h-t*v,slope(h)+z+d*v))}),color,id,true,lod<2?(k,i)=>wearAt(light*shadeAt(rows[k][0],circle[i%n][0])*(rows[k][4]??1),64*i/n,rows[k][0]*100+70):null)
 }
 const thin=rows=>lod<2?rows:rows.filter((_,i)=>i%2===0||i===rows.length-1);
 // A skin along a chain of joints, so elbows and knees bend without a break.
 // Marks say where each ring sits on the arm or leg, for the folds.
 function limb(points,radii,color,flat=1,id=matte,marks=null,light=null){
  const P=points[0],Q=points[points.length-1],along=Math.abs(Q[0]-P[0])>.7*Math.hypot(Q[1]-P[1],Q[2]-P[2]),m=fine?12:near?9:lod===1?6:5;
  smoothRows(points.map((p,k)=>{
   const a=points[Math.max(0,k-1)],b=points[Math.min(points.length-1,k+1)],X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],D=Math.hypot(X,Y,Z)||1,x=X/D,y=Y/D,z=Z/D;
   // Two axes across the limb, kept steady along its whole length.
   let u=along?[0,z,-y]:[1-x*x,-x*y,-x*z];const l=Math.hypot(...u)||1;u=u.map(v=>v/l);
   const v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]],r=radii[k];
   return Array.from({length:m},(_,i)=>{const c=r*Math.cos(2*PI*i/m),s=r*flat*Math.sin(2*PI*i/m);return pos(p[0]+c*u[0]+s*v[0],p[1]+c*u[1]+s*v[1],p[2]+c*u[2]+s*v[2])})
  }),color,id,true,marks?(k,i)=>wearAt(light?light(k,Math.cos(2*PI*i/m)):1,64*i/m,marks[k]):null)
 }
 // Hips and top.
 const seated=pose?.sit||pose?.motor||pose?.ground,dark=shade(jacket,.72),kind=q.belt||q.suit?'jacket':q.top,coat=kind==='coat'&&!seated,puffy=kind==='puffer',open=!q.suit&&!q.belt&&lod<2&&(kind==='jacket'||kind==='coat'),bare=kind==='bare',id=near?bare?skinned:kind==='sweater'?knitted:woven:matte;
 let [fit,sleeve]=topCut[kind]||topCut.sweater;if(woman)fit*=.75;const ease_=q.suit||q.belt?.012:fit,ribbed=kind==='hoodie'||kind==='sweater'||kind==='puffer'||kind==='jacket'&&open;
 // The top hangs a little fuller above its hem.
 const loose=h=>ease_*(1-(open?.4:.75)*softStep(.44,.57,h))*(h<.1&&!bare?1.12:1);
 const hem=bare?-.02:kind==='tee'||q.suit?-.05:-.045;
 const rowAt=(h,o,b=1)=>{const [w,d,z]=bodyAt(h);return [h,Math.max(w,bodyAt(.02)[0]*(h<.02?1:0))+o,Math.max(d,bodyAt(.02)[1]*(h<.02?1:0))+o,z,b]};
 if(lod<2||!coat)shell(shape.slice(0,4).map((r,k)=>[...r.slice(0,4),bare?.95:[.6,.72,.72,.6][k]]),q.legs,near?bare?skinned:woven:matte);
 // A point on the clothes: across, up from the hips, and off the cloth.
 const clothAt=(x,h,o=.004,back=1)=>{
  const [w0,d0,z]=bodyAt(h),w=w0+loose(h),d=d0+loose(h);
  return [x,torso+h-dip(h)*back,slope(h)+z+back*(d*Math.pow(Math.max(.02,1-Math.pow(Math.min(1,Math.abs(x)/w),2.33)),.43)+o)]
 },cloth=(x,h,o,back)=>pos(...clothAt(x,h,o,back));
 const heights=fine?[.055,.1,.15,.2,.26,.32,.38,.43,.475,.51,.54,.565,.585]:near?[.06,.13,.2,.28,.36,.43,.482,.52,.55,.58]:[.1,.2,.32,.43,.485,.525,.575];
 function outer(color,o=0){
  const rows=[[hem,...rowAt(hem,.002).slice(1,4),.45]];
  if(ribbed&&near)rows.push(rowAt(hem+.002,.0125,.86),rowAt(hem+.05,.0125,.92),rowAt(hem+.062,loose(.03)+o,.94));
  else rows.push(rowAt(hem+.003,loose(0)+o,.92),rowAt(hem+.04,loose(.02)+o));
  for(const h of heights)if(h>rows[rows.length-1][0]+.02)rows.push(rowAt(h,loose(h)+o));
  if(puffy&&lod<2){
   // Quilted channels, pinched at every seam.
   const w=near?.072:.12,quilt=rows.slice(0,near?4:3);
   for(let h=quilt[quilt.length-1][0]+.012;h<.53;h+=w)quilt.push(rowAt(h,loose(h)*.55,.7),rowAt(h+w*.25,loose(h)*1.25),rowAt(h+w*.72,loose(h)*1.25));
   quilt.push(rowAt(.56,.012,.8),[.6,.082,.08,.004],[.635,.08,.079,.006],[.638,.066,.066,.006,.6],[.6,.058,.058,.006,.4]);return quilt
  }
  return rows
 }
 if(open){
  // An open front over a shirt: the edges stand off and curl back in.
  const inner=[-.03,.03,.12,.22,.33,.43,.5,.53,.555].map(h=>rowAt(h,h<.05?.002:h>.45?.001:.007)).concat([[.572,.064,.063,.001],[.578,.06,.059,.001],[.566,.054,.054,0,.6]]);shell(inner,q.under,near?woven:matte,.93);
  const rows=outer(jacket),m=n+3;
  if(coat)rows.splice(0,rows.length-heights.length,[-.3,.208+.01*stride,.186+.045*stride,.008,.5],[-.297,.21+.01*stride,.188+.045*stride,.008,.9],[-.16,.203,.168+.02*stride,.005],[-.03,.194,.15,0]);
  // The first and last columns tuck behind the shirt, so each edge has some thickness.
  const gap=h=>.35-.09*Math.sin(clamp((h+.05)/.55,0,1)*PI)+.1*softStep(.45,.58,h),around=(h,i)=>{const g=gap(h),k=i===0||i===m-1?i?1:0:.006+.988*(i-1)/(m-3);return g+(2*PI-2*g)*k},c=rows.map(([h,w,d,z])=>{const [W,D]=bodyAt(Math.max(.02,h));return Array.from({length:m},(_,i)=>{
   const edge=i===0||i===m-1,front=i===1||i===m-2?.004:0,[u,v]=roundBox(around(h,i),.86);return pos((edge?W-.004:w+front)*u,torso+h-dip(h)*v,slope(h)+z+(edge?D-.004:d+front)*v)
  })});
  smoothRows(c,(k,i)=>ribbed&&near&&k<=3&&!coat?dark:jacket,id,false,(k,i)=>{const [h,,,,b=1]=rows[k],a=around(h,Math.min(i,m-1));return wearAt(b*shadeAt(h,Math.sin(a))*(i===0||i===m-1?.6:1),64*i/m,h*100+70)});
  // Collar, folded over.
  const neck=kind==='coat'?[[.55,.1,.078,-.01],[.592,.077,.074,-.006],[.618,.072,.072,-.006],[.622,.078,.079,-.008],[.592,.099,.094,-.012],[.556,.128,.104,-.012]]:[[.55,.1,.08,-.008],[.575,.079,.076,-.004],[.612,.071,.073,-.002],[.616,.067,.069,-.002],[.58,.066,.066,-.002]];
  smoothRows(neck.map(([h,w,d,z],k)=>Array.from({length:near?14:8},(_,i)=>{const g=kind==='coat'?.5+(k>3?-.06*(k-3):0):.4,a=g+(2*PI-2*g)*i/((near?14:8)-1);return pos(w*Math.sin(a),torso+h-.03*Math.cos(a),slope(h)+z+d*Math.cos(a))})),kind==='coat'?jacket:dark,id,false,(k,i)=>wearAt([.6,.75,.85,1,.95,.8][k],i*4,60+k*3))
 }else shell(thin(outer(jacket)),lod<2&&ribbed&&near?(k,i)=>k<=3?dark:jacket:lod===2&&(q.top==='jacket'||q.top==='coat')&&!q.suit?(k,i)=>i===(n>>1)-1?q.under:jacket:jacket,id);
 if(coat&&!open)shell([[-.3,.19,.165,0,.8],[-.1,.186,.148,0],[.05,.18,.135,0]],jacket);
 if(q.skirt&&!coat&&!seated)shell([[-.31,.18,.15,0,.45],[-.308,.198+.01*stride,.166+.03*stride,0,.92],[-.16,.189,.15+.012*stride,0],[-.03,.18,.13,0],[.07,.165,.12,0]],q.knit);
 // Neck, with the shadow of the jaw.
 smoothRows([[.52,.066,.062,-.008],[.57,.056,.057,-.001],[.61,.051,.053,.006],[.65,.0525,.057,.01],[.68,.05,.055,.012]].map(([h,w,d,z])=>oval.map(([u,v])=>pos(w*(woman?.9:1)*u,torso+h,slope(h)+z+d*(woman?.93:1)*v))),lod<2?tone:(k,i)=>shade(tone,.78),near?skinned:matte,true,lod<2?(k,i)=>wearAt([.92,.9,.76,.6,.55][k]+(oval[i%oval.length][1]<0?.12:0),0,k):null);
 if(lod<2){
  if(kind==='hoodie'){
   // The hood lies in folds behind the neck and crosses under the chin.
   shell([[.44,.105,.03,-.122,.7],[.468,.142,.058,-.106,.9],[.51,.15,.084,-.074],[.555,.134,.095,-.044],[.592,.106,.088,-.024],[.604,.086,.078,-.014],[.59,.066,.064,-.004,.6],[.565,.056,.055,0,.4]],jacket);
   if(near)for(const k of [-1,1])limb([[k*.045,torso+.578,slope(.578)+.062],clothAt(k*.04,.52,.012),clothAt(k*.037+.004*Math.sin(cycle)*stride,.44,.006),clothAt(k*.036,.385,.006)],[.0042,.0042,.0042,.0055],[.86,.85,.82]);
   if(near&&!look){const o=.0075;for(const [x,X] of [[-.115,-.04],[-.04,.04],[.04,.115]])flatPanel(cloth(x,.03,o),cloth(X,.03,o),cloth(clamp(X,-.078,.078),.17,o),cloth(clamp(x,-.078,.078),.17,o),shade(jacket,.93),woven)}
  }else if(kind==='sweater')shell([[.548,.106,.078,-.008,.8],[.572,.079,.072,-.003],[.592,.067,.066,0],[.594,.06,.06,0,.7],[.575,.053,.055,0,.45]],dark,near?knitted:matte);
  else if(kind==='tee')shell([[.558,.088,.071,-.006,.85],[.578,.068,.064,-.002],[.584,.062,.06,0],[.574,.055,.055,0,.6]],shade(jacket,.93));
  if(q.scarf){
   shell([[.545,.092,.086,0,.7],[.56,.103,.099,.006],[.585,.1,.098,.01],[.606,.086,.086,.01],[.612,.07,.07,.01,.6]],q.knit,near?knitted:matte);
   if(near)limb([[.05,torso+.57,slope(.57)+.09],clothAt(.062,.49,.024),clothAt(.066,.38,.018),clothAt(.068,.27,.016)],[.026,.033,.034,.034],q.knit,.34,knitted,[70,80,90,100])
  }
 }
 if(q.suit&&lod<2){
  // Shirt front, lapels, tie or necklace.
  const lapel=shade(jacket,1.22),{shirt,tie,necklace}=q.suit,rows=[.55,.485,.41,.335,.26,.19],wide=[.06,.052,.042,.03,.018,.002];
  shell([[.548,.082,.071,-.004],[.585,.067,.066,0],[.615,.06,.062,.003],[.612,.054,.056,.003,.6]],shirt,matte);
  for(let k=1;k<rows.length;k++)for(const s of [-1,1]){
   const h=rows[k-1],g=rows[k],a=s*wide[k-1],b=s*wide[k],A=s*(wide[k-1]+[.03,.052,.05,.042,.032][k-1]),B=s*(wide[k]+[.052,.05,.042,.032,.012][k-1]);
   flatPanel(cloth(0,h,.007),cloth(a,h,.007),cloth(b,g,.007),cloth(0,g,.007),shirt);
   flatPanel(cloth(a,h,.013),cloth(A,h,.009),cloth(B,g,.009),cloth(b,g,.013),lapel);
   if(tie){const w=[.013,.012,.016,.02,.022,.024];flatPanel(cloth(0,h,.017),cloth(s*w[k-1],h,.013),cloth(s*w[k],g,.013),cloth(0,g,.017),tie)}
  }
  if(tie)flatPanel(cloth(-.017,.568,.01),cloth(.017,.568,.01),cloth(.012,.53,.022),cloth(-.012,.53,.022),shade(tie,.85));
  for(const h of [.15,.07])flatPanel(cloth(.004,h,.006),cloth(.016,h,.006),cloth(.016,h-.012,.006),cloth(.004,h-.012,.006),shade(jacket,.5));
  if(near)flatPanel(cloth(-.125,.385,.005),cloth(-.075,.392,.005),cloth(-.075,.38,.005),cloth(-.125,.373,.005),shade(jacket,.7));
  if(necklace)limb([-1,-.7,-.35,0,.35,.7,1].map(k=>clothAt(k*.05,.565-.045*(1-k*k),.013)),Array(7).fill(.0055),necklace)
 }
 if(q.belt){
  // Duty belt with pouches, a badge, a tie and a shoulder radio.
  shell([[.028,.17,.122],[.034,.189,.14],[.078,.189,.14],[.084,.17,.122]],q.belt,gloss);
  if(lod<2){
   for(const [k,w,h] of [[.62,.028,.075],[1.25,.032,.15],[-.62,.028,.075],[-1.3,.03,.09],[2.4,.028,.07],[-2.4,.028,.07]])
    smoothRows([[.075-h,0],[.077-h,1],[.088,1],[.09,0]].map(([y,m])=>circle.map(([u,v])=>pos(.2*Math.sin(k)+w*m*u,torso+y,slope(y)+.149*Math.cos(k)+w*m*v))),q.belt);
   const strip=(x,w,h,k,color,o=.006,id=matte)=>flatPanel(cloth(x-w,h,o),cloth(x+w,h,o),cloth(x+w*.8,k,o),cloth(x-w*.8,k,o),color,id);
   shell([[.548,.092,.073,-.006,.85],[.585,.071,.068,-.002],[.607,.063,.063,0],[.6,.056,.057,0,.6]],jacket);
   strip(0,.021,.2,.38,q.belt);strip(0,.018,.38,.555,q.belt,.009);strip(-.09,.02,.38,.43,q.metal,.008,gloss);strip(.085,.026,.42,.432,q.metal,.008,gloss);
   strip(.115,.02,.455,.525,q.belt,.018);for(const k of [-1,1])strip(k*.085,.034,.31,.365,shade(jacket,.9));for(const k of [-1,1])strip(k*.085,.034,.362,.375,shade(jacket,.72),.007)
  }
 }
 if(pack){
  const bag=[.13,.17,.23],box=bodyRing(near?16:8,.6),sack=(rows,color)=>smoothRows(rows.map(([h,w,d,z])=>box.map(([u,v])=>pos(w*u,torso+h,slope(h)+z+d*v))),color,cloth117,true,lod<2?(k,i)=>wearAt(1-.35*(k===0||k===rows.length-1?1:0),64*i/box.length,75):null);
  sack([[.03,0,0,-.19],[.036,.105,.052,-.195],[.07,.132,.076,-.2],[.2,.138,.086,-.205],[.33,.134,.08,-.2],[.42,.118,.066,-.188],[.475,.088,.045,-.172],[.492,0,0,-.165]],bag);
  if(lod<2){
   sack([[.06,0,0,-.27],[.066,.092,.026,-.275],[.1,.1,.034,-.28],[.2,.1,.034,-.28],[.235,.092,.024,-.274],[.24,0,0,-.27]],shade(bag,.86));
   for(const k of [-1,1])limb([[k*.135,torso+.11,slope(.11)-.13],[k*.186,torso+.16,slope(.16)-.03],clothAt(k*.158,.235,.004),clothAt(k*.135,.33,.004),clothAt(k*.118,.43,.004),clothAt(k*.108,.5,.006),[k*.1,torso+.572,slope(.5)-.01],[k*.095,torso+.545,slope(.5)-.085],[k*.088,torso+.46,slope(.44)-.14]],[.012,.014,.018,.021,.021,.021,.021,.021,.02],shade(bag,.72),.34)
  }
 }else if(q.tote&&lod<2){
  const sway=.012*Math.sin(cycle)*stride,x=(woman?.18:.2)+.055;
  limb([[.09,torso+.555,slope(.5)],[x-.03,torso+.36,-.05],[x,torso+.06,-.06+sway]],[.011,.011,.011],shade(q.knit,.8),.5);
  smoothRows([[-.19,.022,.0],[-.18,.03,.12],[.03,.034,.14],[.06,.02,.135]].map(([h,w,d])=>circle.map(([u,v])=>pos(x+.02+w*u,torso+h,-.06+sway+d*clamp(v*1.5,-1,1)))),q.knit,cloth117,true,(k,i)=>wearAt(1,64*i/n,80+k*8))
 }
 // Head, turned toward whatever has the person's attention.
 if(!q.headless){
  const size=1.1*(woman?.965:1),chin=torso+.603,axis=slope(.6),gaze=clamp(pose?.gaze||0,-1.15,1.15),nod=pose?.nod||0,cg=Math.cos(gaze),sg=Math.sin(gaze),cn=Math.cos(nod),sn=Math.sin(nod);
  const skull=(r,h,f)=>{const y=h*size*cn-f*size*sn,z=f*size*cn+h*size*sn;return pos(r*size*cg+z*sg,chin+y,axis+.012+z*cg-r*size*sg)};
  const m=headFor(q,tone,hair,woman,fine?0:near?1:lod===1?2:3,fine&&!!pose?.smile);if(m)stampShape(m,skull);
  if(q.tail==='pony'&&lod<2){
   const s=.03*Math.sin(cycle)*stride;
   smoothRows([[.17,.02,.02,-.1,0],[.186,.03,.03,-.122,0],[.176,.038,.036,-.15,.05],[.12,.04,.038,-.17,.2],[.04,.036,.033,-.175,.5],[-.05,.026,.022,-.166,.9],[-.12,.009,.008,-.156,1.1]].map(([h,w,d,z,k])=>oval.map(([u,v],i)=>{const g=1+.09*Math.sin(i*2.6+k*3);return skull(w*u*g+s*k,h,z+d*v*g)})),hair,near?haired:matte,true,(k,i)=>wearAt(.72+.28*Math.abs(Math.sin(i*1.7+k*.3)),64*i/oval.length,100-k*11))
  }
  if(near&&(pose?.sleep||(time*.9+q.height*77)%4.3>4.17)){
   // A blink: the lids come down over both eyes.
   const {face}=headSurface(faceShape(q.height*100%7,woman)),lid=shade(tone,.86);
   for(const k of [-1,1]){
    const T=[-1,-.5,0,.5,1],y=.1328,at=(u,h,o)=>{const p=face(k*.0305+u*.0142,h,0);return skull(p[0],p[1],.35*p[2]+.65*(face(k*.0305,y,0)[2]-.004*u*u)+o)};
    smoothRows([[.0085,.0012],[.004,.0052],[-.0015,.0056],[-.0045,.0042]].map(([d,o])=>T.map(u=>at(u,y+d*(1-.75*u*u),o))),lid,skinned,false,()=>wearAt(1));
    flatPanel(at(-1,y-.0036,.0052),at(0,y-.0052,.006),at(0,y-.0038,.0062),at(-1,y-.0024,.0054),shade(hair,.45));flatPanel(at(0,y-.0052,.006),at(1,y-.0036,.0052),at(1,y-.0024,.0054),at(0,y-.0038,.0062),shade(hair,.45))
   }
  }
  if(near&&pose?.talk){
   const open=.5+.5*Math.sin(time*13+q.height*90)*Math.sin(time*4.1+q.height*31);
   if(open>.18){
    const {face}=headSurface(faceShape(q.height*100%7,woman)),pt=(x,h)=>skull(...face(x,h,.0026)),w=.0135-.003*open,d=.0085*open,ringOf=[-1,-.6,0,.6,1];
    smoothRows([ringOf.map(u=>pt(u*w,.0576+.0015*(1-u*u))),ringOf.map(u=>pt(u*w*.96,.0572-d*(1-u*u)))],[.17,.05,.05],matte,false);
    if(open>.5)flatPanel(pt(-w*.6,.0583),pt(w*.6,.0583),pt(w*.5,.0566),pt(-w*.5,.0566),[.88,.86,.82])
   }
  }
 }
 function leg(i,kh,kf,fh,ff,kx=i*(woman?.085:.09),fx=kx,yaw=i*.17){
  const x=fx,skin=bare||q.skirt&&!coat&&!seated,col=skin?bare?tone:shade(tone,.98):q.legs,slim=woman?.93:1,cut=skin?bareLeg:legCut[q.fit||0],lid=skin?skinned:woven;
  const hip=[i*.083,torso-.012,0],knee=[kx,kh,kf],low=skin?.03:q.fit?-.03:.004,foot=[x,fh+low,ff-.012],lightAt=(k,c)=>[.72,.86,.97,.95,1,1,.97,.9,.42][k]-(c*i<0?.16*Math.max(0,1-k/3):0);
  if(near){
   const P=[hip,between(hip,knee,.35),between(hip,knee,.72),between(hip,knee,.93),between(knee,foot,.08),between(knee,foot,.36),between(knee,foot,.72),between(knee,foot,1)],R=cut.map(v=>v*slim),V=[132,147,162,170,175,187,202,214];
   // A calf sits behind the shin.
   P[5]=[P[5][0],P[5][1],P[5][2]-.008];
   if(!skin){P.push(between(knee,foot,.995));R.push(R[7]*.72);V.push(214)}
   limb(P,R,col,1,lid,V,lightAt)
  }else if(lod===1)limb([hip,between(hip,knee,.55),between(knee,foot,.02),between(knee,foot,.42),between(knee,foot,.97)],[cut[0],cut[2]*1.04,cut[4],cut[5],cut[7]].map(v=>v*slim),col,1,matte,[132,152,172,190,213],(k,c)=>lightAt([0,2,4,5,7][k],c));
  else limb([hip,knee,foot],[cut[0]*slim,cut[3]*slim,cut[7]*slim],col);
  // Shoes roll from heel to toe as each foot leaves the ground.
  const lift=clamp((fh-.085)*7,0,.65)*(ff<kf?1:-.35),c=Math.cos(lift),s=Math.sin(lift),y=fh-.083,boot=q.shoes[0]<.5&&q.shoes[0]>.3,cy=Math.cos(yaw),sy=Math.sin(yaw);
  const sole=(u,h,f)=>{const g=f-.115,F=.115+g*c+h*s;return pos(x+u*cy+F*sy,y+Math.max(0,h*c-g*s),ff+F*cy-u*sy)};
  if(skin&&near&&!bare)limb([between(knee,foot,.86),[x,fh+.02,ff-.014]],[.039,.04],[.9,.9,.88]);
  if(bare){
   // Bare feet.
   smoothRows([[-.07,.012,.03],[-.062,.028,.06],[-.03,.032,.09],[.02,.034,.085],[.07,.04,.055],[.12,.045,.032],[.15,.038,.024],[.17,.012,.012]].map(([f,w,h])=>Array.from({length:10},(_,j)=>{const a=2*PI*(j+.5)/10,v=Math.sin(a);return sole(w*Math.cos(a),v<0?0:h*Math.pow(v,.75),f)})),tone,near?skinned:matte);return
  }
  const pale=q.shoes[0]>.55||q.shoes[2]>.25,rim=boot?[.2,.15,.11]:pale?[.93,.92,.9]:[.86,.85,.83],rows=near?shoeRows:shoeRows.filter((_,k)=>k%2===0),up=boot?1.25:1;
  const cross=near?[[-1,0],[-1.05,.4],[-1.03,1],[-.95,1.08],[-.9,.5,1],[-.62,.84,1],[-.24,1,1],[.24,1,1],[.62,.84,1],[.9,.5,1],[.95,1.08],[1.03,1],[1.05,.4],[1,0]]:[[-1,0],[-1.03,1],[-.8,.7,1],[-.25,1,1],[.25,1,1],[.8,.7,1],[1.03,1],[1,0]],M=cross.length,edge=near?3:1;
  smoothRows(rows.map(([f,w,h,t])=>cross.map(([u,v,upper])=>sole(w*u,upper?Math.max(t*1.1,(f<.06?up:1)*h*v):t*v,f))),(k,j)=>j<edge||j>=M-1-edge&&j<M-1?rim:j===M-1?[.2,.2,.2]:q.shoes,matte,true,near?(k,j)=>wearAt(j%M<1||j%M===M-1?.5:j%M===3||j%M===10?.72:1):null);
  if(fine&&!boot)for(let k=0;k<4;k++){const f=.03+k*.016,h=.094-.0137*k;flatPanel(sole(-.019,h-.004,f),sole(.019,h-.004,f),sole(.019,h-.0075,f+.0065),sole(-.019,h-.0075,f+.0065),shade(rim,q.shoes[0]>.7?.82:1))}
 }
 function arm(i,e,w,flat=false){
  const a=[i*(woman?.146:.166),torso+.478,slope(.46)-.006],short=kind==='tee',thick=sleeve*(woman?.86:1),skin=short||bare;
  if(lod===2){limb([[a[0]*.62,a[1]+.05,a[2]],a,e,w],[.028,.055*thick,.045*thick,.034],skin?[jacket,jacket,jacket,tone]:jacket);const d=between(e,w,1.3);limb([w,d],[.032,.02],tone);return}
  const D=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2])||1,go=l=>w.map((v,j)=>v+(v-e[j])/D*l),inner=(k,c)=>1-.22*Math.max(0,-c*i)*Math.max(0,1-k/5);
  const S=[[a[0]*.5,a[1]+.05,a[2]-.004],[a[0]*.76,a[1]+.036,a[2]-.002],[a[0]*.95,a[1]+.012,a[2]],between(a,e,.1),between(a,e,.3),between(a,e,.62),between(a,e,.9),between(e,w,.1),between(e,w,.42),between(e,w,.78)],R=[.028,.0445,.0535,.0565,.054,.0495,.0465,.0455,.043,.0395],V=[2,4,7,10,14,19,25,29,38,47];
  if(skin){
   const g=bare?tone:jacket,k=short?5:0;
   if(short){const Q=S.slice(0,5).concat([between(a,e,.52),between(a,e,.52)]);limb(Q,[.028,.0445,.0545,.0585,.0585,.0585,.044].map(v=>v*(woman?.88:1.02)),jacket,1,id,[2,4,7,10,14,19,19],(k,c)=>(k===6?.45:1)*inner(k,c))}
   limb(short?[between(a,e,.42),...S.slice(5)].concat([between(e,w,.97)]):S.concat([between(e,w,.97)]),(short?[.043,.043,.0395,.04,.036,.029,.0255]:[.028,.043,.051,.053,.047,.043,.0395,.04,.036,.029,.0255]).map(v=>v*(woman?.86:1)),tone,1,near?skinned:matte,(short?V.slice(4):V).concat([51]),inner)
  }else if(near){
   if(puffy){
    const P=[],Q=[],W=[],at=t=>t<1?between(a,e,t):between(e,w,t-1);
    P.push(S[0],S[1]);Q.push(.032,.044);W.push(2,5);
    for(let t=0;t<1.7;t+=.26){P.push(at(t),at(t+.07),at(t+.19));Q.push(.047,.0555,.0555);W.push(8+t*26,10+t*26,13+t*26)}
    limb(P,Q.map(v=>v*thick*.9),jacket,1,id,W,(k,c)=>(k>1&&(k-2)%3===0?.72:1)*inner(k/2,c))
   }else limb(S,R.map(v=>v*thick),jacket,1,id,V,inner);
   // The cuff, and its opening around the wrist.
   const cuff=ribbed||kind==='puffer',c=[between(e,w,.76),between(e,w,.8),between(e,w,.95),between(e,w,.955)];
   limb(c,(cuff?[.036,.0365,.034,.026]:[.0395*thick,.04*thick,.0405*thick,.028]).map(v=>v*(woman?.92:1)),cuff?dark:jacket,1,cuff?knitted:id,[46,47,52,52],(k,c)=>k===3?.4:k?1:.8)
  }else limb([S[0],S[2],between(a,e,.86),between(e,w,.14),between(e,w,.92)],[.034,.058,.049,.047,.038].map(v=>v*thick),jacket,1,matte,[2,9,25,29,50],inner);
  if(!near){limb([between(e,w,.88),go(.01),go(.08),go(.15)],[.025,.034,.033,.012],tone,.62);return}
  // A hand: palm, four curling fingers and a thumb that points the way the arm faces.
  const A=w.map((v,j)=>(v-e[j])/D),up=Math.min(1,Math.abs(A[2])+Math.max(0,A[1])*.4),want=flat?[-i,.25,.1]:[-i*.25*up,up,1-up+.15],dot=A[0]*want[0]+A[1]*want[1]+A[2]*want[2];
  let T=want.map((v,j)=>v-A[j]*dot);const tl=Math.hypot(...T)||1;T=T.map(v=>v/tl);
  let N=[A[1]*T[2]-A[2]*T[1],A[2]*T[0]-A[0]*T[2],A[0]*T[1]-A[1]*T[0]].map(v=>v*i);
  const z=(woman?.88:1)*1.03,H=(l,t,o)=>w.map((v,j)=>v+(A[j]*l+T[j]*t+N[j]*o)*z),m=fine?10:8;
  const palm=[[-.03,.0245,.0225,0],[-.005,.0265,.0205,0],[.022,.037,.0185,.003],[.055,.0415,.017,.002],[.082,.0405,.0145,-.001],[.094,.036,.0105,-.002]];
  smoothRows(palm.map(([l,t,o,s])=>Array.from({length:m},(_,k)=>{const [u,v]=roundBox(2*PI*k/m,.8);return pos(...H(l,t*u+s,o*v))})),tone,skinned,true,(k,j)=>wearAt([.8,.95,1,1,.95,.8][k]));
  const digit=(pts,r,c=1)=>{
   const q=fine?6:4;
   smoothRows(pts.map(([l,t,o],k)=>{
    const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)];let dl=b[0]-a[0],dn=b[2]-a[2];const L=Math.hypot(dl,dn)||1;dl/=L;dn/=L;
    return Array.from({length:q},(_,j)=>{const x=r[k]*Math.cos(2*PI*j/q),y=r[k]*Math.sin(2*PI*j/q);return pos(...H(l-dn*y,t+x,o+dl*y))})
   }),tone,skinned,true,(k,j)=>wearAt(c*(k===pts.length-1?1:.9+.1*k/3)))
  };
  // Fingers curl toward the palm, a little more toward the small finger.
  const bend=flat?.55:1;
  if(fine)[[.031,.074,.35],[.0105,.083,.42],[-.0105,.077,.5],[-.03,.06,.58]].forEach(([t,len,curl],k)=>{
   let l=.084,o=0,g=.1;const pts=[[l,t,o]],r=[.0098];
   for(const part of [.42,.32,.24]){g+=curl*bend;l+=len*part*Math.cos(g);o+=len*part*Math.sin(g);pts.push([l,t*(1-.04*pts.length),o]);r.push(.0098-.0011*pts.length)}
   pts.push([l+.004*Math.cos(g),t*.84,o+.004*Math.sin(g)]);r.push(.002);digit(pts,r.map(v=>v*(k===3?.88:1)))
  });else digit([[.08,.012,0],[.12,.012,.018*bend],[.15,.01,.045*bend],[.156,.01,.052*bend]],[.02,.0185,.013,.004]);
  if(!fine)digit([[.08,-.016,0],[.118,-.016,.02*bend],[.144,-.014,.046*bend],[.15,-.014,.052*bend]],[.02,.0185,.012,.004]);
  digit([[.012,.026,.004],[.04,.045,.012],[.066,.052,.021],[.086,.05,.029],[.09,.049,.031]],[.0145,.0125,.0105,.0085,.002])
 }
 return {leg,arm,cloth,limb,pos,slope}
}
