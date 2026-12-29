const X=require('./kbn.cjs')(),{SYS,E}=X;const M=[];for(const c of E.list)for(const a of X.more[c.id].avoid||[])M.push(a);
const re=new RegExp(process.argv[2],'i');const l=[...new Set(M.filter(x=>re.test(x)))];console.log(l.length+'\n'+l.join('\n'));
