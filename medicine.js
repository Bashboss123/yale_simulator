// Ground plans and heights from the supplied Yale map. The fenestration,
// roof monitors and mechanical screens are artistic approximations.
// https://nhba.yale.edu/building?id=302 describes Smilow as 14 stories.
// Profiles: facade layer, approximate rhythm, crown type, trim color.
const medicalAtlas=new Map([
 ['Smilow Cancer Hospital',[28,6,'smilow','pearl']],
 ['East Pavilion',[29,8,'bands','cream']],
 ['South Pavilion',[27,6,'bands','pearl']],
 ['100 College Street',[28,5,'fin','silver']],
 ['101 College Street',[28,4,'fin','bronze']],
 ['SHM C-Wing',[26,7,'brick','cream']],
 ['SHM B-Wing',[26,8,'brick','pearl']],
 ['SHM I-Wing',[26,7,'brick','cream']],
 ['SHM L-Wing',[26,6,'library','cream']],
 ['Harkness Memorial Auditorium',[26,4,'hall','cream']],
 ['Edward S. Harkness Building A',[26,6,'brick','cream']],
 ['Edward S. Harkness Building D',[26,7,'setback','pearl']],
 ['Laboratory of Epidemiology and Public Health',[29,4,'fin','cream']],
 ['Nielson and Irving Harris Building',[27,5,'bands','cream']],
 ['Boyer Center',[27,4,'lab','pearl']],
 ['Pierce Laboratory',[27,5,'brick','cream']],
 ['The Anlyan Center',[27,6,'lab','pearl']],
 ['Yale Physicians Building',[29,7,'bands','pearl']],
 ['Lippard Laboratory',[29,4,'fin','silver']],
 ['Brady Memorial Laboratory',[26,6,'brick','cream']],
 ['Laboratory for Surgery, Obstetrics & Gynecology',[27,7,'lab','silver']],
 ['Laboratory for Medicine & Pediatrics',[27,5,'lab','cream']],
 ['Nathan Smith Building',[28,3,'bridge','silver']],
 ['Yale New Haven Psychiatric Hospital 3',[27,6,'bands','pearl']],
 ['Yale New Haven Psychiatric Hospital',[27,7,'bands','cream']],
 ['Sterling Power Plant',[27,5,'plant','bronze']],
 ['Sterling Power Plant Cogeneration',[32,5,'plant','silver']],
 ['Lauder Hall',[26,7,'brick','pearl']],
 ['Farnam Wing',[27,7,'setback','cream']],
 ['Clinic Building',[27,6,'bands','silver']],
 ['Tompkins Building',[26,6,'brick','cream']],
 ['Tompkins East',[27,5,'bands','pearl']],
 ['Fitkin Building',[26,7,'setback','cream']],
 ['Winchester Building',[27,5,'bands','cream']],
 ['Dana Building',[27,6,'bands','silver']],
 ['Boardman Building',[26,7,'brick','pearl']],
 ['Primary Care Center',[29,6,'bands','cream']],
 ['Hunter Building',[27,5,'bands','silver']],
 ['Hope Memorial Building-Boyer Center for Molecular Medicine connector',[28,3,'bridge','pearl']],
 ['Hope Memorial Building-Brady Memorial Lab connecting bridge;Hope Memorial Building',[28,4,'bridge','silver']],
 ['Temple Medical Garage',[29,9,'deck','cream']],
 ['Howard Avenue Garage',[29,8,'deck','silver']],
 ['Prince Professional Center',[27,7,'bands','cream']]
]);
// RGB multipliers per facade, with fallback roof colors where imagery is absent.
// Reference materials (palette values are artistic estimates):
// nhba.yale.edu/building?id=322 (LEPH) and ?id=219 (100 College)
// shildan.com/101-college-street-won-two-crew-ct-awards/ (terracotta)
// your.yale.edu/sites/default/files/2025-04/2002-2003_annual_financial_report.pdf p.44 (Anlyan)
// your.yale.edu/sites/default/files/2026-05/2026_Long-Service_Recognition_online.pdf p.9 (SHM)
const medicalSwatches=new Map([
 ['Smilow Cancer Hospital',[.88,1.035,1.105]],
 ['East Pavilion',[1.05,1.028,.986]],
 ['South Pavilion',[1.08,.955,.903]],
 ['100 College Street',[.755,.976,1.19]],
 ['101 College Street',[.874,.919,.949]],
 ['SHM C-Wing',[.93,1.012,1.06]],
 ['SHM B-Wing',[.996,1.024,1.057]],
 ['SHM I-Wing',[.975,.952,.978]],
 ['SHM L-Wing',[1.02,1.07,1.118]],
 ['Harkness Memorial Auditorium',[1.028,1.112,1.14]],
 ['Edward S. Harkness Building A',[.954,.988,1.017]],
 ['Edward S. Harkness Building D',[.963,1.051,1.102]],
 ['Laboratory of Epidemiology and Public Health',[1.096,1.014,.888]],
 ['Nielson and Irving Harris Building',[1.122,1.062,1.033]],
 ['Boyer Center',[1.133,.93,.91]],
 ['Pierce Laboratory',[1.061,.866,.837]],
 ['The Anlyan Center',[1.147,.932,.866]],
 ['Yale Physicians Building',[.928,.968,1.004]],
 ['Lippard Laboratory',[1.01,1.03,1.072]],
 ['Brady Memorial Laboratory',[.954,.923,.91]],
 ['Laboratory for Surgery, Obstetrics & Gynecology',[1.073,.91,.855]],
 ['Laboratory for Medicine & Pediatrics',[1.12,.991,.927]],
 ['Nathan Smith Building',[.855,1.023,1.015]],
 ['Yale New Haven Psychiatric Hospital 3',[1.076,1.012,.995]],
 ['Yale New Haven Psychiatric Hospital',[1.08,1.014,.966]],
 ['Sterling Power Plant',[.925,.807,.746]],
 ['Sterling Power Plant Cogeneration',[.882,.863,.826]],
 ['Lauder Hall',[.985,.941,.92]],
 ['Farnam Wing',[1.052,.886,.823]],
 ['Clinic Building',[1.12,1.093,1.088]],
 ['Tompkins Building',[.966,.964,.939]],
 ['Tompkins East',[1.099,.916,.902]],
 ['Fitkin Building',[1.039,1.064,.984]],
 ['Winchester Building',[1.046,.958,.914]],
 ['Dana Building',[1.003,.911,.84]],
 ['Boardman Building',[.903,.901,.962]],
 ['Primary Care Center',[1.056,1.04,1.064]],
 ['Hunter Building',[1.084,.991,.961]],
 ['Hope Memorial Building-Boyer Center for Molecular Medicine connector',[.91,1.024,1.077]],
 ['Hope Memorial Building-Brady Memorial Lab connecting bridge;Hope Memorial Building',[.874,.986,1.058]],
 ['Temple Medical Garage',[.938,.923,.903]],
 ['Howard Avenue Garage',[.967,.984,.999]],
 ['Prince Professional Center',[1.08,1.013,.957]]
]);
function medicalFinish(o,profile){
 const entry=medicalAtlas.get(o.name);
 if(!entry)return profile;
 const [id,,kind]=entry;
 profile.id=id;
 profile.tint=medicalSwatches.get(o.name).slice();
 // Use mapped roof samples where present. Decks are exposed concrete.
 const fallback=kind==='deck'?[.68,.674,.64]:id===26?[.345,.368,.39]:
  id===28?[.692,.728,.742]:[.52,.521,.51];
 profile.roofTint=o.color?profile.roofTint.map((c,i)=>.94*c+.06*fallback[i]):fallback;
 return profile
}
function medicalStyle(o){return medicalAtlas.get(o.name)?.[0]||0}
function medicalDetail(o,y,top){
 const profile=medicalAtlas.get(o.name);
 if(!profile)return false;
 const [layer,span,kind,tint]=profile;
 const {p}=o,H=top-y;
 const ink=[.17,.205,.215],alum=[.56,.59,.61],limestone=[.81,.754,.64],copper=[.335,.465,.431];
 const color={pearl:[.89,.876,.829],cream:limestone,silver:alum,bronze:[.54,.36,.25]}[tint];
 const rev=p.reduce((a,b,i)=>a+b[0]*p[(i+1)%p.length][1]-b[1]*p[(i+1)%p.length][0],0)>0;
 const edges=p.map((a,i)=>{
  const b=p[(i+1)%p.length];return rev?landmarkFace(b,a,y):landmarkFace(a,b,y)
 }).sort((a,b)=>b.len-a.len);
 const base=Math.max(5.9,(o.min||0)+.1);
 for(const [i,f] of edges.entries()){
  const {len:L,block:B,face:F,band}=f;
  if(L<2)continue;
  const x=L/2;
  // Continuous coping and shadow reveal track even the short returns.
  F(x,H-.86,L,.37,.053,13,ink);
  F(x,H-.49,L,.5,.06,13,color);
  if(L<7||i>7)continue;
  band(H-.28,.44,.39,color);
  const n=Math.max(2,Math.round(L/span));
  const brick=['brick','setback','hall','library'].includes(kind);
  if(brick){
   band(H-1.25,.18,.38,color);
   F(x,H-1.8,L,.55,.07,13,shade(color,.72));
   const bays=Math.round(L/3.65);
   for(let j=0;j<bays;j++)F((j+.5)*L/bays,H-1.62,.42,.37,.09,13,color);
   if(i<3)for(let j=0;j<=n;j++){
    const u=.25+(L-.5)*j/n;
    B(u,base,.43,H-base-1.34,-.01,.22,color);
    B(u,H-1.66,.74,.36,-.02,.4,color)
   }
   if(i<2&&(kind==='hall'||kind==='library')){
    const w=Math.min(12,L*.7),e=kind==='hall'?3.6:2.4;
    const tri=(z,h,c)=>quad(f.pt(x-w/2,H,z),f.pt(x+w/2,H,z),f.pt(x,H+h,z),f.pt(x,H+h,z),13,c);
    tri(.36,e,color);tri(.37,e-.55,[.57,.287,.203]);
    B(x,H-.32,w+.68,.47,0,.72,color);
    F(x,H+.26,1.02,1,.414,13,ink);
    for(let k=-1;k<2;k++)F(x+k*.3,H+.26,.055,1,.42,13,copper)
   }
   if(kind==='setback')band(H-4.5,.34,.49,color);
   continue
  }
  const floors=kind==='smilow'?14:Math.max(2,Math.round(H/4.15));
  for(let j=1;j<floors;j++){
   const h=H*j/floors;
   if(h<base)continue;
   if(kind==='deck'){
    F(x,h-1.38,L,1.4,.079,13,ink);
    B(x,h,L,.74,-.02,.34,color);
    for(let k=1;k<=3;k++)F(x,h-k*.32,L,.052,.13,13,alum)
   }else{
    F(x,h-.24,L,.34,.06,13,color);
    F(x,h-.38,L,.14,.064,13,ink);
    if(i<3&&j%3===0&&kind!=='fin')B(x,h,L,.15,-.02,.48,color)
   }
  }
  if(kind!=='bands'||i<3)for(let j=0;j<=n;j++){
   const u=.16+(L-.32)*j/n,wide=kind==='plant'?.6:kind==='bridge'?.12:.29;
   B(u,base,wide,H-base,-.04,kind==='fin'?.76:.29,color);
   F(u+wide*.5+.1,base,.2,H-base,.021,13,shade(ink,1.5))
  }
  // Stone-panel returns around blue glazing on the brick Anlyan wings.
  if(o.name==='The Anlyan Center'&&L>15&&H>base+4){
   const w=Math.min(L*.5,21),h=H-base-1.35;
   F(x,base,w,h,.4,28,[.79,.95,1.12],Math.round(w/3.8),Math.max(1,Math.round(h/4)));
   for(let j of [-1,1])B(x+j*(w*.5+.5),base,1,h,.04,.54,color);
   for(let j=0;j<=floors-2;j++)F(x,base+j*h/(floors-1),w,.43,.43,13,color);
   B(x,base+h-.8,w+2,.82,.1,.54,color)
  }
  if(o.name==='101 College Street'&&L>15&&H>base+2){
   // Terracotta blades over dark mullions. Joint lines break the long runs.
   for(let k=1;k<n;k++){
    const u=.16+(L-.32)*k/n;
    F(u,base,.31,H-base,.78,13,[.75,.427,.287]);
    for(let j=1;j<floors;j++)if(H*j/floors>base)F(u,H*j/floors,.31,.065,.785,13,ink)
   }
  }
  if(o.name==='Laboratory of Epidemiology and Public Health'&&L>8&&H>base+4){
   // Recessed glazed plinth and a strongly projecting tan concrete frame.
   F(x,.18,L-.46,base-.21,.096,28,[.614,.702,.752],n,1);
   B(x,base-.27,L,.48,0,.71,limestone);
   for(let j=0;j<=n;j++)B(.34+(L-.68)*j/n,.09,.56,base-.09,0,.42,limestone)
  }
  if(kind==='smilow'&&L>34){
   // Vertically framed curtain wall with a contrasting spandrel at each level.
   const w=Math.min(13,L*.26),u=x-L*.12;
   F(u,base,w,H-base,.54,28,[.84,1,1.08],3,14);
   for(let j of [-1,1])B(u+j*w/2,base,.72,H-base+.62,-.01,.85,color);
   B(u,H+.12,w+1.8,.5,-.06,.94,color)
  }
  if(kind==='plant'&&L>14)for(let j=0;j<6;j++)F(x,H-2.3+j*.23,L-.7,.14,.09,13,ink)
 }
 // Fit penthouses inside the mapped boundary, including on concave wings.
 if(kind!=='bridge'&&kind!=='deck'){
  const contained=q=>inside(q,p)&&!(o.holes||[]).some(h=>inside(q,h));
  const count=kind==='lab'||kind==='plant'?3:kind==='smilow'?2:1;
  const placed=[];
  for(const f of edges.slice(0,5)){
   if(f.len<12)continue;
   for(let ratio of [.5,.22,.78]){
    const x=ratio*f.len,D=Math.min(f.len*.28,8),w=Math.min(9,D),h=kind==='smilow'?4.1:kind==='lab'?3.2:1.63;
    const map=(i,k)=>{const [a,,b]=f.pt(x+i,H,-D+k);return [a,b]};
    if(placed.some(v=>dist(v,map(0,0))<w+3))continue;
    if(![-.54,0,.54].every(i=>[-.4,0,.4].every(k=>contained(map(i*w,k*w)))))continue;
    placed.push(map(0,0));
    const g=landmarkFace(map(-w/2,0),map(w/2,0),top);
    const [u,v]=map(0,0),[r,s]=map(1,0),a=Math.atan2(s-v,r-u);
    cube(u,top-.02,v,w,w*.64,h,13,layer===26?[.51,.265,.195]:alum,a);
    cube(u,top+h-.02,v,w+.35,w*.64+.35,.2,13,layer===26?copper:ink,a);
    for(let j=.25;j<h-.12;j+=.27)g.face(w/2,j,w-.3,.12,w*.32+.025,13,ink);
    if(kind==='plant'||kind==='lab')for(let j of [-1,0,1]){
     const [i,k]=map(j*w*.29,0),t=kind==='plant'?7:1.8;
     cube(i,top+h+.13,k,.64,.64,t,13,alum,a);
     cube(i,top+h+t+.12,k,.9,.9,.2,13,ink,a)
    }
    if(placed.length>=count)return true
   }
  }
 }
 return true
}
