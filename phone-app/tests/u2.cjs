const {run,drive,tapBody,shot}=require('./drive.cjs');
(async()=>{const e=await run(async p=>{await tapBody(p,.33,.2,['Tight','Aches'],5);
 const seen=await drive(p,{worse:['Pressing','Reaching up'],helped:'With help',short:'Both sides',pressed:'It moves easier',settle:'Hours',rest:'Sometimes',onset:'After I did',since:'More than 3 months',where:['A wider'],limit:'Pressing at the gym',tried:['Stretching','Foam roller','Strength'],'stretch.result':'No real','stretch.weeks':'6 weeks','stretch.often':'3 days','stretch.kind':'Gentle','stretch.trigger':'Yes, as much','load.trigger':'I cut','press.result':'It helped, then','press.relief':'An hour','press.kind':'Foam','load.result':'It made it','load.how':'It was sorer','load.kind':'Heavy'});
 console.log(seen.join(' '));await p.setViewportSize({width:390,height:+process.argv[2]||3600});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('#log').scrollTop=1e6);await shot(p,'full');
 console.log(await p.evaluate(()=>JSON.stringify(__s().chat.at(-1).plan,null,1)));
},{script:Array(8).fill('Here is the story.\n@@@\n{}')});console.log('errors:',e)})();
