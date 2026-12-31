// Hair, clothes and accessories for everyone who isn't the player. They are fitted to
// the main character's model in avatar.js and built from the same parts. A person's
// look comes from a number made of their colors, so it stays the same all day.
const legColors=[[.14,.195,.27],[.27,.37,.5],[.085,.088,.098],[.56,.46,.33],[.3,.31,.33],[.19,.23,.2]];
const sneakerColors=[[.92,.95,.96],[.1,.1,.11],[.42,.25,.14],[.78,.2,.18],[.16,.25,.45],[.62,.6,.56]];
const knitColors=[[.93,.91,.85],[.13,.14,.17],[.42,.56,.72],[.74,.19,.19],[.86,.68,.26],[.2,.38,.29]];
const lookCache=new Map();
function dressed(jacket,tone,hair,woman){
 const key=jacket[0]*7.13+jacket[2]*3.7+tone[0]*11.9+hair[0]*23.3+hair[1]*5.1+(woman||0)*1.37;
 let q=lookCache.get(key);
 if(!q){
  const pick=n=>{const v=Math.sin(key*91.7+n*37.3)*43758.55;return v-Math.floor(v)},of=(list,n)=>list[Math.floor(pick(n)*list.length)];
  q={cut:woman?of(['long','pony','bob','bun','long','braids','pony','curls','cap','afro'],1):of(['swept','short','curls','buzz','swept','short','cap','afro','beanie','short'],1),
   top:of(['hoodie','jacket','sweater','puffer','coat','hoodie','sweater','tee'],3),mark:of(['YALE','Y','','Y','YALE'],12),stripe:pick(13)>.55,
   legs:of(legColors,4),shoes:of(sneakerColors,5),under:of(knitColors,6),knit:of(knitColors,7),skirt:!!woman&&pick(8)>.74,
   glasses:pick(9)>.72,round:pick(16)>.5,scarf:pick(10)>.84,phones:pick(11)>.9,tote:pick(14)>.84,pack:pick(17)>.5,beard:!woman&&pick(18)>.76,watch:pick(19)>.6,beat:pick(20)*4.7};
  if(q.top==='tee')q.scarf=false;
  if(q.phones&&(q.cut==='cap'||q.cut==='beanie'))q.phones=false;
  // A few natural hair colors that suit deeper skin.
  if(tone[0]<.6&&hair[0]>.25)q.hair=[.13,.085,.065];
  lookCache.set(key,q)
 }
 return q
}
// Height above the hips, half width, half depth: the main character's own shape.
const trunkRows=[
 [[.02,.166,.13,-.004],[.07,.171,.134,-.002],[.16,.159,.122],[.27,.169,.126,.002],[.38,.19,.134,.004],[.455,.195,.128,0],[.505,.175,.112,-.008],[.545,.13,.094,-.012],[.59,.084,.078,-.008]],
 [[.02,.167,.13,-.004],[.07,.17,.134,-.002],[.16,.145,.117,.002],[.27,.152,.126,.008],[.37,.169,.138,.012],[.45,.172,.124,.004],[.5,.156,.106,-.006],[.542,.119,.09,-.012],[.59,.077,.074,-.008]]];
function dressUp(q,{hips,neck,loft,tube,ball,line,coat,patch,pt,P,torso,lean,jacket,tone,female,lod,pose,stride,backpack}){
 const rows=trunkRows[+female],dark=shade(jacket,.67),near=!lod,seated=pose?.sit||pose?.ground||pose?.motor,kind=kindOf(q),letters=jacket[0]+jacket[1]+jacket[2]>1.9?[.055,.105,.18]:[.92,.95,.96];
 const size=h=>{let k=1;while(k<rows.length-1&&rows[k][0]<h)k++;const a=rows[k-1],b=rows[k],t=clamp((h-a[0])/(b[0]-a[0]),0,1);return [1,2,3].map(j=>alongRows(rows,k-1,t,j))};
 // A ring around the body, and a point on its front.
 const band=(h,H,o,c)=>{const a=size(h),b=size(H);coat([[h,a[0]+o,a[1]+o,a[2]],[H,b[0]+o,b[1]+o,b[2]]],c)};
 const front=(x,h,o=.004)=>{const [w,d,z]=size(h),a=Math.min(.98,Math.abs(x)/w);return [x,h,z+d*Math.pow(1-Math.pow(a,2.35),1/2.35)+o+.002]};
 // A ribbed hem.
 const hem=(c,o=.006)=>{const [w,d,z]=size(.04);coat([[.012,w-.002,d-.004,z],[.02,w+o,d+o,z],[.062,w+o+.002,d+o+.002,z],[.072,w,d,z]],c)};
 // A strip up the chest, split where the chest changes shape so it never sinks in.
 const strip=(list,c,o)=>{
  const rows=[];list.forEach((e,k)=>{if(k){const s=list[k-1];for(const h of [.12,.2,.27,.33,.4,.455,.505,.545])if(h>s[0]+.012&&h<e[0]-.012){const t=(h-s[0])/(e[0]-s[0]);rows.push([h,s[1]+(e[1]-s[1])*t,s[2]+(e[2]-s[2])*t])}}rows.push(e)});
  for(let k=1;k<rows.length;k++){const [h,a,b]=rows[k-1],[H,A,B]=rows[k];patch(front(a,h,o),front(b,h,o),front(B,H,o),front(A,H,o),c)}
 };
 hips(q.skirt?q.knit:q.legs);
 if(q.suit?.necklace){
  // An open neckline: bare skin above the jacket, and its collar behind the neck.
  coat(rows.slice(0,-1),jacket);coat([[.5,.15,.1,-.006],[.535,.112,.094,-.01],[.575,.08,.079,-.007],[.63,.06,.066,-.001],[.66,.056,.059,.002]],tone);
  coat([[.53,.15,.094,-.03],[.575,.108,.074,-.046],[.588,.09,.062,-.048]],shade(jacket,1.12))
 }else coat(rows,jacket);
 neck(tone);
 if(kind==='hoodie'){
  hem(dark);
  if(near){
   band(.068,.074,.006,shade(jacket,1.2));
   patch([-.145,.105,.136],[.145,.105,.136],[.094,.237,.151],[-.094,.237,.151],shade(jacket,.87));
   for(const k of [-1,1]){line([k*.145,.11,.14],[k*.094,.23,.154],.006,dark);line([k*.041,.557,.118],[k*.064,.446,.154],.005,[.84,.88,.91]);line([k*.064,.448,.155],[k*.067,.426,.158],.006,[.68,.39,.17])}
  }
  loft(0,torso,lean,[[.352,.069,.04,-.168],[.48,.198,.109,-.122],[.592,.18,.128,-.072],[.624,.152,.108,-.068]],dark);
  loft(0,torso,lean,[[.535,.198,.137,-.078],[.591,.197,.143,-.068],[.622,.141,.127,-.054]],jacket)
 }else if(kind==='sweater'){
  hem(dark);
  if(q.stripe)for(const h of [.3,.375])band(h,h+.045,.004,q.under);
  coat([[.545,.124,.094,-.012],[.575,.096,.086,-.008],[.592,.08,.076,-.006]],dark)
 }else if(kind==='jacket'){
  // Zipped open over a shirt, with a ribbed hem and a stand-up collar.
  hem(dark,.008);
  strip([[.07,-.04,.04],[.2,-.046,.046],[.415,-.058,.058],[.49,-.06,.06],[.565,-.055,.055]],q.under,.006);
  coat([[.53,.14,.106,-.012],[.575,.108,.1,-.01],[.606,.104,.096,-.008],[.606,.08,.074,-.006]],dark);
  if(near)for(const k of [-1,1]){
   const e=[[.07,.043],[.2,.049],[.415,.061],[.49,.063],[.56,.058]];for(let j=1;j<e.length;j++)line(front(k*e[j-1][1],e[j-1][0],.006),front(k*e[j][1],e[j][0],.006),.008,[.78,.8,.82]);
   line(front(k*.15,.13,.004),front(k*.105,.24,.004),.006,dark);
   patch(front(k*.1,.36,.006),front(k*.15,.36,.006),front(k*.15,.41,.006),front(k*.1,.41,.006),shade(jacket,.88))
  }
 }else if(kind==='puffer'){
  // Quilted rolls with stitched seams and a high collar.
  for(const h of [.05,.135,.22,.305,.39,.47])band(h,h+.07,.018,shade(jacket,1.04));
  for(const h of [.035,.12,.205,.29,.375,.46])band(h,h+.012,.009,shade(jacket,.7));
  coat([[.53,.15,.118,-.01],[.575,.116,.108,-.006],[.615,.106,.1,0],[.618,.084,.078,0]],jacket);
  if(near){line(front(0,.03,.022),front(0,.55,.014),.008,shade(jacket,.55));for(const k of [-1,1])line(front(k*.14,.11,.02),front(k*.11,.2,.022),.007,shade(jacket,.55))}
 }else if(kind==='coat'){
  if(!seated)loft(0,torso,0,stride>1.05?[[-.15,.214,.2],[-.139,.214,.2],[-.02,.193,.158],[.05,.176,.139]]:[[-.36,.226+.01*stride,.196+.06*stride],[-.348,.226+.01*stride,.196+.055*stride],[-.17,.208,.17+.03*stride],[-.03,.19,.148],[.05,.176,.139]],jacket);
  strip([[.4,-.012,.012],[.47,-.034,.034],[.565,-.052,.052]],q.under,.006);
  if(near){
   for(const k of [-1,1]){
    patch(front(0,.38,.01),front(k*.055,.42,.012),front(k*.1,.53,.012),front(k*.04,.565,.012),shade(jacket,1.18));
    patch(front(k*.1,.13,.008),front(k*.165,.13,.008),front(k*.165,.17,.008),front(k*.1,.17,.008),dark)
   }
   line(front(.012,-.0+.03,.006),front(.012,.37,.006),.005,dark);
   for(const h of [.11,.2,.29])ball(...(([x,y,z])=>[x,torso+y,P(x,y,z)[2]])(front(-.02,h,.006)),.012,.012,.007,[.16,.12,.1],6)
  }
  coat([[.535,.145,.108,-.016],[.58,.114,.1,-.018],[.604,.1,.09,-.018]],shade(jacket,1.12))
 }else if(kind==='tee'){
  coat([[-.035,.184,.142,-.004],[.05,.176,.14,-.003]],jacket);coat([[.55,.122,.092,-.012],[.572,.1,.086,-.01],[.582,.084,.076,-.008]],dark);
  if(q.stripe)band(.33,.4,.004,q.under)
 }else if(kind==='suit'){
  const shirt=q.suit.shirt,lapel=shade(jacket,1.33);
  coat([[-.085,.182,.146,-.006],[-.03,.18,.144,-.005],[.05,.172,.138,-.003],[.14,.15,.12]],jacket);
  strip([[.2,-.004,.004],[.33,-.032,.032],[.47,-.06,.06],[.565,-.064,.064]],q.suit.necklace?tone:shirt,.008);
  if(q.suit.necklace)strip([[.2,-.004,.004],[.33,-.032,.032],[.43,-.052,.052]],shirt,.011);
  for(const k of [-1,1]){patch(front(k*.004,.2,.012),front(k*.07,.34,.012),front(k*.125,.46,.012),front(k*.07,.575,.012),lapel);if(near)patch(front(k*.07,.34,.013),front(k*.13,.41,.013),front(k*.125,.46,.013),front(k*.1,.43,.013),shade(jacket,1.16))}
  if(q.suit.tie){strip([[.225,-.004,.004],[.27,-.028,.028],[.5,-.014,.014],[.52,-.02,.02],[.56,-.024,.024]],q.suit.tie,.012);coat([[.548,.116,.092,-.01],[.585,.076,.078,-.006],[.622,.07,.074,-.002]],shirt)}
  if(near){
   if(q.suit.necklace){
    for(let i=-7;i<=7;i++){const [x,h,z]=front(i*.0115,.476+.0016*i*i,.015),r=.0108-.0004*Math.abs(i);ball(x,torso+h,P(x,h,z)[2],r,r,r*.85,shade(q.suit.necklace,i%2?1:.82),6)}
    // Notched lapels, pocket flaps and a front seam.
    for(const k of [-1,1]){
     line(front(k*.004,.2,.014),front(k*.07,.34,.015),.004,shade(jacket,.7));line(front(k*.07,.34,.015),front(k*.126,.455,.015),.004,shade(jacket,.7));
     patch(front(k*.075,.115,.008),front(k*.15,.125,.008),front(k*.15,.15,.008),front(k*.075,.14,.008),shade(jacket,1.22))
    }
    line(front(.006,-.04,.008),front(.006,.2,.008),.0035,shade(jacket,.6))
   }
   else patch(front(-.15,.385,.006),front(-.1,.392,.006),front(-.1,.415,.006),front(-.15,.405,.006),shirt);
   for(const h of [.15,.07]){const [x,y,z]=front(0,h,.006);ball(x,torso+y,P(x,y,z)[2],.011,.011,.007,dark,6)}
  }
 }else{
  // Uniform shirt: duty belt with pouches, badge, tie, pockets and a radio.
  hem(q.belt,.012);coat([[.545,.124,.094,-.012],[.58,.092,.086,-.006],[.6,.08,.078,-.004]],shade(jacket,.85));
  strip([[.09,-.014,.014],[.16,-.027,.027],[.5,-.017,.017],[.565,-.022,.022]],shade(jacket,.62),.007);
  if(near){
   patch(front(-.03,.03,.012),front(.03,.03,.012),front(.03,.07,.012),front(-.03,.07,.012),q.metal);
   for(const [x,z,h] of [[.2,.06,.09],[-.2,.06,.09],[.205,-.06,.15],[-.2,-.06,.1]])ball(x,torso+.05-h*.3,z,.032,h*.6,.042,q.belt,6);
   for(const k of [-1,1])patch(front(k*.06,.33,.006),front(k*.145,.33,.006),front(k*.145,.42,.006),front(k*.06,.42,.006),shade(jacket,.86));
   patch(front(-.125,.43,.01),front(-.075,.43,.01),front(-.085,.49,.01),front(-.115,.49,.01),q.metal);
   const [x,h,z]=front(.13,.5,.02);ball(x,torso+h,P(x,h,z)[2],.026,.045,.02,q.belt,6)
  }
 }
 // Lettering sits on the chest, like the main character's.
 if(near&&(kind==='hoodie'||kind==='sweater'&&!q.stripe||kind==='tee'&&!q.stripe)&&q.mark){
  if(q.mark==='YALE')yaleGlyphs.forEach((g,i)=>{for(const [a,b,c,d] of g)line([.114-i*.062-a*.042,.315+b*.078,.159],[.114-i*.062-c*.042,.315+d*.078,.159],.008,letters)});
  else for(const [a,b,c,d] of yaleGlyphs[0])line([.055-a*.11,.29+b*.13,.156],[.055-c*.11,.29+d*.13,.156],.014,letters)
 }
 if(q.skirt&&kind!=='coat'&&!seated)loft(0,torso,0,[[-.3,.222+.012*stride,.194+.04*stride],[-.288,.223+.012*stride,.195+.04*stride],[-.13,.214,.182+.02*stride],[-.02,.19,.152],[.05,.168,.131]],q.knit);
 if(q.scarf){
  coat([[.53,.165,.142,.004],[.572,.172,.158,.008],[.615,.136,.134,.008],[.622,.1,.1,.004]],q.knit);
  if(near){strip([[.25,.045,.115],[.4,.05,.115],[.55,.04,.105]],shade(q.knit,.93),.03);for(const h of [.28,.31])strip([[h,.045,.115],[h+.012,.045,.115]],shade(q.knit,.6),.034)}
 }
 if(backpack)backpack();
 else if(q.tote){
  // A canvas bag on the left shoulder.
  line([-.13,.555,.05],[-.262,.16,.03],.013,shade(q.under,.75));line([-.13,.55,-.06],[-.262,.16,-.05],.013,shade(q.under,.75));
  loft(-.285,torso,-.01,[[-.2,.035,.125],[-.17,.045,.14],[.13,.038,.135],[.16,.03,.13]],q.under,8);
  if(near)patch([-.333,-.09,.04],[-.333,-.09,-.06],[-.33,.05,-.06],[-.33,.05,.04],[.06,.2,.42])
 }
}
function styleHair(q,{loft,tube,ball,y,lean,torso,hairColor,tone,jacket,female,lod,cycle,stride}){
 const near=!lod,cut=q.cut,H=hairColor,sway=.02*Math.sin(cycle)*stride,crown=(c=H)=>loft(0,y,lean,[[.062,.099,.063,-.091],[.16,.157,.109,-.055],[.232,.165,.16,-.018],[.316,.144,.145,-.018],[.363,.093,.103,-.015,-.023],[.377,.043,.056,0,-.04]],c);
 // Hair parted over the forehead, tucked behind the ears.
 const parted=(low=.053,x=.142)=>{
  for(const k of [-1,1]){
   for(let j=0;j<(near?3:1);j++){const t=j*.024;tube([-.039,y+.32+t*.69,lean+.102-t],[k*(.128+t*.35),y+.24,lean+.069-t],.036,.031,shade(H,1.16-j*.1))}
   tube([k*.134,y+.244,lean+.069],[k*x,y+low,lean+.071],.029,low<0?.022:.007,H);
   if(near)tube([k*.142,y+.207,lean-.06],[k*.031,y+.23,lean-.167],.035,.043,shade(H,1.15))
  }
 };
 if(cut==='buzz')loft(0,y,lean,[[.13,.13,.07,-.075],[.2,.151,.13,-.022],[.255,.151,.146],[.316,.118,.124],[.349,.05,.064]],shade(H,1.15),14);
 else if(cut==='short'||cut==='officer'){
  crown();
  if(near)for(let j=-3;j<=3;j++)tube([j*.036,y+.335-.003*j*j,lean+.07],[j*.04,y+.262-.002*j*j,lean+.13-.006*j*j],.04,.026,shade(H,1.05+.12*Math.sin(j*3)));
  else loft(0,y,lean,[[.25,.12,.06,.09],[.33,.1,.06,.06]],H)
 }else if(cut==='curls'||cut==='afro'){
  const big=cut==='afro';
  loft(0,y,lean,big?[[.06,.12,.07,-.1],[.14,.19,.13,-.07],[.24,.215,.19,-.03],[.34,.195,.185,-.02],[.42,.12,.125,-.015],[.445,.04,.05,-.015]]:[[.05,.105,.066,-.095],[.15,.168,.118,-.058],[.24,.178,.17,-.02],[.33,.152,.155,-.015],[.39,.08,.09,-.012]],H);
  if(near)for(let j=0;j<(big?18:22);j++){
   // Curls are spread evenly over the top, the sides and the back.
   const t=(j+.5)/(big?18:22),a=j*2.4,up=1-t*1.15,r=Math.sqrt(Math.max(0,1-up*up)),R=big?.186:.142,f=lean-.02+R*r*Math.cos(a),h=y+.255+(big?.175:.125)*up;
   if(f>lean+.1&&h<y+.24)continue;
   ball(R*r*Math.sin(a),h,f,big?.074:.056,big?.066:.05,big?.074:.056,shade(H,1.02+.1*Math.sin(j*1.9)),8)
  }
 }else if(cut==='cap'||cut==='beanie'){
  const cloth=cut==='cap'?(q.top==='hoodie'?q.under:jacket):q.knit,pale=cloth[0]+cloth[1]+cloth[2]>1.9;
  loft(0,y,lean,[[.062,.099,.063,-.091],[.16,.155,.109,-.055],[.235,.158,.15,-.018]],H);
  if(cut==='cap'){
   loft(0,y,lean,[[.215,.168,.164,-.012],[.262,.17,.168,-.012],[.33,.142,.146,-.015],[.375,.078,.082,-.015],[.386,.02,.02,-.015]],cloth);
   loft(0,y,lean,[[.226,.112,.11,.13],[.243,.106,.104,.128]],shade(cloth,.8),12);
   if(near){ball(0,y+.39,lean-.015,.016,.01,.016,shade(cloth,.7),6);for(const [a,b,c,d] of yaleGlyphs[0])tube([.032-a*.064,y+.272+b*.062,lean+.161-b*.012],[.032-c*.064,y+.272+d*.062,lean+.161-d*.012],.009,.009,pale?[.055,.105,.25]:[.94,.95,.96],5)}
  }else{
   loft(0,y,lean,[[.2,.17,.168,-.012],[.262,.178,.176,-.012]],shade(cloth,.78));loft(0,y,lean,[[.255,.17,.168,-.012],[.33,.146,.15,-.015],[.39,.08,.085,-.015],[.405,.02,.02,-.015]],cloth);
   if(near)ball(0,y+.425,lean-.015,.05,.045,.05,shade(cloth,1.2),8)
  }
  if(female){loft(0,y,lean,[[-.16,.03,.022,-.2,sway],[-.06,.07,.05,-.21,sway],[.05,.085,.06,-.18],[.15,.07,.06,-.14]],H,10);if(near)for(const k of [-1,1])tube([k*.14,y+.215,lean+.06],[k*.146,y+.05,lean+.062],.026,.008,H)}
 }else if(cut==='swept'){
  crown();
  if(near)for(let j=-3;j<=3;j++){
   const x=j*.039,z=lean+.127-.006*j*j,h=y+.262+.012*Math.sin(j*1.73);
   tube([x-.024,h+.055,z-.048],[x+.023,h-.031,z+.007],.051,.019,shade(H,1.03+.13*Math.sin(j*4)));
   tube([j*.037,y+.24,lean-.127+j*j*.006],[j*.031,y+.071+Math.abs(j)*.011,lean-.141+j*j*.005],.035,.015,shade(H,.81+.12*Math.cos(j)))
  }else loft(0,y,lean,[[.27,.12,.06,.09],[.35,.1,.07,.05]],H)
 }else{
  if(cut==='waves')loft(0,y,lean,[[.1,.14,.08,-.08],[.2,.163,.112,-.052],[.262,.159,.128,-.036],[.306,.143,.137,-.017],[.352,.104,.112,-.012,.01],[.383,.05,.062,-.006,.022]],H);
  else crown();
  if(cut==='bob'){
   parted(-.005,.158);
   loft(0,y,lean,[[-.035,.146,.07,-.075],[-.01,.168,.09,-.07],[.08,.178,.108,-.062],[.18,.172,.12,-.05],[.27,.15,.12,-.03]],H);
   if(near)for(const k of [-1,1])tube([k*.15,y+.2,lean+.03],[k*.163,y-.0,lean+.035],.036,.034,shade(H,1.08))
  }else if(cut==='long'){
   parted(-.1,.152);
   loft(0,y,lean,[[-.3,.085,.022,-.15,sway*.8],[-.22,.14,.04,-.155,sway*.5],[-.05,.165,.066,-.13],[.1,.17,.1,-.085],[.22,.162,.12,-.045],[.29,.14,.11,-.025]],H);
   if(near)for(const k of [-1,1]){tube([k*.15,y+.2,lean+.02],[k*.168,y-.02,lean+.02],.036,.034,shade(H,1.1));tube([k*.168,y-.02,lean+.02],[k*.15,y-.19,lean+.075],.034,.016,shade(H,1.02))}
  }else if(cut==='waves'){
   // Long loose waves. The hair parts off centre, sweeps back from a bare forehead,
   // tucks behind the ears and falls forward over both shoulders.
   const n=near?12:5,back=[[-.29,.085,.02,-.168],[-.235,.15,.04,-.178],[-.17,.166,.05,-.166],[-.09,.178,.064,-.156],[-.01,.172,.078,-.13],[.08,.174,.1,-.104],[.18,.169,.12,-.07],[.27,.158,.13,-.046],[.33,.126,.114,-.03]];
   // One lock: rings stacked from its tip to the top, swaying from side to side.
   const fall=(path,c)=>loft(0,y,lean,Array.from({length:n+1},(_,i)=>{
    const u=i/n*(path.length-1),j=Math.min(path.length-2,Math.floor(u)),f=smoothGrade(u-j),[h,x,z,w,d]=path[j].map((v,m)=>v+(path[j+1][m]-v)*f);
    return [h,w,d,z,x,.95+.07*Math.sin(i*1.7+c*9)]
   }),shade(H,c),near?8:6);
   loft(0,y,lean,back.map(([h,w,d,o])=>[h,w,d,o,sway*clamp(.1-h,0,.4)*2.5]),shade(H,.96));
   for(const k of [-1,1]){
    for(let j=0;j<(near?3:1);j++){
     // From the ear the lock comes forward over the collarbone and curls at its tip.
     const e=(j-.6)*.036,b=j*.017,w=near?1:1.45,s=sway*.35,q=.017*Math.sin(1.4+j*2.2),v=.017*Math.cos(j*2.2);
     fall([[-.285+.03*j,k*(.118+e*.7)-k*q+s,.158-b,.01*w,.01],[-.245+.02*j,k*(.128+e)+k*v+s,.162-b,.034*w,.026],[-.18,k*(.14+e)+k*q+s,.148-b,.043*w,.034],[-.11,k*(.146+e)-k*v+s*.6,.118-b*1.5,.044*w,.042],[-.04,k*(.15+e*.8)-k*q,.07-b*2.5,.042*w,.048],[.03,k*(.156+e*.5)+k*v*.5,.012-b*2,.036*w,.054],[.12,k*(.16+e*.2),-.034-b,.03*w,.056],[.21,k*(.153-j*.004),-.012-b,.032*w,.056],[.272,k*.137,.022-b,.03*w,.046]],[1.1,.98,1.18][j])
    }
    // The top, combed back and away from the parting.
    for(let j=0;j<(near?4:1);j++)tube([.036-k*.004,y+.363+.006*j-.004*j*j,lean+.062-j*.034],[k*(.139+.005*j),y+.262-.004*j,lean+.074-j*.036],.03,.033,shade(H,[1.12,1.02,1.15,1.04][j]))
   }
   if(near)for(let j=-3;j<=3;j++){
    const x=j*.043,q=.013*Math.sin(j*1.9),v=.013*Math.cos(j*1.9),z=.005*j*j;
    fall([[-.3+.011*j*j,x*.8+q+sway,-.176+z,.008,.008],[-.25+.01*j*j,x+v+sway,-.205+z,.026,.022],[-.18,x*1.08-q+sway*.7,-.208+z,.032,.026],[-.09,x*1.12-v+sway*.4,-.211+z,.033,.027],[0,x*1.1+q,-.2+z,.032,.027],[.1,x*1.05+v*.6,-.197+z,.031,.026],[.2,x,-.183+z,.03,.026],[.28,x*.85,-.158+z*.8,.028,.026],[.335,x*.6,-.112,.024,.02]],1.05+.12*Math.sin(j*2.4))
   }
  }else if(cut==='braids'){
   parted();
   for(const k of [-1,1]){
    const at=t=>[k*(.142+.03*Math.sin(t*2.6)),y+.12-.36*t,lean-.02+.13*t+sway*t];
    for(let j=0;j<(near?7:3);j++){const p=at(j/(near?6:2));ball(p[0]+(j%2?.008:-.008)*k,p[1],p[2],.032-.0015*j,near?.036:.08,.032,shade(H,j%2?1.15:.95),6)}
    if(near){const p=at(1.1);ball(p[0],p[1]+.012,p[2],.024,.012,.024,q.knit,6);tube([p[0],p[1],p[2]],[p[0],p[1]-.05,p[2]+.01],.02,.006,H)}
   }
  }else{
   parted();
   if(cut==='bun'){ball(0,y+.35,lean-.115,.078,.07,.075,shade(H,1.08),10);ball(0,y+.315,lean-.09,.07,.02,.066,q.knit)}
   else{
    ball(0,y+.232,lean-.158,.082,.084,.072,H);ball(0,y+.228,lean-.209,.063,.06,.038,q.knit);
    loft(0,y,lean,[[-.147,.028,.022,-.31,sway*1.7],[-.079,.074,.056,-.312,sway*1.55],[.03,.082,.066,-.29,sway],[.153,.076,.075,-.263,sway*.48],[.226,.051,.049,-.24],[.25,.039,.029,-.215]],H,10)
   }
  }
 }
 if(cut==='officer'){
  // Peaked cap with a dark band, a visor and a badge.
  const ink=[.05,.05,.06];
  loft(0,y,lean,[[.225,.17,.168,-.012],[.275,.173,.17,-.012]],ink);loft(0,y,lean,[[.272,.176,.172,-.012],[.33,.216,.212,-.004],[.355,.205,.2,-.008],[.378,.1,.1,-.012]],jacket);
  loft(0,y,lean,[[.222,.125,.095,.125],[.24,.118,.09,.12]],ink,12);if(near)ball(0,y+.305,lean+.185,.026,.032,.012,q.metal||[.95,.74,.24],6)
 }
 if(q.beard){
  loft(0,y,lean,[[-.012,.05,.06,.045],[.02,.092,.112,.027],[.055,.126,.137,.012],[.085,.14,.136,.004],[.12,.1455,.1,-.01]],shade(H,.95));
  ball(0,y+.064,lean+.146,.034,.009,.008,shade(tone,.72),6);
  if(near)for(const k of [-1,1])tube([0,y+.086,lean+.15],[k*.05,y+.077,lean+.13],.011,.007,H)
 }
 if(q.glasses&&near){
  const rim=q.round?[.32,.2,.12]:[.06,.05,.05],w=q.round?.0045:.006;
  for(const k of [-1,1]){
   const at=(x,h)=>[k*(.06+x),y+.151+h,lean+.158],line=q.round?Array.from({length:8},(_,i)=>[.046*Math.cos(i*PI/4),.04*Math.sin(i*PI/4)]):[[-.052,.027],[-.04,.036],[.044,.036],[.056,.026],[.048,-.023],[.032,-.034],[-.034,-.034],[-.048,-.022]];
   line.forEach((p,i)=>tube(at(...p),at(...line[(i+1)%8]),w,w,rim,5));
   tube(at(-.05,.008),[0,y+.164,lean+.16],w,w,rim,5);tube(at(.054,.014),[k*.152,y+.16,lean+.004],w,w,rim,5)
  }
 }
 if(q.phones){
  const c=[.09,.095,.11];
  for(let j=0,n=near?8:4;j<n;j++){const at=t=>[-.172*Math.cos(t*PI),y+.17+.235*Math.sin(t*PI),lean-.005];tube(at(j/n),at((j+1)/n),.014,.014,c,6)}
  for(const k of [-1,1])ball(k*.168,y+.13,lean+.002,.03,.056,.05,shade(c,1.6))
 }
}
