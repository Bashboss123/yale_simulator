// The residential colleges, except Davenport, built range by range from rescodata.js.
// Walls follow the campus map. Eaves, ridges, gables and chimneys follow the 2023 aerial
// survey. Wall materials and windows follow published photographs of each college, listed
// beside its style below. Window spacing and the sides that no photograph shows are estimates.
const rescoKeys={
 'Berkeley College (North)':'bkN','Berkeley College (South)':'bkS','Branford College':'br','Saybrook College':'sy',
 'Jonathan Edwards College':'je','Weir Hall':'je','Hopper College':'gh','Trumbull College':'tc','Timothy Dwight College':'td',
 'Pierson College':'pc','Pierson dining hall':'pc','Silliman College':'sm','Benjamin Franklin College':'bf','Pauli Murray College':'pm'
};
const rescoTints={
 ivory:[.93,.92,.87],lead:[.40,.42,.44],copper:[.47,.60,.54],gutter:[.20,.21,.22],
 buff:[.78,.72,.62],lime:[.84,.81,.74]
};
// Wall [material, tint, metres per repeat].
const rescoWalls={
 mixed:[106,[1.08,1.0,.90],2.7],pale:[107,[1.36,1.30,1.22],3.2],tan:[107,[1.22,1.06,.86],2.9],rough:[106,[.98,.86,.70],2.6],
 pink:[108,[1.26,.88,.78],2.6],dark:[108,[.95,.57,.46],2.6],russet:[108,[1.0,.67,.54],2.6],orange:[108,[1.14,.73,.55],2.6],red:[108,[1.10,.68,.55],2.6],blend:[108,[.90,.55,.44],2.6],
 white:[108,[1.46,1.48,1.52],2.6],brown:[106,[.88,.66,.54],2.8],limestone:[107,[1.60,1.52,1.42],3.4],ashlar:[107,[1.36,1.32,1.27],3.4],warm:[108,[1.36,.86,.65],2.6]
};
const rescoSlates={
 tile:[109,[1.12,1.02,.94],3],mottled:[109,[1.38,1.43,1.42],3],green:[109,[1.24,1.34,1.33],3],pale:[109,[1.52,1.56,1.47],3],
 violet:[109,[1.18,1.09,1.06],3],blue:[109,[1.15,1.31,1.34],3],copper:[13,[.50,.63,.58],4],brownmetal:[13,[.40,.31,.30],4],silver:[13,[.62,.65,.67],4]
};
// inner lists the courts as rectangles, so that a wall knows which way it faces.
const rescoStyle={
 // perrydeanrogers.squarespace.com/yale-branford-saybrook-colleges, visitorcenter.yale.edu/tours/architecture-yale
 br:{wall:'mixed',roof:'tile',trim:'lime',inner:[[-41,-33,42,3],[-41,12,-20,28],[-10,11,10,28],[20,11,40,28]],skin:(u,v,c)=>c&&v>11&&u>19?'pink':'mixed'},
 // saybrook.yale.edu/about-saybrook/courtyards
 sy:{wall:'mixed',roof:'tile',trim:'lime',inner:[[-41,-15,-5,14],[5,-15,41,14]],skin:(u,v)=>u<-41&&v>15.9&&v<27?'limestone':'mixed',roofs:{'-32.5,22':'copper'}},
 // commons.wikimedia.org/wiki/Category:Jonathan_Edwards_College, yalealumnimagazine.com/articles/5825
 je:{wall:'mixed',roof:'mottled',trim:'buff',inner:[[-35,-18,47,5],[-35,10,-14,50]],skin:(u,v,c)=>v>9.5&&u>-28&&u<29?'brown':c&&!(u>-17.5&&u<-7.5&&v<-14)?'dark':'mixed',stack:'dark'},
 // newmanarchitects.com/projects/grace-hopper-college, gracehopper.yale.edu
 gh:{wall:'rough',roof:'green',trim:'lime',inner:[[-19,-23,19,20]],skin:(u,v,c)=>c?'orange':'rough',stack:'orange',gutter:'copper'},
 // trumbull.yalecollege.yale.edu
 tc:{wall:'mixed',roof:'mottled',trim:'lime',inner:[[-20,-30,24,3],[-40,-30,-29,13],[32,-2,44,10]],skin:(u,v,c)=>u<-28&&u>-41&&v<13&&c?'russet':'mixed'},
 // capitalprojects.yale.edu/node/367, berkeley.yale.edu, collections.library.yale.edu/catalog/10012778
 bkN:{wall:'tan',roof:'green',trim:'buff',inner:[[-20,-5,16,20]]},
 bkS:{wall:'tan',roof:'green',trim:'buff',inner:[[-19,-36,16,8]]},
 // timothydwight.yalecollege.yale.edu
 td:{classic:1,wall:'red',roof:'pale',trim:'ivory',inner:[[-20,-37,26,36]],shutter:[.10,.135,.12],round:1},
 // pierson.yalecollege.yale.edu, linbeck.com/?p=4307
 pc:{classic:1,wall:'warm',roof:'violet',trim:'ivory',inner:[[-29,-42,8,38]],shutter:[.10,.17,.145],skin:(u,v)=>v>39&&u>-10&&u<6?'white':'warm'},
 // silliman.yale.edu, en.wikipedia.org/wiki/Silliman_College
 sm:{classic:1,wall:'red',roof:'green',trim:'ivory',inner:[[-45,-32,46,37]],skin:(u,v,c)=>u<-49&&v>-50&&v<20||u<-47&&v>19.9&&v<40||v>35&&u<19.5&&!(u>16.4&&v<47)?'ashlar':'red',stony:(u,v)=>u<-49&&v<20||u<-47&&v>19.9&&v<40||v>35.4&&u<19.2},
 // architectmagazine.com/?p=326621, news.yale.edu/2017/08/17
 bf:{wall:'blend',roof:'blue',trim:'lime',inner:[[-20,-54,36,-9],[-60,-45,-28,-10],[-26,-14,2,20],[10,-12,36,25]],quoins:1,ribbed:1},
 pm:{wall:'blend',roof:'blue',trim:'lime',inner:[[-78,-16,-24,32],[-14,-14,28,12],[38,-17,74,12]],quoins:1,ribbed:1}
};
const rescoFrame=k=>{
 const {o:[x,z],th}=rescoPlan[k],c=Math.cos(th),s=Math.sin(th);
 return {th,at:(u,v)=>[x+u*c-v*s,z+u*s+v*c],local:([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]}
};
// The measured ranges with their own axes: s runs along the ridge and t across it.
const rescoRanges=new Map();
function rescoWings(key){
 if(rescoRanges.has(key))return rescoRanges.get(key);
 const list=rescoPlan[key].w.map(([cu,cv,hl,hw,a,kind,e,r,P=[],M=[],stacks=[],mark='',gap=0],i)=>{
  const c=Math.cos(a),s=Math.sin(a),classic=rescoStyle[key].classic&&!/[mGD]/.test(mark);
  // Height of the roof at a distance t from the ridge line.
  const knee=classic&&kind==='g'&&hw>4.4&&r-e>3?hw*.58:0,high=knee?r-(r-e)*.24:0;
  const w={i,id:`${cu.toFixed(1)},${cv.toFixed(0)}`,cu,cv,hl,hw,a,kind,e,r,P,M,stacks,mark,gap,knee,high,
   st:(u,v)=>[(u-w.cu)*c+(v-w.cv)*s,(v-w.cv)*c-(u-w.cu)*s],uv:(p,q)=>[w.cu+p*c-q*s,w.cv+p*s+q*c]};
  w.rise=t=>{const hw=w.hw;t=Math.min(Math.abs(t),hw);return kind==='f'?e:knee?t<knee?r-(r-high)*t/knee:high-(high-e)*(t-knee)/(hw-knee):r-(r-e)*t/hw};
  return w
 });
 // Roof height of a range over a point, or -1 outside it.
 for(const w of list)w.over=(u,v,m=0)=>{const [p,q]=w.st(u,v);if(Math.abs(p)>w.hl+m||Math.abs(q)>w.hw+m)return -1;return w.kind==='h'?Math.min(w.rise(q),w.e+(w.hl-Math.abs(p))*(w.r-w.e)/w.hw):w.rise(q)};
 rescoFit(key,list);rescoRanges.set(key,list);return list
}
// The survey and the map disagree by up to a meter. Move each straight edge of a range
// out or in to the wall that stands along it, so its roof ends on that wall.
function rescoFit(key,list){
 const F=rescoFrame(key),homes=buildings.filter(q=>!q.min&&q.campus&&rescoKeys[q.name]===key);if(!homes.length)return;
 const over=(u,v)=>{const p=F.at(u,v);return homes.some(q=>inside(p,q.p)&&!(q.holes||[]).some(h=>inside(p,h)))},moves=[];
 for(const w of list)if(!/[TWQZ]/.test(w.mark))for(const [ax,k] of [[0,1],[0,-1],[1,1],[1,-1]]){
  const L=ax?w.hl:w.hw,H=ax?w.hw:w.hl,N=11,found=[];
  for(let j=0;j<N;j++){
   const t=-L+(j+.5)/N*2*L,at=d=>ax?w.uv(t,k*(H+d)):w.uv(k*(H+d),t),out=over(...at(-.05))?1:-1;
   for(let d=.1;d<1.5;d+=.1)if(over(...at(out*d))!==(out>0)){if(rescoSurface(list,...at(out*d-(out>0?.1:0)),w)<0)found.push(out*d);break}
  }
  if(found.length<N*.6)continue;
  found.sort((a,b)=>a-b);const mid=found[found.length>>1],spread=found[Math.floor(found.length*.8)]-found[Math.floor(found.length*.2)];
  if(spread<.75&&Math.abs(mid)>.11)moves.push([w,ax,k,mid-.05*Math.sign(mid)])
 }
 for(const [w,ax,k,d] of moves){const [u,v]=ax?w.uv(0,k*d/2):w.uv(k*d/2,0);w.cu=u;w.cv=v;if(ax)w.hw+=d/2;else w.hl+=d/2}
}
const rescoSurface=(list,u,v,skip)=>{let h=-1;for(const w of list)if(w!==skip)h=Math.max(h,w.over(u,v));return h};
// The range that carries a stretch of wall.
function rescoOwner(list,u,v){
 let best=null,far=Infinity;
 for(const w of list){
  const [p,q]=w.st(u,v),d=Math.hypot(Math.max(0,Math.abs(p)-w.hl),Math.max(0,Math.abs(q)-w.hw));
  if(d<far-.05||d<=far+.05&&best&&w.e>best.e){best=w;far=Math.min(d,far)}
 }
 return best
}
const rescoCourt=(S,u,v)=>S.inner.some(([a,b,c,d])=>u>a&&u<c&&v>b&&v<d);
const rescoOwnerAt=(x,z)=>buildings.find(o=>o.campus&&!o.min&&(rescoKeys[o.name]||saarinenKeys[o.name])&&inside([x,z],o.p)&&!(o.holes||[]).some(h=>inside([x,z],h)));
function rescoSkin(key,u,v,court){
 const S=rescoStyle[key];return S.skin?.(u,v,court)||S.wall
}
let rescoPane=0;
// One leaded window of several lights, or one painted sash, with its surround.
function rescoWindow(f,q,trim,classic,shutter){
 const {x,h,w,v,n=1,k=0}=q,b=classic?.12:.17,l=x-w/2,r=x+w/2,sp=k?h+v-btRise(w,k):h+v,g=f.light;rescoPane++;
 const face=(a,c,y0,y1,z,col)=>quad(f.pt(a,y0,z),f.pt(c,y0,z),f.pt(c,y1,z),f.pt(a,y1,z),13,shade(col,g));
 for(const [a,m] of [[l,.66],[r,.84]])quad(f.pt(a,h,.03),f.pt(a,h,-b),f.pt(a,sp,-b),f.pt(a,sp,.03),13,shade(trim,m));
 quad(f.pt(l,h,.03),f.pt(r,h,.03),f.pt(r,h,-b),f.pt(l,h,-b),13,shade(trim,1.04));
 const U=rescoPane%29,V=rescoPane*7%13,kind=classic?3:4,cols=classic?q.cols||3:n*2,rows=q.rows||(classic?4:Math.max(2,Math.round((sp-h)/.36)));
 const p=[[l,h,U,V+1],[r,h,U+1,V+1],[r,sp,U+1,V],[l,sp,U,V]];for(const i of [0,1,2,0,2,3])vertex(f.pt(p[i][0],p[i][1],-b),p[i][2],p[i][3],44,[kind,cols,rows]);
 if(!(k>.6&&!classic&&w>1.3&&n<4))for(let i=1;i<n;i++)face(l+w*i/n-.07,l+w*i/n+.07,h,sp,-b+.07,trim);
 if(!classic&&!k)for(let i=0;i<n;i++)lightHead(f,l+w*i/n+(i?.07:0),l+w*(i+1)/n-(i<n-1?.07:0),sp,-b+.08,trim);
 if(!classic&&v>2.1)face(l,r,h+(sp-h)*.62,h+(sp-h)*.62+.1,-b+.07,trim);
 const m=classic?.1:.17,z=.035;
 if(k){
  const e=btArch(w,k),o=btArch(w+2*m,k);
  for(let i=1;i<e.length;i++){
   const a=[x+e[i-1][0],sp+e[i-1][1]],c=[x+e[i][0],sp+e[i][1]];
   const y=t=>V+.5-(t-sp)*.02;for(const [X,H] of [[a[0],sp],[c[0],sp],c,[a[0],sp],c,a])vertex(f.pt(X,H,-b),U+.5+(X-l)*.02,y(H),44,[6,1,1]);
   quad(f.pt(...a,z),f.pt(...c,z),f.pt(x+o[i][0],sp+o[i][1],z),f.pt(x+o[i-1][0],sp+o[i-1][1],z),13,shade(trim,g));
   quad(f.pt(...a,-b),f.pt(...c,-b),f.pt(...c,z),f.pt(...a,z),13,shade(trim,.6))
  }
  // Large pointed windows get two lights with curved bars above them.
  const lace=!classic&&w>1.3&&n<4&&k>.6;if(lace)windowTracery(f,x,w,h,sp,-b+.05,{c:trim,g:.09,sharp:(btRise(w,k)/w)**2+.25});
  else for(let i=1;i<n;i++){const d=Math.abs(2*i/n-1);face(l+w*i/n-.06,l+w*i/n+.06,sp,sp+btRise(w,k)*(1-d*d*.8)*.94,-b+.07,trim)}
  face(l-.02,r+.02,sp-.05,sp+.05,-b+.07,trim)
 }else{
  const T=classic?.24:.2;
  if(classic){
   // A flat stone lintel that widens upward, with a keystone.
   quad(f.pt(l-.06,sp,z),f.pt(r+.06,sp,z),f.pt(r+.17,sp+T,z),f.pt(l-.17,sp+T,z),13,shade(trim,g));
   quad(f.pt(x-.08,sp,z+.03),f.pt(x+.08,sp,z+.03),f.pt(x+.13,sp+T+.05,z+.03),f.pt(x-.13,sp+T+.05,z+.03),13,shade(trim,g*1.05))
  }else{
   face(l-m,r+m,sp,sp+T,z,trim);quad(f.pt(l,sp,z),f.pt(r,sp,z),f.pt(r,sp,-b),f.pt(l,sp,-b),13,shade(trim,.45));
   if(q.hood){face(l-m-.1,r+m+.1,sp+T,sp+T+.09,.12,trim);quad(f.pt(l-m-.1,sp+T+.09,.12),f.pt(r+m+.1,sp+T+.09,.12),f.pt(r+m+.1,sp+T+.13,0),f.pt(l-m-.1,sp+T+.13,0),13,shade(trim,1.1));
    for(const s of [-1,1]){const e=x+s*(w/2+m+.05);face(e-.06,e+.06,sp-.22,sp+T,.1,trim);leafKnob(f.pt(e,sp-.28,.09),.1,trim)}}
  }
 }
 if(classic)for(const [a,c] of [[l-m,l],[r,r+m]])face(a,c,h,sp,z,trim);
 // Stone jambs are cut back at a slant toward the glass.
 else for(const [a,c,s] of [[l-m,l-.05,1],[r+.05,r+m,-1]]){face(a,c,h,sp,z,trim);const o=s>0?c:a;quad(f.pt(o,h,z),f.pt(o+s*.05,h,-.06),f.pt(o+s*.05,sp,-.06),f.pt(o,sp,z),13,shade(trim,s>0?.7:.86))}
 // Long and short stones beside the frame.
 if(q.quoins)for(const s of [-1,1])for(let y=h+.1,i=0;y<sp-.2;y+=.36,i++)if(i%2)face(s<0?l-m-.17:r+m,s<0?l-m:r+m+.17,y,y+.34,z-.005,trim);
 face(l-m-.05,r+m+.05,h-.15,h,.1,trim);quad(f.pt(l-m-.05,h,.1),f.pt(r+m+.05,h,.1),f.pt(r+m+.05,h,0),f.pt(l-m-.05,h,0),13,shade(trim,1.1));
 // The sash that slides behind the other stands a little further in.
 if(classic&&!k&&(q.cols||3)===3){const y=(h+sp)/2,o=.05-b;face(l,r,y-.05,y+.05,o,trim);quad(f.pt(l,y-.05,-b),f.pt(r,y-.05,-b),f.pt(r,y-.05,o),f.pt(l,y-.05,o),13,shade(trim,.5));for(const s of [-1,1]){const e=x+s*w/2,i=e-s*.06;face(Math.min(e,i),Math.max(e,i),h,sp,o,trim);face(e-s*.06-.07,e-s*.06+.07,h-.3,h-.15,.07,shade(trim,.92))}}
 if(shutter)for(const s of [-1,1]){const c=x+s*(w/2+.34);face(c-.22,c+.22,h-.02,sp+.02,.045,shutter);for(const [a,e] of [[.06,.46],[.54,.94]]){face(c-.17,c+.17,h+(sp-h)*a,h+(sp-h)*e,.05,shade(shutter,.55));shutterSlats(f,c,.34,h+(sp-h)*a,h+(sp-h)*e,.052,shutter)}}
}
// A wall whose top follows line, a list of [x, height], with windows cut out of it.
// voids are the openings of the gates, left empty.
function rescoWall(f,x0,x1,low,line,holes,voids,M,draw){
 const [id,col,scale]=M,roofAt=x=>{for(let i=1;i<line.length;i++)if(x<=line[i][0]+1e-6){const [a,p]=line[i-1],[b,q]=line[i];return p+(q-p)*(b-a?(x-a)/(b-a):1)}return line.at(-1)[1]};
 const cuts=[...voids,...holes];
 const xs=[x0,x1,...line.map(q=>q[0]),...cuts.flatMap(({x,w})=>[x-w/2,x+w/2])].filter(x=>x>=x0-1e-6&&x<=x1+1e-6).sort((p,q)=>p-q).filter((x,i,l)=>!i||x-l[i-1]>.002);
 for(let i=1;i<xs.length;i++){
  const l=xs[i-1],r=xs[i],m=(l+r)/2;let h=low;
  for(const q of cuts.filter(q=>Math.abs(m-q.x)<q.w/2).sort((p,q)=>p.h-q.h)){if(q.h>h)f.rect(l,r,h,q.h,0,id,col,scale);h=Math.max(h,q.h+q.v)}
  const a=roofAt(l+1e-4),b=roofAt(r-1e-4);if(Math.max(a,b)>h)f.poly([[l,h],[r,h],[r,Math.max(h,b)],[l,Math.max(h,a)]],0,id,col,scale)
 }
 for(const q of holes){if(q.k){const sp=q.h+q.v-btRise(q.w,q.k);btSteps=q.w>2?8:4;f.over(q.x-q.w/2,q.x+q.w/2,q.x,q.w,sp,q.k,sp,q.h+q.v,0,id,col,scale)}draw(q);btSteps=8}
}
const rescoHash=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
function rescoBuild(o){
 const key=o.campus&&rescoKeys[o.name];if(!key)return false;
 // The box that once stood for the top of Pierson's tower is part of the new tower.
 if(o.min){if(key!=='pc')return false;o.fabric.detail='Residential';return true}
 const S=rescoStyle[key],list=rescoWings(key),F=rescoFrame(key),classic=!!S.classic;
 const grade=buildingPad(o.p),Y=grade.pad,low=Math.min(grade.base-Y,-1),rings=[o.p,...o.holes||[]];
 o.fabric.detail='Residential';group(...center(o.p));
 const within=(u,v)=>{const p=F.at(u,v);return inside(p,o.p)&&!(o.holes||[]).some(h=>inside(p,h))};
 const trim=rescoTints[S.trim],trimAt=(u,v)=>S.stony?.(u,v)?rescoTints.lime:trim;
 const kit=(M,R=S.roof)=>hallKit(o,0,{wall:rescoWalls[M],trim,sash:classic?3:4,reveal:trim,roof:rescoSlates[R],plan:{Y,a:F.th,at:F.at,local:F.local}});
 const K=kit(S.wall),ctx={o,key,S,list,F,Y,low,K,kit,within,trim,classic};
 if(rescoTower[key]?.(o,ctx))return true;
 // Rows of windows for a stretch of wall under the eaves.
 function windows(f,x0,x1,e,w,{court,gable,skin,stony}){
  const own=rescoHoles[key]?.(f,x0,x1,w,f.at((x0+x1)/2));if(own)return own;
  const L=x1-x0,q=[],plain=!classic||stony,fh=plain?3.45:3.55,rows=Math.max(1,Math.round((e-.35)/fh)),step=(e-.25)/rows,gap=plain?4.3:3.15;
  if(L<2.2)return q;
  const foot=Math.min(0,Math.max(...[.1,.5,.9].map(t=>ground(...F.at(...f.at(x0+L*t,.6)))-Y)));
  const n=Math.max(1,Math.round((L-.9)/gap)),bay=L/n,c=F.at(...f.at(x0+L/2));
  for(let i=0;i<n;i++){
   const x=x0+(i+.5)*bay,seed=rescoHash(Math.round(c[0]*2)+i*3,Math.round(c[1]*2));
   // On a slope the lower floors show below the entrance level.
   for(let j=Math.min(0,Math.ceil((foot+.9-1)/step));j<rows;j++){
    const h=j*step+(plain?1.0:.95),v=Math.min(plain?j?1.95:2.05:j?1.85:2.1,step-1.2);
    if(plain){const lights=Math.min(bay<3?2:seed<.18?2:seed<.62?3:4,Math.max(1,Math.floor((bay-.7)/.72)));q.push({x,h,w:lights*.72,v,n:lights,hood:j<1&&!stony,quoins:S.quoins?lights>2:!stony&&lights>1&&bay-lights*.72>1.1&&rescoHash(i+j*5,seed*9)<.7})}
    else q.push({x,h,w:1.12,v,classic:true,shutter:S.shutter&&bay>2.6&&!(key==='sm')?S.shutter:null})
   }
  }
  return q
 }
 // Dress along the top of a wall.
 function crown(f,x0,x1,e,w,stony){
  const t=trimAt(...f.at((x0+x1)/2)),m=(x0+x1)/2,l=x1-x0;
  const strip=(h,v,z,col)=>{const p=(x,y,d)=>f.pt(x,y,d);quad(p(x0,h,z),p(x1,h,z),p(x1,h+v,z),p(x0,h+v,z),13,shade(col,f.light));quad(p(x0,h+v,z),p(x1,h+v,z),p(x1,h+v,0),p(x0,h+v,0),13,shade(col,1.08));quad(p(x0,h,z),p(x1,h,z),p(x1,h,0),p(x0,h,0),13,shade(col,.55))};
  if(classic&&!stony){
   strip(e-.62,.16,.1,t);strip(e-.3,.3,.36,t);
   for(let x=x0+.22;x<x1;x+=.62){quad(f.pt(x-.12,e-.47,.13),f.pt(x+.12,e-.47,.13),f.pt(x+.12,e-.36,.33),f.pt(x-.12,e-.36,.33),13,shade(t,f.light*.8));quad(f.pt(x-.12,e-.36,.33),f.pt(x+.12,e-.36,.33),f.pt(x+.12,e-.3,.33),f.pt(x-.12,e-.3,.33),13,shade(t,f.light));for(const s of [-.12,.12])for(const p of [[x+s,e-.47,.13],[x+s,e-.36,.33],[x+s,e-.3,.1]])vertex(f.pt(...p),0,0,13,shade(t,.7))}
   if(e>5)strip(Math.min(4.05,e*.36),.18,.05,t)
  }else{
   strip(e-.42,.2,.12,t);strip(e-.13,.15,.34,rescoTints[S.gutter||'gutter'])
  }
 }
 // A parapet around a flat roof. Towers get merlons.
 function parapet(f,x0,x1,e,w,M,t){
  if(w.mark==='Q')return sillCrown(f,x0,x1,e,M,t);
  // A white wooden railing with a post every few meters.
  if(w.mark==='B'){
   const c=rescoWhite,L=x1-x0,n=Math.max(1,Math.round(L/3.7)),m=Math.max(3,Math.round(L/.34));
   f.box((x0+x1)/2,e-.3,L+.1,.36,-.05,.3,c);f.box((x0+x1)/2,e+.1,L,.12,-.2,.1,c);f.box((x0+x1)/2,e+.88,L+.06,.13,-.23,.14,c);
   for(let i=0;i<=n;i++)f.box(x0+L*i/n,e+.05,.36,1.08,-.25,.17,c);
   for(let i=0;i<m;i++){const x=x0+L*(i+.5)/m;f.rect(x-.06,x+.06,e+.2,e+.9,-.05,13,shade(c,.93),1)}
   return
  }
  if(!classic&&w.mark)towerCrown(f,x0,x1,e,t,rescoDress[key]?.beasts);
  const [id,col,scale]=M,tall=w.mark?.9:.55,q=(a,b,y0,y1,z,i,c)=>f.rect(a,b,y0,y1,z,i,c,scale);
  q(x0,x1,e,e+tall,0,id,col);q(x0,x1,e-.05,e+tall,-.32,id,shade(col,.8));
  f.box((x0+x1)/2,e+tall,x1-x0+.06,.12,-.38,.46,t);f.box((x0+x1)/2,e-.35,x1-x0,.2,0,.12,t);
  if(w.mark.includes('T')&&x1-x0>1.4)K.crenels(f,x0,x1,e+tall+.1,{w:.95,gap:.7,v:.72,t:.36,col:t,M})
 }
 for(const ring of rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],L=dist(a,b);if(L<.05)continue;
  const A=F.local(a),B=F.local(b),m=[(A[0]+B[0])/2,(A[1]+B[1])/2];
  let n=[-(B[1]-A[1])/L,(B[0]-A[0])/L];if(within(m[0]+n[0]*.12,m[1]+n[1]*.12))n=[-n[0],-n[1]];
  const f=K.frame(A,B,[m[0]+n[0]*9,m[1]+n[1]*9]);
  // Which range stands behind each half metre.
  const N=Math.max(1,Math.ceil(L/.5));let runs=[];
  for(let j=0;j<N;j++){
   const t=(j+.5)/N,w=rescoOwner(list,A[0]+(B[0]-A[0])*t-n[0]*.9,A[1]+(B[1]-A[1])*t-n[1]*.9);
   if(runs.at(-1)?.w===w)runs.at(-1).b=(j+1)/N*L;else runs.push({w,a:j/N*L,b:(j+1)/N*L})
  }
  while(runs.length>1){
   const j=runs.findIndex(r=>r.b-r.a<1.7);if(j<0)break;
   const p=runs[j-1],q=runs[j+1],into=!q||p&&p.b-p.a>q.b-q.a?p:q;into.a=Math.min(into.a,runs[j].a);into.b=Math.max(into.b,runs[j].b);runs.splice(j,1);
  }
  // Where the end walls of ranges meet this wall, as distances along it.
  const meets=list.flatMap(w=>[-1,1].flatMap(s=>[-1,1].map(t=>w.uv(s*w.hl,t*w.hw)))).filter(p=>Math.abs((p[0]-A[0])*n[0]+(p[1]-A[1])*n[1])<.45).map(p=>((p[0]-A[0])*(B[0]-A[0])+(p[1]-A[1])*(B[1]-A[1]))/L).filter(x=>x>.4&&x<L-.4);
  runs=runs.filter((r,j)=>{const p=runs[j-1];if(p&&p.w===r.w){p.b=r.b;return false}return true});
  // Gate openings along the whole edge.
  const voids=[];let at=0;
  for(const [v,w,open] of wallRuns(a,b,L)){
   const l=dist(v,w);
   if(open){
    let rise=3.65,gate=false;for(const g of gatesHere(...center([v,w]))){const [k,j]=g.project(center([v,w]));if(!g.free&&k>=g.lo-1.7&&k<=g.hi+1.7&&Math.abs(j)<g.w+.3){gate=true;rise=g.inner?4.18:5.34}}
    const top=Math.max(ground(...v),ground(...w))+rise-Y;voids.push({x:at+l/2,w:l,h:low-1,v:top-low+1,top,gate,foot:top-rise})
   }
   at+=l
  }
  for(const r of runs){
   const w=r.w,mid=f.at((r.a+r.b)/2),front=f.at((r.a+r.b)/2,2.5),court=rescoCourt(S,...front),stony=!!S.stony?.(...mid);
   const skin=rescoSkin(key,...mid,court),M=rescoWalls[skin],t=trimAt(...mid);
   const [sa]=w.st(...f.at(r.a)),[sb]=w.st(...f.at(r.b)),end=w.kind==='g'&&Math.abs(sa-sb)<(r.b-r.a)*.35&&Math.abs((sa+sb)/2)>w.hl-2.3;
   const across=x=>w.st(...f.at(x))[1];
   let line=[[r.a,w.e],[r.b,w.e]];
   if(end){
    const ta=across(r.a),tb=across(r.b),xs=[r.a,r.b];for(const q of [0,w.knee,-w.knee])if((ta-q)*(tb-q)<0)xs.push(r.a+(r.b-r.a)*(q-ta)/(tb-ta));
    line=xs.sort((p,q)=>p-q).map(x=>[x,w.rise(across(x))])
   }
   const seat=voids.filter(q=>q.x+q.w/2>r.a&&q.x-q.w/2<r.b);
   let holes=windows(f,r.a,r.b,w.e,w,{court,skin,stony});
   if(end&&w.r-w.e>2.6){
    // One or two windows in the gable, as wide as the slope allows.
    const c=line.reduce((p,q)=>q[1]>p[1]?q:p)[0];
    if(c>r.a+1.2&&c<r.b-1.2){const h=w.e+.55,v=Math.min(1.7,(w.r-w.e)*.4),half=w.hw*(1-(h+v+.5-w.e)/(w.r-w.e)),k=Math.min(3,Math.floor(2*half/.7));if(k>0)holes.push(classic&&!stony?{x:c,h,w:1.05,v,k:.5,classic:true}:{x:c,h,w:k*.64,v,n:k})}
   }
   holes=holes.filter(q=>q.v>.6&&!seat.some(g=>Math.abs(g.x-q.x)<(g.w+q.w)/2+.55&&q.h<g.top+.6));
   ctx.trimHoles?.(holes,f,r);
   // Leave the wall clear where a door to the main rooms stands.
   for(const [,frame,u,v,du,dv] of rescoDoorPlan)if(frame===key){
    const l=Math.hypot(du,dv),p=f.at((r.a+r.b)/2),q=f.at((r.a+r.b)/2,1);if(((q[0]-p[0])*du+(q[1]-p[1])*dv)/l>-.5)continue;
    holes=holes.filter(z=>{const [a,b]=f.at(z.x),x=((a-u)*du+(b-v)*dv)/l,y=Math.abs((a-u)*dv-(b-v)*du)/l;return z.h>2.9||x<0||x>9||y>1.4+z.w/2})
   }
   // Where the end wall of the next range meets this one, move the window clear of it.
   for(const q of holes)if(!q.door)for(const x of meets){
    const d=q.x-x,need=q.w/2+.32;if(Math.abs(d)>=need)continue;
    const room=(to,m)=>to-m>r.a+.15&&to+m<r.b-.15&&!holes.some(h=>h!==q&&Math.abs(h.h-q.h)<1&&Math.abs(h.x-to)<h.w/2+m+(h.shutter?.65:.1)),sides=[x+need,x-need].sort((g,h)=>Math.abs(g-q.x)-Math.abs(h-q.x));
    const full=sides.find(to=>room(to,q.w/2+(q.shutter?.7:0))),bare=sides.find(to=>room(to,q.w/2));
    if(full!==undefined)q.x=full;else if(bare!==undefined){q.x=bare;q.shutter=null}
   }
   // On a slope, shorten or leave out the windows that the ground would cover.
   holes=holes.filter(q=>{
    if(q.door)return true;
    const g=Math.max(...[-.5,0,.5].map(t=>ground(...F.at(...f.at(q.x+t*q.w,.3)))))-Y+.18;
    if(g<=q.h)return true;
    if(q.h+q.v-g<1.05)return false;
    q.v=q.h+q.v-g;q.h=g;return true
   });
   rescoWall(f,r.a,r.b,low,line,holes,seat,M,q=>q.louvre?rescoKit(ctx).louvre(f,q,t):rescoWindow(f,q,t,q.classic,q.shutter));
   if(classic&&!stony)rescoWood(f,r,w,{key,F,Y,holes,seat,end});
   if(!classic)rescoStone(f,r,w,{key,F,Y,low,t,M,holes,seat,end,line,step:(w.e-.25)/Math.max(1,Math.round((w.e-.35)/3.45)),within,court});
   // A stone surround where a covered walk comes through without a gate.
   for(const q of seat)if(!q.gate&&q.w>1.4)rescoArchway(f,q,M,t,classic&&!stony);
   if(end){
    const up=line.map(([x,h])=>[x,h+.32]);
    K.coping(f,up,.3,t,{z:.12,back:.42});
    for(let j=1;j<line.length;j++)f.poly([line[j-1],line[j],up[j],up[j-1]],0,...M);
    if(!classic){const top=line.reduce((p,q)=>q[1]>p[1]?q:p);if(top[1]>w.r-.3)f.box(top[0],top[1]+.45,.24,.6,-.2,.36,t);for(const x of [r.a,r.b])if(Math.abs(Math.abs(across(x))-w.hw)<1)f.box(x+(x===r.a?.22:-.22),w.e-.35,.5,.85,-.3,.5,t)}
   }else if(w.kind==='f')parapet(f,r.a,r.b,w.e,w,M,t);
   else crown(f,r.a,r.b,w.e,w,stony);
   // Where the wall stands outside the measured roof, close the gap with a gutter.
   const out=end?Math.abs((sa+sb)/2)-w.hl:Math.abs(across((r.a+r.b)/2))-w.hw;
   if(out>.12&&!end){
    // At a slanted corner it only reaches as far as the wall on the other side.
    const N=Math.max(1,Math.ceil((r.b-r.a)/.5)),reach=Array.from({length:N+1},(_,j)=>{const x=r.a+(r.b-r.a)*clamp(j/N,.01,.99);let d=.1;while(d<out+.35&&within(...f.at(x,-d-.25)))d+=.25;return Math.min(d,out+.35)});
    for(let j=0;j<N;j++){const a=r.a+(r.b-r.a)*j/N,b=r.a+(r.b-r.a)*(j+1)/N;quad(f.pt(a,w.e-.02,0),f.pt(b,w.e-.02,0),f.pt(b,w.e+.02,-reach[j+1]),f.pt(a,w.e+.02,-reach[j]),13,rescoTints.lead)}
   }
  }
 }
 // Roofs. A range belongs to the building under its middle.
 const home=w=>{const p=F.at(w.cu,w.cv);let best=null,d=Infinity;for(const q of buildings)if(rescoKeys[q.name]===key&&q.campus){const e=inside(p,q.p)&&!(q.holes||[]).some(h=>inside(p,h))?0:dist(p,center(q.p));if(e<d){d=e;best=q}}return best};
 const all=buildings.filter(q=>!q.min&&q.campus&&rescoKeys[q.name]===key),covered=(u,v)=>{const p=F.at(u,v);return all.some(q=>inside(p,q.p)&&!(q.holes||[]).some(h=>inside(p,h)))};
 for(const w of list)if(home(w)===o){
  // Look for corners of the measured rectangle that stand well clear of the walls.
  let out=0;for(let i=0;i<12;i++)for(let j=0;j<6;j++)if(!covered(...w.uv(-w.hl+.6+(2*w.hl-1.2)*i/11,-w.hw+.9+(2*w.hw-1.8)*j/5)))out++;
  w.stray=out>1;
  rescoRange(w,ctx,{parapet,crown})
 }
 rescoFlashing(rings,list,F,Y);
 rescoExtra[key]?.(o,ctx);collegeTraits[key]?.(ctx);
 return true
}
// The head of a covered walk: a pointed arch of two moldings, or a round one with a keystone,
// with the college's own wall filling the corners above it.
function rescoArchway(f,q,M,t,round){
 const w=q.w/2,rise=round?Math.min(1.7,w*.72):Math.min(1.95,w*1.3),N=round?16:18,spring=q.top-rise-.04;
 // Two arcs that meet at a point, each struck from beyond the middle.
 const R=(w*w+rise*rise)/(2*w),up=s=>{s=Math.abs(s);return round?rise*Math.sqrt(Math.max(0,1-s*s)):Math.sqrt(Math.max(0,R*R-(s*w+R-w)**2))};
 const at=(s,o)=>[q.x+s*(w+o),spring+up(s)*(1+o/rise)],step=(j,k)=>2*(j+k)/N-1;
 for(let j=0;j<N;j++){
  const a=step(j,0),b=step(j,1),A=at(a,0),B=at(b,0);
  for(const z of [0,-.34])f.poly([A,B,[B[0],q.top+.02],[A[0],q.top+.02]],z,M[0],shade(M[1],z?.7:1),M[2]);
  quad(f.pt(...A,-.34),f.pt(...B,-.34),f.pt(...B,.12),f.pt(...A,.12),13,shade(t,.62+.2*Math.abs(a+b)/2));
  for(const [o,e,z,c] of [[0,.16,.07,.93],[.16,.36,.13,1]]){
   const C=at(b,e),D=at(a,e),A1=at(a,o),B1=at(b,o),k=shade(t,c*(.95+.07*((j*7)%3)/2));
   quad(f.pt(...A1,z),f.pt(...B1,z),f.pt(...C,z),f.pt(...D,z),13,k);quad(f.pt(...D,z),f.pt(...C,z),f.pt(...C,0),f.pt(...D,0),13,shade(t,1.08));
   quad(f.pt(...A1,0),f.pt(...B1,0),f.pt(...B1,z),f.pt(...A1,z),13,shade(t,.6))
  }
 }
 for(const s of [-1,1]){
  f.box(q.x+s*(w+.08),q.foot-.4,.16,spring-q.foot+.4,-.34,.41,shade(t,.94));f.box(q.x+s*(w+.26),q.foot-.4,.2,spring-q.foot+.4,0,.13,t);
  f.box(q.x+s*(w+.19),q.foot-.4,.46,.95,0,.2,shade(t,.92));f.box(q.x+s*(w+.19),spring-.14,.44,.2,0,.19,shade(t,1.05))
 }
 if(round)f.box(q.x,q.top-.12,.3,.52,0,.2,shade(t,1.05))
}
// The part of an outline inside the rectangle |x|<a, |y|<b.
function rescoClip(l,a,b){
 for(const [k,s,m] of [[0,1,a],[0,-1,a],[1,1,b],[1,-1,b]]){
  const out=[];
  l.forEach((p,i)=>{
   const q=l[(i+1)%l.length],d=m-s*p[k],e=m-s*q[k];if(d>=0)out.push(p);
   if(d>=0!==e>=0){const t=d/(d-e);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
  });
  l=out
 }
 return l
}
// Triangles that fill a set of outlines, holes included.
function rescoFill(rings,put){
 const cuts=[...new Set(rings.flat().map(p=>p[1]))].sort((a,b)=>a-b),edges=rings.flatMap(l=>l.map((p,i)=>[p,l[(i+1)%l.length]])).filter(([p,q])=>p[1]!==q[1]);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],m=(a+b)/2;if(b-a<.001)continue;
  const at=([p,q],v)=>p[0]+(q[0]-p[0])*(v-p[1])/(q[1]-p[1]),on=edges.filter(([p,q])=>p[1]>m!==q[1]>m).sort((e,f)=>at(e,m)-at(f,m));
  for(let j=1;j<on.length;j+=2){const l=on[j-1],r=on[j];if(at(r,m)-at(l,m)<.01)continue;for(const [e,v] of [[l,a],[r,a],[r,b],[r,b],[l,b],[l,a]])put(at(e,v),v)}
 }
}
// The aerial survey describes rectangular wings. Their ends can stop short of
// a skewed corner or one another. Close just those gaps with recessed lead,
// never the courts or the roof slopes themselves.
function rescoFlashing(rings,list,F,Y){
 const spans=list.map(w=>{
  const a=w.hl-.035,b=w.hw-.035;
  return {w,edges:[[0,1,a],[0,-1,a],[1,1,b],[1,-1,b]]}
 });
 // Subtract one rectangle from a convex patch. Each cut releases a strip
 // outside the rectangle. Only the remaining patch needs the following cut.
 function outside(poly,{w,edges}){
  const st=poly.map(p=>w.st(...p));
  if(edges.some(([i,s,l])=>st.every(p=>s*p[i]>=l)))return [poly];
  const strips=[];
  for(const [i,s,l] of edges){
   const out=[],rest=[];
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],u=l-s*w.st(...a)[i],v=l-s*w.st(...b)[i];
    (u<0?out:rest).push(a);
    if((u<0)!==(v<0)){
     const p=[blend(a[0],b[0],u/(u-v)),blend(a[1],b[1],u/(u-v))];
     out.push(p);rest.push(p)
    }
   }
   if(out.length>=3)strips.push(out);
   poly=rest;if(poly.length<3)break
  }
  return strips
 }
 const point=([u,v])=>{
  // Lie flat at the eave of the nearest range, and step down to a lower neighbor.
  // It never climbs above the walls, which stop at the same eave.
  let h=Infinity,near=Infinity;const far=list.map(w=>{const [s,t]=w.st(u,v),d=Math.max(0,Math.abs(s)-w.hl,Math.abs(t)-w.hw);near=Math.min(near,d);return d});
  list.forEach((w,i)=>{h=Math.min(h,w.e+(far[i]-near)*3)});
  const [x,z]=F.at(u,v);return [x,Y+h-.09,z]
 };
 const tri=[];
 rescoFill(rings.map(l=>l.map(F.local)),(u,v)=>{
  tri.push([u,v]);if(tri.length!==3)return;
  let patches=[tri.splice(0)];
  for(const w of spans){
   patches=patches.flatMap(q=>outside(q,w));if(!patches.length)return
  }
  // Small pieces, because the height bends between two ranges.
  const fine=q=>{const l=q.map((p,i)=>dist(p,q[(i+1)%3])),i=l.indexOf(Math.max(...l));if(l[i]<1.6)return [q];const a=q[i],b=q[(i+1)%3],c=q[(i+2)%3],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return [...fine([a,m,c]),...fine([m,b,c])]};
  for(const poly of patches.flatMap(q=>q.slice(2).flatMap((_,j)=>fine([q[0],q[j+1],q[j+2]])))){
   const p=poly.map(point);
   for(let j=2;j<p.length;j++)for(const q of [p[0],p[j-1],p[j]])vertex(q,0,0,13,rescoTints.lead)
  }
 })
}
// One range: slopes, dormers, cross gables, chimneys, and the parts of its walls that rise
// above a lower neighbor.
function rescoRange(w,ctx,{parapet}){
 const {S,list,F,Y,K,within,trim,classic,key}=ctx,{hl,hw,e,r,kind,uv}=w;
 const roofName=S.roofs?.[w.id]||(w.mark.includes('m')?key==='tc'?'silver':'brownmetal':S.roof),R=rescoSlates[roofName];
 const P=(s,t,h)=>K.P(...uv(s,t),h),tile=(a,b,c,d,M,x,y)=>quad(a,b,c,d,M[0],M[1],x/M[2],y/M[2]);
 const mid=uv(0,0),stony=!!S.stony?.(...mid),plain=!classic||stony;
 const side=k=>K.frame(uv(-hl,k*hw),uv(hl,k*hw),uv(0,k*(hw+9))),ends=k=>K.frame(uv(k*hl,-hw),uv(k*hl,hw),uv(k*(hl+9),0));
 if(kind==='f'){
  // The measured rectangle, kept inside the walls on the map.
  for(const q of buildings)if(!q.min&&q.campus&&rescoKeys[q.name]===key){
   const rings=[q.p,...q.holes||[]].map(l=>rescoClip(l.map(F.local).map(p=>w.st(...p)),hl,hw)).filter(l=>l.length>2);
   if(rings.length)roof(rings.map(l=>l.map(p=>F.at(...uv(...p)))),Y+e,13,shade(rescoTints.lead,1.08))
  }
 }else{
  const prof=w.knee?[[0,r],[w.knee,w.high],[hw+.32,e-.32*(w.high-e)/(hw-w.knee)]]:[[0,r],[hw+.32,e-.32*(r-e)/hw]],n=Math.max(1,Math.ceil(hl*2/8));
  const pull=kind==='h'?t=>Math.min(hl-.2,hw*(1-Math.abs(t)/hw)):()=>0;
  // Where a range reaches past the walls on the map, its slopes stop at the walls.
  const stray=kind==='g'&&!!w.stray,homes=stray?buildings.filter(q=>!q.min&&q.campus&&rescoKeys[q.name]===key):[];
  for(const k of [-1,1])for(let i=1;i<prof.length;i++){
   if(stray){
    const [a,ha]=prof[i-1],[b,hb]=prof[i],m=(a+b)/2;
    for(const q of homes){
     const rings=[q.p,...q.holes||[]].map(l=>rescoClip(l.map(F.local).map(p=>{const [s,t]=w.st(...p);return [s,k*t-m]}),hl,(b-a)/2)).filter(l=>l.length>2);
     if(rings.length)rescoFill(rings,(s,t)=>{const y=ha+(hb-ha)*(t+(b-a)/2)/(b-a);vertex(P(s,k*(t+m),y),s/R[2],t/R[2],R[0],R[1])})
    }
    continue
   }
   const [a,ha]=prof[i-1],[b,hb]=prof[i],x=(t,j)=>{const l=hl-pull(t);return -l+2*l*j/n};
   for(let j=0;j<n;j++)tile(P(x(b,j),k*b,hb),P(x(b,j+1),k*b,hb),P(x(a,j+1),k*a,ha),P(x(a,j),k*a,ha),R,2*hl/n,Math.hypot(b-a,ha-hb))
  }
  if(kind==='h'){const p=(r-e)/hw;for(const k of [-1,1])tile(P(k*(hl+.32),-hw-.32,e-.32*p),P(k*(hl+.32),hw+.32,e-.32*p),P(k*(hl-pull(0)),0,r),P(k*(hl-pull(0)),0,r),R,2*hw,Math.hypot(hw,r-e))}
  // Ridge tiles.
  const l=hl-pull(0),bits=stray?Math.ceil(2*l/.8):1,over=j=>{const p=F.at(...uv(-l+2*l*(j+.5)/bits,0));return homes.some(q=>inside(p,q.p)&&!(q.holes||[]).some(h=>inside(p,h)))};
  for(let j=0;j<bits;j++)if(!stray||over(j)){
   const a=-l+2*l*j/bits,b=-l+2*l*(j+1)/bits;
   for(const k of [-1,1])quad(P(a,k*.2,r-.1),P(b,k*.2,r-.1),P(b,0,r+.08),P(a,0,r+.08),13,shade(R[1],R[0]===13?1:.42))
  }
 }
 // Inner ends and sides that show above the next roof.
 const M=rescoWalls[rescoSkin(key,...mid,true)],rows=[[side(1),2*hl,0],[side(-1),2*hl,0],[ends(1),2*hw,1],[ends(-1),2*hw,1]];
 for(const [f,L,end] of rows){
  const N=Math.max(2,Math.ceil(L/.8));let run=null;const runs=[];
  for(let j=0;j<=N;j++){
   const x=(j+.5)/N*L,p=f.at(Math.min(x,L),.55),near=j<N&&within(...p)?rescoSurface(list,...p,w):null,top=end&&kind==='g'?w.rise(x-hw):e;
   const open=near!==null&&near<top-.3;
   if(open){if(!run)runs.push(run={a:j/N*L,b:0,low:near,top:0});run.b=(j+1)/N*L;run.low=Math.min(run.low,near);run.top=Math.max(run.top,top)}else run=null
  }
  for(const q of runs){
   if(q.b-q.a<.5)continue;
   const base=Math.max(0,q.low-.6);
   if(end&&kind==='g'){
    const xs=[q.a,q.b,hw,hw-w.knee,hw+w.knee].filter(x=>x>=q.a&&x<=q.b).sort((a,b)=>a-b),line=xs.map(x=>[x,Math.max(base,w.rise(x-hw))]);
    rescoWall(f,q.a,q.b,base,line,[],[],M);K.coping(f,line.map(([x,h])=>[x,h+.3]),.28,trim,{z:.1,back:.4});
    for(let j=1;j<line.length;j++)f.poly([line[j-1],line[j],[line[j][0],line[j][1]+.3],[line[j-1][0],line[j-1][1]+.3]],0,...M)
   }else{
    const holes=[],l=q.b-q.a;
    if(w.mark==='D')for(const u of rescoHallLights){const a=f.at(0)[0],x=(u-a)/(f.at(1)[0]-a);if(x>q.a+1&&x<q.b-1)holes.push({x,h:5.55,w:1.7,v:3.5,k:.5,classic:true,cols:4,rows:7})}
    else for(let h=q.low+1.1;h+1.5<e;h+=3.4)if(l>3){const n=Math.max(1,Math.round(l/4.2));for(let i=0;i<n;i++)holes.push(plain?{x:q.a+(i+.5)*l/n,h,w:1.3,v:1.5,n:2}:{x:q.a+(i+.5)*l/n,h,w:1.1,v:1.6,classic:true})}
    rescoWall(f,q.a,q.b,base,[[q.a,e],[q.b,e]],holes,[],M,z=>rescoWindow(f,z,trim,z.classic));
    if(kind==='f')parapet(f,q.a,q.b,e,w,M,trim)
   }
  }
 }
 if(kind==='f'){for(const c of w.stacks)stack(c,e-.3,e+3.4);return}
 // Dormers and cross gables stand where no other roof covers the spot.
 const pitch=w.knee?(w.high-e)/(hw-w.knee):(r-e)/hw;
 const free=(k,s)=>{const [u,v]=uv(s,k*(hw-1.1));return rescoSurface(list,u,v,w)<e+.4};
 for(const k of [1,-1]){
  const f=side(k),list1=k>0?w.P:w.M,spots=list1.map(p=>Array.isArray(p)?p:[p,0]);
  if(w.gap){const n=Math.floor((2*hl-2.4)/w.gap);for(let i=0;i<=n;i++)spots.push([-hl+(2*hl-n*w.gap)/2+i*w.gap,0])}
  for(const [s,wide] of spots){
   if(Math.abs(s)>hl-1||!free(k,s))continue;
   const x=s+hl;
   if(wide){
    // A stone gable that rises straight from the wall below.
    const g=(wide/2)*1.12,c=uv(s,k*(hw+2.5)),W=rescoWalls[rescoSkin(key,...uv(s,k*hw),rescoCourt(S,...c))];
    K.dormer(f,x,e-.45,{w:wide,v:.75,rise:g,z:.06,deep:Math.min(hw,g/pitch+.6),M:W,over:.1,win:{n:3,wide_:.42,h:e+.05,v:Math.min(1.6,g*.62)}});
    f.box(x,e+.3+g-.1,.24,.5,-.1,.3,trim)
   }else if(plain){
    const z=-.75;K.dormer(f,x,e-z*pitch-.15,{w:1.75,v:1.15,rise:1.3,z,deep:2.2,M:[13,trim],cheek:R,over:.12,win:{n:2,wide_:.66,v:.95}})
   }else if(S.round){
    // White dormer with a curved head.
    const z=-.7;K.dormer(f,x,e-z*pitch-.1,{w:1.5,v:1.75,rise:.28,z,deep:1.7,M:[13,trim],cheek:R,over:.1,win:{wide_:.64,k:.3,v:1.5}})
   }else{const z=-.7;K.dormer(f,x,e-z*pitch-.1,{w:1.5,v:1.6,rise:.62,z,deep:1.7,M:[13,trim],cheek:R,over:.12,win:{wide_:.62}})}
  }
 }
 for(const c of w.stacks)stack(c,rescoSurface(list,...c)-1.6,Math.max(r+2.6,rescoSurface(list,...c)+2.8));
 // Stacks run along the ridge they stand on.
 function stack([u,v],h0,h1){
  const M1=rescoWalls[S.stack||(rescoSkin(key,u,v,true))],turned=Math.abs(Math.sin(w.a))>.7;
  if(!plain||key==='je'||key==='gh')K.chimney(u,v,h0,h1,turned?1.05:2.1,turned?2.1:1.05,{M:M1,cap:trim,pots:3});
  // A stone base with a row of tall separate shafts.
  else clusteredStack(K.P,K.B,u,v,h0,h1,turned,M1,shade(trim,.92))
 }
}
