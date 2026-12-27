// Smaller shopfronts, matched to real addresses: theshopsatyale.com/listings and
// OpenStreetMap, December 2026. broadway.js models the larger Broadway fronts and
// chapel.js the buildings along Chapel Street.
// Record, edge, street, left-to-right tenants (B books, C cafe, A apparel,
// T technology, J jewelry, P provisions, N music club, V empty), optional wall interval.
const shopRows=[
 [2131,0,'Broadway',['V ','A Lou Lou']],
 [2132,0,'Broadway',['P Phil’s Hairstyles']],
 [2133,0,'Broadway',['P Good Nature Market']],
 [2127,2,'Broadway',['C Sherkaan'],.28,.76],
 [2134,3,'York Street',['C Ashley’s Ice Cream'],.45,.98],
 [2135,4,'York Street',['C Shah’s Halal','C Yorkside Pizza']],
 [2136,0,'York Street',['A The Kilim Company'],.05,.65],
 [2137,3,'York Street',['N TOAD’S PLACE'],.2,.75],
 [14,0,'Elm Street',['A J. Press'],.005,.093],
 [14,0,'Elm Street',['A 2nd STREET','C Wonder'],.1,.62],
 [299,0,'Elm Street',['B TYCO Printing']],
 [298,0,'Elm Street',['C Maison B Café'],.3,.62],
 [300,1,'Elm Street',['C Nice Day Chinese','C Tomatillo'],.03,.97],
 [77,4,'York Street',['B Grey Matter Books','A Warby Parker','C Common Grounds'],.08,.95],
 [503,5,'York Street',['C Willoughby’s Coffee'],.02,.98],
 [406,0,'Chapel Street',['A Sneaker Junkies'],.02,.98],
 [29,1,'Chapel Street',['C Between Bread'],.36,.62],
 [29,1,'Chapel Street',['A idiom'],.66,.98],
 [447,0,'Chapel Street',['P dwell','P Soap-edi']],
 [461,0,'Chapel Street',['C Union League Patisserie'],.02,.42],
 [461,0,'Chapel Street',['P UNI Home Life'],.58,.98],
 [83,1,'Chapel Street',['V '],.02,.14],
 [83,1,'Chapel Street',['P Merwin’s Art Shop'],.16,.37],
 [83,1,'Chapel Street',['V ','V '],.41,.75],
 [83,1,'Chapel Street',['C Starbucks'],.78,.98],
 [83,0,'High Street',['C Loose Leaf Boba'],.42,.66],
 [59,1,'Chapel Street',['B Atticus Bookstore Cafe'],.14,.42],
 [59,1,'Chapel Street',['J Water Street Jewelers'],.76,.93],
 [59,2,'Chapel Street',['C Harvest Wine Bar'],.03,.3],
 [507,2,'Chapel Street',['V ','A More Amour','V '],.01,.99],
 [502,0,'Chapel Street',['C J&B Deli'],.03,.42],
 [502,0,'Chapel Street',['C Pokémoto'],.58,.97],
 [513,0,'Chapel Street',['P Hull’s Art Supply & Framing']],
 [514,0,'Chapel Street',['V ']]
];
// Board, lettering, type (0 bold sans, 1 bold serif, 2 italic serif, 3 light sans) and
// awning (0 none, 1 one color, 2 stripes). The last number is a sign's own width over height.
const shopLooks={
 'Between Bread':['#1d2a4d','#e9c46a',1,1],'idiom':['#1b1a1b','#f4efe2',2,0],'dwell':['#e9e5da','#2b2b2b',3,0],'Soap-edi':['#8fb8ae','#ffffff',2,2],
 'Union League Patisserie':['#33303a','#f1e3bd',2,1],'UNI Home Life':['#f2f1ee','#c8323a',0,0],'Merwin’s Art Shop':['#6b2b25','#f6e6c2',1,1],'Starbucks':['#11211b','#ffffff',0,0],
 'Loose Leaf Boba':['#f3efe6','#2f4a37',3,0],'Atticus Bookstore Cafe':['#33363a','#f3ecd9',1,0],'Water Street Jewelers':['#33363a','#efe7d2',3,0],'Harvest Wine Bar':['#33363a','#d9b36c',1,0],
 'J&B Deli':['#8d2620','#fff3d7',0,2],'Pokémoto':['#e8643c','#ffffff',0,0],'Hull’s Art Supply & Framing':['#1e3d6b','#ffffff',0,0],'More Amour':['#211c20','#f1c9cf',2,2],'Sneaker Junkies':['#141414','#ffffff',0,0],
 'J. Press':['#152a4a','#e6cf95',1,0],'2nd STREET':['#ffffff','#1d1d1f',0,0],'Wonder':['#e8503a','#fff8ee',0,0],'Nice Day Chinese':['#c5332c','#fff1d6',0,0],'Tomatillo':['#3f7d3a','#fff4c9',0,2],'Sherkaan':['#22191c','#f0913a',0,0],
 // Signs on the fronts in chapel.js.
 'ZINC':['#50535a','#ffffff',0,0,5],'Shake Shack':['#2f2e2c','#f4f6f0',3,0,5.6],'Claire’s Corner Copia':['#1f544f','#f6e7b8',2,0,10],'Raggs':['#161513','#e2bb62',2,0,2.1],'Arethusa Farm Dairy':['#f2f2ec','#1b1b1b',1,0,1.6],
 'Union League Cafe':['#403c49','#e8c98a',1,0,9.5],'Yale Repertory Theatre':['#d4130f','#fff6ec',1,0,8.2],'Book Trader Cafe':['#f5f2e6','#23211e',0,0,9.7],'Old Heidelberg':['#214b2e','#f1d58a',1,0,5.4],
 'the study':['#1e2024','#ffffff',3,0,3.9],'Heirloom':['#1e2024','#d8b676',2,0,5.2],'Ay! Arepa':['#17181a','#f5b027',0,0,5.2]
};
const shopLook=(name,i)=>shopLooks[name]||[shopColors[i%6],'#fff3d7',i%3===1?1:0,i%3===1?0:i%2?2:1];
const chapelSigns=['ZINC','Shake Shack','Claire’s Corner Copia','Raggs','Arethusa Farm Dairy','Union League Cafe','Yale Repertory Theatre','Book Trader Cafe','Old Heidelberg','the study','Heirloom','Ay! Arepa'];
const broadwayRecords=new Set([289,2116,2126,2128,2130,2134]);
const shopRecords=new Set([...shopRows.map(r=>r[0]),...broadwayRecords,398,404,443,457,500,113,527]),shopNames=[...shopRows.flatMap(r=>r[3].map(s=>s.slice(2))),...chapelSigns],shopStops=[];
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
  // Two columns of sixteen names. A name is drawn once at the shape of its own board.
  for(let j=0;j<32;j++){
   const i=(layer-46)*32+j,name=shopNames[i];if(!name)continue;
   const [board,ink,type,,wide=8]=shopLook(name,i),x=j>15?256:0,y=j%16*32,lines=wide<1.8?name.split(/ (.*)/).slice(0,2):[name],size=lines.length>1?15:22;
   rect(x,y,256,32,board);c.save();c.beginPath();c.rect(x,y,256,32);c.clip();c.translate(x+128,y+16.5);c.scale(8/wide,1);
   c.font=['bold # Helvetica,Arial,sans-serif','bold # Georgia,serif','italic bold # Georgia,serif','# Helvetica,Arial,sans-serif'][type].replace('#',size+'px');c.fillStyle=ink;
   lines.forEach((t,k)=>c.fillText(t,0,(k-(lines.length-1)/2)*15,238*wide/8));c.restore()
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
// One name from the sign sheets, as a board of its own.
function shopPlate(f,name,u,h,w,k,d,c=[1.25,1.25,1.25]){
 const i=shopNames.indexOf(name),x=i%32>15?.5:0,y=i%16;
 for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(u+(a-.5)*w,h+k*b,d),x+.004+.492*a,(y+.95-.9*b)/16,46+Math.floor(i/32),c)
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
  // Paving replaces lawn right in front of the doors.
  if(/Elm|High/.test(street)||id===59||id>512&&id<515){const m=landmarkFace(a,b,0).pt(L*(l+r)/2,0,2);chFlags(landmarkFace(a,b,ground(m[0],m[2])),L*l,L*r)}
  for(let j=0;j<list.length;j++){
   const i=offset+j,s=list[j],u=L*l+w/2+.06+j*(w+.12),name=s.slice(2),club=s[0]==='N',kind=club?'C':s[0],empty=kind==='V',look=shopLook(name,i);
   const [x,,z]=landmarkFace(a,b,0).pt(u,0,.55);
   group(x,z);
   const f=landmarkFace(a,b,ground(x,z)),at=(du,d)=>{const [x,,z]=f.pt(u+du,0,d);return [x,z]};
   const trim=(empty?['#4b4a48','#3d4744','#51463e'][i%3]:look[0]).slice(1).match(/../g).map(k=>parseInt(k,16)/255),gold=[.91,.72,.4],cream=[.93,.87,.73];
   const B=(dx,h,W,H,d,D,c)=>f.block(u+dx,h,W,H,d,D,c);
   const target=at(0,.45),eye=[5.2,4.3,3.5,2.7].map(d=>at(0,d)).find(p=>!heightAt(...p)&&!vehicleAt(...p))||at(0,3);
   if(!empty)shopStops.push({name,street,eye,target});
   B(0,-.52,w,4.51,-.02,.35,trim);
   B(0,3.94,w+.06,.13,.32,.26,cream);
   B(0,3.16,w,.055,.32,.2,gold);
   if(!empty){const W=Math.min(w-.26,5.4);shopPlate(f,name,u,3.23,W,Math.min(.665,W/6.6),.35,/^#[ef]/.test(look[0])?[.9,.89,.9]:white)}
   const door=Math.min(1.68,w*.3),pane=(w-door)/2-.16;
   for(const sign of [-1,1]){
    const mid=sign*(door/2+pane/2),n=Math.ceil(pane/3.55);
    for(let k=0;k<n;k++){
     const xx=mid+(k+.5-n/2)*pane/n;
     f.face(u+xx,.36,pane/n-.065,2.65,.352,empty?13:48+'BCATJP'.indexOf(kind),empty?[.3,.29,.27]:club?[.2,.17,.24]:white);
     if(!club&&!empty)windowDisplay(B,f,u,xx,pane/n,kind,i+k+(sign>0?1:0));
     B(xx+pane/n/2,.32,.065,2.74,.36,.285,trim)
    }
    B(sign*(w/2-.089),-.23,.175,3.41,.32,.34,trim);
    B(mid,.26,pane,.11,.34,.17,cream);
    B(mid,2.64,pane,.065,.354,.07,trim);
    B(sign*door/2,0,.095,3.1,.33,.132,trim);
    f.face(u+sign*door*.25,.16,door/2-.061,2.46,.358,empty?13:48+'BCATJP'.indexOf(kind),empty?[.2,.2,.19]:[.6,.66,.7]);
    B(sign*.109,.88,.039,.74,.375,.1,gold)
   }
   B(0,0,door+.25,.075,.3,.44,cream);
   if(look[3]&&!empty){
    const count=Math.ceil(w/.42);
    for(let k=0;k<count;k++){
     const A=u-w/2+k*w/count,D=A+w/count+.004,color=k%2&&look[3]===2?cream:shade(trim,1.35);
     quad(f.pt(A,3.15,.41),f.pt(D,3.15,.41),f.pt(D,2.79,1.48),f.pt(A,2.79,1.48),13,color);
     f.face((A+D)/2,2.62,D-A,.17,1.48,13,color)
    }
   }
   if(i%3!==0&&!empty){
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
 buildBroadway(byID);buildChapel(byID)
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
