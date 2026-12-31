const vm=require('vm'),fs=require('fs'),assert=require('assert');
const date=Date.parse('2026-12-15T08:00:00Z');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
const c=Math.cos(.48),s=Math.sin(.48),faces=[];
const ctx={PI:Math.PI,highC:c,highS:s,highOrigin:[1000,0],campusActive:true,towerClock:{h:35.2,out:6.62,r:2.3},H:['',0,0],ground:()=>0,cam:[0,0,0],quad:(...args)=>faces.push(args)};
vm.runInNewContext(['clock.js','liveclocks.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
near(ctx.dialAngles(Date.parse('2026-03-08T06:59:00Z'))[0],119*Math.PI/360);
near(ctx.dialAngles(Date.parse('2026-03-08T07:00:00Z'))[0],Math.PI/2);
near(ctx.dialAngles(date+30000)[1],Math.PI/60);
function check(x,z,y,nx,nz){
 ctx.cam=[x+nx*30,0,z+nz*30];faces.length=0;
 ctx.drawLiveClocks(date);
 assert.equal(faces.length,10);
 const h=faces[1][2],m=faces[3][2];
 near(h[1],y);assert((h[0]-x)*nz-(h[2]-z)*nx>0);
 near((m[0]-x)*nz-(m[2]-z)*nx,0);assert(m[1]>y)
}
for(let i=0;i<4;i++){
 const a=.495+i*Math.PI/2;
 check(0,0,35.2,Math.sin(a),-Math.cos(a))
}
for(const sign of [-1,1])check(1000+c*1.135,s*1.135,13.65,-s*sign,c*sign);
console.log('PASS four Harkness and two gallery faces, Eastern DST, continuous hands');
