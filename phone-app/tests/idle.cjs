// GL=1 node idle.cjs w h: how many times the 3D body is drawn while nobody touches it (battery), per screen
const {run,seed}=require('./h.cjs'),{three,chats}=require('./three.cjs');const [w,h]=[+process.argv[2]||390,+process.argv[3]||844];
(async()=>{const e=await run(async p=>{p.setDefaultTimeout(15000);await seed(p,{rec:three(),chat:undefined,chats:chats()});await p.waitForFunction(()=>document.querySelector('#body.d3'),{timeout:20000});
 await p.evaluate(()=>{window.__n=0;const P=CanvasRenderingContext2D.prototype,o=P.drawImage;P.drawImage=function(...a){window.__n++;return o.apply(this,a)}});
 for(const s of ['issues','links','learn']){const t0=Date.now();await p.evaluate(s=>document.querySelector(`nav [data-go=${s}]`).click(),s);await p.waitForTimeout(3000);const a=await p.evaluate(()=>{const n=window.__n;window.__n=0;return n});await p.waitForTimeout(3000);const b=await p.evaluate(()=>{const n=window.__n;window.__n=0;return n});console.log(s,'first 3 s:',a,'| next 3 s:',b,'| ms',Date.now()-t0)}
},{w,h});console.log(e.length?e:'no errors')})();
