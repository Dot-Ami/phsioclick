// First walk through the new screens.
const {run,seed,st,nav,rec,knee,ses,rt,say,day}=require('./h.cjs');const fails=[];const ok=(c,t)=>{if(!c)fails.push(t);console.log((c?'ok ':'BAD ')+t)};
(async()=>{const e=await run(async p=>{
 await seed(p,{rec:rec(knee())});
 ok(await p.locator('nav button:not(.t)').count()===5,'five tabs');
 await p.click('nav [data-go=body]');ok(await p.locator('#dayb').isVisible(),'quick update button on the body screen');
 await p.click('#dayb');await p.waitForTimeout(200);ok(await p.locator('.page h1').innerText()==='How is today?','quick update opens');
 await p.locator('.scale.eleven button').nth(4).click();ok(!await p.locator('.page button:has-text("Badly")').isVisible(),'sleep and stress wait in a fold');await p.locator('.page .habits summary').click();await p.locator('.page button:has-text("Badly")').click();await p.locator('.page button:has-text("Hard")').click();await p.locator('.pfoot button').click();await p.waitForTimeout(250);
 let s=await st(p);const d=Object.values(s.rec.days||{})[0];ok(d&&d.p.c1===4&&d.sl===1&&d.ld===3,'day saved '+JSON.stringify(d));
 await p.click('nav [data-go=issues]');let t=await p.locator('#issues').innerText();ok(/Your issues/.test(t)&&/Left knee/.test(t),'the issues screen');ok(/best guess so far/i.test(t)||/possible/i.test(t),'guess wording: '+(t.match(/(Best guess so far|Fits best|Possible)[^\n]*/)||[])[0]);
 await nav(p,'Record');for(const n of ['Story','Patterns','About you']){await p.locator(`.tabs button:has-text("${n}")`).click();await p.waitForTimeout(120);const x=await p.locator('#record').innerText();ok(x.length>60,n+' tab draws: '+x.replace(/\n+/g,' | ').slice(0,260));}
 await p.click('nav [data-go=issues]');await p.locator('#issues .ihead').first().click();await p.click('.itabs button:has-text("Progress")');await p.locator('#space button:has-text("Do this check")').first().click();await p.waitForTimeout(250);let g=await p.locator('.page').innerText();ok(g.length>200,'hands-on check: '+g.replace(/\n+/g,' | ').slice(0,900));
 await p.screenshot({path:'v1_check.png'});await p.keyboard.press('Escape');await p.waitForTimeout(150);
 await p.click('.itabs button:has-text("Overview")');await p.waitForTimeout(250);g=await p.locator('#space').innerText();ok(/What it could be/.test(g),'problem page: '+g.replace(/\n+/g,' | ').slice(0,1200));await p.screenshot({path:'v1_problem.png'});
 await nav(p,'Learn');g=await p.locator('#learn').innerText();ok(g.length>100,'learn: '+g.replace(/\n+/g,' | ').slice(0,400));await p.screenshot({path:'v1_learn.png'});await p.locator('#learn .item.book').first().click();await p.waitForTimeout(200);g=await p.locator('.page').innerText();ok(g.length>200,'muscle page: '+g.replace(/\n+/g,' | ').slice(0,900));await p.screenshot({path:'v1_muscle.png'});
 });if(e.length)fails.push(...e.map(x=>'ERR '+x));console.log(fails.length?fails.map(x=>'!! '+x).join('\n'):'ALL FINE');})();
