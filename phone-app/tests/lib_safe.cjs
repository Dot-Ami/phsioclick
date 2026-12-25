// Loads the plain engine files without a browser. Returns the window.
const fs=require('fs'),vm=require('vm'),S=(process.env.SITE||__dirname+'/../site')+'/';
module.exports=()=>{const w={console,setTimeout,Date,Math,JSON};w.window=w;w.root=w;const c=vm.createContext(w);for(const f of ['moveinfo.js','webdata.js','web.js','knowledge.js','proof.js','why.js','honest.js','reader.js','memory.js','patterns.js','exam.js','think.js'])try{vm.runInContext(fs.readFileSync(S+f,'utf8'),c)}catch(e){console.log('LOAD',f,e.message)}return w};
