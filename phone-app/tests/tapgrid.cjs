// GL=1 node tapgrid.cjs <yaw> [step px] [view]: real taps on a dense grid over the whole body. Checks name, side, region, the glow, the other choices and the list under the finger, and how long it takes.
const {run,seed,rec}=require('./h.cjs');const [,,yaw='0',step='14',view='muscles',w='390',h='844']=process.argv;
(async()=>{const e=await run(async p=>{p.setDefaultTimeout(25000);await seed(p,{rec:rec([],{complaints:[],safety:{}})});await p.click('nav [data-go=body]');await p.waitForFunction(()=>document.querySelector('#body.d3'),{timeout:30000});await p.waitForTimeout(400);
const r=await p.evaluate(async([yaw,step,view])=>{const A=__atl(),V=A.V,K=window.KNOW,H=window.HUMAN;A.st.view=view;A.st.mix={...ATLAS.VIEWS[view].l};await Promise.all([...Object.keys(ATLAS.VIEWS[view].l),'nerves','arteries','veins','organs'].map(H.load));
 const full={yaw:+yaw,pitch:3,dist:6.15,at:[0,.86,0]},c=V.canvas,W=c.clientWidth,Hh=c.clientHeight,o={n:0,bad:[],ms:[],names:{},regions:{}};const close=()=>{document.querySelector('#sheet .x')?.click();document.querySelector('.toast')?.remove();cancelAnimationFrame(V.fl);Object.assign(V.cam,full,{at:[...full.at]});V.shift=[0,0];V.draw()};
 // every zone's skin points, to see whether another choice really lies close by
 const near=(p,z)=>{let best=9;for(let a=-.075;a<=.076;a+=.015)for(let b=-.075;b<=.076;b+=.015)for(let d=-.075;d<=.076;d+=.015){const l=Math.hypot(a,b,d);if(l<best&&H.zoneAt([p[0]+a,p[1]+b,p[2]+d],1)?.z===z)best=l}return best};
 Object.assign(V.cam,full,{at:[...full.at]});V.draw();const real=V.draw,L0=V.last;V.draw=()=>true;V.ask=()=>{}; // the picture itself is not needed, only what a tap finds
 for(let x=W*.12;x<W*.88;x+=+step)for(let y=Hh*.03;y<Hh*.97;y+=+step){const s=V.pick(x,y,['skin']);if(!s)continue;o.n++;const t0=performance.now();A.tap(x,y);o.ms.push(performance.now()-t0);const q=document.querySelector('#sheet .sheet'),z=view==='bones'&&A.hit?.z||H.zoneAt(s.at)?.z,at=s.at.map(v=>+v.toFixed(2)).join(),B=(...m)=>o.bad.push([at,z,...m]);
  if(/^head/.test(z)){if(q)B('a sheet for the head');close();continue}if(!q){B('no sheet');close();continue}
  const title=q.querySelector('h2').textContent,row=[...q.querySelectorAll('.near')],side=row[0]?.querySelector('[aria-pressed=true]')?.textContent||'',opts=[...(row[1]?.querySelectorAll('button')||[])].map(b=>b.textContent),Z=K.SPOTS[z]||K.ZONES[z],un=[...q.querySelectorAll('.here .row b')].map(b=>b.textContent);
  o.names[title]=(o.names[title]||0)+1;o.regions[Z.r]=(o.regions[Z.r]||0)+1;
  const X=s.at[0],want=Math.abs(X)<=.025&&K.CENTRAL.has(z)&&s.at[1]>.78?'Middle':K.SPOTS[z]?.mid===2?'Middle':X>0?'Left':'Right';if(side!==want)B('side',side,'want',want);
  if(new RegExp(want==='Left'?'\\bright\\b':want==='Right'?'\\bleft\\b':'\\b(left|right)\\b','i').test(title))B('title side',title);
  if(!A.hit||Math.hypot(...A.hit.at.map((v,i)=>v-s.at[i]))>.006)B('the glow is elsewhere',A.hit?.at);if(!V.spots.some(g=>g.c==='#ff4d86'&&Math.hypot(...g.p.map((v,i)=>v-s.at[i]))<.006))B('no glow');
  const low=opts.map(t=>t.toLowerCase());if(new Set(low).size!==low.length||low.includes(title.toLowerCase()))B('same choice twice',title,opts);
  if(new Set(un).size!==un.length)B('list twice',un);
  o.opts=(o.opts||0)+opts.length;window.__opt=opts;
  close()}
 return o},[yaw,step,view]);r.ms.sort((a,b)=>a-b);console.log('yaw',yaw,view,r.n,'taps',r.bad.length,'bad; ms median',Math.round(r.ms[r.ms.length>>1]),'worst',Math.round(r.ms.at(-1)),'choices per tap',(r.opts/r.n).toFixed(1));for(const b of r.bad.slice(0,14))console.log(' BAD',JSON.stringify(b));console.log(Object.entries(r.names).sort().map(x=>x.join(' ')).join(' | '));
},{w:+w,h:+h,mock:false});console.log(e.length?e:'no errors')})();
