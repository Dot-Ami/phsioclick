// node allnew.cjs : joins all new exercises into out_new.js (window.NEWMOVES) for pictures
const fs=require('fs'),d=__dirname+'/../knowledge/exercises/';let o='';for(const f of fs.readdirSync(d).filter(f=>/^new_.*\.js$/.test(f)))o+='{const A=window.NEWMOVES||{};'+fs.readFileSync(d+f,'utf8')+'\nwindow.NEWMOVES=Object.assign(A,window.NEWMOVES)}\n';fs.writeFileSync(__dirname+'/out_new.js',o)
