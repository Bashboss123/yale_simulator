const fs=require('node:fs');
const {analytics={}}=JSON.parse(process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG||'{}');
const local=value=>typeof value==='string' && /^\/?[\w/-]+(?:\.js)?$/.test(value)?'/'+value.replace(/^\//,''):'';
const path=local(analytics.scriptSrc)||'/_vercel/insights/script.js';
const attrs=['view','event'].map(k=>[k,local(analytics[k+'Endpoint'])]).filter(a=>a[1]).map(([k,url])=>' data-'+k+'-endpoint="'+url+'"').join('');
const html=fs.readFileSync('index.html','utf8').replace('src="/_vercel/insights/script.js"','src="'+path+'"'+attrs);
fs.mkdirSync('public',{recursive:true});
fs.writeFileSync('public/index.html',html);

