// node p9_eval.cjs '<expression in the page>' : a look at the running app from the command line (no 3D unless GL=1)
const run=require('./run.cjs'),{seed}=require('./h.cjs'),{three,chats}=require('./three.cjs');
(async()=>{const e=await run(async p=>{await seed(p,{rec:three(),chat:undefined,chats:chats()});const r=await p.evaluate(process.argv[2]);console.log(typeof r==='string'?r:JSON.stringify(r,null,1))});if(e.length)console.log('ERR',e)})();
