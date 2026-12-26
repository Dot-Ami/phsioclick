const fs=require('fs'),S=__dirname+'/..';const B=JSON.parse(fs.readFileSync(S+'/knowledge/arena/big_full.json'));
const L=B.list||B;const care={};for(const f of fs.readdirSync(S+'/knowledge/cond_care').filter(f=>/\.json$/.test(f)))Object.assign(care,JSON.parse(fs.readFileSync(S+'/knowledge/cond_care/'+f)));
const arr=Array.isArray(L)?L:Object.entries(L).map(([id,v])=>({id,...v}));
const o={3:[],t:[],2:[],1:[]};for(const c of arr){const r=care[c.id]||{};const u=r.urgent??c.urgent;const k=u===3?'3':u===2&&r.today?'t':u===2?'2':'1';o[k].push({...c,...r,_u:c.urgent})}
module.exports={arr,care,o,B};
if(require.main===module){console.log(arr.length,Object.keys(care).length,Object.entries(o).map(([k,v])=>k+':'+v.length).join(' '));for(const k of ['3','t']){console.log('#####',k);for(const c of o[k])console.log(c.id,'|',c.n,'|',c.area,'|',String(c.why||'').slice(0,170))}}
