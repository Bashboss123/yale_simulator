function canvas(n,h=n){let c=document.createElement('canvas');c.width=n;c.height=h;return c}
function path(c,p){c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])}
function fill(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
function tile(n){
 let a=canvas(512),c=a.getContext('2d'),f=(...args)=>fill(c,...args);
 let stone=n==0||n==5||n==6||n==7;
 f(stone?'#8b8172':'#704c40',0,0,512,512);
 // One tile is one window bay and one story. Recesses, glass and trim
 // share the material atlas with the masonry so they cost no extra draws.
 const brick=n===1;
 if(stone||brick){
  const courses=brick?48:16,dy=512/courses;
  f(brick?'#997667':'#786e61',0,0,512,512);
  for(let j=0;j<courses;j++){
   const w=brick?32:j%5===0?128:64;
   for(let i=-1;i<512/w;i++){
    let x=w*i+(j%2)*w/2,y=j*dy,b=rand()-.5,v=rand()-.5;
    const col=brick?[142+42*b,75+29*b+13*v,56+19*b+10*v]:[166+36*b+13*v,155+35*b+6*v,137+34*b-11*v];
    f('rgb('+col.join(',')+')',x,y,w-1.35,dy-1.4);
    f('#fff2cc37',x,y,w-1.5,brick?1:2);
    f('#271b1624',x,y+dy-2.6,w-1.5,1.3)
   }
  }
 }
 function polygon(color,pts){c.fillStyle=color;c.beginPath();path(c,pts);c.closePath();c.fill()}
 function arch(x,y,w,h,col,arc){c.fillStyle=col;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+arc);c.quadraticCurveTo(x,y+arc*.48,x+w/2,y);c.quadraticCurveTo(x+w,y+arc*.48,x+w,y+arc);c.lineTo(x+w,y+h);c.closePath();c.fill()}
 if(n===0||brick||n===6){
  const ww=n===6?338:brick?172:264,y=n===6?30:brick?89:67,h=n===6?438:brick?310:334,x=(512-ww)/2,arc=brick?0:ww*.49;
  const trim=brick?'#eadbbd':'#d5c6ac';
  arch(x-24,y-27,ww+59,h+68,'#382e2487',arc);
  arch(x-23,y-24,ww+46,h+42,trim,arc);
  arch(x-15,y-15,ww+30,h+29,'#93826c',arc);
  arch(x-11,y-11,ww+22,h+22,'#b6aa96',arc);
  arch(x,y,ww,h,'#20333c',arc);
  c.save();c.clip();
  const grad=c.createLinearGradient(0,y,0,y+h);
  for(let [t,col] of [[0,'#132132'],[.32,'#526e80'],[.62,'#78929c'],[.74,'#344c4f'],[1,'#1f3439']])grad.addColorStop(t,col);
  c.fillStyle=grad;c.fillRect(x,y,ww,h);
  polygon('#f2f6e417',[[x,y+h*.71],[x+ww,y+h*.07],[x+ww,y+h*.32],[x,y+h*.88]]);
  const lights=brick?3:n===6?4:3,pitch=ww/lights;
  for(let j=0;j<lights;j++){
   const a=x+j*pitch;
   f(j%2?'#223b4526':'#e7be8611',a,y,pitch,h);
   if(!brick){
    // Fine lead cames behind the larger stone mullions.
    c.lineWidth=2.8;c.strokeStyle='#192730b8';c.beginPath();
    for(let k=-12;k<12;k++)for(let sign of [-1,1]){
     c.moveTo(x+k*pitch/3,y);c.lineTo(x+k*pitch/3+sign*h*.49,y+h)
    }
    c.stroke();break
   }
  }
  if(brick){
   for(let j=1;j<6;j++)f('#e5d8bf',x,y+h*j/6-2,ww,j===3?10:4);
   for(let j=1;j<3;j++)f('#e5d8bf',x+pitch*j-2,y,4,h);
   f('#15273399',x,y+h*.5+8,ww,7)
  }else{
   const spring=y+arc;
   for(let i=0;i<lights;i++){
    let u=x+pitch*(i+.5);
    c.lineWidth=8;c.strokeStyle=trim;c.beginPath();
    c.moveTo(u-pitch/2,spring+18);c.quadraticCurveTo(u-pitch*.49,spring-14,u,spring-36);
    c.quadraticCurveTo(u+pitch*.49,spring-14,u+pitch/2,spring+18);c.stroke()
   }
   for(let i=1;i<lights;i++){
    const u=x+i*pitch;
    f('#453c36',u-7,spring+6,18,h);f(trim,u-7,spring+6,10,h);
    f('#b6a58e',u+3,spring+6,6,h)
   }
   dot(c,256,y+arc*.44,arc*.178,trim);dot(c,256,y+arc*.44,arc*.125,'#2d4652');
   for(let i=1;i<=2;i++){
    let v=spring+(h-arc)*i/3;
    f('#392c2759',x,v,ww,15);f(i===2?trim:'#263b42',x,v,ww,i===2?10:4)
   }
  }
  f('#06101b65',x,y,ww,14);f('#06101b65',x,y,9,h);c.restore();
  if(brick){
   // A splayed brick lintel with a limestone keystone and sash sill.
   const r=ww/2+20;
   for(let k=-5;k<=5;k++){
    const mk=(t,v)=>[256+t*(r+v*17)/5.5,y-14-v*30];
    polygon(k===0?trim:k%2?'#a34e39':'#b56c4d',[mk(k-.45,0),mk(k+.45,0),mk(k+.45,1),mk(k-.45,1)])
   }
   f('#4a302b62',x-20,y-14,ww+40,7)
  }
  f('#42372f80',x-28,y+h+18,ww+63,19);f('#af9e84',x-30,y+h+10,ww+60,17);f(trim,x-33,y+h+6,ww+66,11)
 }
 if(n===0||n===7){
  f('#64584c',0,476,512,18);f('#d5c8ae',0,468,512,11);f('#bdad94',0,464,512,4);
  f('#c5b69e',0,0,23,512);f('#706557',23,0,8,512)
 }
 if(n===2){f('#454752',0,0,512,512);for(let j=0;j<32;j++)for(let i=-1;i<16;i++){let v=67+rand()*20;f('rgb('+v+','+(v+5)+','+(v+12)+')',i*32+j%2*16,j*16,31,14)}}
 if(n===3){
  const g=c.createLinearGradient(0,0,0,512);
  for(let [p,col] of [[0,'#23323f'],[.3,'#81a2ae'],[.66,'#526c75'],[1,'#283842']])g.addColorStop(p,col);
  c.fillStyle=g;c.fillRect(0,0,512,512);
  for(let j=0;j<4;j++){
   const x=128*j;
   f(j%2?'#e6bd8314':'#17243527',x,0,128,428);
   f('#1c3039',x,0,11,512);f('#afa798',x,0,5,512);
   if(j!==1)f('#ffe2ba98',x+32,119,77,5)
  }
  f('#2b393f',0,311,512,9);f('#1b2a34',0,414,512,98);
  f('#b9b4a7',0,424,512,13);f('#716f6c',0,437,512,39);f('#d4cdbb',0,476,512,9)
 }
 if(n===4){f('#fff0c9',0,0,512,512);for(let j=0;j<160;j++){dot(c,rand()*512,rand()*512,rand()*110,'#a27d5211')}for(let i=0;i<4;i++){c.fillStyle=['#7c7974','#9a988e','#e2decc','#cecabf'][i];c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(462,50);c.lineTo(50,50);c.fill();c.translate(512,0);c.rotate(PI/2)}}
 if(n===8){
 dot(c,256,256,256,'#d2bf92');dot(c,256,256,238,'#2c5050');dot(c,256,256,217,'#547e72');
 c.translate(256,256);
 for(let i=0;i<60;i++){c.rotate(PI/30);let l=i%5?13:49;f('#f4d695',-4,-215,i%5?6:12,l)}
 c.resetTransform()
 }
 if(n===12){f('#fff',0,0,512,512);c.fillStyle='#0a2960';c.font='bold 418px Georgia';c.textAlign='center';c.fillText('Y',256,398)}
 if(n===13){f('#fff',0,0,512,512)}
 // Seamless, multiscale mineral grain. Layer 14 is sampled at two
 // scales by lawns, masonry and roads and stretched on tree trunks.
 if(n===14){
  f('#83827f',0,0,512,512);
  let state=3527;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(const [size,gain] of [[8,.19],[23,.165],[63,.2],[173,.17]]){
   const detail=canvas(size),ctx=detail.getContext('2d'),im=ctx.getImageData(0,0,size,size);
   for(let i=0;i<im.data.length;i+=4){
    const value=79+random()*103;
    im.data[i]=value+1;im.data[i+1]=value;im.data[i+2]=value-2;im.data[i+3]=255
   }
   ctx.putImageData(im,0,0);c.globalAlpha=gain;
   // Tile before upscaling to filter through opposite borders.
   const pad=canvas(size+2),q=pad.getContext('2d');
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)q.drawImage(detail,1+i*size,1+j*size);
   c.drawImage(pad,1,1,size,size,0,0,512,512)
  }
  c.globalAlpha=1
 }
 let img=c.getImageData(0,0,512,512),px=img.data;
 for(let i=0;i<px.length;i+=4){let v=(rand()-.5)*(n===13?0:n===14?68:19);for(let j=0;j<3;j++)px[i+j]+=v}
 c.putImageData(img,0,0);return a
}
function land(){
 let a=canvas(2048),c=a.getContext('2d'),s=a.width/N;
 c.scale(s,s);c.translate(R,R);
 // Ground patterns use a separate seed. Daylight and aerial mode changes
 // keep the same tufts and stone joints, and leave the walker RNG untouched.
 let groundSeed=78911;
 const next=()=>((groundSeed=Math.imul(1664525,groundSeed)+1013904223>>>0)/4294967296);
 function repeat(n,paint){
  const swatch=canvas(n),brush=swatch.getContext('2d');paint(brush,n);
  return c.createPattern(swatch,'repeat')
 }
 const turf=repeat(384,(b,n)=>{
  fill(b,'#819956',0,0,n,n);
  for(let j=0;j<2400;j++){
   const x=next()*n,y=next()*n,r=j<124?9+next()*37:1+next()*3;
   const shade=next()<.52?'#dfcb7516':'#37583d16';
   // Mirror over the repeat seams to keep the canopy clearings continuous.
   for(let u=x>n-r?x-n:x;u<n+r;u+=n)
    for(let v=y>n-r?y-n:y;v<n+r;v+=n)dot(b,u,v,r,shade)
  }
  // Subtle diagonal mowing passes fade into the lawn at street level.
  b.lineWidth=7;b.strokeStyle='#c8d18c13';b.beginPath();
  for(let i=-n;i<n;i+=16){b.moveTo(i,0);b.lineTo(i+n,n)}
  b.stroke()
 });
 const paving=repeat(96,(b,n)=>{
  fill(b,'#b3ab9c',0,0,n,n);
  for(let y=0;y<n;y+=4)for(let i=-1;i<12;i++){
   const x=i*8+(y%8?4:0),v=next()*13;
   fill(b,'rgb('+(197+v)+','+(188+v)+','+(170+v)+')',x,y,7.55,3.58)
  }
 });
 fill(c,turf,-R,-R,N,N);
 const surface={parking:'#97938b',paved:paving,wood:'#567949',pitch:'#76a05b',cemetery:'#758e5a'};
 for(let o of parks){
  c.beginPath();path(c,o.p);c.closePath();for(let hole of o.holes||[]){path(c,hole);c.closePath()}
  c.fillStyle=o.water?'#538493':surface[o.kind]||turf;c.fill('evenodd');
  if(!o.water&&!surface[o.kind]){c.fillStyle='#abcf6024';c.fill('evenodd')}
 }
 c.lineJoin='round';c.lineCap='round';
 function road(o,col,w){if(o.court)return;c.beginPath();path(c,o.p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 for(let o of lines)road(o,o.w>5?paving:'#736e546e',o.w+(o.w>5?6:1.55));
 for(let o of lines)if(o.w>5)road(o,'#b7ac98',o.w+1.12);
 for(let o of lines)road(o,o.w>5?'#626768':o.w>4?'#989486':'#d9cab2',o.w);
 c.setLineDash([5,4]);for(let o of lines)if(o.w>9)road(o,'#e3ce92',.65);c.setLineDash([]);
 function crossings(){
  for(let {p,dx,dz,w} of crosswalks){
   c.save();c.translate(...p);c.rotate(Math.atan2(dz,dx));
   for(let i=-w/2+.5;i<w/2;i+=1.6)fill(c,'#e8e4cf',i,-1.65,.85,3.3);
   c.restore()
  }
 }
 crossings();
 function quads(){if(campusActive){c.save();c.translate(...campusOrigin);quadSurfaces(c,false);davenportPlan(c,false);c.restore();paintCourts(c)}}
 quads()
 const small=mapPrint(a,960);
 mapBase=small;mapSheet=mapPrint(a,2048);
 if(Object.keys(imagery).length){c.globalAlpha=(live?.82:.5)*air;for(let k in imagery)c.drawImage(imagery[k],(+k[5]-1.5)*1200,(+k[6]-1.5)*1200,1200,1200);c.globalAlpha=1;
 for(let o of lines)road(o,o.w>5?'#767774':o.w>4?'#a5a297':'#cfbea2',o.w*.92);
 c.setLineDash([5,4]);for(let o of lines)if(o.w>9)road(o,'#e3ce92',.64);c.setLineDash([]);crossings();quads()}
 // Shadows are drawn solid on their own sheet, then laid over once at the
 // right strength. One path holding every wall took seconds to assemble.
 const shade=canvas(2048),s2=shade.getContext('2d');s2.scale(s,s);s2.translate(R,R);s2.fillStyle='#12283a';
 for(let b of buildings){
 s2.beginPath();
 let p=b.p,dx=-b.h*.52,dz=-b.h*.37;for(let i=0;i<p.length;i++){let q=p[i],v=p[(i+1)%p.length];let ring=[q,v,[v[0]+dx,v[1]+dz],[q[0]+dx,q[1]+dz]];if((v[0]-q[0])*dz-(v[1]-q[1])*dx<0)ring.reverse();path(s2,ring);s2.closePath()}
 s2.fill()
 }
 c.globalAlpha=105/255;c.drawImage(shade,-R,-R,N,N);c.globalAlpha=1;
 // Bake a soft-edged canopy and trunk contact shadow once. A single
 // cached stamp per tree also avoids 9,000 fresh ellipse paths per map.
 const shadow=canvas(96),brush=shadow.getContext('2d');
 function penumbra(x,y,w,h,angle,opacity){
  brush.save();brush.translate(x,y);brush.rotate(angle);brush.scale(w,h);
  const g=brush.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(17,38,31,'+opacity+')');
  g.addColorStop(.68,'rgba(23,48,40,'+opacity*.58+')');
  g.addColorStop(1,'rgba(29,51,47,0)');
  fill(brush,g,-1,-1,2,2);brush.restore()
 }
 penumbra(41,43,43,26,.55,.32);
 for(let i=0;i<9;i++)penumbra(40+24*Math.cos(i*2.4),43+16*Math.sin(i*2.4),13+i%4,11,.51,.072);
 penumbra(62,57,22,4,.61,.18);
 penumbra(72,64,14,11,0,.46);
 for(let [x,z,h] of trees)c.drawImage(shadow,x-.9*h,z-.8*h,1.2*h,1.2*h)
 return a
}

// A seamless, seed-stable swatch of cut blades, in a dedicated atlas layer.
function lawnPixels(){
 const c=canvas(512).getContext('2d');
 let state=573;
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 fill(c,'#576d37',0,0,512,512);
 for(const shade of ['#344922','#425329','#677936','#829746','#adad56','#748837']){
  c.strokeStyle=shade;c.lineWidth=1.4;c.beginPath();
  for(let i=0;i<6200;i++){
   const x=random()*512,y=random()*512,d=random()*6.283,r=2+random()*8;
   const dx=r*Math.cos(d),dy=r*Math.sin(d);
   for(let u=x>502?x-512:x;u<522;u+=512)for(let v=y>502?y-512:y;v<522;v+=512){
    c.moveTo(u,v);c.quadraticCurveTo(u+.48*dx+.16*dy,v+.48*dy-.16*dx,u+dx,v+dy)
   }
  }
  c.stroke()
 }
 return c.getImageData(0,0,512,512).data
}
// Shrink the painted ground to a map and add the building footprints.
function mapPrint(ground,n){
 const small=canvas(n),ctx=small.getContext('2d');ctx.drawImage(ground,0,0,n,n);
 ctx.scale(n/N,n/N);ctx.translate(R,R);
 for(let b of buildings){ctx.beginPath();path(ctx,b.p);for(let p of b.holes||[])path(ctx,p);ctx.fillStyle='#443f3c';ctx.fill('evenodd')}
 for(const g of collegeTunnels){
  ctx.beginPath();path(ctx,[g.front,g.end]);ctx.lineWidth=2*g.w;ctx.strokeStyle='#ecdbb0';ctx.stroke()
 }
 return small
}
