const lon=-72.9289,lat=41.3111,N=3600,R=N/2,mx=111320*Math.cos(lat*Math.PI/180),mz=111080;
const geo=(x,z)=>[lon+x/mx,lat-z/mz],xy=(a,b)=>[(a-lon)*mx,(lat-b)*mz];
const ctBase='https://cteco.uconn.edu/ctraster/rest/services/';
function raster(d,x,z,w,n) {
 let bbox=[...geo(x,z+w),...geo(x+w,z)].join(',');
 return ctBase+(d?'elevation/Statewide2023':'images/Ortho_2023')+'/ImageServer/exportImage?bbox='+bbox+'&bboxSR=4326&imageSR=4326&size='+n+','+n+'&adjustAspectRatio=false&interpolation=RSP_BilinearInterpolation&f=image&'+(d?'format=bip&pixelType=F32':'format=jpg&bandIds=0,1,2&compressionQuality=89')
}
const tileX=a=>(a+180)/360*16384,tileY=b=>(1-Math.asinh(Math.tan(b*Math.PI/180))/Math.PI)*8192;
const urls={dem:raster(true,-R,-R,N,512)};
for(let i=0;i<3;i++)for(let j=0;j<3;j++)urls['photo'+i+j]=raster(false,(i-1.5)*1200,(j-1.5)*1200,1200,768);
for(let x=Math.floor(tileX(geo(-R,0)[0]));x<=tileX(geo(R,0)[0]);x++)for(let y=Math.floor(tileY(geo(0,-R)[1]));y<=tileY(geo(0,R)[1]);y++)urls['map_'+x+'_'+y]='https://tiles.openfreemap.org/planet/latest/14/'+x+'/'+y+'.pbf';
const b64=buf=>{let s='';for(let i=0;i<buf.length;i+=16384)s+=String.fromCharCode(...buf.subarray(i,i+16384));return btoa(s)},decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function get(k){
 if(typeof embeddedData!=='undefined'&&embeddedData[k])return decode(embeddedData[k]);
 let r=await fetch(urls[k],{signal:AbortSignal.timeout(45000)});
 if(!r.ok)throw Error(r.status);
 let a=new Uint8Array(await r.arrayBuffer());
 if(k=='dem'&&a.length===512*512*4+512*512/8)a=a.slice(0,512*512*4);
 if(k=='dem'&&a.length!=512*512*4){
 if(a[0]==31||a[0]==120)a=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream(a[0]==31?'gzip':'deflate'))).arrayBuffer());
 if(a.length!=512*512*4)throw Error('DEM '+a.length+' '+a.slice(0,10))
 }
 if(k.startsWith('photo')&&a[0]!=255)throw Error(new TextDecoder().decode(a.slice(0,90)));
 if(k.startsWith('map')&&a[0]===31)a=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 if(k.startsWith('map')&&a[0]!==26)throw Error('Unexpected tile');
 return a
}
