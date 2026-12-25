const assert=require('node:assert/strict'),{randomBytes}=require('node:crypto');
const server=process.argv[2]?null:require('./api/commons');
(async()=>{
 if(server)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url=(process.argv[2]||'http://127.0.0.1:'+server.address().port)+'/api/commons';
 const keys=Array.from({length:3},()=>randomBytes(16).toString('hex'));
 async function post(i,x){
  const body=JSON.stringify([keys[i],x===null?null:[x,34,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0]]);
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body});
  assert.equal(r.status,200);return r.json()
 }
 await post(2,null);const a=await post(0,20),b=await post(1,21),c=await post(2,22);
 assert(c.slice(1).some(e=>e[0]===b[0]));assert(c.slice(1).some(e=>e[0]===a[0]));
 await post(0,50);assert((await post(1,21)).slice(1).some(e=>e[0]===a[0]&&e[1][0]===50));
 await post(0,null);assert(!(await post(1,21)).slice(1).some(e=>e[0]===a[0]));
 await post(1,null);await post(2,null);console.log('PASS polling roster, movement, exit')
})().catch(e=>{console.error(e.message,e.cause?.code);process.exitCode=1}).finally(()=>{server?.close();server?.closeAllConnections()})
