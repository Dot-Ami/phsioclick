// lib.cjs plus the second reader, which it does not load. Works for every version: window.READER is the file as it is.
module.exports=(dir=process.env.SITE||__dirname+'/../site')=>{const w=require('./lib.cjs')(dir);if(!w.READER)new Function('window','document',require('fs').readFileSync(dir+'/reader.js','utf8'))(w,{});return w};
