// How strongly each worked muscle is shown in the player, 0..9. The people who wrote the exercise say which muscles lead and which help;
// the body model only shades within that, and only for exercises where it agrees with them (agreement .75 or more, forces balance).
const fs=require('fs');global.window={};eval(fs.readFileSync(__dirname+'/../../site/webdata.js','utf8'));const W=window.WEBDATA,g={};for(const [n,,x] of W.P)g[n.replace('*','')]=x;
const A=JSON.parse(fs.readFileSync(__dirname+'/poses_all.json')),E={...JSON.parse(fs.readFileSync(__dirname+'/eff_out.json')),...JSON.parse(fs.readFileSync(__dirname+'/eff_new.json'))};
const NO=new Set(['upper_trap','middle_trap','lower_trap','levator_scapulae','neck','serratus_anterior','deep_belly_diaphragm','foot_arch']),uniq=a=>[...new Set(a)],out={};let used=0;
for(const id in A){const s=A[id].says||{},m=s.main||[],h=s.help||[],e=E[id];let f=null;
 if(e&&s.act==='work'){const k=e.k[e.main]||{eff:{}},v={};for(const q in k.eff){const y=q.split('.')[0];v[y]=Math.max(v[y]||0,k.eff[q])}
  const M=uniq(m.map(x=>g[x])).filter(x=>x&&!NO.has(x)),H=uniq(h.map(x=>g[x])).filter(x=>x),neg=Object.keys(W.G).filter(x=>!NO.has(x)&&!M.includes(x)&&!H.includes(x));let a=0;for(const x of M)for(const y of neg)a+=(v[x]||0)>(v[y]||0)?1:(v[x]||0)===(v[y]||0)?.5:0;a/=Math.max(1,M.length*neg.length);
  if(M.length&&a>=.75&&k.res<15){f=v;used++}}
 const top=f?Math.max(...[...m,...h].map(x=>f[g[x]]||0),.01):1,lv=(x,lo,hi,mid)=>{const q=g[x];return !f||!q||NO.has(q)?mid:Math.round(lo+(hi-lo)*Math.min(1,(f[q]||0)/top))};
 out[id]=m.map(x=>lv(x,6,9,8)).join('')+'|'+h.map(x=>lv(x,2,5,4)).join('')}
fs.writeFileSync(__dirname+'/../../site/effort.js','// How strongly each worked muscle is shown, 0 to 9: first the leading ones, then the helpers, in the order STAGE.says(id) gives them. Made by knowledge/physics/mkeffort.cjs; an estimate.\nwindow.EFFORT = '+JSON.stringify(out).replace(/"(\w+)":/g,'$1:')+';\n');console.log(Object.keys(out).length,'physics used for',used,out.push_up,out.pull_up,out.chair_dip,fs.statSync(__dirname+'/../../site/effort.js').size)
