// GL=1 node body.cjs light|dark prefix: the Body screen in other looks, from the back and after a tap
process.env.GL='1';const {run,seed}=require('../tests/h.cjs'),{three,chats}=require('../tests/three.cjs');const [,,mode='light',pre='bd']=process.argv;
(async()=>{const e=await run(async p=>{p.setDefaultTimeout(20000);await p.emulateMedia({colorScheme:mode});await seed(p,{rec:three(),chat:undefined,chats:chats()});await p.evaluate(()=>{HUMAN.sharp=1});await p.waitForFunction(()=>document.querySelector('#body.d3'),{timeout:20000});await p.click('nav [data-go=body]');await p.waitForTimeout(3500);
 const snap=n=>p.screenshot({path:`${__dirname}/../pics/${pre}_${mode[0]}_${n}.png`});for(const v of ['Skin','Nerves']){await p.click(`#views .vchip:has-text("${v}")`);await p.waitForTimeout(4500);await snap(v)}
 await p.click('#views .vchip:has-text("Muscles")');await p.click('#flip');await p.waitForTimeout(3500);await snap('back');await p.click('#flip');await p.waitForTimeout(3000);const b=await p.locator('#stage').boundingBox();await p.mouse.click(b.x+b.width*.415,b.y+b.height*.62);await p.waitForTimeout(4000);await snap('tap');
},{w:390,h:844});console.log(e.length?e:'no errors')})();
