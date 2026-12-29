// A single repeat is one bay. wall() assigns v=0 to the top.
// Alpha tags glass for the reflection shader. No random state is shared with the world.
function facadePixels(n){
 const out=new Uint8ClampedArray(512*512*4);
 const {floor,abs,min,max,sqrt,sin,cos}=Math;
 const hash=(x,y)=>{
  let k=Math.imul(x+381,1597334677)^Math.imul(y+41,3812015801)^Math.imul(n,2654435761);
  k=Math.imul(k^(k>>>16),2246822519);
  return ((k^(k>>>13))>>>0)/4294967296-.5
 };
 const put=(x,y,c,v=0,a=255)=>{
  const k=(y*512+x)*4;
  out[k]=c[0]+v;out[k+1]=c[1]+v;out[k+2]=c[2]+v;out[k+3]=a
 };
 const rect=(l,t,w,h,c,v=0)=>{
  for(let y=max(0,t);y<min(512,t+h);y++)
   for(let x=max(0,l);x<min(512,l+w);x++)put(x,y,c,v)
 };
 const edge=(l,t,w,h,c,d=2)=>{
  rect(l,t,w,h,c);
  rect(l,t,w,d,c,30);rect(l,t,d,h,c,13);
  rect(l,t+h-d,w,d,c,-41);rect(l+w-d,t,d,h,c,-27)
 };
 const shadow=(l,t,w,h,d)=>{
  for(let y=max(0,t);y<min(512,t+h+d);y++)for(let x=max(0,l);x<min(512,l+w+d);x++){
   const k=(y*512+x)*4;
   const f=.58+.42*max(0,x-l-w,y-t-h)/d;
   out[k]*=f;out[k+1]*=f;out[k+2]*=f
  }
 };
 const sand=[203,188,160],lime=[206,200,181],nearBlack=[31,32,32],bronze=[64,67,64],steel=[99,111,113],ivory=[228,218,196];
 // Periodic low-frequency staining, fine-grained weathering and individual block tones.
 const gothic=n===25,tudor=n===31,stone=gothic||tudor,domestic=n===30;
 const courses=n===36||n===40?52:n===37?26:stone?16:domestic?32:n===29?4:48;
 const wallTone=n===36||n===40?[151,69,51]:n===37?[172,158,133]:gothic?[154,144,125]:tudor?[186,155,116]:domestic?[192,193,180]:n===29?[172,167,155]:n===26?[145,64,47]:n===27?[128,83,65]:[144,78,58];
 const mortar=n===36||n===40?[173,151,126]:stone?[95,87,75]:[128,113,97];
 const stains=new Float32Array(512);
 for(let x=0;x<512;x++)stains[x]=sin(x*.03681554)*3+cos(x*.09817477)*2+hash(x,0)*3;
 for(let y=0;y<512;y++){
  const row=floor(y*courses/512),sy=y-Math.ceil(row*512/courses),rh=Math.ceil((row+1)*512/courses)-Math.ceil(row*512/courses);
  const count=stone?[6,8,5,7][row%4]:domestic?1:n===29?2:row%6===0?28:16;
  const offset=(row%2)*.5;
  for(let x=0;x<512;x++){
   const u=x*count/512+offset,id=floor(u)%count,sx=(u-floor(u))*512/count;
   const variation=hash(id,row+31),fleck=hash(x>>2,y>>2),grain=hash(x,y);
   let v=stains[x]+fleck*6+grain*21+hash(x>>4,y>>4)*3;
   if(n===37){
    // Cast rubble concrete. Irregular coarse aggregate in the cement face.
    let near=2,tone=0;
    const u=x/16,w=y/16;
    for(let j=floor(w)-1;j<=floor(w)+1;j++)for(let i=floor(u)-1;i<=floor(u)+1;i++){
     const dx=abs(u-i-.5-hash(i&31,j&31)*.83),dy=abs(w-j-.5-hash(j&31,i&31)*.83);
     const d=max(dx,dy,.74*(dx+dy));
     if(d<near){tone=hash((i&31)+101,j&31);near=d}
    }
    put(x,y,wallTone,v+grain*24+(near<.37+tone*.35?tone*76-11:5));continue
   }
   if(domestic){
    put(x,y,wallTone,v*.46+variation*7+min(7,sy*4-16)-(sy===15?36:0));continue
   }
   if(n===29){
    const rx=(x%128)-27,ry=(y%128)-28;
    put(x,y,wallTone,v+(rx*rx+ry*ry<9?-51:0)+(sy<2||sx<2?-29:0)+variation*13);continue
   }
   const joint=min(sx,sy)+grain*.87+fleck*.45;
   if(joint<1.18)put(x,y,mortar,v*.65-(joint<.5?15:0));
   else{
    v+=variation*(stone?43:37)+(joint<2.2?21:sy===rh-1?-15:0);
    if(n===36||n===40){
     const kiln=hash(id+3,row+97);
     put(x,y,kiln<-.34?[106,57,51]:kiln>.32?[171,81,53]:wallTone,v*.78)
    }else put(x,y,wallTone,v);
    out[(y*512+x)*4+2]+=hash(id,row+73)*(stone?21:16)
   }
  }
 }
 // Layered sky and treeline reflection with dark recesses along top and jambs.
 function glass(x,y,u,v,pane){
  const horizon=.64+.052*sin(x*.037)+.023*cos(x*.11)+.035*hash(x>>2,y>>3);
  const light=46*(1-abs(v-.54)*1.72)+pane*25+hash(x,y)*5;
  const glint=u+.9*v,shine=(glint>.92&&glint<1.07?12:0)+(glint>1.105&&glint<1.14?6:0);
  const ao=32*max(0,1-min(u,1-u,v)*12);
  if(n===28){put(x,y,[34,52,66],pane*7+hash(x>>3,y>>3)*2-ao*.4,202);return}
  const base=v<horizon?[33,53,68]:[18,34,33];
  put(x,y,base,light+shine-ao-(v>horizon?14:0),202)
 }
 function panes(l,t,w,h,nx,ny,bar,c){
  rect(l,t,w,h,nearBlack);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x0=l+floor(w*i/nx),y0=t+floor(h*j/ny),a=floor(w*(i+1)/nx)-x0,b=floor(h*(j+1)/ny)-y0;
   const tone=hash(i+1,j+3);
   edge(x0,y0,a,b,c,1);
   for(let y=y0+bar+1;y<y0+b-1;y++)for(let x=x0+bar+1;x<x0+a-1;x++){
    glass(x,y,(x-l)/w,(y-t)/h,tone);
    if(x<x0+bar+4||y<y0+bar+5){
     const k=(512*y+x)*4;out[k]*=.58;out[k+1]*=.58;out[k+2]*=.58
    }
   }
  }
 }
 function sill(x,y,w,c){
  shadow(x-3,y,w+6,21,13);edge(x+6,y+7,w-12,15,c,3);edge(x,y,w,11,c)
 }
 if(n===36){
  // Pale limestone hood mould, paired metal casements and divided fanlights.
  shadow(108,81,296,342,15);
  for(let x=107;x<=405;x+=12){
   const a=abs(x-256)/149;
   edge(x,78+floor(a*a*19),12,24,lime,1)
  }
  edge(116,99,280,314,lime,5);edge(126,108,260,294,[153,140,119],4);
  for(let i=0;i<3;i++){
   const x=135+83*i;
   panes(x,119,76,73,3,3,1,bronze);panes(x,205,76,188,3,7,1,bronze);
   if(i)edge(x-9,111,10,288,lime,2)
  }
  edge(129,192,254,12,lime,3);sill(104,405,304,lime);
  for(let j=0;j<4;j++){
   const y=100+j*79;
   for(const x of [103,396])edge(x,y,14,33,lime,2)
  }
 }else if(n===37){
  shadow(167,60,174,358,14);edge(165,54,172,371,[85,73,60],5);
  panes(175,66,151,346,2,2,7,bronze);sill(156,413,191,[158,145,127]);
 }else if(n===38){
  rect(0,0,512,512,[149,145,136]);rect(0,94,512,275,[36,38,38]);
  rect(0,202,512,12,[67,67,63]);rect(132,170,125,5,[222,208,166]);
  for(let j=0;j<3;j++)edge(0,281+j*34,512,6,steel,1);
  for(let x=0;x<512;x+=64)rect(x,280,4,92,steel);
  edge(0,368,512,143,[159,155,143],5);edge(0,0,43,512,[178,172,158],6)
 }else if(n===39){
  panes(0,0,512,512,7,4,3,[187,191,177]);edge(0,0,8,512,ivory,1);
  edge(0,481,512,31,[119,112,94],3)
 }else if(gothic||tudor){
  const trim=tudor?sand:lime,W=tudor?166:146;
  const profile=u=>tudor?97+20*u*u:41+156*(1-sqrt(max(0,1-.63*u-.37*u*u)));
  shadow(256-W-20,205,2*W+42,218,16);
  for(let x=256-W-27;x<=256+W+27;x++){
   const a=abs(x-256),e=max(0,a-W),head=profile(a/(W+e));
   // Nested voussoirs and a deep splayed reveal.
   for(let y=floor(head)-27;y<416;y++){
    const d=max(a-W,head-y);
    if(d>26)continue;
    if(d>=0){
     const seam=y<head+20?floor((x-256)/(548-y)*32+4)%2:floor(y/39)%2;
     const v=d>24?12:d>20?-27:d>17?16:d>13?-12:d>10?-59:d>3?(x<256?-83:-34):-116;
     put(x,y,trim,v+hash(x,y)*13+seam*6);
    }else put(x,y,nearBlack)
   }
  }
  const count=tudor?4:3,w=tudor?80:92;
  for(let i=0;i<count;i++){
   const cx=256+(i-(count-1)*.5)*w;
   for(let x=cx-w/2;x<cx+w/2;x++){
    const a=abs(x-cx)/(w/2);
    const tip=tudor?118+10*a*a:(i===1?128:170)+61*(1-sqrt(1-a));
    for(let y=floor(tip)-10;y<410;y++){
     const d=min(y-tip,w*.5*(1-a));
     if(d<4){
      put(x,y,trim,d<0?-68:d<2?12:-92);continue
     }
     const u=(x-cx+w/2)/w,v=(y-tip)/(410-tip);
     glass(x,y,u,v,hash(i,y>>6));
     if(tudor?abs((x-cx)%40)<2||y%44<3:((2*x+y+1024)%44<3||(2*x-y+1024)%44<3))put(x,y,bronze,-23);
     if(y%89<4)put(x,y,nearBlack)
    }
   }
   if(i<count-1)edge(cx+w/2-5,tudor?117:223,10,tudor?298:192,trim)
  }
  if(gothic){
   for(const [cx,cy,r] of [[256,91,29],[201,135,20],[311,135,20]]){
    for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){
     const a=x-cx,b=y-cy,rr=sqrt(a*a+b*b);
     if(rr>r)continue;
     const petal=sqrt((max(abs(a),abs(b))-r*.4)**2+min(a*a,b*b));
     if(petal<r*.37)glass(x,y,.5+.5*a/r,.5+.5*b/r,.7);
     else put(x,y,trim,rr>r-3?-85:-20+b*.8)
    }
   }
  }
  edge(256-W+2,tudor?227:274,W*2-4,16,trim,3);
  edge(256-W+2,tudor?242:290,W*2-4,6,bronze,1);
  sill(256-W-34,413,2*W+68,trim)
 }else if(n===26||domestic){
  const w=domestic?214:172,l=256-w/2,t=domestic?103:85,h=domestic?291:325;
  for(const sign of [-1,1]){
   const x=sign<0?l-93:l+w+16;
   const shutter=domestic?[66,79,91]:[42,59,52];
   shadow(x,t-8,76,h+16,10);edge(x,t-8,76,h+16,shutter,3);
   for(let j=0;j<2;j++){
    const yy=t+4+floor(h/2)*j;
    for(let k=0;k<h/2-8;k+=7){rect(x+8,yy+k,60,5,shutter,13);rect(x+8,yy+k+5,60,2,shutter,-25)}
   }
  }
  shadow(l-14,t-14,w+28,h+28,12);edge(l-13,t-13,w+26,h+26,ivory,3);
  if(!domestic){
   for(let dy=0;dy<30;dy++){
    const ww=w+32+dy*1.54;
    for(let x=Math.ceil(256-ww/2);x<256+ww/2;x++){
     const s=(x-256)/ww*11+.5;
     put(x,t-14-dy,abs(s-.5)<.47?sand:s-floor(s)<.063?mortar:wallTone,hash(floor(s),17)*31+14+hash(x,dy)*12)
    }
   }
  }else edge(l-22,t-21,w+44,12,ivory);
  panes(l,t,w,h,3,6,4,ivory);
  edge(l-4,t+floor(h/2)-5,w+8,13,ivory);
  sill(l-24,t+h+8,w+48,ivory)
 }else if(n===27){
  shadow(58,75,396,323,18);edge(60,73,392,328,nearBlack,5);
  edge(47,55,418,20,[141,130,113],4);
  panes(72,88,368,301,8,6,3,bronze);
  for(let x of [162,254,346])edge(x,83,8,312,bronze,2);
  edge(66,187,380,9,bronze,2);sill(49,396,414,[151,145,131]);
  for(const x of [18,494]){edge(x-6,0,12,512,[92,74,61]);for(let y of [52,304])edge(x-9,y,18,7,bronze)}
 }else if(n===28){
  panes(0,0,512,429,3,1,6,steel);
  edge(0,421,512,91,[56,77,89],3);
  edge(0,316,512,10,steel);edge(0,418,512,12,steel);
  for(let x of [0,170,341]){shadow(x,0,10,512,12);edge(x,0,9,512,steel)}
  edge(0,487,512,8,steel)
 }else if(n===29){
  panes(0,128,512,266,4,1,7,bronze);
  edge(0,102,512,22,[198,190,171],4);
  shadow(0,111,512,18,30);
  edge(0,326,512,8,steel);edge(0,394,512,12,steel);
  edge(0,406,512,21,[176,169,154],4);
  shadow(0,426,512,3,16)
 }
 return out
}
