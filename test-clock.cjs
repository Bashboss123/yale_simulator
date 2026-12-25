// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
const sample=t=>solarSky(Date.parse(t+'Z'));
const winter=sample('2026-12-15T03:47'),summer=sample('2026-06-15T02:47');
assert.equal(winter.label,'10:47 PM');assert.equal(summer.label,'10:47 PM');
assert.equal(winter.phase,'Night');assert.equal(winter.strength,0);
assert.equal(sample('2026-12-14T17:00').phase,'Daylight');
assert(sample('2026-12-14T14:00').dir[0]>0&&sample('2026-12-14T20:00').dir[0]<0);
assert.equal(sample('2026-03-08T06:59').label,'1:59 AM');
assert.equal(sample('2026-03-08T07:00').label,'3:00 AM');
assert.equal(sample('2026-06-21T23:30').phase,'Daylight');
assert.equal(sample('2026-12-21T23:30').phase,'Night');
for(let i=0;i<1440;i++){const data=solarSky(Date.UTC(2026,11,14,0,i));assert([...data.dir,...data.slope,...data.sun,...data.zen,...data.fog].every(Number.isFinite))}
syncClock(Date.UTC(2026,11,14,17));assert.equal($('clockText').textContent,'12:00 PM');
console.log('PASS Eastern clock, DST, seasonal sun, daytime, night and shadow direction')
`,context)
