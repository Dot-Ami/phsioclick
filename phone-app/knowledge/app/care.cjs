// What build.cjs lays over the lists before it packs them. The lists themselves are never changed: the exam rests on them.
// 1. cond_care/<area>.json: how fast a problem needs care, its warning signs in plain words, what to do first, and what must not be shown as help before care.
// 2. What the one sign "after an injection" means for each record: in this list it is nearly always a steroid or joint injection, and only rarely a vaccine.
// 3. Cautions for the list of what therapists look for, where a sentence could calm somebody who has a danger sign.
const fs = require('fs'), path = require('path'), N = path.join(__dirname, '..') + '/', J = f => JSON.parse(fs.readFileSync(N + f)), DIR = process.env.CARE || N + 'cond_care';
const lines = v => Array.isArray(v) && v.length > 0 && v.every(t => typeof t === 'string' && t.trim());
// every field that may stand in a record, and what must be in it
const FIELDS = {
  urgent: v => [0, 1, 2, 3].includes(v) || 'must be 0, 1, 2 or 3', today: v => v === 1 || 'must be 1 or left out', watch: v => lines(v) || 'must be a list of short lines', first: v => lines(v) || 'must be a list of short lines',
  not_yet: v => Array.isArray(v) || 'must be a list of ways', no_test: v => Array.isArray(v) || 'must be a list: the number of a check (from 0), its text, or the words of a sign', box: v => !!v && typeof v.h === 'string' && typeof v.p === 'string' || 'must be { h: heading, p: text }: the box at the top, for the few same-day problems where help at home comes before the doctor', call: v => ['911', '811', '988'].includes(v) || 'must be "911", "811" or "988"', why: v => typeof v === 'string' && !!v.trim() || 'must be a text', note: () => true };
const same = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// What one entry of no_test means: a check of this problem by its number or its text, or a sign (the page lists the strongest ones under "On your own"). null: nothing of that name.
const hidden = (c, x, V) => { const i = Number.isInteger(x) ? x : (c.tests || []).findIndex(t => same(t.t) === same(x)); if (c.tests?.[i]) return { test: i }; const k = V[x] ? x : Object.keys(V).find(k => same(V[k].t) === same(x)); return k ? { sign: k } : null; };
// Reads all files. Returns { care: {id: record}, bad: [what is wrong] }.
function read(list, ways, V) {
  const by = Object.fromEntries(list.map(c => [c.id, c])), care = {}, from = {}, bad = [];
  for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort() : []) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(DIR, f))); } catch (e) { bad.push(`${f}: this is not whole JSON (${e.message})`); continue; } if (!d || typeof d !== 'object' || Array.isArray(d)) { bad.push(`${f}: must be one object, { "<problem id>": { ... } }`); continue; }
    for (const [id, r] of Object.entries(d)) {
      const at = `${f} > ${id}`, c = by[id]; if (!c) { bad.push(`${at}: there is no problem with this id`); continue; } if (care[id]) { bad.push(`${at}: stands in ${from[id]} as well`); continue; } if (!r || typeof r !== 'object' || Array.isArray(r)) { bad.push(`${at}: must be an object`); continue; }
      for (const k in r) { const t = FIELDS[k] ? FIELDS[k](r[k]) : `is not a field. Known: ${Object.keys(FIELDS).join(', ')}`; if (t !== true) bad.push(`${at} > ${k}: ${t}`); }
      if (r.today && (r.urgent ?? c.urgent) !== 2) bad.push(`${at} > today: only goes with urgent 2, and this one has ${r.urgent ?? c.urgent}`);
      for (const w of Array.isArray(r.not_yet) ? r.not_yet : []) if (!ways[w]) bad.push(`${at} > not_yet: there is no way "${w}"`);
      for (const x of Array.isArray(r.no_test) ? r.no_test : []) if (!hidden(c, x, V)) bad.push(`${at} > no_test: there is no check or sign ${JSON.stringify(x)}, this one has ${c.tests?.length || 0} checks (counted from 0)`);
      care[id] = r; from[id] = f;
    }
  }
  return { care, from, bad };
}
// For a problem that needs care the same day: the line of "first" that says when it is 911 or emergency now. A warning that names the problem says it too.
const fast = r => r?.today && (r.first || []).filter(t => /\b911\b|\bemergency (?:room |department )?now\b|\bgo to emergency:? now\b/i.test(t)).slice(0, 1)[0] || undefined;
// One record of the list as the app gets it. ok: somebody has looked at how fast it needs care.
const lay = (c, r, V) => { if (!r) return { ...c }; const { note, no_test, ...x } = r, o = { ...c, ...x, ok: 1 }, hide = (no_test || []).map(x => hidden(c, x, V)); if (hide.some(x => x.test != null)) o.tests = c.tests.filter((t, i) => !hide.some(x => x.test === i)); if (hide.some(x => x.sign)) o.no_sign = hide.filter(x => x.sign).map(x => x.sign); if (!o.not_yet?.length) delete o.not_yet; return o; };

// A look-alike is often written down on one side only: bleeding in the brain names migraine, and migraine does not name it. For each problem: the ones that need help now or today and name it, when it does not name them.
const near = l => { const out = {}, by = Object.fromEntries(l.map(c => [c.id, c])), fast = c => c.urgent === 3 || c.urgent === 2 && c.today; for (const x of l) if (fast(x)) for (const k of x.alike || []) if (by[k] && by[k].urgent !== 3 && !(by[k].alike || []).includes(x.id)) (out[k] ||= []).push(x.id); return out; };

// ---------- "after an injection", for each record that has it ----------
const JOINT = 'an injection into that joint', TENDON = 'steroid injections near that tendon', BUTT = 'an injection into the buttock';
const INJ = { el_septic: JOINT, hp_septic: JOINT, kn_septic: JOINT, an_septic: JOINT, sh_septic: JOINT, gb_septic_joint: JOINT, kn_tkr_infect: 'an injection into that knee', el_bursa_infect: 'an injection into that cushion', kn_burs_sept: 'an injection into that cushion',
  el_tennis_long: TENDON, el_triceps_tear: TENDON, hp_glute_tear: TENDON, hp_adductor_rupture: TENDON, th_ham_avulsion: TENDON, an_ach_rupture: TENDON, an_ach_partial: TENDON, an_tibant_rupture: TENDON, el_slips: 'steroid injections at the outer elbow', ft_fascia_tear: 'steroid injections into the heel', ft_fatpad: 'steroid injections into the heel', ft_plantar_plate: 'steroid injections into that toe joint',
  lb_infect: 'an injection in the back', lb_epidural: 'an injection in the back', nk_infection: 'an injection in the neck or back', nv_cord_fast: 'an injection in the neck or back', hd_csf_leak: 'a needle or an injection in the back', hp_psoas_abscess: 'an injection in the back or hip', hp_psoas_bleed: 'a needle or an injection near the hip',
  nv_sup_gluteal: BUTT, nv_inf_gluteal: BUTT, nv_back_thigh_skin: BUTT, nv_radial_arm: 'an injection into the upper arm', nv_axillary: 'an injection into the shoulder muscle', nv_wartenberg: 'a needle or a drip at the wrist', nv_lat_forearm: 'a needle or a drip in the elbow bend', nv_med_forearm: 'a needle or a drip in the elbow bend', nv_ain: 'a needle or an injection at the elbow', nv_long_thoracic: 'a numbing injection at the neck or shoulder', nv_phrenic: 'a numbing injection at the neck, for an operation', sn_svt: 'a needle or a drip in that vein', sh_delt_side_strain: 'an injection into that muscle',
  // Only here is a vaccine itself a known cause: a sore arm, a jab that went in too high, and two nerve inflammations where it is rare.
  sh_vaccine: 'a vaccine', gb_vaccine_ache: 'a vaccine', sh_bursitis: 'a vaccine given too high in that shoulder', nv_neuritis: 'a vaccine (a rare cause)', nv_gbs: 'a vaccine (a very rare cause)' };
const VOCAB = { 'on.injection': 'After an injection near it' };
// The word table for one record: { sign: its own wording }. Stops when a record has the sign and nobody said what it means there.
const words = c => { if (c.risk?.['on.injection'] == null && c.f?.['on.injection'] == null) return null; if (!INJ[c.id]) throw Error(`care.cjs > INJ: say what "after an injection" means for ${c.id}`); return { 'on.injection': INJ[c.id] }; };

// ---------- what therapists look for: the caution that belongs to a sentence that could calm somebody ----------
// Found by the start of what they see. care: the caution. sees, thinks, does: only when the text itself must change.
const LOOKS = {
  'spinning for seconds when rolling over': { care: 'Spinning that does not stop, double vision, trouble speaking or walking: call 911.' },
  'spinning that does not stop for hours': { care: 'If this is happening now, call 911.' },
  'a new or different headache with fever': { care: 'Sudden and very strong, or with fever, a stiff neck, weakness or trouble speaking: call 911.' },
  'clumsy hands, unsteady walking': { care: 'Getting worse over days, or new trouble passing urine: go to an emergency room now.' },
  'cannot turn the arm out, even when someone else': { care: 'Right after a fall or a fit, this can be a shoulder that jumped out of its socket: have it seen today.' },
  'chest pressure that goes to both arms': { care: 'If this is happening now, or it is not gone after 5 minutes of rest: call 911.' },
  'back pain with cancer in the past': { care: 'New back pain after a cancer: call your cancer team or a doctor today. Weak legs, or numb between the legs: go to an emergency room now.' },
  'a swollen, warm calf after a long trip': { care: 'Short breath, chest pain or fainting with it: call 911.' },
  'headache with less turning to one side': { care: 'A sudden, very strong headache, or a new one with fever, a stiff neck or trouble seeing or speaking: call 911.' },
  'jaw pain that is brought back by chewing': { care: 'Over 50, with a new headache, a sore scalp or trouble seeing: see a doctor today. Jaw pain with chest pressure or with effort: call 911.' },
  'a small tendon tear on a scan after 60': { care: 'Not after a fall. When you suddenly cannot lift the arm, have it looked at within days.' },
  'cannot fully straighten the elbow after a fall': { care: 'Unlikely is not never. A child, or an elbow that stays very sore or swollen, needs a check anyway.' },
  'a finger that catches and snaps straight': { care: 'A red, hot, swollen finger that hurts when it is straightened is something else: see a doctor today.' },
  'chest pain in one small spot that pressing brings back': { care: 'Chest pressure, short breath, a cold sweat, or pain that goes to an arm or the jaw: call 911, also when pressing hurts.', does: ['doctor'] },
  'lifting the straight leg brings back the leg pain': { care: 'Numb between the legs, new trouble passing urine or stool, or legs that get weaker: go to an emergency room now.' },
  'numb between the legs and new trouble passing urine': { thinks: 'pressure on the nerves of the bladder: go to an emergency room now; do not wait for all signs, single signs miss many' },
  'pelvis pain in pregnancy with turning in bed': { care: 'Cramps that come and go, bleeding, fluid loss, fever or burning when you pass urine: call your midwife, your doctor or the hospital right away.' },
  'belly pain in one spot that gets worse when the belly muscles tense': { sees: 'belly pain for months in one small spot, worse when the belly muscles tense', thinks: 'for pain that has lasted for months, the belly wall is more likely than an organ; it is a hint, never an all-clear', care: 'This says nothing about new pain. Belly pain that is new, strong, getting worse, or comes with fever or vomiting needs help now: some people with appendicitis hurt when they tense too.', does: ['doctor', 'injection'] },
  'leaking with coughing, laughing or jumping': { care: 'New leaking together with back pain, weak legs or numbness between the legs is an emergency: go now.' },
  'groin pain when the bent hip is turned in': { care: 'After a fall, or when you cannot put weight on the leg, this test says nothing: have it looked at today.' },
  'cannot take four steps or bend to a right angle': { care: 'Very unlikely is not never. If it is still too sore to walk on after a few days, have it checked.' },
  'sore line at the side of the knee joint': { care: 'A knee that is locked and will not straighten needs a doctor within days.' },
  'short morning stiffness, creaking and hard edges on the knee': { care: 'A hot, swollen knee, above all with fever, is something else: go to an emergency room.' },
  'a sore strip along the inner shin that hurts when pressed': { care: 'One sore spot on the bone, or pain at night or at rest, can be a stress break: stop running and have it checked.' },
  'tight cramping lower leg that starts at the same distance': { care: 'Strong pain that does not ease within minutes of stopping, with a hard calf or a numb foot: call 911.' },
  'sore bone at the back of the ankle knob': { care: 'Very unlikely is not never. If you still cannot walk on it after a few days, have it checked.' },
  'looking at a sprained ankle again after five days': { care: 'This is no reason to wait. If you cannot take four steps, or the bone itself is sore, get an X-ray now.' },
  'stabbing heel with the first steps': { care: 'Heel pain that also hurts at rest or at night, or that began with a pop, needs a check.' } };
const looks = l => { const used = new Set(), out = l.map(x => { const k = Object.keys(LOOKS).find(k => x.sees.startsWith(k)); if (!k) return x; used.add(k); return { ...x, ...LOOKS[k] }; }), lost = Object.keys(LOOKS).filter(k => !used.has(k)); if (lost.length) throw Error(`care.cjs > LOOKS: no entry begins with "${lost[0]}"`); return out; };
module.exports = { fast, read, lay, near, FIELDS, words, looks, VOCAB, INJ, LOOKS, J, N, DIR };
