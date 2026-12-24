const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const S=process.env.SITE||path.join(__dirname,'../site');
let busy=0;const q=[];const slot=()=>new Promise(r=>busy<3?(busy++,r()):q.push(r)),free=()=>{const n=q.shift();n?n():busy--};
module.exports=async(fn,o)=>{await slot();try{return await one(fn,o)}finally{free()}};
const one=async(fn,{w=390,h=844,scheme='light',mock=true,script=[]}={})=>{
 const srv=http.createServer((q,r)=>{const f=path.join(S,q.url==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}let b=fs.readFileSync(f);if(f.endsWith('app.js')&&!process.env.TAP)b=Buffer.from(b.toString().replace('shownAt < 350','shownAt < 0').replace('tapAt < 400','tapAt < 0').replace(/(let rec = blank\(\), chat = \[\][^\n]*)/,"$1\nwindow.__s=()=>({chat,rec,busy,story});"));r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]});r.end(b)}).listen(0);
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme,deviceScaleFactor:1,hasTouch:w<700});const p=await c.newPage();p.setDefaultTimeout(3000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
 if(mock){await p.addInitScript(`window.__script=${JSON.stringify(script)}`);await p.addInitScript(fs.readFileSync(path.join(__dirname,'mock.js'),'utf8'));}
 await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(300);
 try{await fn(p)}catch(e){errs.push('TEST '+e.message.split('\n').slice(0,3).join(' | '));await p.screenshot({path:path.join(__dirname,'fail.png')})}
 await b.close();srv.close();return errs;};
