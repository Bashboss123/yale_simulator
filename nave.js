// Sterling's nave is parameterized in metres from the High Street trumeau.
// The model interprets the circulation desk, Alma Mater, lamps and side bays.
let naveFrame=null;
function naveXY(x,d){
 const {X,Z,ux,uz}=naveFrame;
 return [X+ux*x+uz*d,Z+uz*x-ux*d]
}
function navePass(x,z){
 if(!naveFrame)return 0;
 const {X,Z,ux,uz}=naveFrame;
 const local=smlXY(x,z);if(!local)return 0;
 const [u,v]=local;
 if(Math.abs(u)>8.48||v>48)return smlPass(u,v);
 x-=X;z-=Z;
 const d=x*uz-z*ux,a=Math.abs(x*ux+z*uz);
 if(a>8.55||d< -1.25||d>48)return 0;
 if(d<.65)return a>.65&&a<3.8?1:d>-.95?-1:0;
 if(d>47.62)return Math.abs(a-6.4)<1.28?1:-1;
 if(a>8.14){
  if(d>1.6&&d<4.35||d>6&&d<34.75||d>35.36&&d<41.7)return 1;
  return -1
 }
 if(d>42.47&&d<44.52&&a<4.6)return -1;
 if(a>4.36&&a<6.14&&Math.abs(d-Math.round(d/8)*8)<.92)return -1;
 if([12,20,28].some(k=>Math.abs(d-k)<2.31&&!sterlingCases.some(([s,v])=>s*u>0&&v===k))&&a>6.56)return -1;
 if(sterlingCases.some(([side,k])=>u*side>6.12&&u*side<7.41&&Math.abs(d-k)<2))return -1;
 return 1
}
function buildNave(f){
 const m=f.len/2,[X,Y,Z]=f.pt(m,0),[xx,,zz]=f.pt(m+1,0);
 naveFrame={X,Z,Y,ux:xx-X,uz:zz-Z};
 const oak=[.31,.165,.087],walnut=[.19,.11,.065],gold=[.82,.59,.26],lamp=[1.55,1.31,.78],
  blue=[.13,.25,.35],limestone=[.76,.69,.55],bronze=[.22,.18,.125];
 const G=(x,d)=>ground(...naveXY(x,d))-Y;
 const P=(x,d,h)=>f.pt(m+x,h,-d);
 // f.block omits its back. Close the face seen from the entrance.
 function box(x,d,h,w,l,v,c=limestone,t=13){
  f.block(m+x,h,w,v,-d-l/2,l,c,t);
  f.face(m+x,h,w,v,-d-l/2,t,shade(c,.79),t>13?w/4:1,t>13?v/4:1)
 }
 function tile(x,d,w,l,c){
  const p=(x,d)=>P(x,d,G(x,d)+.038);
  quad(p(x,d),p(x+w,d),p(x+w,d+l),p(x,d+l),13,c)
 }
 // Large worn flags, with narrow dark inlays at the aisle edges.
 for(let j=0;j<48;j+=4){
  for(const [a,b] of [[-8.49,-4.1],[-4.1,4.1],[4.1,8.49]])
   quad(P(a,j,.038),P(b,j,.038),P(b,j+4,.038),P(a,j+4,.038),82,white,(b-a)/4,1);
  for(const x of [-4.1,4.1])for(const u of [-.07,.07])
   quad(P(x+u,j,.042),P(x+u+.035,j,.042),P(x+u+.035,j+4,.042),P(x+u,j+4,.042),13,bronze)
 }
 for(let j=0;j<6;j++)for(let i=-5;i<5;i++)tile(i,-(j+1)*.67,1,.67,j%2?ash:sand);
 // Wood portal frames and interior face of the great window.
 for(const s of [-1,1]){
  box(s*4.16,0,-1,.32,.64,5.2,oak);
  box(s*2.24,0,3.91,3.8,.63,.22,oak);
  box(s*5.15,-2,-.58,.27,4.25,.69,sand)
 }
 box(0,0,-1,.94,.64,5.14,oak);
 const faceAt=(x1,d1,x2,d2)=>landmarkFace(naveXY(x1,d1),naveXY(x2,d2),Y);
 const entry=faceAt(8.45,0,-8.45,0);
 entry.lancet(8.45,6.2,9.4,9.12,.12,18,.44);
 // Rectangular-section stone rib following an arbitrary arch in plan.
 function rib(x,d,u,v,h,r,w,c){
  const l=Math.hypot(u,v),a=-v/l*w*.5,b=u/l*w*.5;
  const q=(i,s,k)=>{
   let t=i/16,y=h+r*Math.sqrt(1-Math.pow(1-t,v&&u===0?1.14:1.46));
   return P(x+u*t+a*s,d+v*t+b*s,y+k*w)
  };
  for(let i=0;i<16;i++){
   quad(q(i,-1,0),q(i,1,0),q(i+1,1,0),q(i+1,-1,0),13,shade(c,.72));
   for(let s of [-1,1])quad(q(i,s,0),q(i,s,1),q(i+1,s,1),q(i+1,s,0),13,c)
  }
 }
 // Twin portal canopies, stone shafts, carved wood screen and six lights.
 for(const s of [-1,1]){
  const c=s*2.24;
  box(c,.31,4.07,4.28,.49,1.47,walnut);
  for(let j=-3;j<=3;j++){
   box(c+j*.54,.575,4.19,.44,.08,1.19,oak);
   box(c+j*.54,.63,4.32,.35,.05,.93,walnut);
   box(c+j*.54,.67,4.74,.15,.05,.15,gold)
  }
  for(const j of [-1,1])rib(c+1.81*j,.46,-1.81*j,0,3.64,.59,.14,oak);
  for(let j=0;j<3;j++){
   const x=s*(.62+1.27*j),h=5.86-j*.58;
   box(x,.38,6.2,.14,.29,h,limestone);
   entry.lancet(8.45-x,6.35,1.05,h-.11,.55,84,.09);
   for(const v of [7.52,8.94])box(x,.78,v,1.14,.1,.086,sand)
  }
  for(const x of [4.18,4.42,4.61])box(s*x,.36,.02,.17,.21,5.68,oak)
 }
 for(const h of [4.08,5.49,5.72])box(0,.4,h,9.33,.69,.14,oak);
 for(let k=-7;k<=7;k++)box(k*.6,.44,5.77,.31,.41,.22,sand);
 // The long wood ceiling gives way to a painted stone crossing.
 for(const s of [-1,1]){
  const roof=(j,d)=>P(s*[5.25,4.03,1.78,0][j],d,[14.96,16.0,16.58,16.58][j]);
  for(let k=0;k<3;k++){
   quad(roof(k,0),roof(k+1,0),roof(k+1,32),roof(k,32),83,white,[2,3,2][k],40);
   for(let d=0;d<=32;d+=4){
    const q=(i,b,h)=>{const v=roof(i,d+b);v[1]-=h;return v};
    for(const b of [-.13,.13])quad(q(k,b,0),q(k+1,b,0),q(k+1,b,.31),q(k,b,.31),13,oak);
    quad(q(k,-.13,.31),q(k+1,-.13,.31),q(k+1,.13,.31),q(k,.13,.31),13,walnut)
   }
  }
  const vault=(i,d)=>P(s*5.25*(1-i/16),d,10.46+5.48*Math.sqrt(1-(1-i/16)**1.46));
  for(let i=0;i<16;i++)quad(vault(i,32),vault(i,48),vault(i+1,48),vault(i+1,32),85,.91,4,.19);
  for(let j=0;j<16;j++)quad(vault(j,32),vault(j+1,32),P(s*5.25*(1-(j+1)/16),32,16.66),P(s*5.25*(1-j/16),32,16.66),smlAshlar,white);
  // Stone arcade stands between the low side aisles and clerestory.
  const x=s*5.25,wall=faceAt(x,s>0?48:0,x,s>0?0:48);
  wall.face(24,5.54,48,11.1,0,smlAshlar,white,12,3);
  for(const h of [5.53,5.88,6.53,14.92])wall.band(h,.16,.24,chalk);
  for(const [a,b] of [[0,1.35],[4.7,5.6],[34.85,35.22],[41.9,48]])
   box(s*8.44,(a+b)/2,-.05,.12,b-a,6,white,smlAshlar);
  box(s*6.85,24,5.84,3.26,48,.13,limestone);
  for(let i=0;i<=6;i++){
   const d=i*8;
   // Round piers in alternating bands of limestone and sandstone, with a shaft
   // on every side, on a stepped base.
   const light=[.905,.835,.7],tan=[.79,.66,.48],bands=[[-.2,.96]];
   for(const [h,r,c] of [[.12,.96,tan],[.12,.9,0],[.34,.9,light],[.34,.84,0],[.46,.76,light]])bands.push([h,r,c]);
   for(let n=0;n<13;n++)bands.push([Math.min(10.1,1.2+n*.742),.7,n%2?tan:light]);
   bands.push([10.1,.82,light],[10.3,.94,light],[10.56,.94,light]);
   smlTurned(P,x,d,16,bands);
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const shaft=[[.4,.24]];
    for(let n=0;n<13;n++)shaft.push([Math.min(10.1,1.2+n*.742),.17,shade(n%2?tan:light,1.04)]);
    smlTurned(P,x+u*.66,d+v*.66,8,[[.34,.28],[.5,.28,light],[.6,.2,light],...shaft.slice(1),[10.24,.26,light]])
   }
   // A carved capital carries the arches of the aisle.
   smlTurned(P,x,d,16,[[2.72,.72],[2.84,.84,light],[3.02,.84,tan],[3.2,.95,light],[3.3,.95,light],[3.3,.7,light]]);
   box(x-s*.9,d,2.46,.24,1.22,.1,bronze);
   // Five flared glass cups on a continuous wrought-metal bracket.
   for(let j=-2;j<=2;j++){
    const U=x-s*1.01,D=d+.265*j;
    box(U,D,2.41,.047,.048,.47,bronze);
    box(U,D,2.77,.136,.135,.063,gold);
    for(let z=0;z<8;z++){
     const q=(n,h)=>P(U+(.052+h*.46)*Math.cos(n*PI/4),D+(.052+h*.46)*Math.sin(n*PI/4),2.82+h);
     quad(q(z,0),q(z+1,0),q(z+1,.158),q(z,.158),13,lamp)
    }
   }
   if(d>=32)rib(x,d,-x,0,10.04,5.62,.36,limestone);
   if(i===6)break;
   if(d>=32)rib(x,d,-x,4,10.06,5.58,.22,sand);
   if(d>=32)rib(x,d+8,-x,-4,10.06,5.58,.22,sand);
   const k=d+4;
   for(const j of [-1,1]){
    for(let n=0;n<3;n++)rib(x-s*n*.22,k+j*3.43,0,-j*3.43,2.87+n*.12,2.35,.24,n===1?sand:chalk);
    for(let n=0;n<16;n++){
     const p=(i,y)=>P(x,k+j*3.43*i/16,y||3+2.35*Math.sqrt(1-(i/16)**1.14));
     quad(p(n),p(n+1),p(n+1,5.6),p(n,5.6),13,limestone)
    }
   }
   wall.lancet(k,6.68,6.26,8.21,.09,84,.24);
   for(let j=-2;j<=2;j++)wall.block(k+j*1.02,6.68,.14,6.34,.22,.15);
   for(let j=-2.5;j<=2.5;j++){
    const u=k+j*1.02;
    wall.face(u,6.76,.86,4.04,.203,84,white,1,2);
    wall.block(u,8.32,.91,.076,.22,.17,limestone)
   }
   wall.face(k,5.99,6.27,.53,.077,13,charcoal);
   for(const j of [-1,1]){
    box(x-s*.62,d+j*.52,2.46,.29,.18,.38,bronze);
    box(x-s*.94,d+j*.52,2.7,.26,.18,.12,gold)
   }
   for(let j=-5;j<=5;j++)wall.block(k+j*.56,6.01,.125,.52,.1,.16,chalk);
   const shelf=sterlingCases.findIndex(([side,depth])=>side===s&&depth===k);
   if(shelf>=0)buildCase(shelf,G(s*6.8,k),box);
   // Oak catalogue cabinets and upholstered seats in the side bays.
   else if(k===12||k===20||k===28){
    box(s*8.12,k,.05,.58,4.52,1.44,oak);
    box(s*8.12,k,1.49,.69,4.67,.085,walnut);
    for(let n=-6;n<=6;n++)for(let j=0;j<7;j++){
     box(s*7.815,k+n*.339,.18+j*.18,.06,.32,.163,[.52,.31,.16]);
     box(s*7.77,k+n*.339,.24+j*.18,.042,.13,.049,gold)
    }
    for(const f of [-1,1]){
     box(s*7.21,k+f*1.11,.16,.85,.76,.34,[.64,.395,.18]);
     box(s*7.56,k+f*1.11,.49,.15,.76,.59,[.8,.585,.31]);
     for(const n of [-1,1])box(s*7.21,k+f*1.11+.35*n,.49,.85,.08,.18,walnut)
    }
    box(s*7.13,k,.08,.11,.11,.51,bronze);box(s*7.13,k,.59,.75,.76,.05,walnut)
   }
  }
 }

 for(let d=36;d<48;d+=8)box(0,d,15.43,.62,.62,.46,gold);
 // Faceted oak counter, inset panels and a raised writing rail.
 for(let j=-10;j<=10;j++){
  const x=j*.414,D=43.21+.83*(x/4.14)**2;
  box(x,D,.04,.425,1.08,1.08,walnut);
  box(x,D-.56,.21,.363,.068,.79,oak);
  box(x,D-.601,.27,.29,.032,.668,[.245,.117,.059]);
  for(const h of [.09,1.03,1.14])box(x,D,h,.427,1.29,.078,h===1.14?oak:walnut)
 }
 // Framed tree of knowledge, colleges' woodwork and pointed hood.
 const end=faceAt(-8.5,48,8.5,48);
 end.face(8.5,3.56,17,13.15,0,smlAshlar,white,4,3);
 end.face(8.5,-2,9.82,5.56,0,smlAshlar,white,2,1);
 for(const x of [.29,16.71])end.face(x,-2,.58,5.56,0,smlAshlar);
 buildSterling(box,P);
 // Stone reveal around the mural, with a carved screen below it.
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*(2.26+i*.23);
  box(x,47.54-i*.1,3.14,.2,.23,3.29,i%2?chalk:limestone);
  rib(x,47.54-i*.1,-x,0,6.43,2.65+i*.25,.19,i%2?chalk:limestone)
 }
 box(0,47.42,.04,9.65,.65,3.41,walnut);
 for(let j=-8;j<=8;j++){
  const x=j*.54;
  box(x,47.05,.21,.48,.11,2.64,oak);
  box(x,46.98,.36,.361,.065,2.29,walnut);
  for(const s of [-1,1])rib(x+.196*s,46.92,-.196*s,0,2.51,.28,.04,oak)
 }
 for(const j of [-1,0,1]){
  const x=j*1.47;
  box(x,46.92,.06,1.38,.18,2.33,[.069,.11,.15]);
  for(const s of [-1,1])box(x+.694*s,46.76,.05,.116,.24,2.56,oak);
  const q=(u,v)=>P(x+u,46.815,1.57+v);
  quad(q(-.156,0),q(0,.29),q(.156,0),q(0,-.29),13,[1.09,1.24,1.27]);
  box(x,46.73,2.36,.31,.23,.073,lamp)
 }
 for(const h of [2.67,3.18,3.41])box(0,46.96,h,9.95,.51,.108,oak);
 for(let n=-19;n<=19;n++){
  const x=n*.25;
  box(x,46.77,2.77,.046,.16,.43,oak);
  const q=(u,h)=>P(x+u,46.76,h);
  quad(q(-.11,3.56),q(0,3.49),q(.11,3.56),q(0,3.77),13,walnut)
 }
 // Clip the illustrated panel to the pointed head, keeping its aspect tall.
 for(let j=0;j<32;j++){
  const v=(i,t)=>{
   const x=(i-16)/16,h=t?6.43+2.65*Math.sqrt(1-Math.abs(x)**1.46):3.52;
   vertex(P(x*2.22,47.32,h),i/32,.86*(9.08-h)/5.56,63,white)
  };
  v(j,0);v(j+1,0);v(j+1,1);v(j+1,1);v(j,1);v(j,0)
 }
 function painting(x,d,h,w,H,lo,hi){
  function draw(side,top){vertex(P(x+w*side,d,h+H*top),side+.5,top?lo:hi,63,white)}
  draw(-.5,0);draw(.5,0);draw(.5,1);draw(.5,1);draw(-.5,1);draw(-.5,0)
 }

 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=s*(4.29+i*.253),h=3.99-i*.18;
   box(x,47.31,.13,.22,.52,h,oak);
   end.finial(8.5+x,h,.69,.32,1.1)
  }

  const x=s*2.46;
  // Low monitor on a cast foot, keyboard, and graded pile of returns.
  box(x,43.56,1.23,.39,.29,.05,bronze);
  box(x,43.56,1.28,.06,.07,.29,bronze);
  box(x,43.55,1.47,.61,.085,.38,charcoal);
  box(x,43.49,1.56,.16,.039,.13,ash);
  box(x,43.84,1.23,.52,.19,.028,charcoal);
  for(let k=0;k<4;k++)box(s*(1.66+.03*(k%2)),43.25,1.23+k*.058,.43,.31,.055,[blue,oak,bronze,sand][k])
 }
 box(0,42.75,1.22,2.04,.09,.31,walnut);
 painting(0,42.697,1.23,2,.29,.875,.994);

}

// A shelf occupies a side bay in place of its bench. The close-up and
// world geometry share the same bindings, positions and inventory.
const sterlingCases=[[-1,12],[1,20],[-1,28],[1,36]];
const bindings=['#803936','#225b53','#35486b','#93542e','#624358','#485438','#70402a'];
function sterlingVolume(b,i){
 const rare=b===2&&i===16;
 const seed=(i*17+b*13+i*i*3)%97;
 const color=rare?'#122956':bindings[seed%bindings.length];
 return {rare,color,h:rare?100:76+seed%24,mark:rare?'☾':['✦','❖','✧','⁕'][seed%4]}
}
function buildCase(b,g,box){
 const [s,k]=sterlingCases[b],wood=[.32,.17,.094],rim=[.59,.35,.15],foil=[.96,.72,.31];
 const block=(x,d,h,w,l,v,c)=>box(s*x,k+s*d,g+h,w,l,v,c);
 block(7.12,0,.06,.12,3.61,2.04,wood);
 for(const end of [-1,1])block(6.8,end*1.77,.01,.83,.13,2.12,wood);
 for(let j=0;j<4;j++){
  const y=.12+j*.63;
  block(6.8,0,y,.83,3.62,.09,wood);
  block(6.38,0,y+.055,.035,3.63,.022,rim)
 }
 for(let i=0;i<30;i++){
  const {rare,color,h}=sterlingVolume(b,i),d=(i%10-4.5)*.336,y=.21+(2-Math.floor(i/10))*.63,H=h*.0053;
  const tint=[1,3,5].map(j=>parseInt(color.slice(j,j+2),16)/255);
  const x=rare?6.28:6.47;
  block(x+.255,d,y,.51,.322,H,tint);
  for(const r of [.07,H-.085])block(x-.006,d,y+r,.016,.307,.022,foil);
  block(x-.009,d,y+H*.51,.019,.10,.06,foil);
  if(rare)for(let j=0;j<3;j++)block(x-.01,d,y+.12+.13*j,.02,.24,.014,foil)
 }
}
function caseAtPlayer(){
 if(!naveFrame||mode||driving||below||player.rooftop||resting||player.h>.15)return -1;
 const {X,Z,ux,uz}=naveFrame,a=player.x-X,b=player.z-Z;
 if(Math.abs(a)>52||Math.abs(b)>52)return -1;
 const u=a*ux+b*uz,d=a*uz-b*ux;
 return sterlingCases.findIndex(([s,k])=>s*u>4.25&&s*u<6.1&&Math.abs(d-k)<1.98)
}
function browseCase(b){
 if(b<0||caseAtPlayer()!==b||questActive&&!questReady(7))return;
 const books=Array.from({length:30},(_,i)=>{
  const v=sterlingVolume(b,i);
  return `<button id="volume${i}" aria-label="Book ${i+1}, ${v.rare?'crescent':'ornament'}" style="--binding:${v.color};height:${v.h}%">${v.mark}</button>`
 });
 panel('shelves','Sterling Memorial Library',`<div class="bookcase">${[0,10,20].map(i=>'<div>'+books.slice(i,i+10).join('')+'</div>').join('')}</div><p id="reading" aria-live="polite">Select a book to open it.</p><footer><button id="leaveCase">Step away</button></footer>`);
 $('leaveCase').onclick=closePanel;
 books.forEach((_,i)=>$('volume'+i).onclick=()=>{
  if(menu!=='shelves'||caseAtPlayer()!==b)return;
  const picked=sterlingVolume(b,i);
  if(picked.rare&&(questReady(7)||questDone(7))){
   questWin(7);
   $('reading').innerHTML='<b>The Midnight Catalogue</b><br>“At twelve, the books return their readers.”<br><small>'+(questDone(7)?'✓ All eight complete · Press J for Dan and the last lock':'Sterling Special Collections')+'</small>'
  }else{
   const titles=['Elm City Almanac','A History of the College','New Haven Street Atlas','The Art of Bookbinding','Poems of the Sound','Trees of New England','Gothic Architecture','An Index of Bells'];
   $('reading').textContent=titles[(i+b*3)%titles.length]+' · Volume '+(1+Math.floor(i/8))
  }
  for(let j=0;j<books.length;j++)$('volume'+j).setAttribute('aria-pressed',j===i?'true':'false')
 })
}
// An original painted panel based on the Yale visitor center's description
// of the personifications and tree. Last strip is a brass counter inscription.
function naveArt(){
 const f=document.createElement('canvas');f.width=f.height=512;
 const c=f.getContext('2d'),gold='#dda94e',light='#fde0a0',ink='#33212a';
 const disc=(x,y,w,h,col,angle=0)=>{
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fill()
 };
 const path=(fill,points,width=1.6)=>{
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(width){c.lineWidth=width;c.strokeStyle=ink;c.stroke()}
 };
 const field=c.createLinearGradient(0,0,0,449);
 field.addColorStop(0,'#62473a');field.addColorStop(.38,'#f9c268');field.addColorStop(1,'#6c3626');
 c.fillStyle=field;c.fillRect(0,0,512,512);
 for(let k=0;k<70;k++){
  const ray=t=>[256+360*Math.cos(t),250+360*Math.sin(t)];
  path(k%2?'#f1bf6344':'#fcc36911',[[256,250],ray(k*.09),ray((k+1)*.09)],0)
 }
 for(let j=0;j<4;j++)disc(256,401+j*10,130+23*j,19,'#c28e50');
 for(let side of [-1,1]){
  c.save();c.translate(256,0);c.scale(side,1);
  path('#603322',[[-2,357],[2,157],[65,69],[28,83],[3,114],[-6,60],[-18,151]]);
  for(let i=0;i<90;i++){
   const x=i*97%237,y=42+x*.26+(i*53%100)-36;
   disc(x,y,32,29,['#2c3c31','#49533b','#453332','#465044'][i%4]);
   for(let k=0;k<4;k++)disc(x+16*Math.cos(k*2),y+9*Math.sin(k*2),11,4,['#858049','#be9044','#52604a'][(i+k)%3],k*.75)
  }
  for(let j=0;j<4;j++){
   const x=66+j*47,y=215+(j%2)*48-j*12;
   const col=['#9d422f','#68858a','#d69346','#ebc379'][j];
   path(col,[[x-14,y+14],[x-21,y+46],[x-6,y+109],[x-40,399],[x+26,400],[x+32,y+63],[x+16,y+15]]);
   path('#59293366',[[x+16,y+25],[x-10,y+102],[x+22,399]],0);
   disc(x,y,18,24,ink);disc(x-6,y+2,15,21,'#d69861');disc(x-13,y,2,1,ink);
   path(light,[[x+11,y+26],[x-26,y+64],[x-44,y+29],[x-33,y+77],[x+18,y+54]]);
   disc(x-43,y+27,4,9,'#d79b66',-.26);
   for(let k=0;k<3;k++)disc(x+12*k-18,381,1.4,27,light,.27)
  }
  c.restore()
 }
 for(const [r,col] of [[58,ink],[55,gold],[50,light],[46,'#d29232']])disc(256,164,r,r,col);
 disc(256,166,27,34,ink);disc(256,170,21,26,'#efb67d');
 for(const x of [248,264])disc(x,170,4,1,ink);
 disc(256,184,4,1,'#b45436');
 path('#f8eaca',[[235,187],[209,216],[219,287],[201,397],[320,397],[296,293],[306,211],[277,187],[257,226]]);
 path('#1b3c69',[[231,191],[208,208],[184,296],[219,263],[216,337],[165,404],[295,404],[269,372],[248,315],[239,221]]);
 path('#235784',[[277,191],[302,208],[326,298],[296,262],[300,347],[342,405],[294,405],[274,320],[265,226]]);
 path('#628eb3',[[224,209],[223,339],[178,396],[241,346]],0);
 for(const s of [-1,1]){
  path(light,[[256,253],[256+s*40,244],[256+s*40,290],[256,299]]);
  c.fillStyle=ink;c.font='bold 11px Georgia';c.textAlign='center';c.fillText(s<0?'LUX':'VERITAS',256+s*20,273,34)
 }
 for(let k=0;k<6;k++){c.strokeStyle=k%2?gold:ink;c.lineWidth=2;c.strokeRect(2+k*2,2+k*2,508-4*k,437-4*k)}
 c.fillStyle='#f1e8d0';c.fillRect(0,444,512,68);
 c.fillStyle=ink;c.textAlign='center';c.font='bold 34px Georgia';c.fillText('↑  LIBRARY STACKS  ↑',256,490);
 return c.getImageData(0,0,512,512)
}

// Drawn material studies. No image downloads or source photos at runtime.
function naveMaterial(id){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const line=(x,y,u,v,w,color)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 let seed=981;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 if(id===82){
  // Flags of a warm brown stone, 80 cm deep and of random length.
  rect(0,0,512,512,'#6f5841');
  for(let j=0;j<5;j++){
   for(const [x,w] of stoneCourse(rand,92,166)){
    const col=['#a98a67','#a28362','#b0916d','#9b7d5c','#ab8e6e'][Math.floor(rand()*5)];
    for(const k of [0,-512])rect(x+k+1,j*102.4+1,w-2,100.4,col)
   }
  }
  for(let i=0;i<16000;i++)rect(rand()*512,rand()*512,1+rand()*4,1.4,i%2?'#e8cfa61f':'#4a332220')
 }else if(id===83){
  for(const [k,col] of [[0,'#331b11'],[9,'#a46a36'],[18,'#693718'],[41,'#422414'],[49,'#c08a54'],[56,'#492416'],[70,'#784225']])rect(k,k,512-k*2,512-k*2,col);
  for(let j=0;j<620;j++)rect(rand()*512,rand()*512,rand()*95,1+rand()*3,j%2?'#321b1040':'#e59c5322');
  for(let i=0;i<8;i++)line(256,256,256+49*Math.cos(i*PI/4),256+49*Math.sin(i*PI/4),18,'#ae7634');
  dot(256,256,21,'#deb267')
 }else if(id===84){
  rect(0,0,512,512,'#f6e8c8');
  for(let j=0;j<16;j++)for(let i=0;i<12;i++){
   const x=i*512/12,y=j*32;
   rect(x,y,44,33,['#d9e0da','#cbd9d5','#faf2dc','#eae9df'][Math.floor(rand()*4)]);
  }
  for(let i=-512;i<=1024;i+=64)for(const s of [-1,1])line(i,0,i+s*384,512,3,'#555348');
  for(let i=0;i<=512;i+=128){rect(i,0,8,512,'#423f36');rect(0,i,512,6,'#514f47')}
  for(const x of [64,192,320,448])for(const y of [64,320]){
   dot(x,y,37,'#323630');dot(x,y,31,'#c09750');dot(x,y,26,'#37505a');
   for(let k=0;k<4;k++)dot(x+12*Math.cos(k*PI/2),y+12*Math.sin(k*PI/2),8,'#f4eac7')
  }
 }else if(id===86){
  rect(0,0,512,512,'#37281f');
  const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()};
  oval(248,242,226,245,'#634637');
  oval(255,495,194,189,'#161a22');
  oval(246,315,59,57,'#d2c5a5');
  oval(255,194,94,131,'#b3a797');
  oval(244,207,73,99,'#b3724f');oval(222,201,55,87,'#dc9966');
  oval(248,134,77,44,'#c6b5a2');
  for(const x of [194,249]){oval(x,202,19,5,'#583725');oval(x,211,10,5,'#221910')}
  oval(218,233,8,17,'#ac6646');oval(219,261,22,4,'#773f2c');
  for(let j=0;j<5400;j++)rect(rand()*512,rand()*512,2,6,'#cfb68b15')
 }else{
  rect(0,0,512,512,'#98482f');
  for(let x=32;x<512;x+=64)for(let y=32;y<512;y+=64){
   dot(x,y,21,'#be8a40');dot(x,y,17,'#344f52');
   for(const s of [-1,1])for(const d of [-1,1])dot(x+s*7,y+d*7,5,'#f5db8d')
  }
 }
 return c.getImageData(0,0,512,512).data
}
