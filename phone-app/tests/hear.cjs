const W=require('./lib.cjs')().WHY;const T=[
['I tried ice and a foam roller for a month and nothing helped',{heat:'none',press:'none'}],
['I tried foam rolling for 3 weeks and it did nothing. The chiropractor helped for a couple days but it came back.',{press:'none',hands:'brief'}],
['Stretching makes it worse',{stretch:'worse'}],
['My wife tried yoga and it helped',{}],
['Should I try a foam roller?',{}],
['Can I stretch it?',{}],
['I did physio exercises for 2 months, no change',{hands:'none'}],
['Walking hurts',{}],['Walking makes it worse',{}],['walking helps a bit',{move:'brief'}],
['I rested for two weeks and it came back',{ease:undefined}],
['took ibuprofen, helped for the day',{pills:'brief'}],
['got a cortisone shot last year, fixed it for good',{shot:'lasted'}],
['I have been stretching every day. It didn’t help.',{stretch:'none'}],
['I tried strength training but it hurt so I stopped',{load:undefined}],
['massage gun helps for an hour',{press:'brief'}],
['It hurts when I bench press',{}],['I stretch and foam roll daily, still tight',{stretch:undefined,press:undefined}],
['Never tried massage',{}],['My knee hurts after a rest day',{}],['kt tape helped while I wore it',{support:'brief'}]];
for(const[t,x]of T){const g=W.hearTries(t),o=Object.fromEntries(g.map(y=>[y.way,y.result]));const ok=Object.keys(x).length===g.length&&Object.entries(x).every(([k,v])=>k in o&&(v===undefined||o[k]===v));console.log(ok?'ok ':'XX ',t,'=>',JSON.stringify(g))}
