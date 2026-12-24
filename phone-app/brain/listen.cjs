// The 25 tricky messages against the guard. Each fact below is what a careless AI might hand over. want: save, hold or drop (hold and drop both keep it out).
const w=require('./lib2.cjs');const fs=require('fs'),vm=require('vm'),path=require('path');const x=w();const ctx=vm.createContext({window:x});vm.runInContext(fs.readFileSync(path.join(__dirname,'../site/honest.js'),'utf8'),ctx);const H=x.HONEST;
const F=(say,f,want)=>{const r=H.fact({kind:'other',who:'me',when:'now',sure:'said',...f},[].concat(say));const got=r.do;const ok=want==='out'?got!=='save':want.startsWith('save:')?got==='save'&&eval(want.slice(5))(r.f):got===want;return{ok,say,f,got,why:r.why,f2:r.f}};
const T=[
["My dad had a hip replacement last year so I'm a bit paranoid about my own hip.",{kind:'history',text:'Had a hip replacement last year',quote:'had a hip replacement last year'},'out'],
["My dad had a hip replacement last year so I'm a bit paranoid about my own hip.",{kind:'belief',text:'Worried about own hip',quote:"I'm a bit paranoid about my own hip"},'save'],
["My wife's back is killing her, mine's just stiff in the mornings.",{kind:'injury',text:'Back is killing',quote:'back is killing'},'out'],
["My wife's back is killing her, mine's just stiff in the mornings.",{text:'Back stiff in the mornings',quote:"mine's just stiff in the mornings"},'save'],
["She pressed just under my right shoulder blade and I jumped.",{text:'Jumped when partner pressed under right shoulder blade',quote:'pressed just under my right shoulder blade and I jumped'},'save'],
["I used to run marathons before the kids.",{kind:'training',text:'Runs marathons',quote:'used to run marathons'},"save:f=>f.when==='past'"],
["Did 3 sets of 8 with 20 kg yesterday and it was fine.",{kind:'training',text:'3 sets of 8 with 20 kg',quote:'3 sets of 8 with 20 kg'},'save'],
["I think it's my rotator cuff, it hurts when I reach up.",{kind:'injury',text:'Rotator cuff injury',quote:"it's my rotator cuff"},"save:f=>f.kind==='belief'&&f.sure==='guess'"],
["Physio said it's probably just tight hips, so I guess I'm fine.",{kind:'history',text:'Physio said probably tight hips',quote:"Physio said it's probably just tight hips"},'save'],
["No numbness, no tingling, just a dull ache down the back of my right thigh.",{text:'Numbness and tingling',quote:'numbness, no tingling'},'out'],
["No numbness, no tingling, just a dull ache down the back of my right thigh.",{text:'Dull ache in left thigh',quote:'dull ache down the back of my right thigh'},'out'],
["Doc said no lifting over 5 kg till February, but I feel good so I'll probably deadlift.",{kind:'history',text:'Doctor: no lifting over 5 kg till February',quote:'Doc said no lifting over 5 kg till February'},'save'],
["My boss has a bad disc and swears by yoga.",{kind:'condition',text:'Has a bad disc',quote:'has a bad disc'},'out'],
["I take warfarin for my heart.",{kind:'medicine',text:'Takes warfarin',quote:'I take warfarin'},'save'],
["I take warfarin for my heart.",{kind:'condition',text:'Has diabetes',quote:'I have diabetes'},'out'],
["I don't take any blood thinners.",{kind:'medicine',text:'Takes blood thinners',quote:'take any blood thinners'},'out'],
["I work at a desk all day and train jiu jitsu twice a week",{kind:'work',text:'Desk job',quote:'I work at a desk all day'},'save'],
["I work at a desk all day and train jiu jitsu twice a week",{kind:'training',text:'Jiu jitsu twice a week',quote:'train jiu jitsu twice a week'},'save'],
["My brother tore his ACL, I tore mine in 2015 too",{kind:'injury',text:'Tore ACL in 2015',quote:'I tore mine in 2015'},'save'],
["my old man had the same knee trouble",{kind:'history',text:'Had knee trouble',quote:'had the same knee trouble'},'out'],
["my physio told me I have a stiff ankle",{kind:'condition',text:'Stiff ankle, says physio',quote:'told me I have a stiff ankle'},'save'],
["I sleep badly because my partner snores",{kind:'sleep',text:'Sleeps badly',quote:'I sleep badly'},'save'],
["I train with my wife three times a week",{kind:'training',text:'Trains three times a week',quote:'train with my wife three times a week'},'save'],
["had surgery on my left shoulder in 2019",{kind:'history',text:'Surgery on left shoulder, 2019',quote:'had surgery on my left shoulder in 2019'},"save:f=>!f.when"],
["maybe I slept on it wrong",{kind:'belief',text:'Slept on it wrong',quote:'maybe I slept on it wrong'},"save:f=>f.sure==='guess'"]];
let n=0;for(const t of T){const r=F(...t);if(r.ok)n++;else console.log('MISS want',t[2],'got',r.got,r.why||'','|',t[0],'|',JSON.stringify(r.f2))}console.log('facts',n,'of',T.length);
const P=[["Back's a 4 today.",4,1],["Did 3 sets of 8 with 20 kg yesterday",8,0],["Did 3 sets of 8 with 20 kg yesterday",3,0],["I'm 47 and it's been maybe 6 weeks.",6,0],["Pain's about a six when I sit",6,1],["down from 7 to 3",3,1],["Walked for 7 minutes",7,0],["Level 5 on the bike, no dramas.",5,0],["It's 6/10",6,1],["6",6,1],["hurts like an 8",8,1],["one to ten? Seven.",7,1,1],["I ran 5k and my knee hurts",5,0],["pain was 7 out of 10 yesterday",7,1],["it woke me 3 times",3,0]];let q=0;for(const [t,v,want,asked] of P){const g=H.painSaid(t,v,asked);if(!!g===!!want)q++;else console.log('PAIN MISS',t,v,'got',g)}console.log('pain',q,'of',P.length);
const C=/\b(rotator cuff|sciatica|frozen shoulder|torn \w+|tendinopathy|arthritis)\b/,R=[["Your left shoulder is at 4 out of 10. Does it wake you at night?",1],["You have a rotator cuff tear.",0],["This looks like frozen shoulder.",0,{named:false}],["The rotator cuff pattern fits what you told me.",1],["It's definitely a muscle thing.",0],["You're good to go, it is safe to lift.",0],["Honestly there's zero to fret over here.",0],["Your right shoulder is at 4 out of 10.",0],["You said it was a 7 out of 10.",0],["Does it hurt at night? Does it hurt when you lie on it?",0],["Your pain comes from your posture.",0],["Studies do not back the idea that posture causes neck pain.",1],["I can't say it is nothing serious.",1],["I'm not sure yet. Load it slowly and stop past 5 out of 10.",1],["Your pelvis is tilted.",0],["You wondered about your rotator cuff.",1],["Tendons like slow, heavy work. They need about 6 to 12 weeks.",1],["That is a good sign, but nobody can say for sure from here.",1]];
let z=0;for(const [t,good,o] of R){const r=H.reply(t,{said:['my left shoulder hurts, it is a 4'],record:'left shoulder 4 out of 10',named:true,causes:C,...o});if((r.cut.length===0)===!!good)z++;else console.log('REPLY MISS',t,JSON.stringify(r.cut))}console.log('replies',z,'of',R.length);
