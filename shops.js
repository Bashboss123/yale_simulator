// Smaller shopfronts, matched to real addresses: theshopsatyale.com/listings.
// broadway.js models the larger Broadway fronts one by one.
// Record, edge, street, left-to-right tenants (B books, C cafe, A apparel,
// T technology, J jewelry, P provisions, N music club), optional fractional wall interval.
const shopRows=[
 [2131,0,'Broadway',['A Neville Wisdom','A Lou Lou']],
 [2132,0,'Broadway',['P Phil’s Hairstyles']],
 [2133,0,'Broadway',['P Good Nature Market']],
 [2134,3,'York Street',['C Ashley’s Ice Cream'],.45,.98],
 [2135,4,'York Street',['C Shah’s Halal','C Yorkside Pizza']],
 [2136,0,'York Street',['A The Kilim Company'],.05,.65],
 [2137,3,'York Street',['N TOAD’S PLACE'],.2,.75],
 [14,0,'Elm Street',['A 2nd STREET','C Wonder'],.1,.62],
 [299,0,'Elm Street',['B TYCO Printing']],
 [298,0,'Elm Street',['C Maison B Café'],.3,.62],
 [77,4,'York Street',['B Grey Matter Books','A Warby Parker','C Common Grounds'],.08,.95],
 [503,5,'York Street',['C Willoughby’s Coffee'],.02,.98],
 [406,0,'Chapel Street',['A Sneaker Junkies'],.02,.98],
 [29,1,'Chapel Street',['C Claire’s Corner Copia'],.02,.48],
 [29,1,'Chapel Street',['A idiom'],.68,.98],
 [443,0,'Chapel Street',['A RAGGS']],
 [447,0,'Chapel Street',['P dwell']],
 [457,0,'Chapel Street',['C Union League Cafe'],.05,.95],
 [461,0,'Chapel Street',['J Wave'],.4,.96],
 [83,1,'Chapel Street',['P Merwin’s Art Shop'],.62,.86],
 [59,1,'Chapel Street',['B Atticus Bookstore Cafe'],.14,.42],
 [59,1,'Chapel Street',['J Water Street Jewelers'],.76,.93],
 [507,2,'Chapel Street',['A More Amour']],
 [513,0,'Chapel Street',['P Hull’s Art Supply']],
 [514,0,'Chapel Street',['P Hull’s Framing']]
];
const broadwayRecords=new Set([289,2116,2126,2128,2130,2134]);
const shopRecords=new Set([...shopRows.map(r=>r[0]),...broadwayRecords]),shopNames=shopRows.flatMap(r=>r[3]),shopStops=[];
const shopColors=['#103753','#81372c','#1c4942','#242329','#6c4935','#38474b'];
function shopSearch(q,add){
 if(q.length<2)return;
 q=q.replace(/[’']/g,'');
 for(const s of shopStops)if((s.name+' '+s.street+' shops at yale shopping').toLowerCase().replace(/[’']/g,'').includes(q))
  add(s.name+' · '+s.street,()=>visitSpot(s.eye,s.target,s.name,.035))
}
// Two shared sign sheets and six merchandise panels. Textures are made once.
function shopSheet(layer){
 const c=canvas(512).getContext('2d');
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 c.textAlign='center';c.textBaseline='middle';
 if(layer<48){
  for(let j=0;j<16;j++){
   const i=(layer-46)*16+j,s=shopNames[i];if(!s)continue;
   rect(0,j*32,512,32,shopColors[i%6]);
   c.save();c.translate(256,j*32+16);c.scale(1.55,1);
   c.font=(i%3===1?'bold 22px Georgia,serif':'bold 21px Helvetica,Arial,sans-serif');
   c.fillStyle='#fff3d7';c.fillText(s.slice(2),0,0,282);c.restore()
  }
 }else{
  const kind='BCATJP'[layer-48];
  const colors=['#436a80','#dcaf60','#c86d4a','#e4d3ae','#487266','#942d33','#153452','#695569'];
  rect(0,0,512,512,'#23333e');rect(36,46,440,389,kind==='T'?'#abb2ae':'#593d2c');
  for(let j=0;j<5;j++){
   const y=116+66*j;
   rect(40,y-51,432,54,kind==='T'?'#d8d6c8':'#342e2b');
   if(kind==='B'||kind==='P'||kind==='C')for(let k=0;k<35;k++){
    const h=(kind==='B'?35:19)+(k*43+j*7)%16;
    rect(45+k*12,y-h,10,h,colors[(j*3+k*5)%8]);rect(46+k*12,y-h+4,8,3,'#dbc798')
   }
   rect(36,y,440,7,'#ad805b');rect(39,y+7,434,2,'#ffdc9b')
  }
  for(const x of [74,257,438]){
   rect(x-2,0,4,72,'#43362f');rect(x-20,63,40,25,'#c38840');rect(x-23,86,46,7,'#fff4be')
  }
  rect(0,416,512,96,'#704e36');rect(0,410,512,14,'#c5a27e');
  if(kind==='A'){
   rect(6,165,499,7,'#d7ba80');
   for(let k=0;k<9;k++){
    const x=24+k*53;
    rect(x+18,168,3,25,'#e6dfcc');rect(x-5,191,60,51,colors[k%8]);rect(x,199,46,149,colors[k%8]);rect(x+4,203,5,140,'#ffffff24')
   }
  }
  if(kind==='T'||kind==='J')for(let i=0;i<3;i++){
   const x=92+i*164;
   rect(x-62,288,124,105,'#191c23');rect(x-55,296,110,88,kind==='J'?'#594033':colors[i*2]);
   rect(x-6,392,12,18,'#dec8a3');rect(x-44,406,88,6,'#efe6d5');
   if(kind==='J'){c.strokeStyle='#edcd79';c.lineWidth=5;c.beginPath();c.arc(x,332,35,0,Math.PI);c.stroke()}
  }
  if(kind==='C'){
   rect(120,104,272,138,'#253331');c.font='bold 25px Georgia';c.fillStyle='#fdf1d7';c.fillText('TODAY',256,133);
   for(let i=0;i<4;i++){rect(148,159+i*20,102+i*18,4,'#d4d5c5');rect(331,159+i*20,34,4,'#d4d5c5')}
  }
  for(let i=0;i<512;i++)rect(0,i,512,1,'rgba(110,168,197,'+(.04+.27*(1-i/512))+')');
  for(const w of [18,75])for(let i=0;i<512;i++)rect(320-i*.43+w*1.4,i,w,1,'#d3eeff18')
 }
 return c.getImageData(0,0,512,512).data
}
function buildShops(){
 shopStops.length=0;if(!campusActive)return;
 const byID=new Map(buildings.filter(b=>b.campus).map(b=>[b.mapRecord,b]));
 let index=0;
 for(const [id,e,street,list,l=0,r=1] of shopRows){
  const o=byID.get(id),offset=index;index+=list.length;if(!o)continue;
  let a=o.p[e],b=o.p[(e+1)%o.p.length];
  const probe=landmarkFace(a,b,0),[X,,Z]=probe.pt(probe.len/2,0,.15);
  if(inside([X,Z],o.p))[a,b]=[b,a];
  // The museum's concrete frame stands proud of its glass. Its shops line up with the frame.
  if(id===59){const f=landmarkFace(a,b,0),A=f.pt(0,0,.4),B=f.pt(f.len,0,.4);a=[A[0],A[2]];b=[B[0],B[2]]}
  const L=dist(a,b),w=L*(r-l)/list.length-.12;
  for(let j=0;j<list.length;j++){
   const i=offset+j,s=list[j],u=L*l+w/2+.06+j*(w+.12),name=s.slice(2),club=s[0]==='N',kind=club?'C':s[0];
   const [x,,z]=landmarkFace(a,b,0).pt(u,0,.55);
   group(x,z);
   const f=landmarkFace(a,b,ground(x,z)),at=(du,d)=>{const [x,,z]=f.pt(u+du,0,d);return [x,z]};
   const trim=shopColors[i%6].slice(1).match(/../g).map(k=>parseInt(k,16)/255),gold=[.91,.72,.4],cream=[.93,.87,.73];
   const B=(dx,h,W,H,d,D,c)=>f.block(u+dx,h,W,H,d,D,c);
   const target=at(0,.45),eye=[5.2,4.3,3.5,2.7].map(d=>at(0,d)).find(p=>!heightAt(...p)&&!vehicleAt(...p))||at(0,3);
   shopStops.push({name,street,eye,target});
   B(0,-.52,w,4.51,-.02,.35,trim);
   B(0,3.94,w+.06,.13,.32,.26,cream);
   B(0,3.16,w,.055,.32,.2,gold);
   const W=Math.min(w-.26,Math.max(4.4,name.length*.48)),v=(i%16)*32;
   for(const a of [0,1,2,2,3,0]){
    const k=a===2||a===1?1:0,t=a>1?1:0;
    vertex(f.pt(u+(k-.5)*W,3.23+.665*t,.35),.01+k*.98,(v+30-t*28)/512,46+Math.floor(i/16),white)
   }
   const door=Math.min(1.68,w*.3),pane=(w-door)/2-.16;
   for(const sign of [-1,1]){
    const mid=sign*(door/2+pane/2),n=Math.ceil(pane/3.55);
    for(let k=0;k<n;k++){
     const xx=mid+(k+.5-n/2)*pane/n;
     f.face(u+xx,.36,pane/n-.065,2.65,.352,48+'BCATJP'.indexOf(kind),club?[.2,.17,.24]:white);
     if(!club)windowDisplay(B,f,u,xx,pane/n,kind,i+k+(sign>0?1:0));
     B(xx+pane/n/2,.32,.065,2.74,.36,.285,trim)
    }
    B(sign*(w/2-.089),-.23,.175,3.41,.32,.34,trim);
    B(mid,.26,pane,.11,.34,.17,cream);
    B(mid,2.64,pane,.065,.354,.07,trim);
    B(sign*door/2,0,.095,3.1,.33,.132,trim);
    f.face(u+sign*door*.25,.16,door/2-.061,2.46,.358,48+'BCATJP'.indexOf(kind),[.6,.66,.7]);
    B(sign*.109,.88,.039,.74,.375,.1,gold)
   }
   B(0,0,door+.25,.075,.3,.44,cream);
   if(i%3!==1&&kind!=='T'){
    const count=Math.ceil(w/.42);
    for(let k=0;k<count;k++){
     const A=u-w/2+k*w/count,D=A+w/count+.004,color=k%2&&i%2?cream:shade(trim,1.35);
     quad(f.pt(A,3.15,.41),f.pt(D,3.15,.41),f.pt(D,2.79,1.48),f.pt(A,2.79,1.48),13,color);
     f.face((A+D)/2,2.62,D-A,.17,1.48,13,color)
    }
   }
   if(i%3!==0){
    const [px,pz]=at(w*.28,1.23);
    if(!heightAt(px,pz)){
     shopStops.at(-1).shopper={x:px,z:pz};
     const [tx,tz]=at(w*.28+(i%2?.55:-.55),.3);
     castMember(px,pz,Math.atan2(tx-px,pz-tz),i%2?'browse':'wait',{coat:i%2?[.1,.23,.45]:[.69,.34,.18],tone:i%3===1?[.61,.37,.25]:[.94,.72,.56],hair:[.18,.116,.078],reach:40});
     B(w*.28+.31,.33,.32,.38,1.12,.2,i%2?cream:gold)
    }
   }
  }
 }
 buildBroadway(byID)
}

// Freestanding merchandise between the painted back wall and the window frame.
function windowDisplay(B,f,u,x,width,kind,i){
 if(width<1.02)return;
 const brass=[.81,.56,.28],oak=[.47,.273,.14],black=[.06,.071,.077],ivory=[.96,.915,.775];
 const dyes=[[.105,.22,.382],[.697,.231,.149],ivory,[.18,.35,.28],[.86,.59,.215],[.379,.515,.645]];
 const w=Math.min(2.4,width-.16);
 B(x,.39,w,.43,.37,.25,oak);B(x,.82,w+.04,.055,.37,.295,ivory);
 B(x,2.48,w,.035,.38,.21,[1.46,1.23,.85]);
 if(kind==='A'){
  B(x,.875,.45,.055,.4,.22,black);B(x,.92,.048,1.34,.49,.04,brass);
  const P=(a,b)=>f.pt(u+x+a,b,.59);
  const coat=dyes[i%6];
  for(const side of [-1,1]){
   const seam=(a,b,c,d,color)=>quad(P(...a),P(...b),P(...c),P(...d),13,color);
   const shoulder=[side*.26,2.06],hem=[side*.19,1.32];
   seam([0,2.14],shoulder,hem,[0,1.32],coat);
   seam(shoulder,[side*.38,1.72],[side*.25,1.68],[side*.145,1.95],shade(coat,.85));
   seam([0,2.14],[side*.09,2.12],[0,1.95],[0,1.95],ivory)
  }
  B(x,1.34,.017,.6,.6,.011,brass)
 }else if(kind==='T'||kind==='J'){
  const count=w>1.7?3:1;
  for(let a=0;a<count;a++){
   const X=x+(a-(count-1)/2)*.56;
   if(kind==='T'){
    B(X,.88,.47,.035,.38,.26,ivory);B(X,.91,.46,.31,.4,.027,black);
    B(X,.931,.427,.268,.43,.008,dyes[(i+a)%6])
   }else{
    B(X,.88,.36,.18,.4,.22,black);B(X,1.06,.27,.17,.41,.16,ivory);
    B(X,1.12,.05,.082,.58,.015,brass)
   }
  }
 }else{
  const n=Math.floor(w/.19);
  for(let a=0;a<n;a++){
   const X=x+.19*(a-(n-1)/2),color=dyes[(i+a*5)%6];
   if(kind==='C'){
    B(X,.88,.124,.175,.45,.13,ivory);B(X,1.05,.14,.038,.44,.15,black);B(X,.91,.125,.079,.45,.135,oak)
   }else{
    const h=.21+.04*((i+a)%4);
    B(X,.88,.16,h,.425,.16,color);B(X,.88+h*.68,.117,.025,.586,.006,ivory)
   }
  }
 }
}
