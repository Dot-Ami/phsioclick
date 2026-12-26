// Joins the parts of the second round into one answer file per half.
const fs = require('fs');
for (const half of ['tune', 'locked']) for (const [part, name] of [['judge', 'judge_over_both'], ['small', 'smaller_AI']]) {
  const out = {}; for (const n of [1, 2]) Object.assign(out, JSON.parse(fs.readFileSync(`exam/work/${part}_${half}_${n}.json`)));
  fs.writeFileSync(`exam/answers_${half}_${name}.json`, JSON.stringify(out, null, 1)); console.log(half, name, Object.keys(out).length);
}
