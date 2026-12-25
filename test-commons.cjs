const assert=require('node:assert/strict'),WS=require('ws'),{randomBytes}=require('crypto');
const server=process.argv[2]?null:require('./api/commons');
const open=(url)=>new Promise((resolve,reject)=>{
 const s=new WS(url,{origin:url.split('/api/')[0].replace(/^ws/,'http')});
 s.on('error',reject);s.on('open',()=>resolve(s))
});
const read=(s,test)=>new Promise((resolve,reject)=>{
 const t=setTimeout(()=>reject(Error('Roster timeout')),12000);
 function on(data){const v=JSON.parse(data);if(test(v)){clearTimeout(t);s.off('message',on);resolve(v)}}
 s.on('message',on)
});
(async()=>{
 if(server)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url=(process.argv[2]||'http://127.0.0.1:'+server.address().port).replace(/^http/,'ws')+'/api/commons';
 const users=await Promise.all([0,1,2].map(async i=>({s:await open(url),key:randomBytes(16).toString('hex'),x:20+i})));
 const send=u=>u.s.send(JSON.stringify([u.key,[u.x,34,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0]]));
 users.forEach(send);const timer=setInterval(()=>{for(const u of users)if(u.s.readyState===1)send(u)},350);
 const ids=await Promise.all(users.map(u=>read(u.s,v=>!!v[0]).then(v=>v[0])));
 assert.equal(new Set(ids).size,3);
 await Promise.all(users.map(u=>read(u.s,v=>ids.every(id=>id===v[0]||v.slice(1).some(r=>r[0]===id)))));
 console.log('PASS three independent clients share one roster');
 users[0].x=35;
 await read(users[2].s,v=>v.slice(1).some(r=>r[0]===ids[0]&&r[1][0]===35));
 console.log('PASS movement');users[0].s.close();
 await read(users[1].s,v=>!v.slice(1).some(r=>r[0]===ids[0]));
 console.log('PASS disconnect');clearInterval(timer);users.forEach(u=>u.s.close());server?.close()
})().catch(e=>{console.error(e.message);process.exit(1)})
