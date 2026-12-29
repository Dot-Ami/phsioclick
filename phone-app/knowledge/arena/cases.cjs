// the exam papers. tune: may be looked at while building. locked: opened once, at the end (LOCKED=1).
const fs = require('fs'), path = require('path'), crypto = require('crypto'), D = __dirname + '/../patients/', half = id => crypto.createHash('md5').update('exam' + id).digest()[0] % 2;
const all = () => { const s = new Set(); return fs.readdirSync(D).filter(f => /^real_.*\.json$/.test(f)).sort().flatMap(f => JSON.parse(fs.readFileSync(D + f))).filter(c => !s.has(c.id) && s.add(c.id)); };
const obs = c => ({ where: c.where, yes: c.yes.filter(k => !/^wh\.(child|teen|young|mid|fifty|old|female)$/.test(k)), no: c.no, who: (c.who || []).filter(k => !/^wh\.(child|teen|young|mid|fifty|old|female)$/.test(k)), age: c.age, sex: c.sex });
module.exports = { all, tune: () => all().filter(c => !half(c.id)), locked: () => { if (!process.env.LOCKED) throw Error('the locked half stays locked'); return all().filter(c => half(c.id)); }, half, obs };
