const view=$('world'),gl=view.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:false});
let mapBase,mapSheet,trees=[],parts=[],batches=new Map(),batch,cam=[0,0,0],yaw=0,pitch=0,fov=.61,aspect=1,time=0;
// Depth is stored as near/distance where the browser allows it. The graphics chip can then
// skip whatever is hidden before shading it. Elsewhere each pixel writes a logarithmic depth.
const nearEdge=.0675,clipRange=(e=>typeof e?.clipControlEXT==='function'?e:null)(gl.getExtension?.('EXT_clip_control'));
const depthOf=d=>clipRange?`${nearEdge}`:`${d}*1.000052-.135`;
const depthStore=()=>clipRange?[gl.DEPTH_COMPONENT32F,gl.FLOAT]:[gl.DEPTH_COMPONENT24,gl.UNSIGNED_INT];
function sceneDepth(on){
 if(!clipRange)return;
 clipRange.clipControlEXT(clipRange.LOWER_LEFT_EXT,on?clipRange.ZERO_TO_ONE_EXT:clipRange.NEGATIVE_ONE_TO_ONE_EXT);
 gl.depthFunc(on?gl.GREATER:gl.LESS);gl.clearDepth(on?0:1)
}
const vsh=`#version 300 es
precision highp float;
precision highp sampler2DArray;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 uv;
layout(location=2) in vec3 tint;
layout(location=3) in vec4 grovePos;
layout(location=4) in vec4 groveTint;
layout(location=5) in vec4 fit;
uniform vec3 cam,side,up,dir;
uniform float breeze,season,snowCover;
uniform vec2 screen;
out vec3 tex,shade,world,crown,offset;
// A tuft of grass stands on its root and bends with the wind. It disappears
// where the ground is anything but lawn, and shrinks away in the distance.
uniform sampler2D land,streets;
uniform sampler2DArray art;
uniform vec2 streetCenter;
uniform vec3 survey;
void growBlade(){
 vec2 root=pos.xz,p=root-survey.xy;
 vec3 base=textureLod(land,root/3600.+.5,0.).rgb;
 float grows=smoothstep(.12,.15,(base.g-base.b)/max(.02,base.g))*step(textureLod(streets,(root-streetCenter)/256.+.5,0.).a,.2);
 vec2 st=(p-vec2(60.,-310.))/240.;
 if(survey.z>.5&&min(st.x,st.y)>0.&&max(st.x,st.y)<1.){vec3 m=textureLod(art,vec3(st,24.),0.).rgb;grows*=step(m.r+m.g,.2);}
 if(survey.z>.5&&p.x< -90.&&p.x> -224.&&p.y< -59.&&p.y> -176.){
  vec2 dc=p+vec2(96.,87.45),dq=vec2(dot(dc,vec2(.87758256,.47942554)),dot(dc,vec2(-.47942554,.87758256)));
  vec3 dm=textureLod(art,vec3(dq/128.+vec2(1.,.5),43.),0.).rgb;grows*=step(dm.r+dm.b,.1);
 }
 float reach=distance(pos,cam),size=grows*(1.-smoothstep(9.,14.,reach));
 vec2 along=vec2(cos(tint.x),sin(tint.x));
 float gust=sin(dot(root,vec2(.55,.8))-breeze*1.9)+.5*sin(dot(root,vec2(-1.3,2.1))+breeze*3.1+tint.z);
 world=pos+size*vec3(along.x*tint.y-along.y*uv.y,uv.x,along.y*tint.y+along.x*uv.y);
 world.xz+=size*uv.x*.22*gust*vec2(.8,.6);
 // The same clean lawn green that the ground under it is painted with.
 shade=mix(vec3(.36,.50,.215),vec3(.44,.53,.235),fract(tint.z))*base.r*1.8;
 if(season>2.5)shade=dot(shade,vec3(.45,.45,.1))*vec3(1.16,1.05,.74);else if(season<.5)shade*=vec3(.93,.98,.90);
 crown=vec3(0.,1.,0.);tex=vec3((uv.y>0.?5.:0.)+8.*floor(tint.z),uv.x>0.?1.:0.,uv.z);
 vec3 v=size>0.?world-cam:vec3(0.);float d=dot(dir,v);
 gl_Position=size>0.?vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,${depthOf('d')},d):vec4(2.,2.,2.,1.);
}
void main(){
 crown=vec3(0.);
 world=pos;shade=tint;
 if(fit.x>0.){
  // One bay of a facade, or a molding along a wall. The model gives the place
  // across the bay, the height in it and the depth in meters.
  float a=groveTint.w,run=pos.x*grovePos.w;
  if(fit.w>1.5)run+=pos.z*(pos.x>0.?fit.z:-fit.y);
  vec2 face=vec2(cos(a),sin(a));
  world=grovePos.xyz+vec3(face.x*pos.z,pos.y*fit.x,face.y*pos.z)+run*vec3(-face.y,0.,face.x);
  if(tint.r<0.){
   float pick=floor(fract(fit.y*7.31)*6.),lit=tint.g;
   shade=lit*groveTint.g*(pick<1.?vec3(.13,.21,.17):pick<2.?vec3(.12,.17,.25):pick<3.?vec3(.13,.13,.135):pick<4.?vec3(.33,.12,.10):pick<5.?vec3(.27,.31,.33):vec3(.17,.23,.20));
  }else shade=tint*groveTint.rgb;
 }else if(grovePos.w>1.5){
  float a=groveTint.w;
  vec2 xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz;
  world=grovePos.xyz+grovePos.w*vec3(xz.x,pos.y,xz.y);
  // Season colors belong to the leaves. Bark keeps its own tone.
  bool spray=uv.z>115.5;
  if(spray)shade=tint.x*1.3*(uv.y>.5&&uv.x<.5?vec3(.165,.275,.19):uv.x>.5&&uv.y<.5?vec3(.325,.455,.17):vec3(.255,.40,.15));
  bool broad=spray?!(uv.y>.5&&uv.x<.5):uv.z>34.&&tint.b<tint.g*.5;
  // A copper beech stays purple from spring to autumn. Its tint has more blue than green.
  if(broad&&season!=1.&&!(season<2.5&&groveTint.b>groveTint.g*1.5)){
   // Each broadleaf tree picks its own color for the season and keeps it.
   float h=fract(sin(dot(floor(grovePos.xz*4.),vec2(12.9898,78.233)))*43758.5453),light=spray?tint.x*1.3:tint.g*2.;
   vec3 hue;
   if(season<.5)hue=h<.16?vec3(.93,.58,.69):h<.32?vec3(.94,.90,.88):mix(vec3(.36,.56,.17),vec3(.50,.66,.22),fract(h*7.));
   else if(season<2.5)hue=h<.26?vec3(.80,.55,.09):h<.50?vec3(.80,.33,.06):h<.66?vec3(.50,.15,.08):h<.86?vec3(.50,.27,.09):vec3(.48,.48,.14);
   else hue=mix(vec3(.36,.30,.255),vec3(.70,.73,.78),snowCover*smoothstep(.80,1.3,light)*.6);
   if(season>1.5&&season<2.5)hue=mix(hue,hue.grb*vec3(1.6,1.15,1.),.16*step(.7,fract(floor(pos.y*31.)*.37+floor(pos.x*29.)*.53)));
   shade=hue*light*(season<.5&&h<.32?.62:.60)*1.35*clamp(dot(groveTint.rgb,vec3(.333)),.8,1.15);
  }else{
  // Trees that turn early in autumn are plain green in summer.
  vec3 leafy=groveTint.rgb;if(leafy.r>leafy.g*1.12&&leafy.b<leafy.g&&season>.5&&season<1.5)leafy=vec3(leafy.g*.86,leafy.g*1.16,leafy.b);
  shade*=uv.z>34.?leafy:vec3(clamp(dot(groveTint.rgb,vec3(.333)),.8,1.1));
  if(uv.z>34.)shade=mix(shade,vec3(.84,.88,.94)*(spray?tint.x:1.),snowCover*(spray?smoothstep(.75,1.25,tint.x):.3)*.62);
  }
  float phase=dot(grovePos.xz,vec2(.16,.28))+breeze;
  world.xz+=pos.y*pos.y*vec2(.105*sin(phase)+.036*sin(2.5*phase+pos.x*5.),.063*cos(phase*1.39));
  if(uv.z>34.)crown=world-grovePos.xyz-vec3(0.,.5*grovePos.w,0.);
  // Leaves tremble a little on their twigs.
  if(spray)world+=.012*grovePos.w*fract(uv.y*2.)*vec3(sin(phase*3.1+pos.x*40.),.5*sin(phase*4.3+pos.z*37.),cos(phase*2.7+pos.y*31.));
 }
 vec3 v=world-cam;offset=v;
 float d=dot(dir,v);
 gl_Position=vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,${depthOf('d')},d);
 tex=uv;
 // The middle of a bare crown is a tangle of twigs, taken from the spray sheet.
 if(grovePos.w>1.5&&season>2.5&&uv.z>34.&&uv.z<36.&&tint.b<tint.g*.5)tex=vec3(.512+.476*abs(fract(uv.xy*.36)*2.-1.),116.);
 // Rounded surfaces bring their own normal, with the color packed in one number.
 if(uv.z>116.5&&uv.z<119.5){
  shade=vec3(floor(uv.x/65536.),floor(mod(uv.x,65536.)/256.),mod(uv.x,256.))*(uv.z>117.05&&uv.z<117.7?1.:uv.y)/127.;
  crown=tint;tex=vec3(0.,0.,uv.z);
  // People: the place on the garment, around it and along it, in meters.
  if(uv.z>117.05&&uv.z<117.45)tex=vec3(floor(uv.y/4096.)/128.,mod(uv.y,4096.)/512.-2.,uv.z);
 }
 // Loose twigs of bushes and ivy. In winter they keep their leaves: evergreens.
 if(uv.z>117.5&&uv.z<117.7){
  tex=vec3(floor(uv.y/4096.)/4095.,mod(uv.y,4096.)/4095.,116.);
  if(season>2.5)tex.xy=vec2(mod(tex.x,.5),.5+mod(tex.y,.5));
  shade=mix(shade,vec3(.95,.99,1.06),snowCover*smoothstep(.45,1.,tint.y)*step(.35,fract(dot(floor(world*7.),vec3(.37,.53,.71))))*.8);
 }
 if(uv.z>119.5&&uv.z<120.5)growBlade();
}`;
const fsh=`#version 300 es
precision highp float;
precision highp sampler2DArray;
// The place as seen from the camera. Its slopes stay exact with the camera
// against a wall, where the ones of the campus position turn to speckles.
in vec3 tex,shade,world,crown,offset;
uniform sampler2DArray art;
uniform sampler2D land,streets;
uniform vec2 streetCenter;
uniform highp sampler2D depthField,moveField;uniform vec4 moveOrigin;
uniform vec3 sunOrigin;
uniform float weather,fogBank,snow,night,season,snowCover,ledgeSnow,damp;uniform vec3 solar;uniform vec2 slope;
uniform vec3 cam,fog,sun,avatar;uniform float horizon;
uniform vec3 survey;
uniform float sunken,bassLight,deepLight,hallLight,labLight;uniform vec3 bassFrame;uniform vec2 bassAxis;
uniform vec3 wrightOpening;
uniform vec4 doorCut,doorTurn;
uniform vec3 readingLight;uniform vec2 naveAxis;
uniform highp sampler2D roomMap;uniform vec4 roomSpot,roomTurn;
uniform vec4 stairArc;uniform float stairTurn;
uniform vec4 cryptFrame;
uniform vec3 cryptMood;
uniform float vigil,underArchive,breeze;
uniform vec4 lanterns[4];
${nightUniforms}
uniform vec4 walkers[6];uniform int walkerCount;uniform vec3 clouds;
uniform float finish,scanned,hdr,waterline,mirrored;uniform vec2 frame;
uniform sampler2D mirrorMap,waves;uniform highp sampler2D openSky;uniform vec4 skyBox,flood;
uniform sampler2DArray scan;
out vec4 color;
${surfaceLighting}
// Surface finish for the Balanced and Ultra settings. All of it is computed
// in metres, so it stays sharp up close and never repeats with the art tiles.
float speck(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float drift(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);
}
// A thin wandering line where the noise field crosses its middle value.
float crackle(vec2 p,float width,float px){
 float n=drift(p)*.62+drift(p*2.7+7.3)*.26+drift(p*7.1)*.12;
 return (1.-smoothstep(width,width+px*1.6+.006,abs(n-.5)))*(width/(width+px*.8));
}
// Joints, stains, chips and hairline cracks shared by every kind of slab.
float slabWear(vec2 p,vec2 id,vec2 part,float near,float px){
 float tone=1.+.10*(speck(id+3.7)-.5)-.13*smoothstep(.52,.8,drift(p*.55));
 float edge=min(min(part.x,1.-part.x),min(part.y,1.-part.y));
 tone*=1.-.10*(1.-smoothstep(.0,.13,edge+.05*(drift(p*9.)-.5)));
 float cracked=step(.83,speck(id+11.3));
 tone*=1.-.42*cracked*near*crackle(p*1.25+speck(id)*31.,.008,px*1.25);
 return tone*(1.+.2*near*(1.-smoothstep(.006,.025,px))*(drift(p*34.)-.5));
}
// Photographed stone, brick or slate. Layers alternate color and relief.
// "place" gives metres along the wall and up it. Each three-metre band slides
// sideways by its own amount, so a long front never shows the same repeat.
vec3 raked=vec3(0.);float worn=0.,aging=0.;
vec3 photo(int m,vec2 place,vec3 along,vec3 rise,vec3 normal,out float lit){
 float span=m==3?2.7:3.;
 vec2 p=vec2(place.x,-place.y)/span,dx=dFdx(p),dy=dFdy(p);
 // Pick the mip level by hand, between the sharp and the safe choice on
 // slanted walls. Four-tap filtering cost a fifth of the whole frame.
 float wide=max(length(dx),length(dy)),thin=max(min(length(dx),length(dy)),wide*.12);
 float level=max(0.,log2(1024.*sqrt(wide*thin)+.001)-.05);
 float fine=log2(1024.*sqrt(wide*thin)+.0001);
 float band=floor(p.y);p.x+=speck(vec2(band,3.7+float(m)));
 // Joints sink and faces stand out as you walk past, from the depth held in the relief layer.
 float away=distance(world,cam),beside=1.-smoothstep(7.,16.,away);
 if(beside>.01){
  vec3 look=(cam-world)/max(away,.05);float out_=max(.3,dot(look,normal));
  float sunk=textureLod(scan,vec3(p,float(2*m+1)),level+1.).b-.8;
  p+=beside*(m==2?.006:.018)*sunk*vec2(dot(look,along),-dot(look,rise))/out_;
 }
 vec3 tone=textureLod(scan,vec3(p,float(2*m)),level).rgb*1.992;
 // Within a few steps of the wall the photograph runs out of pixels. A smaller
 // copy of the same surface carries on with its grain.
 if(fine<0.){
  vec3 grit=textureLod(scan,vec3(p.yx*5.7+.31,float(2*m)),max(0.,fine+2.5)).rgb,mean=textureLod(scan,vec3(p.yx*5.7+.31,float(2*m)),6.).rgb;
  tone*=mix(1.,clamp(dot(grit,vec3(.33))/max(.05,dot(mean,vec3(.33))),.55,1.5),.75*smoothstep(0.,-1.3,fine));
 }
 // Brick keeps only the grain of its photograph. laidBrick() sets the courses.
 if(m==2)tone=mix(textureLod(scan,vec3(p,4.),max(level,6.)).rgb*1.992,tone,.2);
 // The relief is finer than a pixel from across a courtyard.
 if(away>70.){lit=.86;return tone;}
 vec3 r=textureLod(scan,vec3(p,float(2*m+1)),level).rgb;
 vec2 tilt=(r.xy*2.-1.)*(m==0?1.7:m==2?.8:2.6);
 vec3 bent=normalize(normal+along*tilt.x+rise*tilt.y);
 // Sun rakes across the relief. Open sky lights whatever faces up.
 float sunny=smoothstep(-.1,.25,dot(normal,solar))*(1.-.75*min(1.,weather))*(1.-night);
 raked=(bent-normal)*(1.-smoothstep(30.,70.,away));worn=(1.-r.z)*.5+.35*(dot(tone,vec3(.33))-1.);
 lit=1.+1.25*sunny*dot(bent-normal,solar)+.46*(bent.y-normal.y);
 lit=mix(clamp(lit,.45,1.55)*mix(1.,r.z,m==2?.3:.75),.86,smoothstep(45.,70.,away));
 return tone;
}
// Broken stones of every size, thrown into the forms and set in sandy concrete (Morse and
// Ezra Stiles). The flat of each stone shows, at its own slight angle.
vec3 castRubble(vec2 at,vec3 along,vec3 rise,vec3 normal,float px,out float lit){
 float away=distance(world,cam),mid=1.-smoothstep(.035,.12,px),near=1.-smoothstep(.003,.014,px);
 float broad=drift(at*vec2(.31,.23)+9.)*.6+drift(at*1.3)*.4;
 vec3 tone=vec3(.90,.80,.67)*(.86+.28*broad);lit=.96;
 if(mid<.01)return tone;
 vec2 s=at*vec2(6.4,7.4)+.5*vec2(drift(at*3.1),drift(at*3.1+7.)),cell=floor(s),lean=vec2(0.);float a=9.,b=9.,who=0.;
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
  vec2 c=cell+vec2(float(i),float(j));float k=speck(c+4.1);vec2 d=c+.12+.76*vec2(speck(c+1.7),speck(c+8.3))-s;
  float l=length(d*vec2(.8+.4*k,1.2-.4*k));if(l<a){b=a;a=l;who=k;lean=vec2(speck(c+2.9),speck(c+6.1))-.5;}else b=min(b,l);
 }
 float size=.11+.46*fract(who*17.3)*fract(who*5.1),edge=.02+px*5.,stone=smoothstep(size-edge,size+edge,b-a);
 float pick=fract(who*31.7);
 vec3 face=1.08*(pick<.62?mix(vec3(.80,.75,.71),vec3(1.12,1.06,1.),fract(who*9.7)):pick<.86?vec3(.76,.74,.74):pick<.95?vec3(1.02,.87,.68):vec3(.93,.68,.50));
 float grain=near>.01?drift(at*83.)-.5:0.,sand=near>.01?drift(at*140.+3.)-.5:0.;
 tone=mix(tone,mix(tone*(1.+near*.5*sand),face*(1.+near*.16*grain),stone),mid);
 float rim=near*(1.-smoothstep(0.,.05,abs(b-a-size)));tone*=1.-.30*rim*(1.-stone);
 vec3 bent=(along*lean.x+rise*lean.y)*stone*mid*.8;
 float sunny=smoothstep(-.1,.25,dot(normal,solar))*(1.-.75*min(1.,weather))*(1.-night);
 lit=mix(.96,clamp(.98+.9*sunny*dot(bent,solar)+.35*bent.y,.5,1.5),mid);
 raked=bent*(1.-smoothstep(30.,70.,away));worn=.45*(1.-stone);
 return tone;
}
// Bricks 21 cm long, laid half over half. The mortar is raked back, a few bricks stand proud
// of the wall, some were burnt dark near the fire, and the clay drifts from load to load.
vec3 laidBrick(vec2 at,vec3 along,vec3 rise,vec3 normal,float px,inout float lit){
 vec2 size=vec2(.215,.075),u=at/size;float row=floor(u.y);u.x+=.5*mod(row,2.);
 vec2 cell=floor(u),part=fract(u),rim=min(part,1.-part)*size;
 float near=1.-smoothstep(.004,.018,px),ragged=near>.01?.0022*(drift(at*61.)-.5):0.,mid=1.-smoothstep(.03,.14,px);
 float gap=min(rim.x,rim.y)+ragged,joint=(1.-smoothstep(.0042,.0058+px*.9,gap))*min(1.,.0105/(px*.8+.004));
 float a=speck(cell+2.1),b=speck(cell+7.7),proud=step(.9,speck(cell+13.3)),burnt=step(.90,b);
 float load=drift(at*vec2(.15,.22)+3.)*.65+drift(at*vec2(.57,.83))*.35;
 vec3 clay=mix(vec3(.86,.83,.88),vec3(1.13,1.09,1.02),smoothstep(.24,.76,load));
 clay*=mix(vec3(1.),(.80+.40*a)*mix(vec3(1.),a>.5?vec3(1.05,1.,.92):vec3(.97,1.,1.05),.8)*(1.-.40*burnt),mid);
 // Rounded edges on every brick, and a slight lean of its own.
 vec2 edge=vec2(part.x<.5?-1.:1.,part.y<.5?-1.:1.)*(1.-smoothstep(vec2(.003),vec2(.0125),rim-.004))*(1.-joint);
 vec2 lean=edge*(.42+.5*proud)+(vec2(b,speck(cell+4.9))-.5)*(.10+.12*proud);
 vec3 bent=(along*lean.x+rise*lean.y)*near;
 float sunny=smoothstep(-.1,.25,dot(normal,solar))*(1.-.75*min(1.,weather))*(1.-night);
 lit*=clamp(1.+.95*sunny*dot(bent,solar)+.40*bent.y+.07*proud*near,.5,1.5);
 // The course above throws a thin line of shade into the joint.
 lit*=1.-.30*near*joint*smoothstep(.5,1.,part.y);
 raked+=bent;worn=mix(worn,.55,joint*near);
 return mix(clay*vec3(.86,.74,.71),vec3(.98,1.18,1.28),joint*.6);
}
// Bass Library: finishes drawn in metres, and the light of its rooms.
vec3 bassPlace(vec3 at){vec2 o=at.xz-bassFrame.xy;return vec3(dot(o,bassAxis),at.y-bassFrame.z,dot(o,vec2(-bassAxis.y,bassAxis.x))-1.);}
vec3 bassFinish(float id,vec3 p,vec3 normal,float px){
 bool flatly=abs(normal.y)>.7;
 vec2 m=vec2(dot(normal.xz,bassAxis),dot(normal.xz,vec2(-bassAxis.y,bassAxis.x)));
 vec2 q=flatly?p.xz:vec2(abs(m.x)>abs(m.y)?p.z:p.x,p.y);
 float close=finish*(1.-smoothstep(.006,.03,px));
 if(id<121.5){
  // Green-grey slate in broken courses, split along its own bedding.
  vec2 s=q/vec2(.92,.61);float row=floor(s.y);s.x+=3.*speck(vec2(row,4.));
  vec2 cell=vec2(floor(s.x),row),e=fract(s);float k=speck(cell+2.),k2=speck(cell+9.);
  float seam=min(min(e.x,1.-e.x)*.92,min(e.y,1.-e.y)*.61);
  vec3 tone=mix(vec3(.285,.325,.325),vec3(.435,.465,.45),k);tone=mix(tone,vec3(.46,.455,.40),.45*step(.87,k2));
  vec2 bed=k>.5?q:q.yx;
  tone*=.90+.22*drift(bed*vec2(1.7,4.6)+k*40.)+close*.12*(drift(bed*vec2(7.,46.)+k*17.)-.5);
  return mix(tone,vec3(.60,.61,.56),.55*(1.-smoothstep(.003,.006+px,seam))*(.006/(.006+px*.5)));
 }
 if(id<122.5){
  vec2 s=q/vec2(.9,.9);vec2 e=abs(fract(s)-.5),cell=floor(s);
  vec3 tone=vec3(.83,.755,.62)*(.95+.09*speck(cell+5.)+.07*(drift(q*3.1)-.5)+close*.07*(drift(q*37.)-.5));
  return tone*(1.-.22*(1.-smoothstep(.002,.005+px,(.5-max(e.x,e.y))*.9))*(.005/(.005+px*.5)));
 }
 if(id<123.5){
  // Grey-brown carpet tiles with broken stripes of lighter yarn.
  float fine=finish*(1.-smoothstep(.003,.014,px)),mid=1.-smoothstep(.02,.09,px);
  float yarn=speck(floor(vec2(q.x*13.,q.y*150.)))*.55+speck(floor(vec2(q.x*31.+7.,q.y*150.)))*.45;
  float loose=speck(floor(vec2(q.x*4.3,q.y*38.)));
  vec3 tone=vec3(.545,.525,.485)*(1.+.55*fine*(yarn-.5)+.09*mid*(loose-.5)+.05*(drift(q*.9)-.5));
  return tone;
 }
 if(id<125.5){
  // Oak. Growth rings run up the panels and along the beams.
  vec2 g=id<124.5?q:q.yx;
  float broad=drift(vec2(g.x*17.,g.y*.55)),pore=drift(vec2(g.x*95.,g.y*3.1));
  float ring=.5+.5*sin(g.x*61.+7.*drift(vec2(g.x*3.,g.y*.42)));
  return vec3(1.)*(.90+.16*broad+close*(.13*(pore-.5)-.07*ring*ring));
 }
 if(id<126.5){
  vec2 s=q/vec2(.205,.0685);float row=floor(s.y);s.x+=.5*mod(row,2.);vec2 cell=vec2(floor(s.x),row),e=fract(s);
  float k=speck(cell+3.),k2=speck(cell+31.),fade=1.-smoothstep(.02,.10,px);
  float seam=min(min(e.x,1.-e.x)*.205,min(e.y,1.-e.y)*.0685),joint=1.-smoothstep(.0035,.0065+px,seam);
  vec3 body=mix(vec3(.565,.325,.225),vec3(.745,.50,.365),k);body=mix(body,vec3(.42,.25,.20),.7*step(.88,k2));
  body*=1.+close*.3*(drift(q*vec2(46.,70.))-.5);
  vec3 one=mix(body,vec3(.70,.64,.55),joint*.8);
  return mix(vec3(.655,.43,.325),one,fade)*(.96+.08*drift(q*.8));
 }
 if(id<127.5){
  vec2 s=q/vec2(1.22,.61),e=abs(fract(s)-.5)*vec2(1.22,.61);float seam=min(.61-e.x,.305-e.y);
  vec3 tone=vec3(.90,.885,.84)*(1.-.17*(1.-smoothstep(.003,.006+px,seam))*(.008/(.008+px)));
  tone*=1.-close*.10*step(.80,speck(floor(q*110.)));
  // Small round lights set into the tiles.
  vec2 d=q-(floor(q/vec2(2.44,2.44))+.5)*2.44;return mix(tone,vec3(1.9,1.8,1.55),1.-smoothstep(.075,.085+px,length(d)));
 }
 if(id>128.5&&id<129.5){
  // Terrazzo: pale stone chips ground flat, with thin metal strips between the panels.
  vec2 s=q/vec2(1.83,1.83),e=abs(fract(s)-.5);float strip=(.5-max(e.x,e.y))*1.83;
  vec3 tone=vec3(.80,.775,.72)*(.96+.06*speck(floor(s)+3.)+.05*(drift(q*1.7)-.5));
  float a=speck(floor(q*62.)),b=speck(floor(q*41.+9.));
  tone*=1.+close*(.16*step(.86,a)-.20*step(.90,b)+.07*(drift(q*70.)-.5));
  return mix(tone,vec3(.50,.47,.40),.6*(1.-smoothstep(.003,.006+px,strip))*(.006/(.006+px*.5)));
 }
 if(id>132.5){
  // Maple strips, 57 mm wide, laid along the room.
  vec2 s=q/vec2(1.5,.057);float row=floor(s.y);s.x+=speck(vec2(row,2.));vec2 e=fract(s);
  float k=speck(vec2(floor(s.x),row)),seam=min(min(e.x,1.-e.x)*1.5,min(e.y,1.-e.y)*.057),fade=1.-smoothstep(.008,.04,px);
  vec3 tone=vec3(.80,.60,.38)*(1.+.17*(k-.5)*fade)*(.97+.06*drift(q*vec2(.7,5.)))*(1.+close*.09*(drift(q*vec2(6.,70.))-.5));
  return mix(tone,vec3(.36,.24,.14),.6*fade*(1.-smoothstep(.0006,.0016+px,seam)));
 }
 if(id>131.5){
  // End-grain wood blocks, stained red-brown and worn to a dull shine.
  vec2 s=q/vec2(.085,.052);float row=floor(s.y);s.x+=.5*mod(row,2.);vec2 e=fract(s);
  float k=speck(vec2(floor(s.x),row)),fade=1.-smoothstep(.01,.05,px),seam=min(min(e.x,1.-e.x)*.10,min(e.y,1.-e.y)*.063);
  vec3 tone=mix(vec3(.31,.155,.11),vec3(.43,.225,.155),mix(.5,k,fade))*(.62+.76*drift(q*.8))*(.82+.36*drift(q*3.1));
  return mix(tone,vec3(.17,.09,.065),.42*fade*(1.-smoothstep(.0012,.0028+px,seam)));
 }
 if(id>130.5){
  // Uncoursed fieldstone. The two nearest stones give the joint between them.
  vec2 s=q*vec2(2.3,4.3);vec2 cell=floor(s);float a=9.,b=9.,who=0.;
  for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
   vec2 c=cell+vec2(float(i),float(j));vec2 d=c+.14+.72*vec2(speck(c+1.7),speck(c+8.3))-s;
   float l=max(abs(d.x)*.92+abs(d.y)*.25,abs(d.y)*.95+abs(d.x)*.2);if(l<a){b=a;a=l;who=speck(c+4.1);}else b=min(b,l);
  }
  float fade=1.-smoothstep(.05,.2,px),joint=1.-smoothstep(.045,.10+px*3.,b-a);
  vec3 tone=mix(vec3(.33,.345,.35),vec3(.52,.50,.455),who);tone=mix(tone,vec3(.49,.40,.31),.7*step(.78,fract(who*7.3)));tone=mix(tone,vec3(.24,.26,.28),.6*step(.8,fract(who*13.7)));
  tone*=1.+.30*(drift(q*vec2(9.,15.)+who*30.)-.5)+close*.25*(drift(q*vec2(48.,70.))-.5)+.18*fade*(.45-a);
  return mix(tone,vec3(.60,.56,.485)*(.9+.2*drift(q*20.)),joint*mix(.45,.85,fade));
 }
 if(id>129.5){
  // Long black tile laid in a running bond.
  vec2 s=q/vec2(.61,.102);float row=floor(s.y);s.x+=.37*row;vec2 e=fract(s);
  float seam=min(min(e.x,1.-e.x)*.61,min(e.y,1.-e.y)*.102);
  vec3 tone=vec3(.085,.09,.098)*(.75+.7*speck(vec2(floor(s.x),row)))*(1.+close*.3*(drift(q*vec2(14.,60.))-.5));
  return mix(tone,vec3(.035),1.-smoothstep(.002,.005+px,seam));
 }
 return vec3(1.);
}
vec3 bassLamps(float id,vec3 p,vec3 paint,vec3 tint,vec3 normal){
 float level=p.x< -70.?1.6*clamp((-p.x-70.)/4.,0.,1.):p.y<-.12?-4.05:0.,h=p.y-level;
 vec3 base=paint*tint;
 if(max(tint.r,tint.g)>1.3&&(id<78.||id>116.5))return min(base,vec3(1.35,1.3,1.18));
 vec2 m=vec2(dot(normal.xz,bassAxis),dot(normal.xz,vec2(-bassAxis.y,bassAxis.x)));
 vec2 lamp=cos(p.xz*2.5751);float pool=.5+.5*lamp.x*lamp.y;
 float up=max(0.,normal.y),down=max(0.,-normal.y);
 float lum=.80+.25*up-.07*down+.05*m.x-.045*m.y+.09*pool*up;
 lum*=mix(.74,1.,smoothstep(0.,1.4,h)+up*.6*step(.3,h)+(h<.3&&up>.6?1.:0.));
 if(h>2.4)lum*=1.-.10*smoothstep(2.4,3.3,h)*(1.-down);
 if(up>.7&&h<.2&&h>-.05){
  vec2 cell=vec2((p.x+72.)/71.,(clamp(p.z,-26.9,26.9)+27.)/108.+(p.y<-2.?.5:0.));
  if(cell.x>0.&&cell.x<1.)lum*=textureLod(art,vec3(cell,79.),0.).r;
 }
 vec3 light=lum*vec3(1.06,.985,.865);
 if(p.y>-.1&&p.x>-68.){
  // Daylight from the sunken courts reaches a few metres into the rooms.
  vec2 off=max(abs(vec2(p.x+56.,abs(p.z)-13.5))-5.,0.);float away=length(off);
  light+=vec3(.42,.52,.62)*exp(-away*.55)*(.35+.65*up+.3*max(0.,dot(m,sign(vec2(p.x+56.,p.z))*vec2(-.7,.7))))*(1.-night)*(1.-.35*min(1.,weather));
 }
 vec3 c=base*light;
 float sheen=id>120.5&&id<121.5?.55:id>121.5&&id<122.5?.45:id>123.5&&id<125.5?.16:id>127.5&&up>.9&&tint.r<.3?.4:0.;
 if(sheen>0.&&finish>.5){
  // Polished surfaces pick up the lights overhead and the court windows.
  vec3 eye=normalize(world-cam),ray=reflect(eye,normal);float rim=.05+.75*pow(1.-max(0.,-dot(eye,normal)),4.);
  if(ray.y>.02){
   vec3 r=vec3(dot(ray.xz,bassAxis),ray.y,dot(ray.xz,vec2(-bassAxis.y,bassAxis.x)));
   vec3 hit=p+r*((3.2-min(h,3.))/ray.y);vec2 cell=fract(hit.xz/2.44)-.5;
   float bulbs=exp(-22.*dot(cell,cell));float glass=p.y>-.1&&abs(hit.x+56.)<9.?exp(-.5*max(0.,8.5-abs(hit.z)))*(1.-night):0.;
   c=mix(c,vec3(.80,.74,.62)*.72+vec3(1.,.92,.75)*bulbs+vec3(.5,.62,.75)*glass,rim*sheen);
  }
 }
 return c;
}
// Davenport's library and the rooms under its courts. Heights are above the stair hall.
vec3 deepLamps(float id,vec3 p,vec3 paint,vec3 tint,vec3 normal){
 vec3 base=paint*tint;
 if(max(tint.r,tint.g)>1.3&&(id<78.||id>116.5))return min(base,vec3(1.4,1.36,1.3));
 vec2 m=vec2(dot(normal.xz,bassAxis),dot(normal.xz,vec2(-bassAxis.y,bassAxis.x)));
 float up=max(0.,normal.y),down=max(0.,-normal.y);
 bool books=p.z>7.2&&p.x<-75.5,gym=p.x>-73.8&&p.x<-54.8&&p.z<-7.8,stage=p.x<-87.9&&p.x>-104.8&&p.z>-12.8&&p.z<-3.8,dive=p.x>-32.6&&p.x<-13.8&&p.z>14.2;
 float level=books?p.y>3.?4.06:0.:gym?-2.6:stage?-2.4*clamp((-p.x-89.4)/7.6,0.,1.):0.,h=p.y-level;
 float lum=.76+.22*up-.05*down+.055*m.x-.05*m.y;
 lum*=mix(.78,1.,smoothstep(0.,1.3,h)+up*.6*step(.3,h)+(h<.3&&up>.6?1.:0.));
 if(up>.7&&h<.09&&h>-.05)lum*=textureLod(art,vec3((p.x+135.)/132.,(p.z+32.)/68.,113.),0.).r;
 vec3 warm=vec3(1.03,.985,.92);
 if(books){
  float sky=exp(-.10*dot(vec2(p.x+87.,p.z-14.)*vec2(.45,1.),vec2(p.x+87.,p.z-14.)*vec2(.45,1.)));
  warm=vec3(1.05,.965,.86)*(1.+.13*sky*(1.-night)*(.5+up));lum*=1.03;
 }else if(gym){warm=vec3(1.02,1.,.96);lum*=1.06;}
 else if(stage){float s=smoothstep(-99.5,-97.,p.x);warm=vec3(1.08,.96,.80);lum*=mix(.80+.55*up*exp(-.22*dot(p.xz-vec2(-101.8,-8.2),p.xz-vec2(-101.8,-8.2))),.98,s);}
 else if(dive){vec2 t=vec2(min(min(abs(p.x+29.),abs(p.x+23.2)),abs(p.x+19.4)),0.);warm=vec3(1.05,.97,.87);lum*=.88+.16*exp(-.9*t.x*t.x)*(.35+up)+.05*cos(p.z*3.4);}
 else{float a=.5+.5*cos(p.x*1.36)*cos(p.z*1.36);lum*=.93+.12*a*up;}
 vec3 c=base*lum*warm;
 float sheen=id>131.5&&id<132.5?.34:id>132.5?.22:id>121.5&&id<122.5?.2:id>123.5&&id<125.5?.12:0.;
 if(sheen>0.&&finish>.5){
  vec3 eye=normalize(world-cam),ray=reflect(eye,normal);float rim=.05+.75*pow(1.-max(0.,-dot(eye,normal)),4.);
  if(ray.y>.02){vec3 hit=p+vec3(dot(ray.xz,bassAxis),ray.y,dot(ray.xz,vec2(-bassAxis.y,bassAxis.x)))*(2.9/ray.y);float bulbs=exp(-3.*pow(sin(hit.z*.785),2.)*2.);c=mix(c,vec3(.62,.60,.55)+vec3(.55)*bulbs,rim*sheen);}
 }
 return c;
}
// Kline Tower's ground floor, Steep and the lecture hall: warm lamps, daylight that
// fades away from the glass, and patches of sun where the shadow map lets it in.
vec3 labRooms(float id,vec3 p,vec3 paint,vec3 tint,vec3 normal,vec3 open,float sunlit){
 bool low=p.y<-.12&&p.y>-8.2&&labLight>1.5&&(p.x>5.4&&p.x<12.4&&p.z>15.8&&p.z<33.3||p.x>-24.6&&p.x<13.2&&p.z>32.2&&p.z<58.6);
 bool kline=p.y>-.05&&p.y<7.29&&(abs(p.x)<13.5&&p.z>-19.1&&p.z<-1.6||abs(p.x)<23.1&&p.z>-19.1&&p.z<-4.9);
 bool link=p.y>-.05&&p.y<3.25&&p.x>-9.62&&p.x<6.58&&p.z>-1.9&&p.z<6.95;
 bool cafe=p.y>-.05&&p.y<11.3&&p.x>-15.35&&p.x<11.95&&p.z>6.75&&p.z<26.25;
 if(!low&&!kline&&!link&&!cafe)return open;
 vec3 base=paint*tint;
 if(max(tint.r,tint.g)>1.3&&(id<78.||id>116.5))return min(base,vec3(1.35,1.3,1.18));
 vec2 m=vec2(dot(normal.xz,bassAxis),dot(normal.xz,vec2(-bassAxis.y,bassAxis.x)));
 float up=max(0.,normal.y),down=max(0.,-normal.y);
 float day=0.,lum=.70+.20*up-.05*down+.05*m.x-.045*m.y,h=p.y;
 vec3 warm=vec3(1.06,.975,.86);
 if(low){
  bool hall=distance(p.xz,vec2(-8.1,44.3))<12.2;
  if(hall){lum=.74+.20*up+.10*smoothstep(-7.6,-2.,p.y)+.05*m.x;warm=vec3(1.09,.965,.82);h=1.;}
  else{lum+=.10;h=p.y+5.1;day=.5*exp(-.35*(p.x+24.));}
 }else if(cafe){
  day=.62*exp(-.13*(p.x+15.4))+.62*exp(-.13*(26.3-p.z))+.5*exp(-.17*(12.-p.x));
  if(p.x>-3.8&&p.x<6.3&&p.y<4.6)day*=.55;
 }else if(link)day=.42*exp(-.4*min(p.x+9.6,6.5-p.x))+.18;
 else{
  float glass=min(23.1-abs(p.x),abs(p.x)>6.4?max(0.,-p.z-1.7):9.);
  day=.60*exp(-.22*glass)+(p.y>4.8&&p.z>-9.?.2:0.)+.2*exp(-.5*(p.z+19.));
 }
 day*=(1.-night)*(1.-.4*min(1.,weather));
 lum*=mix(.80,1.,smoothstep(0.,1.2,h)+(up>.6?1.:0.));
 if(!low&&up>.7&&p.y<.04)lum*=textureLod(art,vec3((p.x+24.)/48.,(p.z+20.)/48.,81.),0.).r;
 vec3 c=base*(lum*warm*(1.-.16*min(1.,day))+vec3(.90,1.,1.10)*day*(.45+.45*up+.2*abs(m.x)));
 if(!low)c+=base*vec3(1.15,1.,.80)*sunlit*max(0.,dot(normal,solar))*(1.-night)*(1.-.8*min(1.,weather))*.62;
 float sheen=id>128.5?.8:id>123.5&&id<125.5?.14:id>127.5&&up>.9?.2:0.;
 if(sheen>0.&&finish>.5){
  vec3 eye=normalize(world-cam),ray=reflect(eye,normal);float rim=.05+.70*pow(1.-max(0.,-dot(eye,normal)),4.);
  if(ray.y>.02)c=mix(c,mix(vec3(.62,.54,.42),vec3(.86,.93,1.),clamp(day*1.4,0.,1.))*(low?1.:.45+.55*(1.-night)),rim*sheen);
 }
 return c;
}
// The painted window of each wall tile, in the 512 steps of facade.js. True inside.
bool openingAt(vec2 p,float id){
 p*=512.;float a=abs(p.x-256.);
 if(id<25.5){float u=min(1.,a/146.);return a<146.&&p.y<410.&&p.y>41.+156.*(1.-sqrt(max(0.,1.-.63*u-.37*u*u)));}
 if(id<26.5)return a<86.&&p.y>85.&&p.y<410.;
 if(id<27.5)return a<184.&&p.y>88.&&p.y<389.;
 if(id<30.5)return a<107.&&p.y>103.&&p.y<394.;
 if(id<31.5){float u=a/166.;return a<166.&&p.y<410.&&p.y>97.+20.*u*u;}
 if(id<36.5)return a<130.&&p.y>108.&&p.y<402.;
 return a<76.&&p.y>66.&&p.y<412.;
}
// Look through the face of the wall at a window set back from it. Moves the tile
// position to what the eye really meets: the sash, or the side of the opening. The
// result is how much light reaches that point.
float recess(inout vec2 tile,float id,vec2 perMetre,vec3 along,vec3 normal,float deep){
 vec2 cell=floor(tile),p=tile-cell;
 vec3 eye=normalize(world-cam);
 vec2 slant=vec2(dot(eye,along),eye.y)/max(.08,-dot(eye,normal))*perMetre*deep,q=p+slant;
 float facing=dot(solar,normal);
 if(openingAt(q,id)){
  tile=cell+q;
  vec2 ray=vec2(dot(solar,along),solar.y)/max(.06,facing)*perMetre*deep;
  if(facing<=0.||night>.99)return 1.;
  float open=.5*(float(openingAt(q+ray*.95,id))+float(openingAt(q+ray*1.05,id)));
  return mix(1.,mix(.56,1.,open),smoothstep(0.,.12,facing)*(1.-night)*(1.-.7*min(1.,weather)));
 }
 float near=0.,far=1.;
 for(int i=0;i<5;i++){float m=(near+far)*.5;if(openingAt(p+slant*m,id))near=m;else far=m;}
 vec2 inner=p+slant*near,outer=p+slant*far;
 bool level=!openingAt(vec2(inner.x,outer.y),id);
 vec2 out2=level?vec2(0.,sign(slant.y)):vec2(sign(slant.x),0.);
 tile=cell+clamp(outer+out2*.022,.004,.996);
 float lit=level?(eye.y>0.?.46:1.06):.60+.42*max(0.,dot(-sign(dot(eye,along))*along,solar))*(1.-night);
 return lit*(1.-.32*near);
}
// Rooms behind the glass, without any extra geometry. The view ray is followed
// into a box the size of a room, and whatever it meets first is painted there.
// q: metres from the middle of the window. v: view ray as along, up, inward.
vec3 roomBehind(vec2 q,vec2 size,vec3 v,vec2 bay,float lamp){
 float a=speck(bay+1.7),b=speck(bay+5.3),e=speck(bay+8.9);
 float half0=max(size.x*.5+.35,1.5+.7*a),foot=-size.y*.5-.75,head=max(size.y*.5+.3,foot+2.7),deep=3.2+1.8*b;
 vec3 at=vec3(q,0.),go=vec3(v.xy,max(v.z,.02));
 vec3 far=(vec3(go.x>0.?half0:-half0,go.y>0.?head:foot,deep)-at)/(go+vec3(equal(go,vec3(0.)))*.0001);
 float t=min(far.x,min(far.y,far.z));vec3 hit=at+go*t;
 vec3 paint=a<.3?vec3(.62,.57,.47):a<.55?vec3(.42,.50,.52):a<.8?vec3(.66,.63,.57):vec3(.52,.36,.29),c;
 if(t==far.z){
  // Back wall: shelves of books, a picture or a door.
  c=paint;float x=hit.x,y=hit.y-foot;
  if(b<.45){
   float shelf=fract(y/.36),book=floor(x*24.+floor(y/.36)*7.),tall=.5+.35*speck(vec2(book,bay.x));
   vec3 spine=mix(vec3(.38,.13,.10),mix(vec3(.12,.22,.34),vec3(.55,.45,.27),speck(vec2(book,3.))),step(.4,speck(vec2(book,7.))));
   if(y<2.05)c=shelf<.09?vec3(.24,.15,.09):shelf<tall?spine:vec3(.10,.07,.05);
  }else if(b<.75){vec2 p=abs(vec2(x-(a-.5)*1.2,y-1.65))-vec2(.42,.3);float k=max(p.x,p.y);c=k<-.05?mix(vec3(.25,.38,.45),vec3(.67,.52,.3),smoothstep(-.2,.2,y-1.6+.1*sin(x*9.))):k<0.?vec3(.13,.09,.06):c;}
  else if(abs(x-(e-.5)*1.4)<.45&&y<2.05)c=vec3(.30,.18,.10)*(abs(x-(e-.5)*1.4)>.4?.7:1.);
 }else if(t==far.y)c=go.y>0.?vec3(.74,.73,.69):mix(vec3(.36,.24,.14),vec3(.45,.14,.12),step(.6,e)*step(abs(hit.x),half0-.5));
 else c=paint*.86;
 float reach=hit.z;
 // Something stands between the window and the back wall: a desk with a lamp,
 // the back of a chair, a plant.
 float mid=.9+.9*e,tm=mid/go.z;
 if(tm<t){
  vec2 p=(at+go*tm).xy;p.y-=foot;p.x-=(b-.5)*half0*.9;float desk=step(abs(p.x),.72)*step(p.y,.76);
  bool body=desk>.5&&(p.y>.69||abs(p.x)>.64);
  if(body){c=vec3(.29,.18,.10);reach=mid;}
  else if(a>.35&&abs(p.x-.4)<.03&&p.y>.7&&p.y<1.08){c=vec3(.12,.11,.10);reach=mid;}
  else if(a>.35&&p.y>1.06&&p.y<1.26&&abs(p.x-.4)<.17-.28*(p.y-1.06)){c=mix(vec3(.55,.50,.38),vec3(1.9,1.35,.72),lamp);reach=.2;}
  else if(a<=.35&&length((p-vec2(-.3,1.02))*vec2(1.,.8))<.2+.07*sin(atan(p.y-1.02,p.x+.3)*9.)){c=vec3(.13,.24,.10);reach=mid;}
 }
 // Daylight fades with depth. A lit room is bright all the way back.
 float day=(1.-night)*(1.-.3*min(1.,weather))*(.20+.72*exp(-reach*.42));
 float bulb=.72+.5*exp(-.35*dot(hit-vec3(0.,head-.3,deep*.45),hit-vec3(0.,head-.3,deep*.45)));
 return c*(day+.045*night*vec3(.8,.95,1.3)+lamp*bulb*vec3(1.42,1.11,.72));
}
// Metres covered by one turn of a repeating window tile, with its direction.
vec2 tileSpan(vec2 uv,float across,float up){
 vec2 ax=vec2(dFdx(across),dFdy(across)),ux=vec2(dFdx(uv.x),dFdy(uv.x)),ay=vec2(dFdx(up),dFdy(up)),uy=vec2(dFdx(uv.y),dFdy(uv.y));
 return vec2(length(ax)/max(.00001,length(ux))*sign(dot(ax,ux)),length(ay)/max(.00001,length(uy))*sign(dot(ay,uy)));
}
// What a polished surface sees around it: sky and clouds, a broken line of roofs
// and trees with some lit windows, and the street below.
vec3 streetMirror(vec3 ray){
 float cloud=drift(ray.xz/(abs(ray.y)+.32)*1.7+3.)*.65+drift(ray.xz/(abs(ray.y)+.32)*4.3)*.35;
 vec3 sky=mix(fog*1.04,vec3(.26,.47,.80),clamp(ray.y*1.5,0.,1.));
 sky=mix(sky,vec3(.96,.97,1.),smoothstep(.5,.74,cloud)*.8*(1.-.5*weather));
 sky=mix(sky,fog*.94,min(1.,weather)*.7)*mix(1.,.13,night);
 float turn=atan(ray.z,ray.x)*7.,block=floor(turn),part=fract(turn);
 float roof=.10+.17*speck(vec2(block,4.)),tree=.05+.15*drift(vec2(turn*2.7,1.))+.03*drift(vec2(turn*17.,3.));
 vec3 brick=mix(vec3(.36,.22,.17),vec3(.47,.43,.36),step(.45,speck(vec2(block,9.))));
 vec2 pane=vec2(part*5.,ray.y*34.);
 float window=step(.3,fract(pane.x))*step(.42,fract(pane.y))*step(.03,ray.y),on=step(.6,speck(floor(pane)+block*7.));
 brick=mix(brick*mix(.8,.13,night),mix(vec3(.12,.16,.20)*mix(1.,.2,night),vec3(1.,.66,.31)*night,on*night),window*.85);
 vec3 row=mix(brick,vec3(.10,.17,.07)*mix(1.,.16,night),step(roof,tree)+(1.-step(roof,tree))*step(ray.y,tree*.55)*.7);
 float top=max(roof,tree);
 vec3 low=mix(vec3(.10,.10,.105),vec3(.27,.265,.255),smoothstep(-.55,-.02,ray.y))*mix(1.,.22,night);
 vec3 c=mix(row,sky,smoothstep(top-.012,top+.02,ray.y));
 return mix(low,c,smoothstep(-.035,.012,ray.y));
}
void main(){
 // The mirror image of a pool holds only what stands above the water.
 if(world.y<waterline)discard;
 int mat=-1;vec3 carved=vec3(0.);float relief0=0.;float id=tex.z;float wetMask=0.,pavement=0.,glazed=0.;vec4 col;float glow=0.,cave=1.,seeIn=0.;vec3 within=vec3(0.);
 vec3 face=cross(dFdx(offset),dFdy(offset));
 vec3 normal=face*inversesqrt(max(1e-30,dot(face,face)));
 normal*=dot(normal,cam-world)<0.?-1.:1.;
 // Leaves take their light from the round crown, not from flat cards.
 bool smoothed=id>116.5&&id<119.5;
 if(smoothed){vec3 round=normalize(crown);normal=dot(round,normal)<0.?-round:round;}
 else if(dot(crown,crown)>.01)normal=normalize(crown*vec3(1.,.8,1.));
 bool pane=id>119.4&&smoothed;
 // Rooms have their own light. A wall belongs to the side it faces.
 bool reading=false,hall=hallLight>.5;
 if(roomSpot.w>.5){
  vec3 at=world+normal*(world.y-roomSpot.z>9.7?.6:.25);vec2 p=at.xz-roomSpot.xy;
  ivec2 cell=ivec2(floor((vec2(dot(p,roomTurn.xy),dot(p,vec2(roomTurn.y,-roomTurn.x)))-roomTurn.zw)*4.));
  if(all(greaterThanEqual(cell,ivec2(0)))&&all(lessThan(cell,ivec2(512)))){
   vec2 room=texelFetch(roomMap,cell,0).rg*255.;float h=at.y-roomSpot.z;
   if(room.x>.5&&h>-.4&&h<room.y*.1){if(room.x>2.5){vec2 p=world.xz+normal.xz*.1-vec2(${tsC});hall=length(vec2(dot(p,vec2(${tsD})),dot(p,vec2(${-tsD[1]},${tsD[0]})))/vec2(${tsA},${tsB}))<1.;}else if(room.x>1.5)reading=h<7.||normal.y<.35;else hall=true;}
  }
 }
 if(pane)hall=false;
 // The wall and the painted leaves give way where one of Davenport's doors stands open.
 bool lobby=false;
 if(doorCut.w>0.){
  vec3 q=world-doorCut.xyz;float along=abs(q.x*doorTurn.y-q.z*doorTurn.x),deep=-dot(q.xz,doorTurn.xy);
  if(id>=0.&&id<120.5&&along<doorCut.w&&q.y>.01&&q.y<abs(doorTurn.z)&&deep>-.5&&deep<.34)discard;
  // Rising ground stays out of the hall behind it.
  if(id<-.5&&along<2.&&deep>.05&&deep<4.8&&q.y>-1.)discard;
  lobby=doorTurn.w>.5&&deep>.3&&deep<15.&&along<12.&&q.y>-3.2&&q.y<4.7;
 }
 if(bassLight>.5 && (id<-.5||abs(world.y-wrightOpening.z-.04)<.064) && distance(world.xz,wrightOpening.xy)<(id<-.5?2.3:2.08))discard;
 if(deepLight>.5&&id<-.5){
  // The ground gives way to the stairs, the library and the rooms below Davenport.
  vec3 q=bassPlace(world);
  if(q.x>-86.5&&q.x<-76.&&q.z>-2.4&&q.z<-.4||q.x>-98.1&&q.x<-75.9&&q.z>7.3&&q.z<20.7||q.x>-7.2&&q.x<-5.2&&q.z>6.2&&q.z<17.5||deepLight>2.5)discard;
 }
 if(labLight>.5&&id<40.){
  // Openings in the ground for the way down to the concourse and the lecture hall.
  vec3 q=bassPlace(world);bool under=q.x>-24.3&&q.x<13.2&&q.z>32.3&&q.z<58.6||q.x>5.5&&q.x<12.3&&q.z>15.9&&q.z<33.2;
  if(id<-.5&&(q.x>6.5&&q.x<10.2&&q.z>18.2&&q.z<25.4||labLight>2.5&&under||labLight>1.5&&q.x<-10.&&under))discard;
  if(id>=0.&&labLight>2.5&&q.x>5.5&&q.x<12.3&&q.z>31.4&&q.z<33.8&&q.y<-1.7)discard;
 }
 if(id<-.5){
 vec3 base=texture(land,tex.xy).rgb,overview=base;
 vec4 span=vec4(dFdx(offset.xz),dFdy(offset.xz));
 float reach=distance(world,cam),pixel=clamp(length(fwidth(world.xz))*.7,.0005,1.);
 float near=finish*(1.-smoothstep(9.,34.,reach));
 vec2 nearStreet=abs(world.xz-streetCenter);
 float inAtlas=1.-smoothstep(68.,123.,max(nearStreet.x,nearStreet.y));
 if(finish>.5&&reach<130.){
  // The overview texture blurs lawn into paving over several metres. Decide
  // which one a point belongs to and give the border an uneven, grown edge.
  float chroma=(base.g-base.b)/max(.02,base.g);
  float band=smoothstep(.07,.11,chroma)*(1.-smoothstep(.42,.5,chroma));
  float ragged=(drift(world.xz*2.3)-.5)*.07+(drift(world.xz*11.)-.5)*.05;
  float lawn=smoothstep(-.012,.012+.1*pixel,chroma-mix(.2,.125,inAtlas)+ragged);
  float mixed=clamp((chroma-.08)/.34,0.,1.);
  vec3 pure=mix(vec3(.85,.79,.70),vec3(.506,.6,.337),lawn)*base.r/mix(.85,.506,mixed);
  base=mix(base,pure,band*(1.-smoothstep(70.,130.,reach)));
 }
 vec3 grain=texture(art,vec3(world.xz*.18,14.)).rgb;
 vec2 bias=(world.xz-avatar.xz+vec2(.29,.19))*vec2(.93,1.16);
 float occ=1.-.48*exp(-3.2*dot(bias,bias))*avatar.y;
 vec3 soil=base*(.64+.71*grain);
 vec2 p=world.xz-survey.xy;
 vec2 bp=p-vec2(169.4,-133.4);
 float bu=dot(bp,vec2(.87758256,.47942554)),bv=dot(bp,vec2(-.47942554,.87758256));
 if(bassLight>.5&&abs(bu+56.)<5.&&abs(abs(bv-1.)-13.5)<5.)discard;
 if(bassLight>.5&&bu> -4.5&&((bu<1.7&&abs(bv-25.5)<1.49)||(bu<4.4&&abs(bv+23.)<1.49)))discard;
 // Actual opening in the granite terrace beside the Beinecke.
 vec2 garden=p-vec2(180.5,-242.225);
 if(survey.z>.5&&abs(dot(garden,vec2(.87758256,.47942554))-33.)<7.9248&&abs(dot(garden,vec2(-.47942554,.87758256)))<11.8872)discard;
 if(sunken>.5&&all(lessThan(abs(world.xz-stairArc.xy),vec2(stairArc.z+3.)))){
  vec2 v=world.xz-stairArc.xy;
  vec2 arc=vec2(dot(v,vec2(.87758256,.47942554)),dot(v,vec2(-.47942554,.87758256)));
  float run=(atan(arc.y,arc.x)-stairTurn)*stairArc.z;
  if(run> -2.4&&run<stairArc.w&&abs(length(arc)-stairArc.z)<2.55)discard;
 }
 float specialGround=0.;
 vec2 st=(p-vec2(60.,-310.))/240.;
 vec2 walk=vec2(dot(garden,vec2(.87758256,.47942554)),dot(garden,vec2(-.47942554,.87758256)));
 bool wallWalk=survey.z>.5 && (${wallWalkGLSL()});
 if(wallWalk || (survey.z>.5 && min(st.x,st.y)>0. && max(st.x,st.y)<1.)){
  vec3 m=wallWalk?vec3(1.,1.,0.):texture(art,vec3(st,24.)).rgb;
  specialGround=smoothstep(.1,.7,m.r+m.g+m.b);
  m=smoothstep(vec3(.37),vec3(.63),m);
  bool granite=!wallWalk&&m.r>m.g;
  vec2 tile=vec2(dot(p,vec2(.878,.479)),dot(p,vec2(-.479,.878)));
  if(wallWalk)tile=walk;
  tile/=wallWalk?vec2(.35,.175):(granite?vec2(1.3208):vec2(1.14,.61));
  if(!granite)tile.x+=.5*mod(floor(tile.y),2.);
  vec2 part=fract(tile),edge=min(part,1.-part);
  float seam=min(edge.x,edge.y);
  float aa=clamp(length(fwidth(p))*.44,.002,.3);
  float seamAA=clamp(max(fwidth(tile.x),fwidth(tile.y))*.55,.002,.45);
  float joint=1.-smoothstep(.003,.009+seamAA,seam);
  float varStone=fract(sin(dot(floor(tile),vec2(43.23,78.77)))*3424.42)-.5;
  vec3 slab=granite?vec3(.797,.798,.786):vec3(.59,.585,.558);
  if(wallWalk)slab=vec3(.765,.575,.475);
  float mineral=texture(art,vec3(p*1.92,14.)).r-.5;
  slab+=varStone*(granite?.053:.137)+.13*mineral+.14*(grain.r-.5);
  slab*=1.-.41*joint*(.017/(seamAA+.017));
  if(near>.01)slab*=mix(1.,slabWear(p,floor(tile),part,near,pixel),near);
  slab*=clamp(dot(overview,vec3(.51,.51,.51)),.58,1.);
  float shadeGround=clamp(dot(overview,vec3(.51,.51,.51)),.58,1.);
  vec3 grass=vec3(.485,.593,.303)*(.54+.93*grain+.33*mineral)*shadeGround;
  soil=mix(soil,grass*(.96+.04*sin(tile.x*1.9)),smoothstep(.33,.64,m.b));
  if(granite){
   vec2 band=abs(fract(tile/6.)-.5);
   slab*=1.-.122*(1.-smoothstep(.02,.028+aa*.08,min(band.x,band.y)));
   slab+=vec3(.028,.016,.001)*shadeGround;
  }
  soil=mix(soil,slab,smoothstep(.38,.6,m.r+m.g));
 }
 ${davenportShader}
 vec2 localRoad=world.xz-streetCenter;
 vec4 asphalt=texture(streets,localRoad/256.+.5);
 float roadBlend=1.-smoothstep(68.,123.,max(abs(localRoad.x),abs(localRoad.y)));
 float fleck=texture(art,vec3(world.xz*1.75,14.)).r-.5;
 if(survey.z>.5 && p.x< -90. && p.x> -224. && p.y< -59. && p.y> -176.)specialGround=1.;
 vec3 streetMat=asphalt.rgb*(1.+.37*(grain.r-.5)+.61*fleck);
 if(near>.01)asphalt.a=mix(asphalt.a,smoothstep(.36-pixel,.64+pixel,asphalt.a+.34*(drift(p*7.)-.5)),near);
 if(near>.01&&asphalt.r<.42){
  // Aggregate, worn patches, sealed repairs and cracks in the road surface.
  vec2 yard=vec2(dot(p,vec2(.88,.475)),dot(p,vec2(-.475,.88)))/vec2(5.4,3.1);
  vec2 lot=floor(yard),cut=abs(fract(yard)-.5);
  float repair=step(.86,speck(lot+5.1))*step(max(cut.x,cut.y),.36);
  float seal=step(.86,speck(lot+5.1))*(1.-smoothstep(.004,.012+pixel*.3,abs(max(cut.x,cut.y)-.36)));
  float stones=step(.86,speck(floor(p*34.)))*(1.-smoothstep(.012,.05,pixel));
  float wear=.9+.22*drift(p*.31)+.12*(drift(p*2.1)-.5);
  streetMat*=mix(1.,wear*(1.-.17*repair)*(1.-.34*seal)*(1.-.5*crackle(p*.52,.0045,pixel*.52)),near);
  streetMat+=near*stones*vec3(.075,.073,.068);
 }
 // The local street atlas stores warm pedestrian paving beneath the road paint.
 if(asphalt.r>.61&&asphalt.g>.54&&asphalt.b<asphalt.r-.068&&asphalt.b>.45){
  vec2 stone=vec2(dot(p,vec2(.88,.475)),dot(p,vec2(-.475,.88)))/vec2(1.18,.72);
  stone.x+=.5*mod(floor(stone.y),2.);
  vec2 part=abs(fract(stone+.5)-.5);
  float joint=min(part.x,part.y);
  float variation=fract(sin(dot(floor(stone),vec2(36.73,53.89)))*9137.35);
  float aa=clamp(length(fwidth(world.xz)),.001,.4);
  if(near>.01)streetMat*=mix(1.,slabWear(p,floor(stone),fract(stone),near,pixel),near);
  streetMat*=.9+.13*variation-.4*(1.-smoothstep(.003,.014+.35*aa,joint))*(.025/(aa+.025));
  streetMat*=clamp(dot(overview,vec3(.56)),.62,1.);
  asphalt.a*=1.-specialGround;
 }
 pavement=roadBlend*asphalt.a;
 soil=mix(soil,streetMat,pavement);
 float turf=smoothstep(.022,.07,soil.g-soil.r)*smoothstep(.05,.16,soil.g-soil.b);
 vec3 blades=texture(art,vec3(world.xz*.43,70.)).rgb;
 float broad=texture(art,vec3(world.xz*.043,14.)).r;
 float stripe=sin(dot(world.xz,vec2(1.15,.61)));
 soil*=mix(vec3(1.),(.52+1.06*blades)*(.88+.22*broad+.03*stripe),turf*(1.-smoothstep(23.,83.,distance(world,cam))));
 if(finish>.5&&turf>.05&&reach<110.){
  // Dry and lush patches, clover, bare spots and a scatter of fallen leaves.
  float far=1.-smoothstep(60.,110.,reach);
  float plot=drift(p*.085)*.6+drift(p*.31)*.4,tuft=drift(p*1.7);
  vec3 hue=mix(vec3(.84,.89,.94),vec3(1.03,.94,.92),smoothstep(.25,.75,plot));
  soil*=mix(vec3(1.),hue*(.88+.24*tuft),turf*far);
  if(near>.01){
   // A second, turned layer of blades hides the repeat of the first.
   mat2 turned=mat2(.82,.57,-.57,.82)*.71;
   float strands=textureGrad(art,vec3(turned*world.xz,70.),turned*span.xy,turned*span.zw).g;
   soil*=mix(1.,.62+1.05*strands,turf*near);
   float clover=smoothstep(.66,.8,drift(p*.72+19.))*smoothstep(.45,.6,drift(p*15.));
   soil=mix(soil,soil*vec3(.72,.98,.86),turf*near*clover*.8);
   soil=mix(soil,base*vec3(.78,.63,.60),turf*near*.55*smoothstep(.78,.92,drift(p*.47+41.)*.75+.25*tuft));
   vec2 cell=floor(p*2.6),spot=fract(p*2.6)-.5;
   float pick=speck(cell+8.),turn=6.283*speck(cell+2.);
   spot-=.28*(vec2(speck(cell+5.),speck(cell+6.))-.5);
   spot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*spot;
   float blade=length(spot*vec2(1.,2.1+1.6*abs(spot.x)*4.));
   float carpet=season<.5?.16:season<1.5?.05:season<2.5?.86:.10;
   float fallen=step(1.-carpet*smoothstep(season>1.5&&season<2.5?.25:.45,.8,drift(p*.13+3.)),pick)*(1.-smoothstep(.085,.10+pixel*2.6,blade));
   vec3 rust=mix(vec3(.62,.30,.10),vec3(.78,.58,.18),speck(cell+1.));
   if(season<.5)rust=mix(vec3(1.25,.86,.98),vec3(1.25,1.15,.45),step(.62,speck(cell+1.)));
   rust*=(.78+.4*step(abs(spot.y),.012));
   soil=mix(soil,rust*clamp(dot(base,vec3(.7)),.45,1.05),turf*near*fallen);
  }
 }
 float lawn=turf;
 // Mown grass is a deep, quiet green. Only the worn and sunny patches turn yellow.
 if(season<2.5)soil*=mix(vec3(1.),vec3(.80,.88,.74),lawn);
 if(season>2.5){
  // Dormant grass, then snow: deep on the lawns, shoveled to a thin crust on the paths.
  soil=mix(soil,dot(soil,vec3(.45,.45,.1))*vec3(1.16,1.05,.74),lawn*.62);
 }else if(season<.5)soil*=mix(vec3(1.),vec3(.93,.98,.90),lawn);
 if(snowCover>.01){
  float bank=drift(p*.6)*.6+drift(p*2.3)*.4,deepSnow=lawn*smoothstep(.98-1.2*snowCover,1.1-1.2*snowCover,bank+.2),crust=(1.-lawn)*snowCover*.62*smoothstep(.56,.74,drift(p*.9+7.)*.7+.3*grain.r);
  soil=mix(soil,vec3(.72,.76,.825)*(.93+.10*bank),max(deepSnow*.97,crust));
 }
 if(damp>.01||snow>.5){
  float wet=clamp(1.-8.*max(0.,base.g-base.r),0.,1.)*max(damp,snow);
  float low=.47+.17*(1.-max(damp,snow)),pool=smoothstep(low,low+.14,grain.r+.05*sin(world.x*.74+world.z*.93));
  float reflection=pow(1.-abs(normalize(cam-world).y),3.-1.3*pool);
  wetMask=(1.-snow)*(1.-.8*snowCover)*wet*(.3+.7*pool)*reflection;
  soil=mix(mix(soil*mix(1.,.62+.12*snow,max(damp,snow)),fog,wet*(.05+.42*reflection)*(.35+.65*pool)),vec3(.89,.91,.97),snow*(.35+.42*pool));
 }
 col=vec4(soil*occ,1.);
 }else{
 mat=id>105.5&&id<109.5?int(id-105.5):-1;
 vec3 tile=tex;
 bool windowed=finish>.5&&((id>24.5&&id<27.5)||(id>29.5&&id<31.5)||(id>35.5&&id<37.5))&&abs(normal.y)<.2;
 if(windowed&&openingAt(fract(tex.xy),id)&&distance(world,cam)<95.){
  vec3 wx=dFdx(offset),wy=dFdy(offset),along=normalize(vec3(-normal.z,0.,normal.x));
  vec2 tx=dFdx(tex.xy),ty=dFdy(tex.xy);
  float ax=dot(wx,along),ay=dot(wy,along),det=ax*wy.y-ay*wx.y,deep=(id<26.5&&id>25.5||id>29.5&&id<30.5?.15:.25)*(1.-smoothstep(55.,95.,distance(world,cam)));
  if(deep>.004&&abs(det)>1e-10)cave=recess(tile.xy,id,vec2(tx.x*wy.y-ty.x*wx.y,ax*ty.y-ay*tx.y)/det,along,normal,deep);
  col=textureGrad(art,tile,tx,ty);
 }else col=smoothed||id>119.5?vec4(1.):texture(art,id>109.5?vec3(tex.xy,id-4.):mat<0?tex:vec3(tex.xy,mat==2?111.:mat==3?2.:15.));
 if(col.a<.46)discard;
 if(id>119.5&&id<120.5){
  // Cut the card into two rows of tapering blades of different heights.
  float shown=0.;
  for(int row=0;row<2;row++){
   float x=row==0?tex.x:tex.x*.81+900.3,blade=floor(x);
   float tall=.42+.58*speck(vec2(blade,3.)),tilt=(speck(vec2(blade,5.))-.5)*.62*tex.y*tex.y;
   if(tex.y<tall&&abs(fract(x)-.5-tilt)<.19*(1.-tex.y/tall)+.015)shown=.72+.5*speck(vec2(blade,9.));
  }
  if(shown==0.)discard;
  col.rgb*=shown*mix(.86,1.14,smoothstep(0.,.8,tex.y))*(weather>1.5?.74:1.);
 }
 if(id>120.5)col.rgb=bassFinish(id,bassPlace(world),normal,clamp(length(fwidth(world))*.6,.0004,1.));
 // Per-bay occupancy, cool sky and a grazing-angle reflection on the glass.
 // Sash windows. A tint above 2.5 asks for painted bars, shade.g across and
 // shade.b up, drawn here so that they stay smooth at any distance. Above 5.5
 // the glass has no bars.
 bool sashed=abs(id-44.)<.2&&shade.r>2.5;
 if(sashed){
  vec2 px=fwidth(tex.xy)*.8+.0004,bars=max(shade.gb,vec2(1.)),q=fract(tex.xy);
  vec2 rim=min(q,1.-q),bar=abs(fract(q*bars+.5)-.5)/bars,slim=shade.r>3.5?vec2(.02):vec2(.021,.013),stile=vec2(.062,.036);
  vec2 lines=clamp((slim-bar)/px+.5,0.,1.)*min(vec2(1.),2.*slim/px),edges=clamp((stile-rim)/px+.5,0.,1.);
  float rail=clamp((.019-abs(q.y-.5))/px.y+.5,0.,1.),wood=shade.r>5.5?0.:max(max(max(lines.x,lines.y),max(edges.x,edges.y)),rail);
  col=mix(vec4(.17,.21,.25,.776),vec4(shade.r>4.5?vec3(.30,.17,.09):shade.r>3.5?vec3(.055,.06,.066):vec3(.93,.92,.88),1.),wood);
 }
 if(abs(id-44.)<.2||(id>=24.5&&id<32.5)||(id>35.5&&id<40.5)){

  // Each wall lights its own set of rooms. The wall's direction is rounded first, because
  // the raw one wavers from pixel to pixel and would speckle the glass.
  float faces=floor((atan(normal.z,normal.x)-.4974)/.02+.5)*.02+.4974;
  vec2 bay=floor(tex.xy)+(sashed?vec2(3.):floor(vec2(dot(world.xz,vec2(cos(faces),sin(faces)))*.41,id*7.+.5)));
  float occupancy=fract(sin(dot(bay,vec2(34.57,71.61)))*28341.32);
  float glazing=smoothstep(.02,.18,1.-col.a);glazed=glazing;
  vec3 ray=reflect(normalize(world-cam),normal);
  float fresnel=pow(max(0.,1.-abs(dot(normal,normalize(cam-world)))),3.);
  float skyline=smoothstep(-.14,.12,ray.y+.065*sin(30.*ray.x+14.*ray.z));
  vec3 reflected=mix(vec3(.09,.16,.145),mix(fog,vec3(.27,.51,.74),clamp(ray.y*1.4,0.,1.)),skyline);
  // Vertical panes reflect the broken skyline and a tight solar highlight.
  float haze=texture(art,vec3(ray.xz*.24+ray.yy*.42,14.)).r;
  reflected*=mix(vec3(.93,.98,1.04),vec3(.25,.34,.56),night)*(.81+.39*haze);
  vec3 glass=mix(col.rgb*(.73+.49*occupancy),reflected,.23+.54*fresnel);
  if(finish<.5||distance(cam,world)>85.)glass+=vec3(1.,.83,.55)*pow(max(0.,dot(ray,solar)),460.)*(1.-night)*(1.-.5*weather);
  float away=distance(world,cam);
  if(finish>.5&&away<85.&&abs(normal.y)<.5){
   vec3 wide=normalize(vec3(-normal.z,0.,normal.x)),look=normalize(world-cam);
   vec2 span=tileSpan(tex.xy,dot(world,wide),world.y),size=abs(span);
   // Church windows and glass walls taller than a floor keep the plain glass.
   float home=(1.-smoothstep(4.2,5.4,size.y))*(1.-smoothstep(5.,7.,size.x))*step(.3,min(size.x,size.y))*(1.-smoothstep(55.,85.,away));
   if(home>0.){
    float on=step(.77,occupancy)*night;
    vec3 inner=roomBehind((fract(tex.xy)-.5)*span,size,vec3(dot(look,wide),look.y,-dot(look,normal)),bay+id,on);
    float bounce=.10+.78*fresnel;
    // The room has its own light, so it is laid in after the wall is lit.
    glass=mix(glass,reflected,home);within=inner;seeIn=home*glazing*(1.-bounce*(1.-.6*on));
    glow=0.;
   }else if(occupancy>.77)glow=glazing*night;
   if(occupancy>.77)glass=mix(glass,vec3(.98,.66,.34),(1.-home)*(.1+.68*smoothstep(.04,.31,1.-sun.r)));
  }else{
  if(occupancy>.77)glow=glazing*night;
  if(occupancy>.77)glass=mix(glass,vec3(.98,.66,.34),.1+.68*smoothstep(.04,.31,1.-sun.r));
  }
  col.rgb=mix(col.rgb,glass,glazing);
  col.rgb*=.87+.13*smoothstep(.0,.26,fract(tex.y));
  if(sashed)col.rgb/=shade;
 }
 if((id>14.5&&id<17.5)||(id>24.5&&id<34.5)||(id>35.5&&id<40.5)||abs(id-5.)<.2){
  vec2 pl=abs(normal.y)>.72?world.xz:vec2(abs(normal.x)>abs(normal.z)?world.z:world.x,world.y);
  float grain=texture(art,vec3(pl*.128,14.)).r;
  col.rgb*=.85+.29*grain+.021*sin(pl.x*1.9+sin(pl.y*.82));
 }
 if(id>1.8&&id<2.2)col.rgb*=.82+.35*texture(land,world.xz/3600.+.5).rgb;
 carved=col.rgb;float tooled=0.;
 bool outdoors=!hall&&!reading&&bassLight<1.5&&deepLight<1.5&&underArchive<.5;
 if(finish>.5&&outdoors){
  float reach=distance(world,cam),pixel=length(fwidth(world))*.6;
  bool wall=(id>=-.1&&id<2.)||(id>4.5&&id<8.)||(id>14.5&&id<17.5)||(id>24.5&&id<32.5)||(id>35.5&&id<40.5);
  bool roof=(id>1.8&&id<2.2)||(id>32.5&&id<34.5);
  // Measure along the campus grid. Coordinates taken from the derived normal
  // itself would jitter from pixel to pixel this far from the origin.
  vec2 grid=vec2(dot(world.xz,vec2(.878,.479)),dot(world.xz,vec2(-.479,.878)));
  vec2 facingGrid=abs(vec2(dot(normal.xz,vec2(.878,.479)),dot(normal.xz,vec2(-.479,.878))));
  bool turned=facingGrid.x>facingGrid.y;
  // Wall direction snapped to sixteenths of a turn from the campus grid. A raw
  // derivative normal would make the photographs shimmer.
  float lean=length(normal.xz);vec3 along=vec3(0.),rise=vec3(0.,1.,0.);
  if(scanned>.5&&(wall||roof||mat>=0)&&reach<260.){
   float bearing=floor((atan(normal.z,normal.x)-.4974)/.3927+.5)*.3927+.4974;
   along=vec3(-sin(bearing),0.,cos(bearing));rise=normalize(vec3(-cos(bearing)*normal.y,max(.05,lean),-sin(bearing)*normal.y));
  }
  if(mat>=0){
   float lit;bool level=abs(normal.y)>.94;
   vec2 place=level?grid:vec2(dot(world,along),world.y/max(.25,lean));
   bool formed=id>106.2&&id<106.5;vec3 tone=level?vec3(1.):formed?castRubble(vec2(place.x,world.y),along,rise,normal,pixel,lit):photo(mat,place,along,rise,normal,lit);if(level)lit=1.;else if(mat==2)tone*=laidBrick(vec2(place.x,world.y),along,rise,normal,pixel,lit);if(mat<3)aging=scanned;
   vec2 q=vec2(place.x,world.y);
   float age=drift(q*vec2(.27,.21)),run=drift(vec2(q.x*2.9,q.y*.16));
   tone*=mix(vec3(.86,.87,.90),vec3(1.10,1.07,1.02),smoothstep(.2,.8,age))*(1.-.2*smoothstep(.56,.82,run));
   col.rgb=mix(col.rgb,vec3(.74)*tone*lit,scanned);
  }
  if(wall&&abs(normal.y)<.72&&reach<115.){
   float across=turned?grid.y:grid.x;
   vec2 q=vec2(across,world.y);
   // Leave panes alone. They are the cool or very dark parts of each tile.
   // Read them from a coarse mip, or grain in the art would speckle the mask.
   vec3 soft=textureLod(art,tile,2.5).rgb;
   float light=dot(soft,vec3(.33));
   float pane=smoothstep(-.035,.02,soft.b-soft.r)*smoothstep(.60,.46,light)+smoothstep(.2,.1,light);
   float solid=1.-clamp(pane,0.,1.),fade=1.-smoothstep(62.,115.,reach);
   // Broad discoloration keeps one bay from looking like a copy of the next.
   float age=drift(q*vec2(.21,.17))*.6+drift(q*vec2(.83,.61)+9.)*.4;
   vec3 tone=mix(vec3(.84,.86,.90),vec3(1.12,1.08,1.01),smoothstep(.2,.8,age));
   // Rain runs down from ledges in narrow, uneven streaks.
   float run=drift(vec2(across*2.9,world.y*.16))*.6+drift(vec2(across*8.7,world.y*.34))*.4;
   float streak=smoothstep(.56,.82,run)*smoothstep(.25,.7,drift(q*vec2(.19,.11)+23.));
   tone*=1.-.24*streak;
   vec3 aged=tone;float covered=1.;
   // Lay real courses over the painted ones: bricks 21 cm long with pale
   // mortar, or the squared blocks of a stone wall with rough-cut faces.
   float ratio=soft.r/max(.02,soft.g),brick=smoothstep(1.25,1.4,ratio)*smoothstep(1.16,1.3,col.r/max(.02,col.g));
   bool red=brick>.5,wood=abs(id-30.)<.3;
   vec2 size=red?vec2(.215,.075):vec2(.62,.31),unit=q/size;
   float row=floor(unit.y);unit.x+=red?.5*mod(row,2.):.37*mod(row*1.7,1.9);
   vec2 cellId=floor(unit),part=fract(unit);
   float fine=1.-smoothstep(.02,.07,pixel);
   float each=(speck(cellId)-.5)*(1.-smoothstep(.03,.16,pixel));
   if(red&&scanned>.5){covered=1.;}
   else if(red){
    vec2 rim=min(part,1.-part)*size;
    float gap=min(rim.x,rim.y),joint=1.-smoothstep(.0045,.0065+pixel*.9,gap);
    joint*=min(1.,.011/(pixel*.8+.004));
    vec3 clay=mix(col.rgb,soft,.72*fine);
    // Some headers were fired darker, near the kiln wall.
    float burnt=step(.88,speck(cellId+7.7))*(1.-smoothstep(.03,.12,pixel));
    clay*=(1.+.42*each)*(1.-.38*burnt);
    vec3 mortar=mix(vec3(.62,.57,.51),vec3(dot(soft,vec3(.4))),.45);
    col.rgb=mix(col.rgb,mix(clay,mortar,joint*.72),solid*brick*fade);
    if(scanned<.5)tooled=(-.75*joint+.5*each+.3*drift(q*41.))*solid*fine;
   }else if(wood){
    // Painted clapboards, each lapped over the one below, with butt joints.
    float lap=q.y/.128,board=floor(lap),up=fract(lap),wide=1.-smoothstep(.025,.11,pixel);
    float trimmed=smoothstep(.10,.16,dot(col.rgb,vec3(.33))-dot(texelFetch(art,ivec3(4,40,30),0).rgb,vec3(.33)));
    float laid=(1.-trimmed)*smoothstep(-.10,-.02,min(col.r,col.b)-col.g+.03);covered=0.;
    float end=abs(fract(q.x/5.2+speck(vec2(board,2.))*7.)-.5)*5.2;
    float shadow=1.-smoothstep(.0,.16+pixel*2.,1.-up),butt=(1.-smoothstep(.003,.006+pixel,end))*fine;
    tone=mix(vec3(1.),mix(vec3(.93,.94,.96),vec3(1.05,1.04,1.01),smoothstep(.2,.8,age)),.8)*(1.-.10*streak);
    col.rgb=mix(col.rgb,vec3(.80,.80,.765),laid*solid*fade);
    tone*=1.-laid*wide*(.42*shadow+.10*(1.-up)-.05)-.13*laid*butt;
    tone*=1.+.035*laid*(speck(vec2(board,floor(q.x/5.2+speck(vec2(board,2.))*7.+.5)))-.5);
    tooled=laid*wide*.5*up;
    // Brush marks and old layers of paint up close.
    tone*=1.+laid*(1.-smoothstep(2.,9.,reach))*(.16*drift(vec2(q.x*7.,q.y*160.))+.10*drift(vec2(q.x*31.,q.y*310.))-.12);
   }else{
    // Dressed window trim is smoother and paler than the wall, and has no joints.
    float coarse=dot(textureLod(art,tile,5.).rgb,vec3(.33)),trim=smoothstep(.09,.17,dot(col.rgb,vec3(.33))-max(.42,coarse));
    float laid=1.-trim;each*=laid;covered=laid;
    tone*=1.+.42*each;
    // A few blocks are browner or bluer, as in a real load of quarried stone.
    float seamHue=speck(cellId+4.4);
    tone*=mix(vec3(1.),seamHue>.5?vec3(1.09,1.,.88):vec3(.93,.99,1.06),.75*laid*step(.3,abs(seamHue-.5)*2.)*(1.-smoothstep(.05,.2,pixel)));
    if(scanned<.5){
    // Rough joints: shade under each block, a lit edge along its top.
    vec2 lip=min(part,1.-part)*size;float seam=min(lip.x,lip.y)+.012*(drift(q*17.)-.5);
    float jointed=(1.-smoothstep(.006,.016+pixel*.9,seam))*min(1.,.02/(pixel*.8+.006));
    jointed*=laid;tone*=1.-.42*jointed;
    tone*=1.+.13*fine*smoothstep(.8,.97,part.y)*(1.-jointed);
    // Hammered faces swell toward the middle of every block.
    float rough=drift(q*6.3)*.55+drift(q*15.)*.3+drift(q*37.)*.15;
    tooled=(1.5*rough+.4*each-.7*jointed)*solid*(1.-smoothstep(.012,.05,pixel));
    tone*=mix(1.,.82+.36*rough,laid);tooled*=laid;
    }
   }
   // Glass sits back from the wall. The lintel shades its upper edge, and each
   // window has its own blind, curtain and piece of sky.
   if(pane>.02&&id>14.5&&abs(id-15.)>.2&&abs(id-17.)>.2){
    float perMetre=length(vec2(dFdx(tex.y),dFdy(tex.y)))/max(.00001,length(vec2(dFdx(offset.y),dFdy(offset.y))));
    vec3 above=textureLod(art,vec3(tile.x,tile.y+.17*perMetre,id),1.5).rgb;
    float open=smoothstep(-.035,.02,above.b-above.r)*smoothstep(.60,.46,dot(above,vec3(.33)))+smoothstep(.2,.1,dot(above,vec3(.33)));
    float sunk=clamp(pane,0.,1.)*(1.-clamp(open,0.,1.));
    float dark=clamp(pane,0.,1.)*mix(.62,1.,smoothstep(.24,.12,light))*smoothstep(.55,.38,dot(col.rgb,vec3(.33)))*(1.-smoothstep(.004,.018,col.g-max(col.r,col.b)));
    vec2 bay=floor(tex.xy)+floor(vec2(across*.05,world.y*.03));
    bay+=floor(id+.5);float who=speck(bay),drop=speck(bay+3.);
    vec3 flat0=normalize(floor(normal*20.+.5)),ray=reflect(normalize(world-cam),flat0);
    float graze=pow(1.-abs(dot(flat0,normalize(cam-world))),3.);
    float cloud=drift(ray.xz*3.1+vec2(ray.y*4.,who*5.));
    vec3 heaven=mix(vec3(.17,.23,.22),mix(vec3(.34,.52,.74),vec3(.88,.92,.96),smoothstep(.42,.72,cloud)),smoothstep(-.02,.2,ray.y+.3*(cloud-.5)));
    heaven*=mix(1.,.16,night);
    vec3 room=mix(vec3(.055,.06,.07),vec3(.12,.10,.08),who);
    float deepIn=0.;
    if(reach<75.){
     vec3 wide=normalize(vec3(-flat0.z,0.,flat0.x)),look=normalize(world-cam);
     vec2 span=tileSpan(tex.xy,dot(world,wide),world.y),size=abs(span);
     deepIn=(1.-smoothstep(4.5,5.6,max(size.x,size.y)))*step(.4,min(size.x,size.y))*(1.-smoothstep(48.,75.,reach));
     if(deepIn>0.)within=roomBehind((fract(tex.xy)-.5)*span*.8,size*.8,vec3(dot(look,wide),look.y,-dot(look,flat0)),bay,step(.62,who)*night);
    }
    // A pale blind pulled part of the way down in about half the windows.
    float blind=step(.5,who)*step(1.-(.12+.4*drop),fract(tex.y));
    room=mix(room,vec3(.62,.58,.49)*(.9+.1*sin(world.y*62.)*fine)*mix(1.,.3,night),blind*.85);
    vec3 pane3=mix(room,heaven,(blind>.5?.14:mix(.48,.29,deepIn))+.45*graze);
    if(who>.62)pane3=mix(pane3,vec3(1.,.72,.38)*.95,night*.8*(1.-.85*deepIn));
    if(who>.62)glow=max(glow,dark*night*.8*(1.-.75*deepIn));
    col.rgb=mix(col.rgb,pane3,dark*fade*.92);
    if(deepIn>0.)seeIn=dark*fade*deepIn*(1.-.85*blind)*(1.-.16-.6*graze);
    col.rgb*=1.-(windowed?.2:.68)*sunk*fade*(1.-.6*night);
   }
   // Pits, tooling and mineral grain at arm's length.
   float close=(1.-smoothstep(5.,26.,reach))*(1.-smoothstep(.006,.022,pixel));
   if(close>.01&&scanned<.5){
    float grit=drift(q*23.+drift(q*9.)*2.)*.6+drift(q.yx*51.)*.4;
    float pit=smoothstep(.77,.9,drift(q*19.+4.));
    tone*=1.+close*(.17*(grit-.5)-.12*pit);
   }
   col.rgb*=mix(vec3(1.),tone,solid*fade);
   relief0=tooled;
   if(scanned>.5){
    // The photographs take over the masonry between painted windows and trim.
    float lit;int m=red?2:(id>14.8&&id<14.9)||(id>24.5&&id<25.5)||(id>30.5&&id<31.5)||(id>35.5&&id<37.5)?0:1;
    vec3 stone=photo(m,vec2(dot(world,along),world.y),along,rise,normal,lit);
    if(m==2)stone*=laidBrick(vec2(dot(world,along),world.y),along,rise,normal,pixel,lit);
    vec3 plain=mix(vec3(dot(soft,vec3(.33))),soft,red?.80:.84);
    float share=wood?0.:solid*(red?brick:covered)*fade;
    col.rgb=mix(col.rgb,plain*stone*lit*aged,share);relief0*=1.-share;raked*=share;worn*=share;aging=share;
   }
  }else if(abs(id-33.)<.2&&abs(normal.y)>.97&&reach<180.){
   // Flat membrane roofs have long welded sheets, unlike pitched slate.
   // Soften the welds as their width falls below a pixel in flight.
   vec2 sheet=grid/vec2(2.4,8.);
   sheet.y+=.5*mod(floor(sheet.x),2.);
   vec2 edge=abs(fract(sheet+.5)-.5)*vec2(2.4,8.);
   float weld=1.-smoothstep(.015,.045+pixel,min(edge.x,edge.y));
   float wear=drift(grid*vec2(.65,.13))*.6+drift(grid*.21)*.4;
   float tone=.90+.19*wear+.07*(speck(floor(sheet))-.5);
   tone-=.19*weld*(1.-smoothstep(.04,.28,pixel));
   col.rgb*=mix(tone,1.,smoothstep(95.,180.,reach));
  }else if(roof&&reach<125.){
   // Slates of different cuts, weather stains and a little moss.
   vec2 q=world.xz,course=turned?grid.yx:grid;
   vec2 slate=course/vec2(.34,.22);slate.x+=.5*mod(floor(slate.y),2.);
   float each=(speck(floor(slate))-.5)*(1.-smoothstep(.05,.26,pixel));
   float stain=drift(q*.24)*.6+drift(q*1.1)*.4,fade=1.-smoothstep(70.,125.,reach);
   vec3 tone=vec3(.86+.28*stain)*(1.+.26*each);
   tone=mix(tone,tone*vec3(.86,1.0,.80),smoothstep(.62,.84,drift(q*.45+13.)));
   col.rgb*=mix(vec3(1.),tone,fade);
   if(scanned>.5&&abs(normal.y)<.97){
    float lit;vec3 stone=photo(3,vec2(dot(world,along),world.y/max(.25,lean)),along,rise,normal,lit);
    vec3 plain=textureLod(art,tex,6.).rgb*(.86+.28*stain);
    if(id<2.5)plain*=.82+.35*texture(land,world.xz/3600.+.5).rgb;
    col.rgb=mix(col.rgb,plain*stone*lit,fade);
   }
  }else if(abs(id-35.)<.2&&reach<120.){
   // Leaf clusters vary in color and thin out along the crown's outline.
   float facing=abs(dot(normal,(cam-world)/max(.01,reach)));
   float cluster=drift(tex.xy*5.3),leaf=drift(tex.xy*31.);
   if(facing<.42&&leaf*.55+cluster*.45>.30+facing*1.5&&reach<75.)discard;
   vec3 tone=mix(vec3(.74,.84,.88),vec3(1.20,1.09,.80),cluster)*(.84+.32*leaf);
   col.rgb*=mix(tone,vec3(1.),smoothstep(70.,120.,reach));
  }else if(abs(id-116.)<.2){
   col.rgb*=.8+.4*drift(world.xz*.9+world.y*.7);
  }else if(abs(id-14.)<.2&&reach<30.&&abs(normal.y)<.9){
   // Bark furrows run up the trunk.
   float ridge=drift(vec2(tex.x*30.,tex.y*2.2+world.y*.6))*.65+drift(vec2(tex.x*71.,world.y*7.))*.35;
   col.rgb*=mix(1.,.55+.86*ridge,1.-smoothstep(12.,30.,reach));
  }
 }
 }
 col.rgb*=cave;
 if(ledgeSnow>.01&&id>0.&&id<116.5&&normal.y>.25&&dot(crown,crown)<.01){
  // Snow settles on roofs, sills and benches, thinner where they are steep.
  float bank=drift(world.xz*.5)*.6+drift(world.xz*2.1)*.4;
  // The surface is multiplied by its paint later on, which snow must cancel.
  col.rgb=mix(col.rgb,vec3(.72,.76,.825)*(.93+.10*bank)/max(shade,vec3(.1)),ledgeSnow*smoothstep(.2,.75,normal.y)*smoothstep(.12,.42,bank)*.94);
 }
 // Keep thin window reveals separated from their masonry even in long flyovers.
 ${clipRange?'':'gl_FragDepth=log2(1.+1./gl_FragCoord.w)/12.;'}
 float d=length(world-cam);
 // Subtle cool shade on sun-facing geometry's opposite side.
 // Derive shallow relief in metres from the texture gradient. Fade out before subpixel detail.
 vec3 dx=dFdx(offset),dy=dFdy(offset);
 float height=dot(carved,vec3(.28,.56,.16))+(id<-.5?0.:relief0);
 vec2 grad=vec2(dFdx(height),dFdy(height));
 bool masonry=(id>=-.1&&id<2.)||(id>4.5&&id<8.)||(id>14.5&&id<17.5)||(id>24.5&&id<34.5)||(id>35.5&&id<40.5);
 if(masonry&&d<45.){
  vec3 tangent=cross(dy,normal),bitangent=cross(normal,dx);
  vec3 relief=(grad.x*tangent+grad.y*bitangent)/max(.000001,abs(dot(dx,tangent)));
  normal=normalize(normal-relief*(.014*(1.-smoothstep(10.,45.,d))/(1.+.025*length(relief))));
 }
 bool person=id>117.05&&id<117.45,flesh=person&&id>117.3,strands=person&&id<117.15;float gleam=0.;
 if(person&&d<26.){
  // Folds and weave in cloth, single strands in hair, and pores in skin, fading with distance.
  float close=1.-smoothstep(9.,26.,d),fine=1.-smoothstep(1.5,5.,d),bump;
  if(strands){
   float lock=drift(vec2(tex.x*95.,tex.y*7.)),strand=drift(vec2(tex.x*420.,tex.y*13.));
   bump=.0045*lock+.0012*strand*fine;col.rgb*=mix(1.,.74+.34*lock+.24*strand*fine,close);gleam=close;
  }else if(flesh){bump=.0002*drift(tex.xy*900.)*fine;col.rgb*=1.+close*.07*(drift(tex.xy*34.)-.5);}
  else{
   float fold=drift(vec2(tex.x*13.+tex.y*9.,tex.y*17.-tex.x*5.))*.65+drift(vec2(tex.x*31.-tex.y*15.,tex.y*24.))*.35;
   float weave=sin(tex.x*1500.)*sin(tex.y*1500.)*(1.-smoothstep(.5,1.6,1500.*max(length(vec2(dx.x,dy.x)),length(dx))));
   bump=.011*fold+.00008*weave*fine;col.rgb*=1.+close*(.2*(fold-.5)+.035*weave*fine);
  }
  float px=dFdx(bump),py=dFdy(bump);vec3 across=cross(dy,normal),along=cross(normal,dx);float area=dot(dx,across);
  vec3 lean=(px*across+py*along)/(abs(area)<1e-9?1e-9:area);
  normal=normalize(normal-close*.75*lean/(1.+.5*length(lean)));
 }
 if(abs(id-13.35)<.05&&d<70.){
  // Poured concrete: broad stains, sand and pebbles in the face, a broomed finish and hairline cracks.
  vec2 q=abs(normal.y)>.5?world.xz:vec2(dot(world.xz,normalize(vec2(-normal.z,normal.x)+1e-5)),world.y);
  float near=1.-smoothstep(3.,13.,d),mid=1.-smoothstep(24.,70.,d);
  float cloud=drift(q*.33)*.6+drift(q*1.45+7.)*.4,sand=drift(q*88.),stone=drift(q*61.+3.),broom=drift(vec2(q.x*.8+q.y*.6,(q.y*.8-q.x*.6)*46.)*vec2(2.,1.));
  float wander=drift(q*.42+19.)+.16*drift(q*2.6)+.05*drift(q*9.),crack=(1.-smoothstep(.0015,.007,abs(wander-.62)))*smoothstep(.5,.62,drift(q*.17+31.))*near;
  float pebble=smoothstep(.72,.86,stone),spot=smoothstep(.70,.80,drift(q*4.7+11.))*smoothstep(.45,.6,cloud);
  col.rgb*=1.+mid*(.26*(cloud-.5)-.07*spot)+near*(.17*(sand-.5)+.08*(broom-.5)-.075*pebble);
  col.rgb*=mix(vec3(1.),vec3(.965,.985,1.02),mid*smoothstep(.35,.7,drift(q*.21+5.)));
  col.rgb*=1.-.42*crack;
  float rise=near*(.0011*sand+.0016*broom-.004*crack),px=dFdx(rise),py=dFdy(rise);
  vec3 across=cross(dy,normal),along=cross(normal,dx);float area=dot(dx,across);
  vec3 lean=(px*across+py*along)/(abs(area)<1e-9?1e-9:area);
  normal=normalize(normal-.8*lean/(1.+.6*length(lean)));
 }
 // Surfaces painted in one color: carved stone and painted trim, iron, and wood.
 // Their color says which one it is. Each gets its own grain, relief and shine.
 int solidKind=0;float solidRough=0.;
 if((abs(id-13.)<.02||abs(id-116.7)<.05)&&underArchive<.5&&finish>.5&&d<48.){
  bool within_=hall||reading||bassLight>1.5||deepLight>1.5;
  float top=max(shade.r,max(shade.g,shade.b)),low=min(shade.r,min(shade.g,shade.b)),hue=(top-low)/max(top,.01);
  if(top<1.22)solidKind=top<.24&&hue<.75?2:shade.r>shade.g*1.22&&shade.g>shade.b*1.12&&top<.72?3:hue<.42&&top>.3?1:0;
  // Rooms light their own stone and iron. Their desks, doors and benches still get a grain.
  if(within_&&solidKind!=3)solidKind=0;
  if(solidKind>0){
   bool side=abs(dot(normal.xz,vec2(.878,.479)))>abs(dot(normal.xz,vec2(-.479,.878)));
   vec2 ground2=vec2(dot(world.xz,vec2(.878,.479)),dot(world.xz,vec2(-.479,.878)));
   vec2 q=abs(normal.y)>.6?ground2:vec2(side?ground2.y:ground2.x,world.y);
   float px=length(fwidth(world))*.6,near=(1.-smoothstep(5.,15.,d))*(1.-smoothstep(.004,.016,px)),mid=1.-smoothstep(26.,48.,d),bump=0.;
   float broad=drift(q*.9)*.6+drift(q*3.7+5.)*.4;
   if(solidKind==1){
    // Warm grey stone is laid in blocks with thin joints and worn edges. Painted trim is not.
    float quarried=smoothstep(.07,.12,hue)*(1.-smoothstep(.95,1.02,top))*step(id,100.);aging=max(aging,.8*max(quarried,step(100.,id)));
    if(quarried>.01){
     bool lying=abs(normal.y)>.6;vec2 u=q/vec2(.94,lying?.94:.47);u.x+=lying?0.:.5*mod(floor(u.y),2.)+.13*speck(vec2(floor(u.y),8.));
     vec2 e=min(fract(u),1.-fract(u))*vec2(.94,lying?.94:.47);float gap=min(e.x,e.y)+.004*(drift(q*21.)-.5);
     float joint=(1.-smoothstep(.0035,.006+px*.9,gap))*min(1.,.008/(px*.7+.003)),soft_=1.-smoothstep(.006,.034,gap);
     col.rgb*=1.+quarried*mid*(.13*(speck(floor(u)+2.)-.5)-.36*joint+.05*soft_*(1.-joint));bump-=quarried*near*.0035*soft_;
    }
    // Fine tooling, small pits, and rain stains that gather under ledges.
    float sand=drift(q*74.),tool=drift(vec2(q.x*31.,q.y*9.)),pit=smoothstep(.76,.9,drift(q*27.+4.)),run=drift(vec2(q.x*6.1,q.y*.42));
    col.rgb*=1.+mid*(.11*(broad-.5)-.05*smoothstep(.58,.84,run)*(1.-abs(normal.y)))+near*(.15*(sand-.5)+.07*(tool-.5)-.075*pit);
    col.rgb*=mix(vec3(1.),mix(vec3(.985,.994,1.008),vec3(1.012,1.,.982),broad),mid);
    bump+=near*(.0009*sand+.0011*tool-.0014*pit);solidRough=.10*(sand-.5)+.12*pit;
   }else if(solidKind==2){
    // Iron and dark paint: brushed coats, with dust on whatever faces up.
    float coat=drift(q*vec2(38.,21.)),chip=smoothstep(.80,.88,drift(q*13.+9.));
    col.rgb*=1.+mid*.35*(broad-.5)+near*(.22*(coat-.5)+.5*chip);
    col.rgb+=mid*vec3(.020,.019,.016)*smoothstep(.4,.9,normal.y)*broad;
    bump=near*(.0007*coat+.0005*chip);solidRough=.18*(broad-.4)+.25*chip;
   }else{
    // Boards: long grain, darker rings and worn, paler edges.
    vec2 g=abs(normal.y)>.6||fwidth(q.x)>fwidth(q.y)*3.?q.yx:q;
    float ring=drift(vec2(g.x*58.,g.y*2.1)),pore=drift(vec2(g.x*210.,g.y*6.));
    col.rgb*=1.+mid*.22*(broad-.5)+near*(.34*(ring-.5)+.16*(pore-.5));
    bump=near*(.0012*ring+.0005*pore);solidRough=.2*(.5-ring);
   }
   if(near>.01){
    float hx=dFdx(bump),hy=dFdy(bump);vec3 across=cross(dy,normal),along=cross(normal,dx);float area=dot(dx,across);
    vec3 lean=(hx*across+hy*along)/(abs(area)<1e-9?1e-9:area);
    normal=normalize(normal-.8*lean/(1.+.7*length(lean)));
   }
  }
 }
 float facing=dot(normal,solar);
 // Light seeps a little way around skin.
 if(flesh){
  facing=facing*.88+.09;
  // Deep skin tones keep their warmth and shape in the shade.
  float tone=dot(col.rgb,vec3(.3,.6,.1));col.rgb*=1.+.75*(1.-smoothstep(.1,.42,tone));
 }
 float direct=smoothstep(-.24,.72,facing);
 // Broad sky fill on upper surfaces, warm bounce underneath overhangs.
 float skyView=.5+.5*normal.y;
 vec3 lightTint=mix(vec3(.78,.84,.94),vec3(1.025,1.01,.99),direct);
 // Drifting clouds dim the sun over a block at a time, with soft edges.
 float clouded=0.;
 if(clouds.z>.01&&d<600.){vec2 q=world.xz*.0058+clouds.xy;clouded=smoothstep(.60,.76,drift(q)*.66+drift(q*2.7+5.)*.34)*clouds.z*(1.-smoothstep(380.,600.,d));}
 vec3 c=col.rgb*shade*sun*mix(lightTint,vec3(1.),id<-.5?.88:.12);
 if(id>-.5){
  vec3 fill=mix(vec3(.92,.84,.78),vec3(1.02,1.04,1.08),skyView);
  c*=mix(fill,vec3(1.),.57*direct);
  float grazing=1.-clamp(dot(normal,(cam-world)/max(.01,d)),0.,1.);
  c+=vec3(.037,.051,.068)*grazing*grazing*skyView*(1.-.6*direct);
 }
 if(abs(id-35.)<.2||abs(id-116.)<.2){
  float backlit=pow(max(0.,dot((world-cam)/max(.01,d),solar)),4.);
  c*=vec3(1.06,1.03,.92)+(vec3(.85,.76,.16)*backlit+vec3(.20,.19,.02)*direct)*(1.-night);
 }
 if(night>.01 && d<55.){
  // Once the lantern is knocked over it immediately stops illuminating the scene.
  float radiance=0.,screened=0.;
  // Light from the side picks out every joint and chip in the wall.
  vec3 textured=normalize(normal+1.5*raked);
  for(int i=0;i<4;i++){
   vec3 delta=lanterns[i].xyz-world;
   float d2=dot(delta,delta);
   float cone=.15+.85*smoothstep(-.38,.74,delta.y*inversesqrt(.1+d2));
   float bounce=.20+.80*max(0.,dot(textured,delta)*inversesqrt(.1+d2));
   float glow=(normal.y>.5?min(1.,lanterns[i].w):lanterns[i].w)*cone*bounce*(1.-smoothstep(30.,128.,d2))/(1.+.09*d2);
   // Someone between the lamp and the pavement throws a long shadow, softer farther out.
   if(normal.y>.8&&glow>.004)for(int j=0;j<walkerCount;j++){
    vec2 a=world.xz-walkers[j].xz;if(dot(a,a)>72.||abs(world.y-walkers[j].y)>.3)continue;
    float along=clamp(-dot(a,delta.xz)/max(.01,dot(delta.xz,delta.xz)),0.,1.),high=world.y+delta.y*along-walkers[j].y;
    float girth=high<.8?.13:high<1.45?.22:.12,soft=.05+.045*length(a),gap=length(a+delta.xz*along);
    float dark=(1.-smoothstep(girth-soft,girth+soft,gap))*(1.-smoothstep(walkers[j].w-.08,walkers[j].w+.05,high));
    screened=max(screened,dark*min(1.,glow*4.));glow*=1.-.9*dark;
   }
   radiance+=glow;
  }
  radiance=max(radiance,nightGlow(world,textured).x*(1.-.9*screened));
  c=c*(1.-.34*screened*night)+night*vec3(1.,.67,.32)*radiance*(col.rgb*shade+.065);
 }else if(night>.01)c+=night*vec3(1.,.67,.32)*nightGlow(world,normal).x*(col.rgb*shade+.065);
 // Harkness is lit from its own balconies after dark. The light climbs the carving from below.
 if(night>.01&&flood.w>0.&&dot(world.xz-flood.xy,world.xz-flood.xy)<150.&&world.y>flood.z){
  vec3 n=normalize(normal+1.2*raked),up=normalize(vec3(world.xz-flood.xy,0.).xzy*vec3(1.,0.,1.)+vec3(0.,-3.2,0.));
  float a=world.y-flood.z,s=exp(-.085*a)+step(16.8,a)*exp(-.075*(a-16.8));
  c+=night*flood.w*vec3(1.,.70,.38)*(col.rgb*shade+.02)*s*(.10+.95*max(0.,dot(n,up)));
 }
 // Pale paving would read as snow after dark, so it gives back less of the light.
 if(night>.01)c*=1.-.36*night*smoothstep(.34,.8,dot(col.rgb*shade,vec3(.3,.59,.11)));
 if(night>.01&&glowSpot.w>.5){
  // A high moon gives roofs, walls and trees a lit side and a dark one.
  c*=mix(vec3(1.),vec3(.72,.76,.85)+vec3(.40,.45,.50)*max(0.,dot(normal,vec3(-.42,.74,.525))),night*(1.-.7*min(1.,weather)));
  if(beamCount>0&&d<130.)c+=night*headlights(world,normal)*(col.rgb*shade+.03);
 }
 float sunlit=1.;
 if(sunOrigin.z>.0 && d<200.){
  // Look the shadow up just in front of a wall, so it never speckles itself.
  vec2 off=world.xz+normal.xz*.24-sunOrigin.xy-(world.y-30.)*slope;
  vec2 uv=.5+off/344.;
  float compare=.5-(world.y-30.+.13+.19*(1.-direct))/480.;
  vec2 cell=uv*2048.-.5, frac=fract(cell);
  ivec2 k=clamp(ivec2(floor(cell)),ivec2(0),ivec2(2046));
  vec4 depths=vec4(texelFetch(depthField,k,0).r,texelFetch(depthField,k+ivec2(1,0),0).r,
       texelFetch(depthField,k+ivec2(0,1),0).r,texelFetch(depthField,k+ivec2(1),0).r);
  vec4 blocked=step(depths,vec4(compare));
  float occlusion=mix(mix(blocked.x,blocked.y,frac.x),mix(blocked.z,blocked.w,frac.x),frac.y);
  // Soften shadow edges while preserving narrow architectural details.
  if(occlusion>.005&&occlusion<.995){
   vec4 taps=vec4(texture(depthField,uv+vec2(.00063,0.)).r,texture(depthField,uv-vec2(.00063,0.)).r,
     texture(depthField,uv+vec2(0.,.00063)).r,texture(depthField,uv-vec2(0.,.00063)).r);
   occlusion=mix(occlusion,dot(step(taps,vec4(compare)),vec4(.25)),.38);
  }
  float covered=occlusion*sunOrigin.z*(1.-smoothstep(75.,165.,length(off)));
  if(moveOrigin.w>0.&&covered<.95*sunOrigin.z){
   // Shadows of people and cars, sharp near the ground they stand on.
   vec2 near=.5+(world.xz+normal.xz*.045-moveOrigin.xz-(world.y-moveOrigin.y)*slope)/(2.*moveOrigin.w);
   vec2 rim=abs(near-.5);
   if(max(rim.x,rim.y)<.495){
    float level=.5-(world.y-moveOrigin.y+.035+.09*(1.-direct))/120.;
    vec2 at=near*1024.-.5,part=fract(at);ivec2 j=clamp(ivec2(floor(at)),ivec2(0),ivec2(1021));
    float shut=0.;
    // A three by three filter with smooth weights.
    for(int y=0;y<3;y++)for(int x=0;x<3;x++){
     float wx=x==0?1.-part.x:x==1?1.:part.x,wy=y==0?1.-part.y:y==1?1.:part.y;
     shut+=wx*wy*step(texelFetch(moveField,j+ivec2(x,y),0).r,level);
    }
    covered=max(covered,shut*.25*sunOrigin.z*(1.-smoothstep(.40,.495,max(rim.x,rim.y))));
   }
  }
  c*=1.-vec3(.39,.32,.21)*covered*(abs(id-116.)<.2?.72:1.)*(.42+.58*direct);sunlit=1.-covered;
 }
 // Nearby walls, eaves and trees hide part of the sky, most of all in corners.
 if(skyBox.w>0.&&id<120.5&&d<66.){
  vec3 foot=world+normal*.35;vec2 at=(foot.xz-skyBox.xy)/200.+.5;
  float hid=0.,turn=1.4*speck(floor(world.xz*9.));
  for(int i=0;i<8;i++){
   float a=.785398*float(i)+turn,r=i%2==0?.9:2.6;vec2 o=vec2(cos(a),sin(a));
   float top=skyBox.z+240.-480.*textureLod(openSky,at+o*r/200.,0.).r;
   hid+=smoothstep(.15,2.6,(top-foot.y)/r)*(1.-.55*step(12.,top-foot.y)*float(i%2));
  }
  float open=1.-.125*hid;bool leafy=abs(id-116.)<.2;
  c*=1.-vec3(.42,.39,.34)*(1.-open)*(leafy?.35:1.)*(1.-.45*direct*sunlit)*(1.-smoothstep(42.,66.,d))*(1.-.6*night)*skyBox.w;
  if(aging>.01&&abs(normal.y)<.6){
   // A hundred years outdoors: soot where rain never reaches, dark runs below every ledge,
   // and moss where the wall stands in damp ground. The map of roofs shows where those are.
   vec2 out_=normalize(normal.xz+vec2(1e-5)),here=(world.xz-skyBox.xy)/200.+.5;float across=dot(world.xz,vec2(-out_.y,out_.x));
   float base=skyBox.z+240.-480.*textureLod(openSky,here+out_*.9/200.,0.).r,lip=skyBox.z+240.-480.*textureLod(openSky,here+out_*.2/200.,0.).r;
   // Most of a wall is clean, so look first and only then work out the stain.
   float up=world.y-base,under=lip-world.y,far=aging*(1.-smoothstep(42.,66.,d))*skyBox.w;
   float soot=smoothstep(.0,.22,under)*exp(-.42*max(0.,under))*step(under,9.),corner=smoothstep(.28,.75,1.-open),low=(1.-smoothstep(.8,2.1,up))*step(-.4,up);
   if(far*max(soot,max(corner,low))>.03){
    float patchy=drift(vec2(across,world.y)*1.3)*.6+drift(vec2(across,world.y)*5.1)*.4;
    if(soot>.03){float run=drift(vec2(across*2.3,world.y*.17))*.6+drift(vec2(across*7.,world.y*.4))*.4;c*=1.-far*.38*soot*(.35+.65*smoothstep(.40,.74,run));}
    c*=1.-far*.26*corner*patchy;
    float moss=(1.-smoothstep(.05,1.35,up+1.5*(patchy-.5)))*step(-.4,up)*(1.-.45*direct);
    c*=mix(vec3(1.),mix(vec3(.72,.72,.68),vec3(.60,.74,.44),smoothstep(.42,.6,patchy)),.7*far*moss);
   }
  }
 }
 if(clouded>0.){c*=1.-vec3(.41,.34,.24)*clouded*sunlit*(.45+.55*direct);sunlit*=1.-.75*clouded;}
 // Direct sun is warm and clearly brighter than the shade.
 // Near the horizon it turns gold and the shade takes on the blue of the sky.
 float lowSun=(1.-smoothstep(.10,.44,solar.y))*(1.-night)*(1.-min(1.,weather));
 c*=mix(vec3(1.),vec3(.88,.94,1.07),lowSun*(1.-sunlit*smoothstep(-.1,.5,direct)));
 c*=mix(vec3(1.),mix(vec3(1.20,1.13,.98),vec3(1.46,1.15,.77),lowSun),sunlit*smoothstep(.1,.8,direct)*(1.-night)*(1.-min(1.,weather))*(1.-smoothstep(150.,600.,d)*.6));
 // Gloss follows the material, moisture and relief of the surface.
 bool slateRoof=(id>1.8&&id<2.2)||(id>32.5&&id<34.5)||mat==3;
 if(finish>.5&&d<85.&&!hall&&!reading&&underArchive<.5&&bassLight<1.5&&deepLight<1.5&&
    (masonry||mat>=0||slateRoof||glazed>.02||pavement>.04||solidKind>0)){
  vec3 viewRay=(cam-world)/max(d,.001);
  bool clay=mat==2||abs(id-26.)<.5||abs(id-27.)<.5||abs(id-32.)<.5||abs(id-36.)<.5;
  vec4 material=slateRoof?vec4(.86,0.,.028,0.):clay?yale_brick:yale_stone;
  material.x+=.55*worn;
  if(solidKind==1)material=vec4(.70+solidRough,0.,.04,0.);
  else if(solidKind==2)material=vec4(.38+solidRough,0.,.05,0.);
  else if(solidKind==3)material=vec4(.52+solidRough,0.,.04,0.);
  material=mix(material,yale_asphalt,pavement);
  float film=damp*(1.-snowCover)*smoothstep(.28,.95,normal.y);
  material=mix(material,yale_waterFilm,film*.88);
  material.x=clamp(material.x+.12*(.45-dot(col.rgb,vec3(.333))),.21,.98);
  material=mix(material,yale_glass,glazed);
  vec3 bounce=mix(vec3(.18,.15,.13),fog*.73,skyView)*mix(1.,.25,night);
  if(glazed>.1||film>.2)bounce=mix(bounce,streetMirror(reflect(-viewRay,normal)),.76);
  float coverage=(id<-.5?pavement:1.)*(1.-smoothstep(56.,85.,d));
  // Low sun on a pane seen edge-on would otherwise flood the whole picture.
  vec3 coated=min(physicalFinish(c,col.rgb*(solidKind>0?shade:vec3(1.)),normalize(normal+raked*(1.-glazed)),viewRay,material,bounce,sunlit),max(c,vec3(1.1)));
  c=mix(c,coated,coverage*(solidKind>0?.7:mix(.82,.54,glazed)));
 }
 // Lamps shine by themselves after dark.
 if(id>119.1&&id<119.4)c+=shade*night*(.95+1.6*hdr);
 if(id>117.5&&smoothed){
  // Paint and glass mirror the sky above and the street below.
  vec3 eye=normalize(world-cam);
  float glassy=id>118.5?1.:0.;
  if(finish>.5){
   vec3 wavy=normalize(normal+(1.-glassy)*.006*vec3(sin(world.y*61.+world.x*23.),sin(world.x*47.),sin(world.z*53.+world.y*31.)));
   vec3 ray=reflect(eye,wavy);
   vec4 surface=glassy>.5?yale_glass:id>118.1?yale_metal:yale_paint;
   c=physicalFinish(c,col.rgb*shade,wavy,-eye,surface,streetMirror(ray),sunlit);
   // Street lamps draw their own highlights over the paint after dark.
   if(night>.2)for(int k=0;k<4;k++){
    vec3 to=lanterns[k].xyz-world;float far=length(to);
    c+=vec3(1.,.78,.45)*lanterns[k].w*night*pow(max(0.,dot(ray,to/max(.1,far))),260.)*(1.+1.4*hdr);
   }
  }else{
  vec3 ray=reflect(eye,normal);
  float rim=pow(1.-max(0.,-dot(eye,normal)),4.),above=smoothstep(-.03,.10,ray.y+.035*sin(ray.x*9.+ray.z*7.)*sin(ray.z*13.));
  vec3 mirror=mix(mix(vec3(.13,.13,.125),vec3(.27,.26,.24),smoothstep(-.6,0.,ray.y)),mix(fog*1.03,vec3(.31,.51,.80),clamp(ray.y*1.35,0.,1.)),above);
  mirror*=mix(1.,.17,night)*(1.-.3*min(1.,weather));
  c=mix(c,mirror,mix(.06+.46*rim,.24+.62*rim,glassy));
  c+=vec3(1.,.93,.8)*pow(max(0.,dot(ray,solar)),mix(90.,420.,glassy))*mix(.55,1.1,glassy)*sunlit*(1.-night)*(1.-.8*min(1.,weather));
  }
 }
 if(hall&&id>=0.){
  vec2 axis=world.xz-survey.xy-vec2(294.53,-241.41);
  vec2 q=vec2(dot(axis,vec2(.894427,.447214)),dot(axis,vec2(-.447214,.894427)));
  float pool=.5+.5*cos(q.x*.998)*cos((q.y+5.6)*.575);
  float warmth=.83+.17*pool+.08*abs(normal.y);
  c=mix(c,col.rgb*shade*vec3(1.06,.97,.88)*warmth,.87);
 }
 if(deepLight>.5&&(id>120.5||deepLight>1.5&&id>=0.||lobby&&id>=0.))c=deepLamps(id,bassPlace(world),col.rgb,shade,normal);
 if(person){
  // Bodies keep their shape in flat light: brighter on top, darker underneath and at the edges.
  vec3 eye=normalize(cam-world);float edge=1.-max(0.,dot(normal,eye));
  c*=(.80+.27*(.5+.5*normal.y)+.05*dot(normal,vec3(.6,0.,.8)))*(1.-.22*edge*edge);
  if(flesh)c*=mix(vec3(1.),vec3(1.07,.97,.93),smoothstep(.1,.5,facing)*(1.-smoothstep(.5,.9,facing))+.35*edge);
  if(strands){float shine=pow(max(0.,1.-abs(dot(normal,normalize(eye+vec3(0.,.9,0.)))-.86)*7.),2.);c+=(.022+.16*shade)*shine*gleam*(.45+.55*direct);}
 }
 else if(labLight>.5&&id>=0.)c=labRooms(id,bassPlace(world),col.rgb,shade,normal,c,sunlit);
 else if(id>120.5||bassLight>1.5&&id>=0.){
  vec3 p=bassPlace(world);
  bool court=abs(p.x+56.)<5.04&&abs(abs(p.z)-13.5)<5.04&&p.y>-.06,inside=p.x<-4.45&&abs(p.z)<27.&&p.y>-4.2&&p.y<5.3||p.x<-1.5&&abs(p.z)<3.8&&p.y>-.1&&p.y<3.1;
  if(inside&&!court)c=bassLamps(id,p,col.rgb,shade,normal);
  else if(bassLight>1.5&&court)c*=1.55;
  else if(bassLight>1.5&&p.x>-4.6)c=max(c,col.rgb*shade*vec3(.96,.89,.82));
 }
 if(reading&&id>=0.){
  vec2 p=world.xz-readingLight.xy;
  vec2 local=vec2(dot(p,naveAxis),dot(p,vec2(naveAxis.y,-naveAxis.x)));
  float y=world.y-readingLight.z;
  float pools=.5+.5*cos(local.x*1.48)*cos(local.y*1.52);
  float floorShade=.74+.26*smoothstep(.02,1.04,y);
  float grain=texture(art,vec3((world.xz+vec2(.35,.84)*y)*.43,14.)).g;
  float light=(.86+.14*abs(normal.y)+.14*pools)*floorShade;
  vec3 colour=col.rgb*shade;
  if(abs(id-13.)<.1)colour*=.92+.17*grain;
  c=colour*light*mix(vec3(1.08,1.,.91),vec3(1.,.87,.71),night*.55);
  if(abs(id-18.)<.2||abs(id-44.)<.2)c+=vec3(.29,.33,.38)*(.98-.72*night);
  if(id>=56.)c=max(c,colour*vec3(.93,.89,.83));
  if(abs(local.x)<8.5 && local.y>0. && local.y<48. && y<17.){
   float bay=abs(mod(local.y+4.,8.)-4.);
   float wall=abs(local.x);
   float sunlit=(.35+.65*smoothstep(.6,3.9,bay))*(1.-night*.85);
   float sconce=exp(-.47*(wall-4.25)*(wall-4.25)-.36*bay*bay-.55*(y-3.1)*(y-3.1));
   c=colour*(.69+.21*grain+.15*sunlit+.07*abs(normal.y))*vec3(1.05,1.,.94);
   c+=vec3(1.,.69,.29)*sconce*.44;
   if(abs(id-84.)<.1)c=colour*mix(vec3(1.58,1.55,1.38),vec3(.41,.49,.63),night);
   if(abs(id-63.)<.1)c=colour*1.15;
   if(y<.09){
    c*=.78+.18*smoothstep(.3,1.75,length(vec2(wall-5.25,bay)));
    c+=vec3(.22,.21,.18)*sunlit*exp(-.13*(wall-2.)*(wall-2.));
   }
  }
  if(local.x> -14.8&&local.x<10.&&local.y>53.&&local.y<70.&&y>0.&&y<2.81){
   float u=abs(local.x-2.);
   float aisle=u<1.08?u:abs(mod(u-1.08,1.66)-.83);
   float edge=min(aisle,abs(local.y-61.48));
   float windowLight=exp(-.6*(70.-local.y))*(1.-.68*night);
   float strip=.8+.2*cos((local.y-55.22)*2.014);
   float tube=strip*exp(-2.1*edge*edge);
   float lux=.62+.26*tube+.17*smoothstep(.12,1.97,y);
   vec3 diffuse=vec3(1.09,1.02,.88)*lux+vec3(.31,.41,.56)*windowLight;
   c=colour*diffuse;
   if(id>70.5&&id<75.5){
    float level=fract(tex.y*4.);
    c*=.74+.32*smoothstep(.0,.43,level);
   }
   if(id>75.5)c=colour*1.16;
   if(y<.075&&normal.y>.75){
    vec2 seam=abs(fract(local/.91+.5)-.5);
    float joint=min(seam.x,seam.y);
    c*=.95+.105*grain-.25*(1.-smoothstep(.002,.006+fwidth(joint),joint));
    c+=vec3(.146,.148,.141)*tube+vec3(.11,.16,.2)*windowLight;
   }
   if(shade.b>1.95)c=vec3(1.07,1.21,1.31)*mix(1.,.29,night);
   else if(shade.r>1.4)c=vec3(1.45,1.45,1.39);
  }
  if(local.x< -14.8&&local.x> -25.6&&local.y>10.&&local.y<68.6&&y<14.4){
   float lx=abs(local.x+20.2);
   float dx=min(abs(lx-1.8),lx);
   float dz=abs(mod(local.y-10.,5.32727)-2.66364);
   vec3 bulb=vec3(dx,y-1.45,dz);
   float warm=.46/(1.+3.4*dot(bulb,bulb));
   float sky=smoothstep(1.,5.3,lx)*(.65+.35*cos(dz*1.18))*(1.-.8*night);
   c+=colour*(vec3(1.,.79,.51)*warm+vec3(.17,.21,.26)*sky);
   if(abs(id-18.)<.2||abs(id-44.)<.2)c+=vec3(.36,.42,.44)*(1.-.83*night);
   if(normal.y>.9&&y>.65&&y<1.05)c+=vec3(.16,.125,.079)*exp(-1.9*dx*dx-.9*dz*dz);
  }
 }
 if((id>45.5&&id<105.5&&abs(id-69.2)>.05||id>109.5&&id<114.5)&&!reading)c=max(c,col.rgb*shade*vec3(.94,.83,.68)*(.55+.44*night));
 if(abs(id-89.)<.2){
  vec2 q=(tex.xy-.5)/vec2(1.8,2.2);
  float r=length(q),wave=sin(r*108.-breeze*6.)*exp(-r*5.);
  vec3 eye=normalize(cam-world);
  vec2 wind=texture(waves,world.xz*.83+breeze*vec2(.021,.034)).xy+texture(waves,world.zx*1.71-breeze*vec2(.043,.017)).xy-1.004;
  wind*=finish*(.10+.12*min(1.,weather));
  vec3 n=normalize(vec3(q.x*.19*wave+wind.x,1.,q.y*.19*wave+wind.y));
  vec3 ray=reflect(-eye,n);
  float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  vec3 skyColor=mix(vec3(.12,.19,.14),fog,smoothstep(.14,.38,ray.y+.07*sin(ray.x*18.)));
  if(mirrored>.5){
   // The mirror was drawn for this same view, so only the ripples move the lookup.
   vec2 at=gl_FragCoord.xy/frame+vec2(dot(n.xz,vec2(-eye.z,eye.x)),-dot(n.xz,eye.xz))*vec2(.16,.22);
   skyColor=texture(mirrorMap,clamp(at,.003,.997)).rgb/(1.-.68*night);
  }
  c=mix(col.rgb*(.91-.55*night),skyColor*(1.-.68*night),(mirrored>.5?.30:.16)+.6*fresnel);
  c+=vec3(.92,.89,.75)*(.16*wave+pow(max(dot(ray,solar),0.),160.)*(1.-night)*(1.+2.*hdr));
 }
 if(seeIn>0.&&!hall&&!reading)c=mix(c,within,seeIn);
 c+=glow*vec3(.61,.34,.125)*(1.+.55*hdr);
 if(abs(id-13.)<.1&&shade.r>1.35&&shade.b<1.9)c+=night*vec3(.61,.42,.17);
 // Lamps, signals and screens are painted brighter than white. Keep that extra
 // light when the picture can hold it, so that each one glows by its strength.
 float lit=max(shade.r,max(shade.g,shade.b));
 if(hdr>.5&&lit>1.3&&(abs(id-13.)<.1||id>116.5&&id<119.45))c+=shade*shade*min(1.2,(lit-1.25)*1.6)*(hall||reading||bassLight>1.5||deepLight>1.5?.35:mix(.4,1.5,night));
 if(scanned>.5&&!hall&&!reading&&bassLight<1.5&&deepLight<1.5&&underArchive<.5){
  // Film-like response: calmer greens, softer saturation, deeper shadows.
  float grey=dot(c,vec3(.3,.59,.11)),green=clamp((c.g-max(c.r,c.b))*3.2,0.,1.);
  c=mix(vec3(grey),c,.90-.40*green);c*=1.-.07*green;
  vec3 k=clamp(c,0.,1.);c+=(k*k*(3.-2.*k)-k)*.24;
 }
 float f=1.-exp(-d*(.00086+d*.00000042+.0012*weather+.009*fogBank));
 if(cryptMood.x>0. && d<44.){
  vec2 delta=world.xz-cryptFrame.xy;
  vec3 q=vec3(dot(delta,cryptFrame.zw),world.y-cryptMood.x,dot(delta,vec2(cryptFrame.w,-cryptFrame.z)));
  if(q.z>.005 && q.z<21.34 && abs(q.x)<8.33 && q.y>-.02 && q.y<7.7){
   float t=cryptMood.y;
   float flame=.93+.053*sin(t*7.3+q.z)+.034*cos(t*13.47+q.x);
   vec3 ap=vec3(abs(q.x),q.y,q.z);
   float arc=length(vec2(q.x,q.z-12.3))-1.95;
   float rim=1./(1.+.53*arc*arc+.63*pow(abs(q.y-4.52),2.));
   vec3 alcove=ap-vec3(7.5,2.17,6.38+2.56*clamp(round((q.z-6.38)/2.56),0.,5.));
   vec3 post=ap-vec3(5.21,2.03,6.2+5.1*clamp(round((q.z-6.2)/5.1),0.,2.));
   vec3 entry=ap-vec3(1.74,1.65,q.z<2.46?1.35:3.54);
   vec3 altar=vec3(q.x*.57,q.y-1.8,q.z-18.39);
   float pool=1.2/(1.+dot(alcove,alcove))+.98/(1.+dot(post,post))+1.44/(1.+dot(entry,entry))+2.2/(1.+dot(altar,altar))+rim;
   vec3 base=col.rgb*shade;
   vec3 lamp=vec3(1.,.51,.175)*pool*flame;
   vec3 moon=vec3(.17,.235,.34)*(.65+.35*abs(normal.y));
   c=base*(moon+lamp+vec3(.5,.31,.21)/(1.+.45*d*d))*(.63+.37*abs(dot(normal,normalize(cam-world))));
   if(shade.r>1.35)c=shade;
   c=mix(c,vec3(.11,.086,.133),smoothstep(4.,28.,d)*.58);
   float drift=sin(q.z*1.47+t*.41+sin(q.x*.86))+cos(q.x*1.23-t*.349+q.z*.47);
   float mist=(.14+.053*drift)*(1.-smoothstep(.03,1.14,q.y))*smoothstep(1.,8.,d);
   c=mix(c,vec3(.37,.45,.54),mist);
   // Candle fronts recede from the altar and return from the entry.
   float front=mix(23.,-4.,vigil);
   float extinguished=smoothstep(front-1.6,front+1.6,q.z);
   float cold=.61+.15*sin(t*2.3+q.x*.5)+.21*abs(normal.y);
   vec3 after=base*vec3(.135,.225,.36)*cold+vec3(.019,.026,.055);
   if(shade.r>1.35)after=shade.g<.2?shade:vec3(.039,.033,.056);
   c=mix(c,after,extinguished);
   c+=cryptMood.z*vec3(.23,.008,.009)*base;
   f=0.;
  }
 }
 if(underArchive>.5){
  vec2 off=world.xz-cryptFrame.xy;
  float x=dot(off,cryptFrame.zw)-4.85,z=dot(off,vec2(cryptFrame.w,-cryptFrame.z)),y=world.y-cryptMood.x+8.4;
  vec3 post=vec3(abs(x)-7.,y-2.,z-44.-8.*clamp(round((z-44.)/8.),0.,4.));
  vec3 stepLamp=vec3(abs(x)-1.7,y-1.7-clamp((40.-z)*.515,0.,8.4),z-22.-4.*clamp(round((z-22.)/4.),0.,4.));
  vec3 altar=vec3(x*.6,y-2.,z-70.);
  float glow=(2.9/(1.+dot(post,post))+1.6/(1.+dot(stepLamp,stepLamp))+4./(1.+dot(altar,altar)))*(.95+.05*sin(cryptMood.y*9.+z));
  c=col.rgb*shade*(vec3(.25,.32,.45)+vec3(1.,.48,.17)*glow+vec3(.53,.42,.35)/(1.+.31*d*d));
  if(shade.r>1.35)c=shade;
  c=mix(c,vec3(.049,.061,.094),smoothstep(5.,42.,d)*.84);
  f=0.;
 }
 // Gently lift the haze in the sun direction, including the distant skyline.
 float towardsSun=max(0.,dot((world-cam)/max(.01,d),solar));
 // Distance turns blue and a little darker than the sky right behind it.
 vec3 mistTint=mix(fog*vec3(.76,.85,.95),fog,max(max(night,smoothstep(0.,.5,fogBank)),min(1.,weather*.8)))+vec3(.115,.068,.025)*pow(towardsSun,6.)*(1.-night)*(1.-weather*.5);
 // A pane touched by the camera has no slope to measure. Without a color of its own it would glare white.
 if(!(abs(c.r)+abs(c.g)+abs(c.b)<1000.))c=vec3(.13,.15,.17)*(1.-.7*night);
 color=vec4(mix(c,mistTint,max(smoothstep(horizon*.56,horizon,d),clamp(f,0.,1.))),1.-wetMask);
 // Clear panes are drawn last and laid over the scene, denser at a glancing angle.
 if(pane)color.a=.22+.62*pow(1.-abs(dot(normal,normalize(cam-world))),3.);
}`;
const skyV=`#version 300 es
out vec2 q;
void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,1.,1.);}`;
const skyF=`#version 300 es
precision highp float;
in vec2 q;out vec4 color;
uniform vec3 dir,side,up,fog,zen;
uniform vec2 screen;
uniform float t,weather,night,season,fogBank;uniform vec3 solar;
float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(124.62,73.36)))*29132.344);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){
 vec3 r=normalize(dir+side*q.x/screen.x+up*q.y/screen.y);
 vec3 s=mix(fog,zen,pow(clamp(r.y*1.34,0.,1.),.55));
 float be=clamp(dot(r,solar),0.,1.);
 vec3 remote=mix(fog*vec3(.76,.85,.95),fog,max(max(night,smoothstep(0.,.5,fogBank)),min(1.,weather*.8)));
 if(r.y>0.){
 vec2 p=r.xz/(r.y+.06)*2.35+t*.006;
 float cl=noise(p)*.52+noise(p*2.2)*.26+noise(p*5.)*.135+noise(p*10.)*.07+noise(p*24.)*.035;
 float cloud=smoothstep(mix(.57,.49,min(1.,weather)),mix(.83,.76,min(1.,weather)),cl)*smoothstep(.01,.22,r.y);
 float rim=1.-smoothstep(.49,.69,cl);
 float depth=noise(p+.085*solar.xz)-noise(p-.085*solar.xz);
 vec3 silver=fog*(.99+.25*depth+.19*rim-.24*smoothstep(.55,.86,cl))
  +vec3(.28,.18,.1)*pow(be,6.)*(1.-night)*(.52+rim);
 float dusk=1.-smoothstep(.0,.26,abs(solar.y));
 s+=vec3(.23,.073,.012)*dusk*pow(be,3.)*exp(-4.*r.y)*(1.-.5*weather);
 s=mix(s,silver,.89*cloud);
 s=mix(s,fog*(.68+.43*cl),weather*.44);
 if(night>.01&&weather<1.){
  vec2 cell=r.xz/(.5+r.y)*450.;
  float star=step(.998,hash(floor(cell)))*(1.-smoothstep(.04,.39,length(fract(cell)-.5)));
  float clearSky=night*(1.-weather)*(1.-cloud)*smoothstep(.04,.24,r.y);
  // A soft silver halo rather than a second daytime sun.
  float moon=max(0.,dot(r,-solar));
  float disc=1.-moon;
  float moonAA=clamp(fwidth(disc),.000005,.00006);
  s+=clearSky*(vec3(.65,.75,.91)*star+vec3(.55,.67,.85)*
     (.13*pow(moon,130.)+.2*pow(moon,1700.)+1.-smoothstep(.000065-moonAA,.000065+moonAA,disc)));
 }
 s+=smoothstep(-.02,.055,solar.y)*(1.-.5*weather)*vec3(1.,.84,.59)*(.29*pow(be,19.)+.75*pow(be,1100.)+1.8*smoothstep(.9999,.99996,be))*(1.-.83*cloud);
 }else{s=mix(remote,fog*vec3(.63,.72,.62),smoothstep(.01,.28,-r.y));}
 // East Rock and West Rock, and the lower wooded hills between them.
 if(r.y<.09&&r.y>-.02){
  float bearing=atan(r.x,-r.z),ridge=.010+.007*noise(vec2(bearing*5.+40.,3.))+.004*noise(vec2(bearing*23.+80.,9.));
  float east=(bearing-.50)/.17,west=(bearing+.72)/.42;
  ridge+=.034*exp(-east*east*east*east)*(.86+.2*noise(vec2(bearing*34.+9.,1.)))+.024*exp(-west*west*west*west)*(.8+.3*noise(vec2(bearing*13.+30.,5.)));
  ridge+=.0016*noise(vec2(bearing*340.+900.,2.));
  float hill=1.-smoothstep(ridge-.0012,ridge+.0012,r.y),high=clamp(r.y/ridge,0.,1.);
  vec3 woods=mix(vec3(.20,.27,.17),vec3(.30,.36,.24),noise(vec2(bearing*170.+300.,r.y*520.)));
  // The rocks show bare reddish cliffs below their tops.
  float cliff=exp(-pow((bearing-.47)/.10,4.))*smoothstep(.45,.6,high)*(1.-smoothstep(.80,.9,high));
  woods=mix(woods,vec3(.47,.33,.26),cliff*.7);
  if(season>2.5)woods=mix(woods,vec3(.40,.37,.34),.75);else if(season>1.5)woods=mix(woods,vec3(.50,.32,.16),.6);
  s=mix(s,mix(woods*(1.-.85*night),remote,min(1.,mix(1.,.42,smoothstep(.0,.75,high))+.3*min(1.,weather))),hill*(1.-.9*step(1.5,weather)));
 }
 color=vec4(s,1.);
}`;
// Compile in the background: asking for the result makes the browser wait.
function beginProgram(v,f){
 const p=gl.createProgram();p.stages=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([type,code])=>{const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(p,s);return s});
 gl.linkProgram(p);return p
}
function finishPrograms(){
 if(!prog)return;
 for(const p of [prog,sky])if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(p.stages.map(s=>gl.getShaderInfoLog(s)).find(Boolean)||gl.getProgramInfoLog(p));
 gl.useProgram(prog);['art','land'].forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(prog,n),i));gl.uniform1i(gl.getUniformLocation(prog,'scan'),6)
}
function program(v,f){
 let p=gl.createProgram();for(let [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
let prog,sky,terrainTex;
function initGL(){
 seasonTick(0,true);groveSeason=season===3?1:0;scenery=true;
 prog=beginProgram(vsh,fsh);sky=beginProgram(skyV,skyF);
 gl.activeTexture(gl.TEXTURE0);let target=gl.TEXTURE_2D_ARRAY;gl.bindTexture(target,gl.createTexture());gl.texStorage3D(target,10,gl.RGBA8,512,512,114);
 gl.texSubImage3D(target,0,0,0,97,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,shuttleArt());
 for(let j=98;j<=105;j++)gl.texSubImage3D(target,0,0,0,j,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,btPixels(j));
 for(let j=90;j<=96;j++)gl.texSubImage3D(target,0,0,0,j,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,hospitalityArt(j));
 gl.texSubImage3D(target,0,0,0,smlAshlar-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,sterlingAshlar());
 gl.texSubImage3D(target,0,0,0,smlSheet-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,sterlingSheet());
 gl.texSubImage3D(target,0,0,0,smlBuff-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,sterlingBrick());
 gl.texSubImage3D(target,0,0,0,bwSignLayer-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,broadwaySigns());
 gl.texSubImage3D(target,0,0,0,bwRoomLayer-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,broadwayRooms());
 gl.texSubImage3D(target,0,0,0,leafCard-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,sprayPixels());
 gl.texSubImage3D(target,0,0,0,bwClay-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,bwBrickTile());
 const granite=roseStone(false);
 for(const id of [87,89])gl.texSubImage3D(target,0,0,0,id,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,granite);
 gl.texSubImage3D(target,0,0,0,88,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,roseStone(true));
 for(let id=82;id<=86;id++)gl.texSubImage3D(target,0,0,0,id,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,naveMaterial(id));
 gl.texSubImage3D(target,0,0,0,bassArt,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,bassSheet());
 gl.texSubImage3D(target,0,0,0,marshSlide,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,marshArt());
 gl.texSubImage3D(target,0,0,0,77,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,ypdDecal());
 for(let id=71;id<=76;id++)gl.texSubImage3D(target,0,0,0,id,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,id===76?rangeCards():stackBindings(id));
 gl.texSubImage3D(target,0,0,0,70,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,lawnPixels());
 [naveArt,starrArt,linoniaArt,southArt,northArt,gilArt,portalArt].forEach((make,j)=>{
  const pixels=make();
  gl.texSubImage3D(target,0,0,0,63+j,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels.data||pixels)
 });
 for(let i=0;i<6;i++)gl.texSubImage3D(target,0,0,0,57+i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,i>0&&i<4?linoniaSheet(57+i):smlSigns(i));
 gl.texSubImage3D(target,0,0,0,56,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,smlBooks());
 for(let i=54;i<56;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,bibleArt(i===55).getContext('2d').getImageData(0,0,512,512).data);
 for(let i=46;i<54;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,shopSheet(i));
 for(let i=0;i<15;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,i>=9&&i<=11?beineckePixels(i):tile(i));
 for(let i=15;i<landmarkLayers;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,i===gateSignLayer?gateSigns():detailPixels(i));
 gl.texSubImage3D(target,0,0,0,landmarkLayers,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,plazaMask());
 for(let i=25;i<=34;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,i<33?facadePixels(i):roofPixels(i));
 gl.texSubImage3D(target,0,0,0,35,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,leafPixels());
 for(let i=41;i<=42;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,hallSign(i===41?'COMMONS':'WOOLSEY HALL'));
 gl.texSubImage3D(target,0,0,0,43,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,davenportMask());
 for(let i=44;i<=45;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,i===44?leadedGlass():sterlingInscription());
 for(let i=36;i<=40;i++)gl.texSubImage3D(target,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,facadePixels(i));
 gl.generateMipmap(target);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const ext=gl.getExtension('EXT_texture_filter_anisotropic');
 const maxTaps=ext&&gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
 const taps=Number.isFinite(maxTaps)?Math.min(8,maxTaps):1;
 if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,taps);
 gl.activeTexture(gl.TEXTURE1);terrainTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,terrainTex);
 if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,taps);
 loadScans()
}
// Surface scans decode in the background. Until they are ready the drawn
// materials stand in, and they stay in place if a browser cannot read them.
let scansReady=false,scanStore=null,scanData=null;
function receiveScans(list){scanData=list;loadScans()}
function loadScans(){
 // Either the page or the graphics context can be ready first.
 if(!scanData||!terrainTex||scanStore)return;
 const size=1024,t=gl.TEXTURE_2D_ARRAY,all=scanData.flatMap(s=>s.slice(0,2));scanData=null;
 gl.activeTexture(gl.TEXTURE6);scanStore=gl.createTexture();gl.bindTexture(t,scanStore);
 gl.texStorage3D(t,11,gl.RGBA8,size,size,all.length);
 gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.activeTexture(gl.TEXTURE1);
 if(typeof Image==='undefined')return;
 // One picture per frame, so walking stays smooth while they arrive.
 const next=i=>{
  if(i===all.length){
   gl.activeTexture(gl.TEXTURE6);gl.generateMipmap(t);gl.activeTexture(gl.TEXTURE1);scansReady=true;return
  }
  const img=new Image();img.src=all[i];
  img.decode().then(()=>{
   gl.activeTexture(gl.TEXTURE6);gl.texSubImage3D(t,0,0,0,i,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE1);
   requestAnimationFrame(()=>next(i+1))
  }).catch(()=>{})
 };
 next(0)
}
function updateLand(){
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,terrainTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,land());gl.generateMipmap(gl.TEXTURE_2D)
}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let side,up,dir;
function basis(){
 let s=Math.sin(yaw),c=Math.cos(yaw),v=Math.sin(pitch),w=Math.cos(pitch);
 side=[c,0,s];dir=[s*w,v,-c*w];up=[-s*v,w,c*v]
}
function mesh(a,dynamic=false){
 let id=gl.createBuffer(),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,id);
 gl.bufferData(gl.ARRAY_BUFFER,a instanceof Float32Array?a:new Float32Array(a),dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 return {id,vao,n:a.length/9}
}
function discard(m){gl.deleteBuffer(m.id);gl.deleteVertexArray(m.vao)}
function uploadMoving(){
 if(!batch.length)return;
 // A dorm is immutable during a visit. Reuse the upload as the player moves.
 const suite=dorm&&batch===dorm.geometry?dorm:null;
 if(!dyn)dyn=mesh(batch.data?batch.view():batch,true);
 else if(!suite||suite!==lastSuite){
  let data=batch.data;
  if(!data){
   if(streamData.length<batch.length)streamData=new Float32Array(2**Math.ceil(Math.log2(batch.length)));
   streamData.set(batch);data=streamData
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,dyn.id);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW,0,batch.length);
  dyn.n=batch.length/9
 }
 if(suite?.demo?.dirty){
  const i=suite.demo.first;
  gl.bindBuffer(gl.ARRAY_BUFFER,dyn.id);
  gl.bufferSubData(gl.ARRAY_BUFFER,i*4,batch.subarray(i));suite.demo.dirty=false
 }
 lastSuite=suite
}
const frameMetrics={calls:0,triangles:0,treeCalls:0,treeTriangles:0};
function draw(m){frameMetrics.calls++;frameMetrics.triangles+=m.n/3;gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let movingStrip,lastSuite,streamData=new Float32Array(0);
let dyn,patch,patchShown=false,patchKey='',renderScale=1,drawn=0,clockFrames=0,clockMs=0;
function patchGround(){
 patchShown=mode!==2&&(started||menu==='custom');if(!patchShown)return;
 let key=Math.floor(cam[0]/gridStep)+','+Math.floor(cam[2]/gridStep);
 if(key!==patchKey){if(patch)discard(patch);batch=[];nearGround();patch=mesh(batch);patchKey=key}
}
// Hold a steady frame rate by changing how many pixels are drawn. The typical frame of
// each short stretch decides, so one hitch changes nothing. A size that proved too
// slow is left alone for a while, longer each time, so the picture settles instead of
// hunting. Ultra starts a little under its full size and grows if the computer keeps up.
// Time the graphics chip spends on a picture, where the browser tells. The frame rate alone
// cannot say how much room is left, or whether the chip or the program is the slow one.
const chip={ext:undefined,asked:null,open:false,times:[]};
function chipBegin(){
 if(chip.ext===undefined)chip.ext=gl.getExtension?.('EXT_disjoint_timer_query_webgl2')||null;
 if(!chip.ext||menu)return;
 if(chip.asked){
  if(!gl.getQueryParameter(chip.asked,gl.QUERY_RESULT_AVAILABLE))return;
  const ms=gl.getQueryParameter(chip.asked,gl.QUERY_RESULT)/1e6;gl.deleteQuery(chip.asked);chip.asked=null;
  if(ms>.05&&ms<1000&&!gl.getParameter(chip.ext.GPU_DISJOINT_EXT))chip.times.push(ms)
 }
 chip.asked=gl.createQuery();gl.beginQuery(chip.ext.TIME_ELAPSED_EXT,chip.asked);chip.open=true
}
function chipEnd(){if(chip.open){gl.endQuery(chip.ext.TIME_ELAPSED_EXT);chip.open=false}}
const scaleLimit={size:1,until:0,rest:45000},frameTimes=[],startScale=()=>graphicsMode===2?.86:1;
function adapt(ms){
 if(ms>600||ms<=0||document.hidden)return;
 frameTimes.push(ms);clockMs+=ms;clockFrames++;
 if(clockFrames<60&&(clockFrames<8||clockMs<700))return;
 const typical=frameTimes.sort((a,b)=>a-b)[clockFrames>>1],floor=graphicsMode===2?.6:.62;
 frameTimes.length=clockFrames=clockMs=0;
 const busy=chip.times.length>3?chip.times.sort((a,b)=>a-b)[chip.times.length>>1]:NaN;chip.times.length=0;
 steadyRuns=typical<18?steadyRuns+1:0;
 if((typical>20.5||busy>13)&&edgeSamples.on&&graphicsMode>0){
  edgeSamples.on=false;edgeSamples.until=performance.now()+edgeSamples.rest;edgeSamples.rest=Math.min(600000,2*edgeSamples.rest)
 }else if(typical>20.5&&busy<6){
  // The chip has time to spare, so a smaller picture would only be a blurrier one.
 }else if(typical>20.5){
  // A frame that only just misses its turn shows as 33 ms, so step gently from there.
  scaleLimit.size=Math.max(floor,renderScale-.03);scaleLimit.until=performance.now()+scaleLimit.rest;scaleLimit.rest=Math.min(600000,2*scaleLimit.rest);
  if(renderScale<=floor){if(typical>30&&graphicsMode===2)plainSurfaces=true}
  else renderScale=Math.max(floor,renderScale*(typical<36?.9:.75))
 }else if(typical<18){
  if(performance.now()>scaleLimit.until)scaleLimit.size=1;
  // Four samples a pixel can double the work of the chip, so only try with half of its time free.
  // Without a clock, wait for a long steady stretch first.
  if(renderScale>=1&&performance.now()>edgeSamples.until&&(busy<6.5||busy!==busy&&steadyRuns>=20))edgeSamples.on=true;
  renderScale=Math.min(Math.max(renderScale,scaleLimit.size),renderScale+.05)
 }
}
const worldUniforms=new Map();
function worldLocation(p,n){
 let cache=worldUniforms.get(p);
 if(!cache){cache=new Map();worldUniforms.set(p,cache)}
 if(!cache.has(n))cache.set(n,gl.getUniformLocation(p,n));
 return cache.get(n)
}
// Select nearby light sources from the existing eight-metre street furniture grid.
const lampData=new Float32Array(16);
function gatherLanterns(){
 lampData.fill(0);
 if(!campusSky.night||below||peal.inside||dorm||inBass||sciAway)return lampData;
 const x=cam[0],z=cam[2],lights=[];
 for(let i=Math.floor(x/8)-4;i<=Math.floor(x/8)+4;i++)
 for(let j=Math.floor(z/8)-4;j<=Math.floor(z/8)+4;j++){
  const cell=obstacleCells.get(i*65536+j);if(!cell)continue;
  for(const o of cell){
   if(o.kind!=='lamp'||o.broken)continue;
   const d=(x-o.x)**2+(z-o.z)**2;
   if(d<1024)lights.push({d,o})
  }
 }
 for(const o of wallLamps){const d=(x-o.x)**2+(z-o.z)**2;if(d<1024)lights.push({d,o})}
 lights.sort((a,b)=>a.d-b.d);
 for(let i=0;i<Math.min(4,lights.length);i++){
  const {o,d}=lights[i],k=i*4;
  lampData[k]=o.x;lampData[k+1]=o.y??ground(o.x,o.z)+o.h-.76;lampData[k+2]=o.z;
  lampData[k+3]=Math.min(1,(1024-d)/525)*(o.y===undefined?1:2.2)
 }
 return lampData
}
// Resolve only high-contrast edges, leaving flat surfaces and the DOM HUD crisp.
// A single-sample target avoids multiplying the memory cost of the depth buffer.
const graphicsNames=['Performance','Adaptive','Ultra'];
let graphicsMode=1,plainSurfaces=false;
// Detailed surfaces switch off for the visit if the picture had to shrink to
// hold its frame rate. Changing the graphics setting tries them again.
function fineSurfaces(){
 if(graphicsMode===1&&renderScale<.8)plainSurfaces=true;
 return graphicsMode>0&&!plainSurfaces
}
try{const stored=Number(localStorage.yaleGraphics);if([0,1,2].includes(stored))graphicsMode=stored}catch{}
renderScale=startScale();
function changeGraphics(){
 graphicsMode=(graphicsMode+1)%3;plainSurfaces=false;edgeSamples.on=false;edgeSamples.until=0;edgeSamples.rest=45000;
 try{localStorage.yaleGraphics=String(graphicsMode)}catch{}
 if(sunMap)sunMap.first=null;
 renderScale=startScale();scaleLimit.size=1;scaleLimit.rest=45000;scaleLimit.until=frameTimes.length=clockFrames=clockMs=0;graphicsLabel()
}
function graphicsLabel(){
 for(const id of ['visuals','qualityBtn']){
  const button=$(id);if(button)button.textContent='Graphics · '+graphicsNames[graphicsMode]
 }
}
$('visuals').onclick=changeGraphics;graphicsLabel();
const resolveFragment=`#version 300 es
precision highp float;
${threeFilm}
uniform sampler2D sceneColor,bloomMap,waves;
uniform highp sampler2D sceneDepth;
uniform float lens,nightMix,rich,rainTime,falling;
uniform vec3 viewUp,eye,across,rise,ahead;
uniform vec2 pixelStep;
in vec2 q;out vec4 color;
float value(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 fetchAt(vec2 p){return min(textureLod(sceneColor,p,0.).rgb,vec3(4.));}
// Match logarithmic depth written by the world shader.
float eyeDepth(vec2 uv){float z=textureLod(sceneDepth,uv,0.).r;return ${clipRange?`min(4095.,${nearEdge}/max(z,.00001))`:'exp2(12.*z)-1.'};}
// Opposing taps cancel the slope of flat surfaces and reject distant silhouettes.
float crease(vec2 uv,vec2 v,float z,float r){
 vec2 gap=z-vec2(eyeDepth(uv+v),eyeDepth(uv-v));
 vec2 bend=gap*inversesqrt(gap*gap+r*r);
 vec2 fade=1.-smoothstep(vec2(r*2.),vec2(r*6.),abs(gap));
 return max(0.,bend.x+bend.y-.085)*fade.x*fade.y;
}
float contact(vec2 p,float z){
 float px=clamp(.28/(max(1.,z)*pixelStep.y*lens),2.,15.);
 // Turn and stretch the taps in a small pattern, so thin legs leave no ghosts.
 vec2 cell=mod(gl_FragCoord.xy,4.);float turn=mod(cell.x*5.+cell.y*7.,16.)/16.;
 px*=.55+.6*fract(turn*5.7+.3);
 float r=px*pixelStep.y*z*lens;vec2 e=vec2(cos(turn*1.571),sin(turn*1.571)),v=px*pixelStep;
 float a=crease(p,v*e,z,r)+crease(p,v*vec2(-e.y,e.x),z,r)
    +crease(p,v*.5*vec2(e.x-e.y,e.x+e.y)*.71,z,r*.5)+crease(p,v*.5*vec2(e.x+e.y,e.y-e.x)*.71,z,r*.5);
 return min(.24,.078*a)*(1.-smoothstep(28.,85.,z))*(.35+.65*smoothstep(1.2,5.,z));
}
// Raindrops landing on a wet street: rings that open and fade, laid out in cells.
vec2 dropRings(vec2 w){
 vec2 sum=vec2(0.);
 for(int l=0;l<2;l++){
  vec2 q=w*(l==0?2.1:3.3)+float(l)*7.31,cell=floor(q);
  float h=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.545),age=fract(rainTime*(.8+.6*h)+h*9.7);
  vec2 o=fract(q)-.5-(vec2(fract(h*17.3),fract(h*31.7))-.5)*.44;
  float r=length(o),d=r-age*.42;
  sum+=o/max(r,.02)*cos(d*46.)*exp(-d*d*340.)*(1.-age)*(1.-age);
 }
 return sum;
}
// Trace reflected rays against visible surfaces in rain. Misses retain sky reflections.
vec3 wetRoad(vec2 p,vec3 base,float z,float wet){
 vec2 scale=lens*vec2(pixelStep.y/pixelStep.x,1.);
 vec3 ray=vec3((p-.5)*scale,1.);
 vec3 lie=viewUp;float rings=0.;
 if(rich>.5&&z<34.){
  vec3 at=eye+z*(ahead+across*ray.x+rise*ray.y);
  float near=1.-smoothstep(9.,34.,z);
  vec2 drops=dropRings(at.xz)*falling,wind=texture(waves,at.xz*.37+rainTime*.031).xy+texture(waves,at.zx*.81-rainTime*.043).xy-1.004;
  vec3 n=normalize(vec3(drops.x*.13*near+wind.x*.055,1.,drops.y*.13*near+wind.y*.055));
  lie=vec3(dot(n,across),dot(n,rise),dot(n,ahead));rings=near*(drops.x+drops.y);
  base*=1.+.34*rings;
 }
 vec3 bounce=reflect(ray,lie);
 float stepSize=.18;
 for(int i=0;i<14;i++){
  vec3 pos=z*ray+bounce*stepSize;
  vec2 uv=.5+pos.xy/(pos.z*scale);
  if(pos.z<.1||any(lessThan(uv,vec2(.01)))||any(greaterThan(uv,vec2(.99))))break;
  float hit=pos.z-eyeDepth(uv);
  if(hit>.035&&hit<.22+.28*stepSize){
   float fade=smoothstep(.01,.16,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
   return mix(base,textureLod(sceneColor,uv,1.6).rgb,.68*wet*fade);
  }
  stepSize*=1.45;
 }
 return base;
}
void main(){
 vec2 p=q*.5+.5;
 vec3 center=fetchAt(p);
 float m=value(center);
 float nw=value(fetchAt(p+vec2(-1., 1.)*pixelStep));
 float ne=value(fetchAt(p+vec2( 1., 1.)*pixelStep));
 float sw=value(fetchAt(p+vec2(-1.,-1.)*pixelStep));
 float se=value(fetchAt(p+vec2( 1.,-1.)*pixelStep));
 float low=min(m,min(min(nw,ne),min(sw,se)));
 float high=max(m,max(max(nw,ne),max(sw,se)));
 if(high-low>max(.035,high*.12)){
  // Follow the tangent of the edge rather than blurring across it.
  vec2 tangent=vec2(nw+ne-sw-se,sw+nw-se-ne);
  float limit=min(abs(tangent.x),abs(tangent.y))+.035*(nw+ne+sw+se)+.008;
  vec2 delta=clamp(tangent/limit,-5.,5.)*pixelStep;
  vec3 inner=.5*(fetchAt(p+delta/6.)+fetchAt(p-delta/6.));
  vec3 outer=.5*inner+.25*(fetchAt(p+delta*.5)+fetchAt(p-delta*.5));
  float l=value(outer);
  center=mix(center,l<low||l>high?inner:outer,.86);
 }
 float z=eyeDepth(p);
 if(z<85.)center*=1.-contact(p,z);
 float wet=1.-textureLod(sceneColor,p,0.).a;
 if(wet>.035&&z<65.)center=wetRoad(p,center,z,wet);
 if(rich>.5){
  center+=textureLod(bloomMap,p,0.).rgb*(.62+1.05*nightMix);
 }else{
  vec3 halo=textureLod(sceneColor,p,3.3).rgb;
  center+=max(halo-vec3(.72-.29*nightMix),vec3(0.))*(.14+.22*nightMix);
 }
 // Combine bloom before the ACES filmic transform. Preserve low-light
 // detail in the already shaded night scene. HUD colors bypass the pass.
 vec3 linear=sRGBTransferEOTF(vec4(max(center,vec3(0.)),1.)).rgb;
 vec3 mapped=ACESFilmicToneMapping(linear);
 mapped=mix(mapped,linear,(.52+.23*nightMix)*(1.-smoothstep(.025,.18,m)));
 center=sRGBTransferOETF(vec4(mapped,1.)).rgb;
 // Color grade: cool, slightly open shadows, warm lights, and richer middle tones.
 float day=1.-nightMix,lum=dot(center,vec3(.2126,.7152,.0722));
 center+=vec3(.010,.016,.030)*pow(1.-lum,5.)*(.55+.45*day)*smoothstep(0.,.05,lum);
 center*=mix(vec3(.965,.995,1.045),vec3(1.016,1.002,.978),smoothstep(.10,.72,lum)*day+.35*nightMix);
 float spread=max(center.r,max(center.g,center.b))-min(center.r,min(center.g,center.b));
 center=mix(vec3(dot(center,vec3(.2126,.7152,.0722))),center,1.+.16*(1.-smoothstep(.12,.6,spread)));
 center*=1.-.10*smoothstep(.40,1.95,dot(q,q));
 // A trace of grain hides the bands that smooth skies would show.
 center+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 color=vec4(center,1.);
}`;
// Without the edge pass the scene still needs a depth buffer of its own, copied to the page after.
let plainView=null;
function plainTarget(w,h){
 if(!clipRange||w<1||h<1)return null;
 const p=plainView??={fb:gl.createFramebuffer(),color:gl.createRenderbuffer(),depth:gl.createRenderbuffer()};
 gl.bindFramebuffer(gl.FRAMEBUFFER,p.fb);
 if(p.w!==w||p.h!==h){
  p.w=w;p.h=h;
  for(const [image,format,at] of [[p.color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[p.depth,gl.DEPTH_COMPONENT32F,gl.DEPTH_ATTACHMENT]]){
   gl.bindRenderbuffer(gl.RENDERBUFFER,image);gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,image)
  }
 }
 return p
}
function showPlain(p){
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,p.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
 gl.blitFramebuffer(0,0,p.w,p.h,0,0,p.w,p.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
let edgePass=null;
// Outlines are drawn with several samples a pixel, so roofs, railings and people have smooth
// edges. This is the first thing to go when the frame rate drops, and it is tried again later.
const edgeSamples={on:false,until:0,rest:45000};let steadyRuns=0;
const sampleCounts=new Map();
function samplesFor(w,h,format){
 if(!edgeSamples.on||!gl.renderbufferStorageMultisample)return 0;
 // Asking makes the browser wait for the graphics chip, so ask once and not in every frame.
 if(!sampleCounts.has(format))sampleCounts.set(format,gl.getInternalformatParameter?.(gl.RENDERBUFFER,format,gl.SAMPLES)?.[0]);
 const most=sampleCounts.get(format);
 return Number.isInteger(most)?Math.min(most,w*h>2300000?2:4):0
}
// The scene is drawn into this first, then averaged down into the ordinary picture.
function sampledTarget(e,inner,w,h){
 const n=samplesFor(w,h,inner),key=n?[n,inner,w,h].join():'';
 if(e.sampledKey===key)return e.sampled;
 if(e.sampled){gl.deleteFramebuffer(e.sampled.fb);gl.deleteRenderbuffer(e.sampled.color);gl.deleteRenderbuffer(e.sampled.depth)}
 e.sampledKey=key;e.sampled=null;
 if(!n)return null;
 const s={fb:gl.createFramebuffer(),color:gl.createRenderbuffer(),depth:gl.createRenderbuffer()};
 gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);
 for(const [image,format,at] of [[s.color,inner,gl.COLOR_ATTACHMENT0],[s.depth,depthStore()[0],gl.DEPTH_ATTACHMENT]]){
  gl.bindRenderbuffer(gl.RENDERBUFFER,image);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,format,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,image)
 }
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
  gl.deleteFramebuffer(s.fb);gl.deleteRenderbuffer(s.color);gl.deleteRenderbuffer(s.depth);return null
 }
 return e.sampled=s
}
function beginEdgePass(w,h){
 if(graphicsMode===0||edgePass===false||graphicsMode===1&&renderScale<.72||!prog||w<1||h<1)return false;
 if(!edgePass){
  let shader;
  try{shader=program(skyV,resolveFragment)}catch{edgePass=false;return false}
  edgePass={shader,fb:gl.createFramebuffer(),image:gl.createTexture(),depth:gl.createTexture()}
 }
 const e=edgePass,rich=richLight();
 gl.bindFramebuffer(gl.FRAMEBUFFER,e.fb);
 if(e.w!==w||e.h!==h||e.rich!==rich){
  e.w=w;e.h=h;e.rich=rich;
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,e.image);
  const [inner,format,type]=rich?hdrTargets():[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
  gl.texImage2D(gl.TEXTURE_2D,0,inner,w,h,0,format,type,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,e.image,0);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,e.depth);
  const [exact,kind]=depthStore();gl.texImage2D(gl.TEXTURE_2D,0,exact,w,h,0,gl.DEPTH_COMPONENT,kind,null);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,e.depth,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(e.fb);gl.deleteTexture(e.depth);
   gl.deleteTexture(e.image);gl.deleteProgram(e.shader);edgePass=false;return false
  }
 }
 const sampled=sampledTarget(e,rich?hdrTargets()[0]:gl.RGBA8,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sampled?sampled.fb:e.fb);
 return true
}
function finishEdgePass(){
 const e=edgePass,wet=damp>.05&&!snowfall;
 if(e.sampled){
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,e.sampled.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,e.fb);
  gl.blitFramebuffer(0,0,e.w,e.h,0,0,e.w,e.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  gl.invalidateFramebuffer?.(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])
 }
 if(e.rich)drawBloom(e.image,e.w,e.h);
 bindWaves();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,e.image);gl.useProgram(e.shader);
 // Smaller copies are needed for the plain glow and for blurred street reflections.
 const copies=!e.rich||wet;
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,copies?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 if(copies)gl.generateMipmap(gl.TEXTURE_2D);
 gl.uniform1i(worldLocation(e.shader,'bloomMap'),9);gl.uniform1i(worldLocation(e.shader,'waves'),11);
 gl.uniform1f(worldLocation(e.shader,'rich'),e.rich?1:0);gl.uniform1f(worldLocation(e.shader,'rainTime'),time);gl.uniform1f(worldLocation(e.shader,'falling'),weather>1.5?1:0);
 for(const [n,v] of [['eye',cam],['across',side],['rise',up],['ahead',dir]])gl.uniform3fv(worldLocation(e.shader,n),v);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,e.depth);
 gl.uniform1i(worldLocation(e.shader,'sceneDepth'),5);
 gl.uniform1f(worldLocation(e.shader,'lens'),2*fov);
 gl.uniform1f(worldLocation(e.shader,'nightMix'),campusSky.night);
 gl.uniform1f(worldLocation(e.shader,'toneMappingExposure'),.94+.14*campusSky.night);
 gl.uniform3f(worldLocation(e.shader,'viewUp'),side[1],up[1],dir[1]);
 gl.uniform1i(worldLocation(e.shader,'sceneColor'),4);
 gl.uniform2f(worldLocation(e.shader,'pixelStep'),1/e.w,1/e.h);
 gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
 frameMetrics.calls++;frameMetrics.triangles++
}
function render(){
 frameMetrics.calls=1;frameMetrics.triangles=1;
 const ultra=graphicsMode===2;
 let ratio=Math.min(ultra?Math.max(1.25,devicePixelRatio||1):devicePixelRatio||1,ultra?2:1.5,(ultra?2880:1920)/innerWidth,(ultra?2000:1200)/innerHeight,Math.sqrt((ultra?4147200:graphicsMode===0?1200000:2073600)/(innerWidth*innerHeight)))*renderScale,w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);if(view.width!=w||view.height!=h){view.width=w;view.height=h;gl.viewport(0,0,w,h)}
 syncClock();aspect=w/h;fov=(aspect<1?.79:.61)*(1+.13*(sprintRun?.kick||0));basis();standing.length=0;if(!chamber&&!runningNave()&&!below&&!peal.inside&&!dorm){shadows(w,h);skyShade(w,h)}
 const inside=chamber?drawChamber:runningNave()?actors:dorm&&started&&menu!=='custom'?drawDorm:peal.inside&&started&&menu!=='custom'?drawBellRoom:below&&menu!=='custom'?drawVault:null;
 if(!inside){patchGround();batch=movingStrip??=new Strip();batch.length=0;actors();drawRex();visibleDoors();drawHaunt();drawSecret();uploadMoving();if(batch.length)movingShadows(w,h);else if(moveMap)moveMap.on=false}
 else if(moveMap)moveMap.on=false;
 const indoorView=dcDeep||underRoof(cam);steadyGlow(inside||inBass||indoorView);
 // One view of the world, straight ahead or mirrored in a pool.
 const scene=water=>{
 gl.disable(gl.DEPTH_TEST);
 for(let p of [sky,prog]){
 gl.useProgram(p);const u=n=>worldLocation(p,n);
 for(let [n,v] of Object.entries({dir,up,side,cam,avatar:[player.x,mode!=2&&started?1:0,player.z],solar:campusSky.dir,zen:campusSky.zen,fog:campusSky.fog.map((v,i)=>v*(1-weather*[.094,.082,.065][i])),sun:campusSky.sun.map((v,i)=>v*(1-weather*[.096,.065,.028][i]))}))gl.uniform3fv(u(n),v);
 gl.uniform1f(u('night'),campusSky.night);gl.uniform2fv(u('slope'),campusSky.slope);
 gl.uniform1f(u('weather'),weather);gl.uniform1f(u('snow'),+snowfall);gl.uniform1f(u('season'),season);gl.uniform1f(u('snowCover'),snowCover);gl.uniform1f(u('ledgeSnow'),inside||inBass||indoorView?0:snowCover);gl.uniform1f(u('damp'),damp);gl.uniform1f(u('fogBank'),+weatherFog);
 if(p===prog){
  bindGloss(u);
  gl.uniform1f(u('hdr'),richLight()?1:0);gl.uniform1f(u('waterline'),mirroring?water.y+.012:-1e5);gl.uniform1f(u('mirrored'),!mirroring&&pool?1:0);gl.uniform2f(u('frame'),w,h);
  gl.uniform1i(u('mirrorMap'),10);gl.uniform1i(u('waves'),11);
  gl.uniform1f(u('finish'),fineSurfaces()?1:0);gl.uniform1f(u('scanned'),scansReady&&fineSurfaces()?1:0);gl.uniform1f(u('breeze'),time*(1.1+.45*weather));
  gl.uniform1f(u('vigil'),menu?0:haunt.black);
  gl.uniform4fv(u('lanterns[0]'),gatherLanterns());lightTheNight(u,!!(inside||inBass||indoorView));gl.uniform4fv(u('walkers[0]'),gatherWalkers());gl.uniform1i(u('walkerCount'),walkerCount);gl.uniform3f(u('clouds'),...cloudDrift,cloudShade);
  gl.uniform4f(u('flood'),H[1],H[2],ground(H[1],H[2])+27,campusActive&&!inside&&!below&&!inBass?1.45:0);
  gl.uniform1f(u('underArchive'),below&&menu!=='custom'?1:0);
  if(tomb&&(below||Math.abs(cam[0]-tomb.x)<48&&Math.abs(cam[2]-tomb.z)<48)){
   gl.uniform4f(u('cryptFrame'),tomb.x,tomb.z,tomb.ux,tomb.uz);
   gl.uniform3f(u('cryptMood'),tomb.y,time,haunt.pulse)
  }else gl.uniform3f(u('cryptMood'),0,0,0);
  gl.uniform1f(u('hallLight'),runningNave()||chamber||dorm||peal.inside?1:0);indoorLight(u);
  if(bassReady&&naveFrame)gl.uniform3f(u('wrightOpening'),...bassXZ(...wrightCenter),naveFrame.Y);
  streetDetail(u);const deep=!dorm&&deepShown();gl.uniform1f(u('deepLight'),deep?dcDeep&&!(dcLobby&&porterOpen())?dcRoomLow()?3:2:1:0);
  const ajar=deep&&porterCut();
  if(ajar){gl.uniform4f(u('doorCut'),ajar.x,ajar.y,ajar.z,ajar.w);gl.uniform4f(u('doorTurn'),...ajar.n,ajar.h,dcLobby?1:0)}else gl.uniform4f(u('doorCut'),0,0,0,0);
  gl.uniform1f(u('bassLight'),deep?0:inBass?2:bassReady?1:0);const labs=!deep&&sciLit();gl.uniform1f(u('labLight'),labs?sciLowShown()?sciAway&&sciH<-.2?3:2:1:0);
  // Both sets of rooms measure their finishes along their own walls.
  if(deep){gl.uniform3f(u('bassFrame'),...dcWorld(0,-1),dcY);gl.uniform2f(u('bassAxis'),dcC,dcS)}
  else if(labs){gl.uniform3f(u('bassFrame'),...sci.at(0,-1),sci.Y);gl.uniform2f(u('bassAxis'),sci.c,sci.s)}
  else{gl.uniform3f(u('bassFrame'),bassOrigin[0],bassOrigin[1],bassFloor);gl.uniform2f(u('bassAxis'),bkC,bkS)}
  gl.uniform1f(u('sunken'),wellStair?1:0);
  if(wellStair){gl.uniform4f(u('stairArc'),...wellStair.center,wellStair.R,wellStair.length);gl.uniform1f(u('stairTurn'),wellArc.turn)}
  gl.uniform1i(u('depthField'),sunMap?2:1);gl.uniform1i(u('openSky'),skyMap?13:1);gl.uniform4f(u('skyBox'),skyMap?.x||0,skyMap?.z||0,30,skyMap&&graphicsMode?1-bloomRoom:0);
  gl.uniform1i(u('moveField'),moveMap?.on?7:1);gl.uniform4f(u('moveOrigin'),moveMap?.x||0,moveMap?.y||0,moveMap?.z||0,moveMap?.on?moveReach:0);
  gl.uniform3f(u('sunOrigin'),sunMap?.x||0,sunMap?.z||0,sunMap?(1-weather*.5)*campusSky.strength:0);
 }
 gl.uniform3f(u('survey'),campusOrigin[0],campusOrigin[1],campusActive?1:0);
 gl.uniform1f(u('horizon'),(started&&mode!==2?650:1300)+Math.min(500,player.h));gl.uniform2f(u('screen'),1/(aspect*fov),1/fov);
 if(p===sky){
  // College rooms are closed on every side, so any hairline between two panels shows plaster, not sky.
  if(inside===drawDorm&&dorm.third){gl.clearColor(.5,.45,.38,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,0)}
  else{gl.uniform1f(u('t'),time);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
 }
 }
 gl.enable(gl.DEPTH_TEST);drawn=0;
 if(inside){batch=runningNave()?(movingStrip??=new Strip()):[];batch.length=0;inside();uploadMoving()}else{
 const planes=campusPlanes();
 const sealed=bassSealed(),lowOnly=sciSealed(),lowShown=lowOnly||sciLowShown();
 const shown=[];
 for(let m of parts){
 if(m.deep?!deepShown():sealed&&(!m.bass||dcDeep)||lowOnly&&!m.low||m.low&&!lowShown)continue;
 let x=m.x-cam[0],z=m.z-cam[2],d=Math.hypot(x,z);
 let range=mirroring?230:(started&&mode!==2?820:1470)+Math.min(500,player.h);
 if(d>range||(m.nearOnly&&d>(mirroring?170:335))||(m.reach&&d>m.reach))continue;
 let depth=x*dir[0]+z*dir[2]+(42-cam[1])*dir[1];
 if(depth < -247 || Math.abs(x*side[0]+z*side[2])>Math.max(0,depth)*aspect*fov+310)continue;
 shown.push(m)
 }
 if(!mirroring&&!indoorView&&!inBass&&!sciAway&&!deepShown()&&fineSurfaces())coverDepth(shown,planes);
 for(const m of shown)drawCampusRanges(m,planes);
 if(!mirroring)drawStackRoom();
 const fitFrame=drawFittings();frameMetrics.fitCalls=fitFrame.calls;frameMetrics.calls+=fitFrame.calls;frameMetrics.triangles+=fitFrame.triangles;
 const groveFrame=drawGrove();
 frameMetrics.treeCalls=groveFrame.calls;frameMetrics.treeTriangles=groveFrame.triangles;
 frameMetrics.calls+=groveFrame.calls;frameMetrics.triangles+=groveFrame.triangles;
 if(patchShown&&!mirroring){draw(patch);drawTurf()}}
 // People on the spiral stair pass through the opening whole.
 if(inBass)gl.uniform3f(worldLocation(prog,'wrightOpening'),0,0,-1e4);
 if(dcLobby)gl.uniform4f(worldLocation(prog,'doorCut'),0,0,0,0);
 gl.uniform1f(worldLocation(prog,'ledgeSnow'),0);
 if(batch.length)draw(dyn);
 if(inside===drawDorm&&dorm.third){if(dorm.house)drawHouse();drawSuitePeople()}
 if(mirroring)return;
 if(!inside){drawPanes();drawSmoke()}
 if(!inside&&!indoorView&&!inBass&&!sciAway&&!dorm&&!peal.inside&&!below&&!cryptRoom()&&(smlHere()<0||smlHere()===12))rain();
 };
 const pool=!inside&&nearWater();
 sceneDepth(true);
 bindWaves();
 if(pool)drawMirrorView(pool,w,h,scene);
 const resolveEdges=beginEdgePass(w,h);
 const plain=!resolveEdges&&plainTarget(w,h);
 if(!resolveEdges)gl.bindFramebuffer(gl.FRAMEBUFFER,plain?plain.fb:null);
 gl.clear(gl.DEPTH_BUFFER_BIT);
 scene(null);sceneDepth(false);
 if(resolveEdges)finishEdgePass();else if(plain)showPlain(plain)
}
function group(x,z){
 let i=Math.floor(x/240),j=Math.floor(z/240),k=i*100+j;if(!batches.has(k))batches.set(k,{x:i*240+120,z:j*240+120,a:new Strip()});batch=batches.get(k).a
}
// Campus geometry is gathered straight into 32-bit storage. Ordinary arrays
// needed about a gigabyte while the campus was being built.
class Strip{
 constructor(){this.data=new Float32Array(9*4096);this.length=0}
 push(a,b,c,d,e,f,g,h,i){
  let n=this.length,o=this.data;
  if(n+9>o.length){o=new Float32Array(o.length*2);o.set(this.data);this.data=o}
  o[n]=a;o[n+1]=b;o[n+2]=c;o[n+3]=d;o[n+4]=e;o[n+5]=f;o[n+6]=g;o[n+7]=h;o[n+8]=i;
  this.length=n+9
 }
 reserve(n){
  if(this.length+n<=this.data.length)return;
  const o=new Float32Array(Math.max(this.data.length*2,this.length+n));o.set(this.data);this.data=o
 }
 every(test){return this.view().every(test)}
 slice(a,b=this.length){return this.data.slice(a,Math.min(b,this.length))}
 view(){return this.data.subarray(0,this.length)}
}
function vertex(p,u,v,t,c){batch.push(p[0],p[1],p[2],u,v,t,c[0],c[1],c[2])}
function quad(a,b,c,d,t,shade=1,u=1,v=1){
 if(typeof shade=='number')shade=[shade,shade,shade];
 // Large projected faces that span the near clip plane can disappear on
 // software GL. Split vertical rectangles while retaining continuous UVs.
 if(t>=13&&a[1]===b[1]&&c[1]===d[1]&&a[0]===d[0]&&a[2]===d[2]&&b[0]===c[0]&&b[2]===c[2]){
  const nx=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/(t===13?14:7)),ny=Math.ceil(Math.abs(c[1]-b[1])/(t===13?16:8));
  if(nx*ny>1){
   const emit=(i,j)=>{const l=i/nx,k=j/ny;vertex([a[0]+(b[0]-a[0])*l,a[1]+(c[1]-a[1])*k,a[2]+(b[2]-a[2])*l],u*l,v*(1-k),t,shade)};
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    emit(i,j);emit(i+1,j);emit(i+1,j+1);emit(i+1,j+1);emit(i,j+1);emit(i,j)
   }
   return
  }
 }
 vertex(a,0,v,t,shade);vertex(b,u,v,t,shade);vertex(c,u,0,t,shade);vertex(c,u,0,t,shade);vertex(d,0,0,t,shade);vertex(a,0,v,t,shade)
}
const shade=(c,l)=>c.map(v=>v*l),point=(p,h)=>[p[0],h,p[1]],white=[1,1,1];
function wall(a,b,y,h,t=5,color=white,u=1,v=1){
 let x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1,f=.77+.37*Math.max(0,(z*.81-x*.58)/l);
 quad(point(a,y),point(b,y),point(b,h),point(a,h),t,shade(color,f),u,v)
}
function solid(p,y,h,t=5,col=white,roof=2){
 for(let i=0;i<p.length;i++)wall(p[i],p[(i+1)%p.length],y,h,t,col,Math.max(1,Math.round(dist(p[i],p[(i+1)%p.length])/4)),Math.max(1,Math.round((h-y)/4)));
 quad(...p.map(v=>point(v,h)),roof,col)
}
function cube(x,y,z,w,d,h,t=5,col=white,a=.495){solid(boxPath(x,z,w,d,a),y,y+h,t,col,t===13?13:5)}
function spire(x,y,z,w,h,t=2){
 let p=boxPath(x,z,w,w);for(let i=0;i<4;i++)quad(point(p[i],y),point(p[(i+1)%4],y),[x,y+h,z],[x,y+h,z],t,.77+i*.09,1,3)
}
