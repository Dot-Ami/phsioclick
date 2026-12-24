const W=require('./lib.cjs')().WHY;const T=[
["physio didn't help, but strength work did",[{way:'hands',result:'none'},{way:'load',result:undefined}]],
['Massage helped but stretching made it worse',[{way:'hands',result:undefined},{way:'stretch',result:'worse'}]],
["Stretching doesn't do anything but rolling helps for an hour",[{way:'stretch',result:'none'},{way:'press',result:'brief',relief:'hour'}]],
['Resting made it better, stretching made it worse',[{way:'ease',result:undefined},{way:'stretch',result:'worse'}]],
['I did not try physio',[]],['I didn’t try stretching yet',[]],
['I did my workout and the rest of the day it hurt',[]],
['I stretched it 10 minutes a day for 3 months, no change',[{way:'stretch',weeks:'w3',often:'most',result:'none'}]],
['I did calf raises 3 days a week for 3 months',[{way:'load',weeks:'w3',often:'most'}]],
['I did strength work twice a week for 6 months',[{way:'load',weeks:'w4',often:'some'}]],
['I tried physio once a week for 4 months',[{way:'hands',weeks:'w4',often:'some',kind:'physio'}]],
['I did squats 3 times a week for 12 weeks and nothing changed',[{way:'load',weeks:'w3',often:'most',result:'none'}]],
["I've had this pain for 2 years, tried physio, no help",[{way:'hands',weeks:undefined,result:'none'}]],
['Physio helped but it came back after a month',[{way:'hands',weeks:undefined,result:'brief'}]],
['massage and 2 months of physio, neither helped',[{way:'hands',result:'none',kind:'massage'},{way:'hands',result:'none',weeks:'w3',kind:'physio'}]],
['I tried ice, a foam roller and stretching for a month but nothing helped',[{way:'heat',result:'none'},{way:'press',result:'none'},{way:'stretch',result:'none',weeks:'w2'}]],
['got a cortisone shot 2 years ago and it helped for 3 months',[{way:'shot',result:'brief'}]],
['I tried massage but have never tried stretching',[{way:'hands'}]],
['I did physio 5 years ago, it fixed it for good',[{way:'hands',result:'lasted',weeks:undefined}]],
['My knee has been sore for 6 months. I rested for 3 weeks, no difference.',[{way:'ease',weeks:'w2',result:'none'}]],
['Been stretching daily for two weeks. No change.',[{way:'stretch',weeks:'w2',often:'most',result:'none'}]],
];let bad=0;
for(const[t,x]of T){const g=W.hearTries(t);const ok=g.length===x.length&&x.every((e,i)=>Object.entries(e).every(([k,v])=>(g[i][k]??undefined)===v));if(!ok)bad++;console.log(ok?'ok ':'XX ',t,ok?'':'=> '+JSON.stringify(g))}
const R=[[{way:'stretch',result:'none'},'weeks','about 3 months, most days',{weeks:'w3',often:'most'}],[{way:'load',result:'worse'},'how','the next day it was sore',{how:'next'}],[{way:'hands',result:'worse'},'how','my hand went numb',{how:'new'}],[{way:'load',result:'none',weeks:'w3',often:'most'},'harder','no',{harder:'no'}],[{way:'press'},'result','it helped but came back',{result:'brief'}],[{way:'press',result:'brief'},'relief','maybe an hour',{relief:'hour'}],[{way:'press'},'result','No real change',{result:'none'}],[{way:'stretch',result:'none',weeks:'w2'},'often','what is the best sleeping position?',{}],[{way:'shot'},'result','it lasted for good, fixed',{result:'lasted'}]];
for(const[t,k,s,x]of R){const g=W.readAnswer(t,k,s),ok=JSON.stringify(g)===JSON.stringify(x);if(!ok)bad++;console.log(ok?'ok ':'XX ',k,'|',s,ok?'':'=> '+JSON.stringify(g))}
console.log('bad',bad);
