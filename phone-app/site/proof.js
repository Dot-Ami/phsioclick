// What the choices rest on: how well each kind of treatment suits each problem, the study behind it, what counts as a fair try, and what each exercise is for.
(root => {
// w: from -3 (likely sets it back) to 3 (first choice). Our reading of the studies, not a number from any study.
// say: the reason, in plain words. g: how good the proof is, A to D. Last two: what the study is, and its PubMed or PMC number.
const STUDY = {}, f = (w, say, g, t, id) => { if (id) STUDY[id] = { t, u: /^PMC/.test(id) ? `https://pmc.ncbi.nlm.nih.gov/articles/${id}/` : `https://pubmed.ncbi.nlm.nih.gov/${id}/` }; return { w, say, g, s: id || null }; };
// Some studies were on people whose pain was new, or old. Told to someone who is not like them, the line says so. First match counts.
const or = (e, ...alt) => ({ ...e, alt });
const NERVE_STRETCH = 'The sore part may be a nerve, not a short muscle. A hard stretch can pull on it. That is reasoning, not proof.';
const FIT = {
  // nothing fits well yet: the general case
  any: {
    load: f(2, 'Lifting through a full, comfortable range loosens you about as much as stretching, and makes you stronger too.', 'B', 'Review of 55 studies, strength and range', 'PMC9935664'),
    move: f(1.5, 'Easy movement loosens you up today about as well as stretching or rolling does.', 'C', 'Review of 38 warm-up studies', 'PMC11184403'),
    stretch: f(1, 'Stretching wins range over weeks. It doesn’t clearly prevent soreness or injury.', 'B', 'Review of 189 stretching studies', '39614059'),
    press: f(.5, 'Pressing or rolling eases a spot for some minutes. Use that window to move.', 'C', 'Review of 26 rolling trials', '31628662'),
    hands: f(.3, 'Hands-on care can ease pain for some weeks. Guidelines back it only together with exercise.', 'C', 'Cochrane review of massage for neck pain', '38415786'),
    ease: f(1, 'Doing less of what hurts for a week or two gives it room to calm down.', 'D'),
    support: f(0, 'It depends on the spot. Tape shows what it can do within days.', 'C', 'Review of insoles for heel pain', '28935689'),
  },
  cuff: {
    load: f(2.5, 'A sensible first choice, not proven best. One visit plus simple band work at home did about as well as six guided visits over a year.', 'C', 'Trial of 708 people with shoulder pain', '34265255'),
    ease: f(1, 'Easing off what hurts gives it room to settle. Nobody has tested that on its own.', 'D'),
    stretch: f(1, 'Stretching the back of the shoulder can ease it as a helper. It hasn’t been shown to replace strength work.', 'C', 'Review of stretching the back of the shoulder', '39792722'),
    hands: f(.7, 'Hands-on care feels good early, but adds little on top of exercise. In one review, pain at rest was a bit better without it.', 'C', 'Review of hands-on care added to exercise', '36517977'),
    hold: f(1, 'Pushing without moving is a gentle way in. No finished study tests it for this.', 'D'),
    move: f(1, 'Comfortable movement keeps the range you have.', 'D'),
    press: f(0, 'No study tests a ball or roller for this. It may calm the muscle, not the tendon.', 'D'),
    support: f(-.5, 'Tape did about as well as fake tape.', 'C', 'Trial of tape against fake tape', '34365646'),
  },
  frozen: {
    move: f(2.6, 'Start gently, inside your comfort. One older study favoured gentle work, two newer ones favoured steady, stronger stretching, so this isn’t settled.', 'C', 'Two-year study of 77 stiff shoulders', '15383804'),
    stretch: f(2, 'Steady holds can win range back once the worst pain has passed. Two small trials of home stretch devices point that way.', 'C', 'Trial of a home stretch device for a stiff shoulder', '38643086'),
    hands: f(1, 'Joint work plus exercise wins a bit more range than exercise alone. Pain ends up about the same.', 'C', 'Review of joint work for stiff shoulders', '36861780'),
    ease: f(1, 'Skip jerks and forced reaches, but keep using the arm.', 'D'),
    load: f(.5, 'Strength work helped in one small study, but it belongs later, once the joint moves.', 'C', 'Trial of 42 people with a stiff shoulder', '27884497'),
    press: f(0, 'Nobody has tested doing this yourself for a stiff joint.', 'D'),
    see: 'If your nights are bad, ask a doctor about an injection into the joint. It gives the best early relief for this.',
  },
  necknerve: {
    move: f(1.7, 'Small, easy neck movement is the usual gentle start. It hasn’t been tested on its own.', 'D'),
    ease: f(1, 'Skip the positions that send it down your arm. Many of these settle, but it can take months.', 'D'),
    load: or(f(1.5, 'Neck strength work in the early weeks helped new arm pain settle faster. A physiotherapist guided it, so that is the way to start it.', 'B', 'Trial of 205 people with new arm pain from the neck', 'PMC2758937'), ['since.long', 'Neck strength work helped arm pain that was new. Yours has been there longer, so this is a good guess. A physiotherapist guided it, so that is the way to start it.']),
    hands: f(1, 'Hands-on care can add a little, once someone has checked your strength and feeling.', 'C', 'Review of joint and nerve work', '40576779'),
    stretch: f(-1, NERVE_STRETCH, 'D', 'Review of nerve glides and nerve stretching', '35710209'),
    press: f(-1, 'No study tests pressing here, and a sore nerve can react to it.', 'D'),
    support: or(f(0, 'A collar plus rest for three weeks helped in one trial, but a professional has to fit it and wean you off it.', 'B', 'Trial of 205 people with new arm pain from the neck', 'PMC2758937'), ['since.long', 'A collar plus rest helped in one trial, but only for arm pain that was new.']),
  },
  stiffneck: {
    load: or(f(2.8, 'Regular exercise helps lasting neck pain, and no kind is clearly best. Two minutes a day with a band did nearly as much as twelve.', 'B', 'Trial of 198 people with neck pain', '21177034'), ['since.new', 'Regular exercise helps neck pain that lasts, and no kind is clearly best. For a new one it is a good guess.']),
    hold: f(1.5, 'A year of neck holds plus dumbbell work beat stretching plus fitness training, in women with office jobs.', 'B', 'Year-long trial of 180 women', '12759322'),
    move: or(f(2, 'A few home movements did as well as twelve weeks of adjustments for newer neck pain.', 'B', 'Trial of home moves, adjustments and pills', '22213489'), ['since.long', 'Easy turns keep the neck moving. The study that backs this was on newer neck pain, so for an old one it is a good guess.']),
    stretch: f(1, 'One trial found stretching eased neck pain in four weeks. A Cochrane review found that stretching alone may not help.', 'C', 'Cochrane review of exercise for neck pain', '25629215'),
    hands: f(1, 'Massage was ahead at seven weeks. After a year, pain was level with plain advice.', 'C', 'Trial of 619 people with neck pain', '31655314'),
    press: f(1, 'Pressing a sore neck muscle makes it less tender for a while.', 'C', 'Review of 15 sore-spot studies', '36872769'),
    ease: f(-.5, 'Resting a stiff neck isn’t advised. Changing position often is.', 'D', 'Neck pain guideline review', 'PMC12620902'),
    support: f(-2, 'A guideline advises against a collar or tape for an ordinary stiff neck.', 'D', 'Neck pain guideline review', 'PMC12620902'),
    tip: 'heat for 15 to 20 minutes before you move. It can take the edge off.',
  },
  upperback: {
    load: f(2.5, 'Strength work took a big piece off the worst pain in ten weeks. That was neck and top-of-shoulder pain, so for this spot it is a good guess.', 'C', 'Trial of strength work and cycling', '18163419'),
    press: f(1, 'Pressing can make the spot less tender for a while. It hasn’t been shown to cut everyday pain.', 'C', 'Review of pressing sore spots', '36050701'),
    stretch: f(1, 'Stretching works better together with strength work than on its own.', 'C', 'Review of exercise for sore spots', '27989732'),
    move: f(1, 'Moving the upper back frees you up right away. What it does for the pain is unclear.', 'C', 'Trial of rolling the upper back over balls', '31103129'),
    hands: f(1, 'Joint work eases it right away, with little change in daily life.', 'B', 'Review of upper back joint work', '43172376'),
    ease: f(1, 'Short breaks and changing position may stop it coming back.', 'C', 'Trial of breaks and posture shifts', '33906239'),
  },
  elbow: {
    load: f(2.2, 'Slow lowering with a light weight helps, but only a little, and the trials disagree on how much.', 'C', 'Review of 30 exercise trials for the elbow', '33148599'),
    ease: f(2, 'About three in four get better within a year with advice and patience. Grip and lift palm-down less.', 'B', 'Trial of waiting, therapy and injections', '17012266'),
    stretch: f(1, 'Stretching alone did as well at six weeks. Strength work also gives your grip back.', 'C', 'Trial of 94 people with elbow pain', '16271688'),
    hold: f(1, 'Holding still eases the pain a bit, but no more people felt recovered than with waiting.', 'C', 'Trial of daily holds for the elbow', '31425384'),
    support: f(1, 'A strap can help during hard tasks for a few weeks.', 'C', 'Trial of an elbow strap', '30658774'),
    hands: f(.7, 'Hands-on care is worth about half a point out of ten, and it doesn’t last.', 'C', 'Cochrane review of hands-on care for the elbow', 'PMC11129914'),
    press: f(-.5, 'Rubbing the sore tendon shows no clear benefit.', 'C', 'Cochrane review of friction massage', '25380079'),
    move: f(0, 'Nobody has tested easy movement alone for this.', 'D'),
    tip: 'think twice about an injection here. It helps fast, but many people end up worse off later than those who waited.',
  },
  // back pain under two weeks old behaves differently from back pain that stays
  plainback_new: {
    move: f(2.7, 'Staying up and about does slightly better than resting in bed, and most new back pain settles in weeks.', 'B', 'Cochrane review from 2010, since retired', 'PMC10762886'),
    hands: f(1.5, 'Hands-on care is worth about one point out of ten in the first weeks.', 'B', 'Review of adjustments for new back pain', 'PMC5470352'),
    load: f(1, 'Studies disagree on exercises in the first weeks. Light work is fine if it doesn’t spike the pain.', 'C', 'Cochrane review of exercise for new back pain', '37646368'),
    ease: f(.5, 'Cut the one thing that flares it for a few days. Don’t go to bed with it.', 'B', 'Cochrane review from 2010, since retired', 'PMC10762886'),
    stretch: f(0, 'I know of no study that tests stretching alone for new back pain.', 'D'),
    press: f(0, 'I know of no study that tests rolling for new back pain. Stay off the spine itself.', 'D'),
    support: f(-1, 'Guidelines say belts don’t help here.', 'C', 'NICE back pain guideline', 'ng59'),
    tip: 'a heat wrap. In small studies it took about a point off a five-point pain scale in five days.',
  },
  plainback: {
    load: f(2.7, 'Exercise takes about 1.5 points out of ten off lasting back pain. It goes first because you can do it yourself and it makes a new episode less likely, not because the relief lasts longer.', 'B', 'Cochrane review of 249 back pain trials', 'PMC8477273'),
    move: f(2, 'Walking counts as exercise here. Once the pain had settled, a coached walking plan nearly doubled the time to the next episode.', 'B', 'Walking trial for back pain', '38908392'),
    hands: f(1, 'Hands-on care does about as well as exercise for pain, but you can’t do it alone at home.', 'B', 'Cochrane review of 249 back pain trials', 'PMC8477273'),
    stretch: f(.5, 'In a review of 118 trials, stretching was the one kind of exercise that didn’t beat no treatment for pain.', 'C', 'Review of 118 back pain trials', '35722759'),
    press: f(0, 'Only small studies test rolling for back pain, with nobody left untreated to compare. Stay off the spine itself.', 'C'),
    ease: f(-1, 'Guidelines push normal activity, not rest.', 'D', 'NICE back pain guideline', 'ng59'),
    support: f(-1, 'Belts and insoles didn’t prevent new episodes.', 'C', 'Review of back pain prevention', '26752509'),
  },
  sciatica: {
    move: f(2.5, 'Easy movement, guided by what eases your leg, beat sham exercises in one trial.', 'C', 'Trial of 181 people with leg pain', '21494193'),
    load: f(1, 'Exercise adds a little over advice for a short time. It fits best once the leg is settling.', 'C', 'Review of advice or exercise for leg pain', '26165218'),
    hands: f(.7, 'Mixed results. It can help a little next to exercise.', 'C', 'Trial of early therapy for leg pain', 'PMC7856080'),
    ease: f(1, 'Cut back what raises the leg pain for a few days. Not bed rest.', 'D'),
    stretch: f(-1, 'A hard hamstring stretch pulls on this nerve, and the tight feeling may be the nerve guarding. That is reasoning, not proof.', 'D'),
    press: f(-1, 'No study tests pressing here, and a sore nerve can react to it.', 'D'),
    support: f(-1, 'Guidelines say belts and insoles don’t help here.', 'C', 'NICE back pain guideline', 'ng59'),
  },
  canal: {
    move: f(2, 'In the biggest comparison, no exercise clearly beat a fake treatment. Cycling and bent-forward movement are the usual gentle choice.', 'C', 'Comparison of treatments for a narrow canal', 'PMC13145387'),
    load: f(1.7, 'Strength work was in seven of the eight programs that worked, always as one part of a bigger plan.', 'C', 'Review of 23 programs for a narrow canal', 'PMC10829420'),
    stretch: f(1, 'Stretches were in seven of the eight programs that worked. That is a pattern in small numbers, not proof.', 'C', 'Review of 23 programs for a narrow canal', 'PMC10829420'),
    hands: f(1.5, 'Next to exercise it helped more people walk better at two months. At six months it was level.', 'B', 'Trial of 259 people with a narrow canal', 'PMC6324321'),
    ease: f(1, 'Break up standing and walking with short sits.', 'D'),
    press: f(0, 'I know of no study that tests pressing here.', 'D'),
  },
  glutetendon: {
    load: f(2.8, 'Learning which positions squash the tendon, plus guided strength work, helped 51 of 66 people in eight weeks. Waiting helped 20 of 68.', 'B', 'Trial of 204 people with side-of-hip pain', 'PMC5930290'),
    ease: f(2.5, 'In a second trial, exercise added nothing on top of that teaching. So: no crossed legs, no lying on it, no hanging on one hip.', 'C', 'Trial of real and sham hip exercise', '29715073'),
    hold: f(2, 'Holding still did about as well as moving strength work.', 'C', 'Trial of holding or moving hip work', 'PMC6797310'),
    press: f(-1, 'Rolling on the bony side of the hip squashes the sore tendon. Experts advise against it; nobody has tested it.', 'D'),
    stretch: f(-1.3, 'Pulling the leg across may squash the tendon. That is caution, not proven harm: a home program with stretching did well by 15 months.', 'D', 'Trial of home training, injection and shockwave', '19439758'),
    move: f(0, 'Nobody has tested easy movement alone for this.', 'D'),
    hands: f(0, 'Widely used, but I know of no study of it alone.', 'D'),
  },
  hipjoint: {
    load: f(2.5, 'With a pinching hip, strength work and stretching tied on the main scores. A few more people felt better with strength work.', 'B', 'Trial of strength or stretching for the hip', 'PMC13479264'),
    move: f(1.7, 'For a worn hip, any regular exercise helps a little, and no kind is clearly best.', 'B', 'Cochrane review of exercise for a worn hip', '42486497'),
    stretch: f(1.7, 'It tied with strength work on the main scores in a good trial, so it is a fair choice too.', 'B', 'Trial of strength or stretching for the hip', 'PMC13479264'),
    hands: f(.7, 'One trial strongly favours it, but nothing lasting shows up in reviews.', 'C', 'Review of hands-on care for hip and knee', '35881705'),
    ease: f(1, 'Cut deep bends and long sitting for a few weeks.', 'D'),
    press: f(0, 'I know of no study that tests it here. Stay out of the front of the groin.', 'D'),
  },
  groin: {
    load: f(3, 'Strength and control work got 23 athletes back without pain. Massage, stretching and machines got 4 back.', 'B', 'Trial of 68 athletes with groin pain', '9989713'),
    ease: f(1.5, 'Hold back sprints, cuts and kicks until daily life is pain-free.', 'D', 'Study of groin strain recovery', 'PMC6990618'),
    hold: f(1, 'Squeezes build the same strength as harder work in healthy players. Nobody has checked pain.', 'C', 'Trial of two groin exercises', '39444266'),
    move: f(1, 'Easy movement from the first days is standard advice. It hasn’t been tested alone.', 'D'),
    hands: f(.7, 'Hands-on care got athletes back a bit sooner in one trial, but only half returned fully.', 'C', 'Trial of hands-on care for groin pain', '20952244'),
    support: f(.7, 'Compression shorts took about 1.4 points off the pain during sport.', 'C', 'Trial of compression shorts', '31071660'),
    stretch: f(-.5, 'Stretching was part of the program that did badly. Nobody has tested it alone.', 'C', 'Trial of 68 athletes with groin pain', '9989713'),
    press: f(-.5, 'Massage was part of the program that did badly. Never press on a fresh strain.', 'C', 'Trial of 68 athletes with groin pain', '9989713'),
  },
  hamstring: {
    load: f(2.6, 'Strength work that lengthens the muscle got footballers back in 28 days, against 51 with usual exercises. Whether it prevents a repeat isn’t proven.', 'B', 'Trial of 75 footballers', '23536466'),
    move: f(1.5, 'Footwork and trunk work led to fewer repeat strains than stretching, in one study of 24 athletes.', 'C', 'Trial of 24 athletes', '15089024'),
    ease: f(1, 'A few easier days, not weeks of rest.', 'C', 'Trial of starting early or late', '30043997'),
    hold: or(f(1, 'Short holds are a gentle start in the first two weeks.', 'D'), ['since.weeks', 'Short holds are a gentle way back in.'], ['since.long', 'Short holds are a gentle way back in.']),
    stretch: f(.5, 'Two small studies disagree on stretching a strain. Gentle only, and not in the first days.', 'C', 'Trial of 80 athletes', '15126706'),
    press: f(0, 'I know of no study of rolling a strained muscle. Never press on a fresh strain or bruise.', 'D'),
  },
  // same area, other problem: the tendon at the sitting bone
  sitbone: {
    load: f(2.5, 'Slow strength work helped as much as shockwave treatment over a year.', 'C', 'Trial for the tendon at the sitting bone', 'PMC12657663'),
    ease: f(2, 'Less long sitting, deep bending and stretching takes the squeeze off the tendon.', 'D', 'Expert paper on the sitting-bone tendon', 'PMC12129629'),
    hold: f(1, 'Holding still did about as well as moving on the day, in 20 people.', 'C', 'Small trial of holding or moving', '42234473'),
    support: f(1, 'A soft cushion makes long sitting easier.', 'D'),
    stretch: f(-1.5, 'Folding forward may press this tendon on the bone, so stretching the “tight” hamstring may keep it sore. That is expert caution, not tested.', 'D', 'Expert paper on the sitting-bone tendon', 'PMC12129629'),
    press: f(-1, 'Keep balls and rollers off the sitting bone. Expert advice, not tested.', 'D'),
    move: f(.5, 'Easy walking is fine if it stays comfortable.', 'D'),
  },
  thighnerve: {
    move: f(1.6, 'Gentle, easy movement is the usual first step for a sensitive nerve. The studies are weak.', 'C', 'Review of nerve glides', 'PMC10744707'),
    ease: f(1, 'Cut back what brings on the tingling, and avoid tight belts or waistbands.', 'D'),
    load: f(.7, 'Light strength work fits once the tingling is settling.', 'D'),
    stretch: f(-1, NERVE_STRETCH, 'D'),
    press: f(-1, 'No study tests pressing here, and a sore nerve can react to it.', 'D'),
  },
  handnerve: {
    ease: f(1.5, 'Keep the wrist straight and break up long gripping or typing.', 'D'),
    support: f(1, 'A wrist splint at night is a common first step, though studies find little or no gain in the first three months.', 'C', 'Cochrane review of wrist splints', '36848651'),
    move: f(1, 'Gentle movement is fine if it doesn’t bring on the tingling.', 'D'),
    stretch: f(-1, NERVE_STRETCH, 'D'),
    press: f(-.5, 'One small trial of wrist self-massage was positive. That is not enough to go on with a numb hand.', 'C', 'Small trial of wrist self-massage', '43020756'),
  },
};
STUDY.ng59 = { t: 'NICE back pain guideline', u: 'https://www.nice.org.uk/guidance/ng59/chapter/Recommendations' };
// the neck seems to be part of it, with nothing that points to a nerve
FIT.neckref = {
  move: f(1.7, 'Small, easy neck movement is the usual gentle start. It hasn’t been tested on its own.', 'D'),
  load: f(1.5, 'Neck and upper back strength work is a fair start when the neck is part of it. Nobody has tested it for exactly this.', 'D'),
  hold: f(1.3, 'Gentle neck holds wake up the muscles without moving the sore part.', 'D'),
  ease: f(1, 'Skip the neck positions that set it off for a week or two.', 'D'),
  hands: f(.7, 'Massage was ahead at seven weeks for neck pain. After a year, it was level with plain advice.', 'C', 'Trial of 619 people with neck pain', '31655314'),
  stretch: f(.3, 'A gentle stretch is fine if it feels good. It has not been shown to fix this.', 'D'),
  press: f(.3, 'Pressing the muscle on top of the shoulder may ease it for a while.', 'D'),
};
FIT.neckarm = FIT.necknerve; FIT.hipnerve = FIT.sciatica;
Object.assign(FIT, {
  kneecap: {
    load: f(3, 'Exercise took about 1.5 points out of ten off the pain compared with no exercise. Hips and thighs both count.', 'C', 'Cochrane review of kneecap pain exercise', '25603546'),
    ease: f(2, 'Good advice on how much to do worked as well as advice plus exercises. That was tested in runners.', 'C', 'Trial of 69 runners', '28476901'),
    support: f(1, 'Tape or ready-made shoe insoles can take the edge off while you get stronger.', 'C', 'Best practice guide for kneecap pain', '39401870'),
    stretch: f(.7, 'Loosening a tight thigh may help a little. No study shows it can replace strength work.', 'C', 'Summary of the US kneecap guideline', 'PMC7815180'),
    press: f(.7, 'Rolling plus stretching left 90% of runners pain-free, rolling alone 60%, stretching alone 40%. None of them did strength work.', 'C', 'Trial of 80 runners, rolling and stretching', '32445557'),
    hold: f(1, 'If bending hurts too much today, still holds are a gentle first step.', 'D'),
    hands: f(0, 'It added nothing on top of exercise in one trial.', 'C', 'Trial of hands-on care added to exercise', 'PMC12457688'),
    move: f(0, 'Easy bending is fine for comfort. I know of no study that tests it as a fix.', 'D'),
  },
  kneetendon: {
    load: f(3, 'Loading in stages gained 28 points out of 100, against 18 with painful squats. Think 12 weeks, not days.', 'C', 'Trial of 76 athletes with jumper’s knee', 'PMC8070614'),
    hold: f(1.7, 'A calm way to start. The famous instant relief was small when a bigger study repeated it.', 'C', 'Repeat study of holds for jumper’s knee', '31735531'),
    ease: f(1.2, 'Cut jumping and sprinting for now, but keep strengthening. Full rest doesn’t make a tendon stronger.', 'D', 'Dutch knee guideline', 'PMC11792096'),
    support: f(.7, 'A strap can take the edge off in sport, but it did no better than fake tape.', 'C', 'Trial of strap, tape and fake tape', '26376953'),
    stretch: f(.7, 'Thigh stretches added a little to strength work in one small study. The side dish, not the meal.', 'C', 'Trial of adding thigh stretches', '21856721'),
    hands: f(0, 'Rubbing the tendon lost to exercise in a small trial.', 'C', 'Trial of exercise and friction massage', '15180116'),
    press: f(0, 'Rolling the thigh is fine if it feels good. Don’t dig into the sore tendon.', 'D'),
  },
  outerknee: {
    load: f(2.5, 'Hip and knee strength took the pain from 8.4 to 2.9 in a small trial. Massage plus stretching only took it from 8.9 to 8.1.', 'C', 'Trial of 34 runners', 'PMC13347770'),
    ease: f(1.5, 'End your run before the pain starts, then build back in small steps. That is expert advice, not proven.', 'D', 'Review of advice for outer knee pain', '37300970'),
    stretch: f(.7, 'It loosens the hip, but the pain ended up the same as with strength work alone.', 'C', 'Trial of adding rolling and stretching', 'PMC13712515'),
    press: f(0, 'Rolling the hip and thigh is fine if you like it. Don’t grind on the sore spot by the knee.', 'C', 'Trial of adding rolling and stretching', 'PMC13712515'),
    hands: f(0, 'Massage plus stretching barely moved the pain in one trial of runners.', 'C', 'Trial of 34 runners', 'PMC13347770'),
    support: f(0, 'I know of no good test of tape or braces for this.', 'D'),
    move: f(0, 'Easy movement is fine as long as it doesn’t bring it on.', 'D'),
  },
  kneejoint: {
    load: f(2.5, 'Strong legs make stairs and standing easier. The pain relief is usually small, and it can be a bit sore at first.', 'B', 'Cochrane review of exercise for knee arthritis', 'PMC11613324'),
    move: f(2.4, 'One big comparison put walking and cycling first, another found no difference between kinds. Pick the one you will keep doing.', 'B', 'Comparison of 217 knee arthritis trials', 'PMC12522397'),
    stretch: f(1.2, 'Stretching can ease stiffness and some of the pain. It works best next to strength work or walking.', 'C', 'Review of stretching for knee arthritis', '35091326'),
    hold: f(1, 'If bending hurts, tightening the thigh without bending is a start.', 'C', 'Trial of thigh holds, with and without machines', '41504515'),
    hands: f(.8, 'It can give short relief. Use it to help you exercise, not instead.', 'C', 'Review of hands-on care added to exercise', '42885413'),
    press: f(.7, 'Rubbing the front of the thigh beat waiting in one small trial. An extra, not the plan.', 'C', 'Trial of thigh self-massage', 'PMC3577640'),
    support: f(.7, 'A fitted brace added a little relief next to exercise. Wedge insoles aren’t worth it.', 'B', 'Trial of 466 people, brace added to exercise', 'PMC12829467'),
    ease: f(.5, 'Trim the one or two worst jobs for a week or two, but keep moving.', 'D'),
  },
  achilles: {
    load: f(3, 'Calf raises scored about 20 points out of 100 better than waiting after three months. Give it twelve weeks.', 'C', 'Comparison of Achilles treatments', 'PMC7907558'),
    ease: f(.6, 'Trim running and jumping until the pain stays low. You don’t have to stop: people who kept training under a pain limit did as well.', 'C', 'Trial of training under a pain limit', '17307888'),
    support: f(1, 'A heel lift is a cheap extra. Against fake lifts the gain was too small to notice.', 'C', 'Trial of real and fake heel lifts', '40875590'),
    stretch: f(.7, 'In the middle of the tendon, calf stretching did about as well in small studies. It doesn’t prepare you for running.', 'C', 'Trial of calf stretching, a year long', '17394474'),
    hands: f(1, 'Calf massage helped sooner, then exercise caught up. Doing both added nothing.', 'C', 'Trial of calf pressure massage', 'PMC6429908'),
    press: f(1, 'Pressing the calf muscle may ease it early on. Keep off the tendon.', 'C', 'Trial of calf pressure massage', 'PMC6429908'),
    hold: f(1, 'A start if calf raises hurt too much. Don’t expect instant relief.', 'C', 'Study of holds for Achilles pain', 'PMC7496962'),
  },
  // same tendon, but sore right where it meets the heel
  achilles_low: {
    load: f(3, 'Calf raises on a flat floor, not off a step. That plan did about twice as well over twelve weeks.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
    support: f(1.7, 'A heel lift in both shoes may take the squeeze off. It was one part of the plan that did best.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
    ease: f(1.6, 'Skip hills, very flat shoes and heel drops for now. That was one part of the plan that did best.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
    hold: f(1.6, 'Holding a calf raise on flat floor loads the tendon without squeezing it. It was one part of the plan that did best.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
    press: f(1.5, 'For a tight calf, a ball on the muscle beats a stretch here, because the ankle doesn’t have to bend.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
    hands: f(.5, 'It may add a little next to calf work. The proof is thin.', 'C', 'Small trial of tool massage', 'PMC4981065'),
    stretch: f(-2, 'A calf stretch likely presses the sore end of the tendon onto the heel bone. The plan with stretches gained half as much.', 'C', 'Trial of 42 people, sore end of the Achilles', 'PMC12171478'),
  },
  shinbone: {
    ease: f(2.2, 'Step back, then build your running up in small stages. Sensible, not proven. It took over three months on average, and some people much longer.', 'C', 'Trial of three plans for shin pain', 'PMC3352296'),
    load: f(1.5, 'Light calf and balance work keeps the leg strong while you run less. In the trial it did not get people back to running sooner.', 'C', 'Trial of three plans for shin pain', 'PMC3352296'),
    move: f(1, 'Walk two days in a row without pain before your first run.', 'C', 'Trial of three plans for shin pain', 'PMC3352296'),
    support: f(1, 'An arch insole helped for about three months. Stockings and leg braces didn’t.', 'C', 'Trial of real and fake arch insoles', '33797477'),
    stretch: f(0, 'Calf stretching didn’t speed it up in the trial.', 'C', 'Trial of three plans for shin pain', 'PMC3352296'),
    press: f(-.5, 'Never press on the shin bone. Rolling the calf muscle is optional and unproven.', 'D'),
    hands: f(0, 'It looked good in one report, but nobody was compared with it.', 'C', 'Report on hands-on work for shin pain', 'PMC4212583'),
  },
  heel: {
    stretch: f(2.2, 'Stretch the sole before your first steps. It is easy and free, but not clearly better than other care.', 'C', 'Review of 12 stretching trials for heel pain', '42732047'),
    load: f(1.3, 'Trials disagree. In 180 people, adding heavy heel raises to advice and a heel cup made no clear difference.', 'B', 'Trial of advice and a heel cup', '37414460'),
    ease: f(2, 'Less standing plus a heel cup did about as well with heavy exercise added as without it.', 'B', 'Trial of advice and a heel cup', '37414460'),
    support: f(2, 'Tape or a cheap heel cup can ease each step. Custom insoles did no better than ready-made ones.', 'B', 'Best practice guide for heel pain', 'PMC8458083'),
    hands: f(1.2, 'It can speed early relief next to your home exercises.', 'C', 'Review of hands-on care for heel pain', '42176209'),
    press: f(1, 'Rolling gives quick, short relief, about the same as a stretch.', 'C', 'Trial of roller or stretching', 'PMC8158403'),
    move: f(1, 'Move your ankle and toes for a minute before you stand up.', 'D'),
    hold: f(-.5, 'Still holds didn’t ease heel pain in a small test.', 'C', 'Test of holds for heel pain', '30203866'),
  },
  ankle: {
    load: f(2.7, 'Balance and strength work probably makes another sprain less likely. How much is uncertain.', 'B', 'Review of rehab after a sprain', 'PMC8824326'),
    support: f(2.3, 'In athletes, a brace worn for all sport for a year did best: 15% sprained it again, against 27% with balance work.', 'B', 'Trial of brace or balance training', 'PMC4145426'),
    move: or(f(2, 'Starting gentle movement in the first week got people walking sooner, without more pain.', 'B', 'Trial of exercise in the first week', '20457737'), ['since.weeks', 'Gentle movement got people walking sooner after a sprain, without more pain. They started in the first week.'], ['since.long', 'Gentle movement got people walking sooner after a sprain, without more pain. They started in the first week, so for an old one it is a good guess.']),
    ease: or(f(.7, 'Go easy for one to three days, then get moving. Long rest doesn’t help a sprain.', 'B', 'Ankle sprain guideline', '29514819'), ['since.weeks', 'Long rest doesn’t help a sprain, so keep moving.'], ['since.long', 'Long rest doesn’t help a sprain, so keep moving.']),
    hands: f(.7, 'A few visits next to exercise can add a little.', 'C', 'Trial of hands-on care plus exercise', '23628755'),
    press: f(.5, 'If the ankle feels stiff later on, rolling the calf freed it more than a stretch did, in one tiny test.', 'C', 'Test of 16 people, roller or stretch', '39663081'),
    stretch: f(.7, 'After a fresh sprain, a calf stretch may bring your ankle bend back sooner. It doesn’t steady the ankle.', 'C', 'Review of ankle bend after a sprain', 'PMC3784372'),
  },
});
// What counts as a fair try. weeks: 1 = under 2 weeks, 2 = 2 to 6, 3 = 6 to 12, 4 = longer. often: 1 = now and then, 2 = once or twice a week, 3 = three days or more.
const FAIR = {
  load: { weeks: 3, often: 2, plain: 'about 8 weeks, and 12 for a tendon', oftenPlain: 'it needs 2 to 3 days a week' },
  hold: { weeks: 2, often: 3, plain: 'about 4 weeks', oftenPlain: 'it needs 3 days a week or more' },
  move: { weeks: 2, often: 3, plain: '2 to 4 weeks', oftenPlain: 'it works best most days' },
  stretch: { weeks: 2, often: 3, plain: 'about 4 weeks', oftenPlain: 'it needs most days, about 10 minutes a week for each muscle' },
  press: { weeks: 1, often: 2, plain: 'a few tries on different days', oftenPlain: 'try it a few days in a row' },
  hands: { weeks: 2, often: 1, plain: 'about 3 or 4 visits' },
  ease: { weeks: 2, often: 1, plain: '2 to 4 weeks' },
  support: { weeks: 1, often: 2, plain: 'a few days for tape, or about 12 weeks for insoles' },
  heat: { weeks: 1, often: 1, plain: 'one or two tries' },
  pills: { weeks: 1, often: 1, plain: '1 to 2 weeks' },
  shot: { weeks: 1, often: 1, plain: 'a few weeks to show what it can do' },
};
// ---------- what each exercise is for ----------
// way: the kind of treatment. hits: the sore directions it goes into. hard: 1 easy, 2 medium, 3 hard. r: body areas where it is a candidate.
// aim: what it leads back to. no: answers that rule it out. does: what it is there for.
const NOPRESS = ['where.tingle', 'where.far', 'feel.tingling or numb'];
const MV = {
  wall_press: { way: 'hold', hard: 1, r: ['shoulder'], does: 'keeps the shoulder tendons working while the joint stays still' },
  wall_slide: { way: 'move', hard: 1, r: ['shoulder'], hits: ['overhead', 'all'], aim: ['overhead'], does: 'takes the arm overhead with the wall carrying some of the weight', role: { frozen: 'wins back height a little at a time' } },
  band_row: { way: 'load', hard: 2, r: ['shoulder', 'upback', 'neck'], hits: ['all', 'grip'], aim: ['press', 'lift', 'sit'], does: 'builds the back of the shoulder and the upper back without lifting the arm' },
  band_turnout: { way: 'load', hard: 2, r: ['shoulder'], hits: ['all'], aim: ['press', 'overhead'], does: 'works the back of the rotator cuff with the arm down at your side' },
  light_raise: { way: 'load', hard: 3, r: ['shoulder'], hits: ['overhead', 'all'], aim: ['overhead'], does: 'loads the tendon that lifts the arm, up to shoulder height' },
  push_up_incline: { way: 'load', hard: 3, r: ['shoulder', 'chest'], hits: ['press', 'all'], aim: ['press'], does: 'brings pressing back at an angle you can control' },
  overhead_press: { way: 'load', hard: 3, r: ['shoulder'], hits: ['overhead', 'press'], aim: ['overhead', 'press'], no: ['worse.all', 'rest.most', 'since.new'], noSay: 'It is the last step, not the first.', does: 'the full movement, overhead and loaded' },
  stick_turnout: { way: 'stretch', hard: 1, r: ['shoulder'], does: 'opens the turn that a stiff shoulder loses first' },
  cross_body: { way: 'stretch', hard: 1, r: ['shoulder'], hits: ['across'], does: 'stretches the back of the shoulder' },
  doorway_stretch: { way: 'stretch', hard: 1, r: ['shoulder', 'chest', 'upback'], hits: ['stretch'], does: 'stretches the chest, which can hold the shoulder forward' },
  ball_back_shoulder: { way: 'press', hard: 1, r: ['shoulder'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the back of the shoulder for a while, so the exercises go easier' },
  ball_chest: { way: 'press', hard: 1, r: ['shoulder', 'chest'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the chest muscle for a while' },
  chin_tuck: { way: 'hold', hard: 1, r: ['neck'], does: 'wakes up the deep neck muscles without turning the head' },
  head_turns: { way: 'move', hard: 1, r: ['neck'], hits: ['turn'], aim: ['turn'], does: 'keeps the neck turning inside its comfortable range' },
  chair_extension: { way: 'move', hard: 1, r: ['neck', 'upback'], hits: ['up'], aim: ['sit'], does: 'moves the upper back, so the neck has less to do' },
  neck_tilt: { way: 'stretch', hard: 1, r: ['neck'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, and this one can pull on the nerve.', does: 'eases the side of the neck' },
  thumb_traps: { way: 'press', hard: 1, r: ['neck'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the muscle on top of the shoulder for a while' },
  ball_upper_back: { way: 'press', hard: 1, r: ['upback'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms sore spots between the shoulder blades for a while' },
  roll_upper_back: { way: 'press', hard: 1, r: ['upback'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'helps the upper back bend back more easily for a while' },
  cat_camel: { way: 'move', hard: 1, r: ['back', 'upback'], does: 'moves the whole spine gently in both directions' },
  walk: { way: 'move', hard: 1, r: ['back', 'hip', 'thigh'], hits: ['walk'], aim: ['walk', 'sit'], does: 'keeps you moving without any special effort' },
  bird_dog: { way: 'load', hard: 2, r: ['back'], aim: ['lift'], does: 'trains the back to hold steady while your arms and legs move' },
  glute_bridge: { way: 'load', hard: 1, r: ['back', 'hip', 'thigh', 'knee'], hits: ['arch'], aim: ['lift', 'walk'], does: 'builds the buttocks lying down, so the sore part carries little' },
  hip_hinge: { way: 'load', hard: 3, r: ['back', 'thigh'], no: ['where.sitbone'], noSay: 'A deep bend presses on that sore tendon. It comes in later.', hits: ['bend', 'lift', 'hinge'], aim: ['lift'], does: 'practises lifting itself, with a weight you choose' },
  rock_back: { way: 'move', hard: 1, r: ['back', 'hip'], hits: ['bend', 'sit', 'squat', 'socks'], does: 'bends the back and hips with no weight on them' },
  knee_hug: { way: 'stretch', hard: 1, r: ['back', 'hip'], hits: ['bend', 'socks', 'squat'], no: ['where.tingle', 'where.far'], noSay: 'You feel tingling or pain that travels, and a long hold can pull on the nerve.', does: 'eases the low back and the back of the hip' },
  ball_glute: { way: 'press', hard: 1, r: ['hip', 'back'], no: [...NOPRESS, 'worse.lying'], noSay: 'Pressing there could bother a sore tendon or nerve.', does: 'calms the buttock muscles for a while' },
  hip_flexor_stretch: { way: 'stretch', hard: 1, r: ['hip'], no: ['worse.lying'], noSay: 'It can squeeze a sore side-of-hip tendon.', aim: ['sit'], does: 'opens the front of the hip' },
  hip_push: { way: 'hold', hard: 1, r: ['hip'], hits: [], does: 'works the side of the hip while the joint stays still' },
  pillow_squeeze: { way: 'hold', hard: 1, r: [], does: 'keeps the inner thigh working while the hip stays still' },
  sit_to_stand: { way: 'load', hard: 2, r: ['hip', 'knee', 'thigh'], no: ['where.sitbone'], noSay: 'A deep bend presses on that sore tendon. It comes in later.', hits: ['squat'], aim: ['squat', 'stairs', 'walk'], does: 'builds the thighs and buttocks through a bend you control' },
  wall_sit: { way: 'hold', hard: 1, r: ['knee'], hits: ['squat', 'sit'], aim: ['squat'], does: 'works the thighs hard while the knee stays still' },
  split_squat: { way: 'load', hard: 3, r: ['hip', 'knee', 'thigh'], no: ['puffy.lock'], noSay: 'A knee that catches or locks should be examined before one leg carries it all.', hits: ['squat', 'stairs'], aim: ['squat', 'run', 'stairs'], does: 'loads one leg at a time' },
  step_up: { way: 'load', hard: 3, r: ['hip', 'knee'], no: ['puffy.lock'], noSay: 'A knee that catches or locks should be examined before one leg carries it all.', hits: ['stairs'], aim: ['stairs', 'run'], does: 'trains stairs themselves, one leg at a time' },
  heel_slide: { way: 'move', hard: 1, r: ['knee'], hits: ['straight'], does: 'bends and straightens the knee with no weight on it' },
  quad_stretch: { way: 'stretch', hard: 1, r: ['knee', 'thigh'], hits: ['squat', 'sit'], does: 'stretches the front of the thigh' },
  roll_thigh: { way: 'press', hard: 1, r: ['knee', 'thigh'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the front of the thigh for a while' },
  thigh_squeeze: { way: 'hold', hard: 1, r: ['thigh', 'knee'], hits: [], aim: ['stairs', 'squat', 'walk'], does: 'keeps the front of the thigh working while the knee stays still' },
  heel_dig: { way: 'hold', hard: 1, r: ['thigh'], hits: [], does: 'keeps the back of the thigh working without pulling on it' },
  hamstring_stretch: { way: 'stretch', hard: 1, r: ['thigh'], hits: ['hinge', 'sit'], no: ['where.tingle', 'where.far', 'onset.sudden', 'where.sitbone'], noSay: 'It can pull on a fresh strain, a sore tendon at the sitting bone or a sensitive nerve.', does: 'stretches the back of the thigh' },
  roll_hamstring: { way: 'press', hard: 1, r: ['thigh'], hits: ['sit'], no: [...NOPRESS, 'worse.sit'], noSay: 'Pressing near a sore sitting bone or a nerve can make it worse.', does: 'calms the back of the thigh for a while' },
  heel_hold: { way: 'hold', hard: 1, r: ['shin'], no: ['where.sole', 'where.shin'], noSay: 'Still holds on your toes have nothing behind them for this spot.', hits: ['stand'], aim: ['run', 'walk'], does: 'keeps the calf and its tendon working on flat floor, with no squeeze on the heel' },
  calf_raise: { way: 'load', hard: 1, r: ['shin'], hits: ['stand'], aim: ['run', 'walk'], does: 'loads the calf and its tendon, which is what they need to get tougher' },
  calf_stretch: { way: 'stretch', hard: 1, r: ['shin'], no: ['where.heelback'], noSay: 'It presses the sore end of the tendon onto the heel bone.', does: 'stretches the calf', role: { heel: 'takes some pull off the band under the heel' } },
  roll_calf: { way: 'press', hard: 1, r: ['shin'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the calf for a while' },
  sole_stretch: { way: 'stretch', hard: 1, r: ['shin'], only: ['where.sole', 'z.feet'], does: 'stretches the band under the foot before it takes your weight' },
  ball_foot: { way: 'press', hard: 1, r: ['shin'], only: ['where.sole', 'z.feet'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the sole of the foot for a while' },
  knee_to_wall: { way: 'move', hard: 1, r: ['shin'], hits: ['stand'], no: ['where.heelback'], noSay: 'It presses the sore end of the tendon onto the heel bone.', does: 'wins back ankle bend' },
  balance: { way: 'load', hard: 1, r: ['shin'], hits: ['stand', 'uneven'], aim: ['run'], does: 'trains the ankle and hip to catch you' },
  wrist_hold: { way: 'hold', hard: 1, r: ['arm'], no: NOPRESS, noSay: 'Tingling or numbness in the hand should be checked first.', hits: [], aim: ['grip', 'lift'], does: 'keeps the forearm working while the wrist stays still and your grip stays loose' },
  wrist_lower: { way: 'load', hard: 1, r: ['arm'], hits: ['twist', 'grip', 'lift'], aim: ['grip', 'lift'], does: 'loads the forearm tendons slowly, on the way down' },
  forearm_press: { way: 'press', hard: 1, r: ['arm'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the forearm muscles for a while' },
};
// Everything a move works or leans on, not only the area it was picked for. Every safety check that looks at another sore spot reads this list.
const WORKS = {
  wall_press: 'shoulder chest arm', wall_slide: 'shoulder upback', band_row: 'shoulder upback neck arm', band_turnout: 'shoulder arm', light_raise: 'shoulder neck arm', push_up_incline: 'shoulder chest arm', overhead_press: 'shoulder neck upback back arm',
  stick_turnout: 'shoulder', cross_body: 'shoulder upback', doorway_stretch: 'shoulder chest upback arm', ball_back_shoulder: 'shoulder upback', ball_chest: 'chest shoulder', chin_tuck: 'neck', head_turns: 'neck', chair_extension: 'neck upback', neck_tilt: 'neck', thumb_traps: 'neck shoulder', ball_upper_back: 'upback', roll_upper_back: 'upback',
  cat_camel: 'back upback arm shoulder knee', walk: 'back hip thigh knee shin', bird_dog: 'back hip shoulder arm knee', glute_bridge: 'back hip thigh knee', hip_hinge: 'back hip thigh knee shoulder neck arm upback', rock_back: 'back hip knee arm shoulder', knee_hug: 'back hip knee', ball_glute: 'hip back', hip_flexor_stretch: 'hip thigh knee', hip_push: 'hip', pillow_squeeze: 'hip thigh',
  sit_to_stand: 'hip knee thigh back shin', wall_sit: 'knee thigh hip', split_squat: 'hip knee thigh shin back', step_up: 'hip knee thigh shin back', heel_slide: 'knee', quad_stretch: 'knee thigh hip', roll_thigh: 'thigh knee arm shoulder', thigh_squeeze: 'thigh knee', heel_dig: 'thigh knee', hamstring_stretch: 'thigh', roll_hamstring: 'thigh arm shoulder',
  heel_hold: 'shin', calf_raise: 'shin', calf_stretch: 'shin', roll_calf: 'shin arm shoulder', sole_stretch: 'shin', ball_foot: 'shin', knee_to_wall: 'shin knee', balance: 'shin knee hip', wrist_hold: 'arm', wrist_lower: 'arm', forearm_press: 'arm',
};
// Done with the body's weight on that leg. None of these while a bone in it waits to be checked.
const STANDS = 'sit_to_stand split_squat step_up calf_raise heel_hold balance hip_hinge wall_sit knee_to_wall calf_stretch hip_flexor_stretch hip_push walk quad_stretch ball_glute'.split(' ');
for (const id of ['hip_hinge', 'push_up_incline', 'bird_dog', 'overhead_press', 'sit_to_stand', 'split_squat']) WORKS[id] += ' belly'; // they all brace the belly
for (const id in MV) { MV[id].works = [...new Set([...MV[id].r, ...WORKS[id].split(' ')])]; if (STANDS.includes(id)) MV[id].stands = 1; }
// ---------- what goal plans need to know ----------
// One record for each of the 89 exercises that only goal plans use, and one for each home test, in the same shape as MV. The picker for sore spots reads MV and nothing else, so none of these can end up in a plan for an issue.
// Checked by hand, one by one, against the text of the exercise and its loads in goaldata.js. An exercise or test without a record is never offered.
// name way hard | everything it works or leans on | the sore directions it goes into | what it does to the body | the gym lift it belongs to
// What it does: stands (weight on the legs), one (on one leg), squat, deep (knee bent all the way), knee (the knee bends or straightens), deephip, kneel, calf (up on the toes, or the calf pulled long), toes (toes pressed to the floor), inner (inner thigh pulled long),
// jar (jumps, hops, runs), fast (full power), long (minutes on the feet), sweat (hard breathing), fall (a fall, a drop or a knock is likely), max (all somebody has), hang, grip, weight (something in the hands or on the body), heavy, onbelly (that weight lies on belly or hips),
// spine (load that the back has to carry), brace (invites holding the breath), situp, round, twist, arch, hinge, hands (leans on hands or forearms), front (belly down), flat (on the back), side (on the side), headlow, over (above the shoulders), push, pull, behind (arm behind the body), body (about weight, fat or food). See SELF below for puff, allout, snap, water and endhip.
const ROW = t => Object.fromEntries(t.trim().split('\n').map(l => { const [a, works, hits, does, lift] = l.split('|').map(s => s.trim()), [id, way, hard] = a.split(' '), w = s => s ? s.split(' ') : []; return [id, { way, hard: +hard, works: w(works), r: w(works), hits: w(hits), acts: new Set(w(does)), ...(lift ? { lift } : {}) }]; }));
const ALSO = ROW(`
biceps_curl load 2 | arm shoulder back | lift grip twist | stands grip weight | Curls
hammer_curl load 2 | arm shoulder back | lift grip | stands grip weight | Curls
shrug load 2 | neck shoulder upback arm back | lift grip | stands grip weight spine | Shrugs and heavy carries
wrist_curl_up load 2 | arm | twist grip lift | grip weight
dead_hang hold 3 | shoulder arm upback neck | overhead all grip | hang grip over fall | Pull-ups or pulldowns
farmer_carry load 3 | arm shoulder neck upback back belly hip thigh knee shin | lift grip walk stand | stands grip weight heavy spine brace long | Shrugs and heavy carries
suitcase_carry load 3 | arm shoulder neck upback back belly hip thigh knee shin | lift grip walk stand | stands grip weight heavy spine brace long | Shrugs and heavy carries
plank hold 2 | belly shoulder back arm chest | press all situp cough breath | hands front brace toes push
side_plank hold 3 | belly shoulder hip back arm shin | press all situp lying across | hands side brace toes
pallof_press hold 2 | belly back shoulder hip arm | twist press cough | stands grip twist brace push
dead_bug load 2 | belly back hip shoulder | situp overhead | flat over
hollow_hold hold 3 | belly hip back neck shoulder | situp bend cough breath up | flat round situp brace over
curl_up load 2 | belly neck back | situp cough neck bend | flat situp round
leg_lower load 3 | belly hip back | situp cough lift arch | flat situp brace spine
back_extension load 2 | back upback neck hip | arch up lift | front arch
short_foot hold 1 | shin | |
toe_spread move 1 | shin | |
squat load 3 | hip knee thigh shin back belly | squat stairs socks | stands squat deep knee deephip | Squat
goblet_squat load 3 | hip knee thigh shin back belly upback arm shoulder | squat stairs socks lift | stands squat deep knee deephip grip weight spine | Squat
barbell_squat load 3 | hip knee thigh shin back belly upback shoulder arm neck | squat stairs socks lift cough breath | stands squat deep knee deephip grip weight heavy spine brace fall | Squat
deadlift load 3 | back hip thigh knee shin belly upback arm shoulder neck | lift bend hinge grip cough breath | stands grip weight heavy spine brace hinge deephip pull | Deadlift
romanian_deadlift load 3 | back hip thigh knee belly upback arm shoulder neck | lift bend hinge grip sit | stands grip weight spine hinge deephip | Deadlift
single_leg_deadlift load 3 | hip thigh back knee shin belly arm shoulder | hinge bend lift uneven grip | stands one grip weight spine hinge deephip | Deadlift
lunge load 3 | knee hip thigh shin back belly | squat stairs uneven | stands one squat deep knee deephip | Lunges
reverse_lunge load 3 | knee hip thigh shin back belly | squat stairs uneven | stands one squat deep knee deephip | Lunges
side_lunge load 3 | knee hip thigh shin back belly | squat stairs uneven sprint | stands one squat deep knee deephip inner | Lunges
rear_foot_split_squat load 3 | knee hip thigh shin back belly | squat stairs uneven | stands one squat deep knee deephip | Lunges
hip_thrust load 3 | hip thigh back knee belly upback arm | lift arch squat | flat onbelly weight heavy spine knee arch deephip grip brace | Hip thrust
single_leg_bridge load 2 | hip thigh back knee | arch hinge | flat knee
step_down load 3 | knee hip thigh shin back belly | stairs squat uneven | stands one squat knee calf | Lunges
nordic_curl load 3 | thigh knee shin back belly arm shoulder | sprint hinge | kneel hands front knee brace fall | Leg curl
hamstring_slide load 3 | thigh hip knee back shin | hinge sprint | flat knee | Leg curl
cossack_squat load 3 | hip knee thigh shin back belly | squat stairs socks uneven sprint | stands one squat deep knee deephip inner calf | Squat
deep_squat_hold stretch 3 | hip knee thigh shin back | squat socks sit bend stairs | stands squat deep knee deephip round calf inner | Squat
childs_pose stretch 1 | back hip knee shoulder shin arm | bend sit squat socks | kneel deep knee deephip round hands
down_dog stretch 3 | shoulder arm thigh shin back hip upback | overhead press all hinge bend type | hands over hinge deephip headlow calf push
cobra stretch 2 | back arm shoulder neck upback | arch up press | front arch hands
figure_four_stretch stretch 1 | hip knee back | sit socks squat bend | flat deephip knee
couch_stretch stretch 3 | knee hip thigh back | squat sit stairs | kneel deep knee
frog_stretch stretch 2 | hip thigh knee shoulder back arm | squat socks sprint | kneel hands front deephip knee inner
butterfly_stretch stretch 1 | hip thigh knee back | sit socks bend | deephip knee inner
hip_90_90 stretch 2 | hip knee thigh back | sit socks twist squat | deephip knee inner
open_book move 1 | upback back shoulder chest neck | twist turn stretch lying | side twist
thread_needle move 1 | upback back shoulder neck arm knee | twist turn bend press | kneel hands twist round
sleeper_stretch stretch 2 | shoulder neck arm | across lying behind | side
side_bend stretch 1 | back shoulder belly upback | overhead bend | stands over
lat_stretch stretch 1 | shoulder upback back arm knee | overhead all arch press | kneel over arch hands
wrist_flexor_stretch stretch 1 | arm | twist grip type |
wrist_extensor_stretch stretch 1 | arm | twist grip type |
median_glide move 1 | neck shoulder arm | turn all stretch |
ulnar_glide move 1 | neck shoulder arm | turn all stretch |
sciatic_glide move 1 | back thigh neck knee | bend sit hinge straight | round knee
femoral_glide move 1 | back neck knee shoulder thigh hip arm | arch up press | front arch hands knee
band_knee_extension load 2 | knee thigh hip | straight squat stairs | knee
single_leg_calf_raise load 3 | shin knee | stand run jump first stairs uneven | stands one calf
seated_calf_raise load 1 | shin | first | weight calf
toe_raise load 1 | shin | walk run | stands
copenhagen load 3 | hip thigh knee shoulder belly back arm | sprint squat lying press | side hands brace inner knee
side_leg_raise load 2 | hip neck | lying | side
clamshell load 1 | hip | lying | side
band_walk load 2 | hip knee shin thigh | stairs stand | stands
standing_march load 1 | hip knee shin | stand stairs uneven | stands one
high_knees load 3 | back hip thigh knee shin belly | run jump sprint walk first stairs stand | stands one jar fast calf sweat | Running
jump_squat load 3 | back hip thigh knee shin belly | jump run squat sprint stairs first | stands jar fast squat knee sweat | Jumping
box_jump load 3 | back hip thigh knee shin belly | jump run squat sprint stairs first | stands jar fast fall squat knee sweat | Jumping
pogo_hops load 3 | back hip thigh knee shin belly | jump run first stand sprint | stands jar fast calf sweat | Jumping
skater_hop load 3 | back hip thigh knee shin belly | jump run squat twist uneven sprint stairs first | stands one jar fast fall squat knee sweat inner | Jumping
kettlebell_swing load 3 | back hip thigh knee belly arm shoulder upback neck | hinge bend lift grip sprint cough | stands grip weight heavy spine fast brace hinge deephip sweat | Deadlift
run load 3 | back hip thigh knee shin belly | run jump sprint walk first stairs stand uneven | stands jar long calf sweat | Running
rope_skip load 3 | back hip thigh knee shin belly shoulder arm | jump run first stand sprint | stands jar fast fall calf sweat | Jumping
burpee load 3 | shoulder arm chest back belly hip thigh knee shin upback neck | jump run squat press all bend sprint socks type | stands jar fast fall hands front round squat deep knee deephip brace sweat headlow toes push | Jumping
mountain_climber load 3 | belly shoulder arm chest back hip thigh knee shin | press all situp cough sprint type | hands front brace fast sweat toes deephip push
push_up load 3 | shoulder chest arm belly back neck | press all type cough | hands front brace toes push
bench_press load 3 | shoulder chest arm back upback | press all lift cough | flat grip weight heavy fall push brace | Bench press
incline_dumbbell_press load 3 | shoulder chest arm back | press all lift overhead | grip weight push | Bench press
floor_press load 3 | shoulder chest arm | press all lift | flat grip weight push | Bench press
chair_dip load 3 | shoulder chest arm upback | press behind all type | hands push behind | Dips
pike_push_up load 3 | shoulder arm chest upback neck back thigh shin belly | press overhead all up type hinge | hands over headlow brace toes hinge deephip push | Overhead press
lateral_raise load 3 | shoulder neck arm upback | overhead all lift | stands grip weight | Lateral raise
triceps_band load 2 | arm shoulder belly | press all grip | stands grip push
overhead_triceps load 3 | arm shoulder neck upback back | overhead all lift press up | stands grip weight over push | Overhead press
pull_up load 3 | shoulder arm upback neck belly back | overhead all grip lift situp | hang grip over fall brace pull | Pull-ups or pulldowns
band_pulldown load 2 | shoulder upback arm | overhead all grip | grip over pull | Pull-ups or pulldowns
one_arm_row load 3 | upback shoulder arm back knee neck | lift all grip press | grip weight spine hands kneel pull | Rows
inverted_row load 3 | upback shoulder arm back hip belly neck | all grip press | hang grip pull brace flat | Rows
face_pull load 3 | shoulder upback neck arm | overhead all grip | stands grip pull
band_pull_apart load 2 | shoulder upback neck arm | all grip stretch | stands grip pull
prone_t load 2 | shoulder upback neck | overhead all up | front
prone_y load 3 | shoulder upback neck | overhead all up | front over
`);
// The home tests by the ability they measure. A test asks for all somebody has, so most are a step harder than the exercise they look like.
const TESTED = ROW(`
s.hipext load 3 | hip thigh back knee | arch hinge | flat knee
s.hipflex hold 2 | hip belly back knee shin | stairs stand socks | stands one
s.hipabd hold 2 | hip | lying stairs | side
s.hipadd hold 3 | hip thigh belly shoulder arm back knee | sprint squat lying | side hands brace inner
s.hiprot load 2 | hip | lying | side
s.kneeext load 2 | hip knee thigh back shin belly | squat stairs sit | stands squat knee
s.kneeflex load 3 | thigh hip back knee | hinge sprint sit | flat knee
s.calf load 3 | shin knee | stand run jump first stairs | stands one calf
s.shin load 2 | shin | walk run first | stands
s.footarch hold 2 | shin knee hip | stand uneven | stands one
s.ankleside load 2 | shin | uneven walk run |
s.trunkext hold 3 | back upback hip thigh neck | arch bend lift up | front brace fall spine
s.trunkflex hold 3 | belly shoulder back arm chest | press all situp cough breath type | hands front brace toes
s.trunkside hold 3 | belly shoulder hip back arm shin | press all situp lying twist across | hands side brace toes
s.trunkrot hold 3 | belly shoulder back arm chest hip | press all situp twist type cough | hands front brace toes
s.neck hold 2 | neck | up turn desk | flat
s.push load 3 | shoulder chest arm belly back neck | press all type cough | hands front brace toes push
s.press load 3 | shoulder arm neck upback back belly | overhead press all lift up cough | stands grip weight heavy over brace spine push max
s.row load 3 | upback shoulder arm back belly neck | lift all grip bend cough | stands grip weight heavy spine brace hinge pull max
s.pull load 3 | shoulder arm upback neck belly | overhead all grip lift | hang grip weight heavy over pull brace max
s.shabd hold 3 | shoulder neck arm upback | overhead all lift | stands grip weight
s.cuffout load 2 | shoulder arm | all lying behind | side grip weight
s.cuffin load 2 | shoulder arm | all lying across | side grip weight
s.scap hold 3 | shoulder upback neck | overhead all up | front over
s.elbflex load 2 | arm shoulder | lift grip twist | grip weight
s.elbext load 3 | arm shoulder chest belly back | press all type cough | hands front brace toes push
s.grip hold 2 | arm | grip twist lift type | grip
s.wrist load 2 | arm | grip twist lift type | grip weight
s.breath move 1 | chest belly | breath cough |
s.pelvicfloor hold 1 | | |
m.hipflex stretch 1 | hip back knee | squat socks sit bend | flat round deephip knee
m.hipext stretch 2 | hip thigh back knee | arch walk | flat fall deephip
m.hipin stretch 1 | hip knee | twist sit socks |
m.hipout stretch 1 | hip knee | twist sit socks | knee
m.hipopen stretch 2 | hip thigh knee | sprint socks squat | stands inner fall
m.hamstring stretch 1 | thigh back | hinge sit sprint | flat hinge
m.quad stretch 1 | thigh knee hip back | squat sit stairs | front knee deep
m.kneebend stretch 1 | knee hip | squat sit stairs | flat knee deep deephip
m.ankle move 1 | shin knee | stand stairs squat | stands calf knee
m.bigtoe move 1 | shin | first |
m.lumbar stretch 2 | back thigh | bend hinge lift | stands round hinge headlow
m.thorext move 2 | upback back neck chest shoulder | arch up stretch desk | arch over
m.thorrot move 1 | upback back | turn twist | twist
m.neckturn move 1 | neck | turn |
m.overhead move 1 | shoulder upback | overhead all | stands over
m.shin stretch 1 | shoulder arm | behind all |
m.shout move 1 | shoulder | all | flat
m.chestopen stretch 1 | shoulder chest arm | behind stretch all press | stands
m.wrist stretch 1 | arm | type press twist | hands
m.jaw move 1 | | |
p.jump load 3 | back hip thigh knee shin belly | jump run squat sprint stairs first | stands jar fast fall squat knee max
p.sprint load 3 | back hip thigh knee shin belly | sprint run jump hinge walk stairs first | stands jar fast fall calf sweat max
p.throw load 3 | shoulder chest arm belly back upback | press all lift cough grip | grip weight fast push brace max
p.lift load 3 | back hip thigh knee shin belly upback arm shoulder neck | lift bend hinge grip cough breath squat | stands grip weight heavy spine brace hinge deephip pull max
p.agility load 3 | back hip thigh knee shin belly | sprint run jump twist uneven stairs first | stands one jar fast fall calf sweat max
e.legs load 3 | hip knee thigh back shin belly | squat stairs sit | stands squat knee sweat
e.arms load 2 | shoulder chest arm | press all type | stands hands push
e.trunk hold 3 | belly shoulder back hip arm chest upback neck shin | press all situp cough breath arch lying | hands front side brace toes spine
e.carry load 3 | arm shoulder neck upback back belly hip thigh knee shin | lift grip walk stand | stands grip weight heavy spine brace long
a.base load 2 | back hip thigh knee shin | walk stand first | stands long sweat
a.max load 3 | back hip thigh knee shin belly | run jump sprint walk first stairs stand | stands jar long calf sweat max
a.anaerobic load 3 | back hip thigh knee shin belly | sprint run jump hinge walk first stairs | stands jar fast fall calf sweat max
b.single load 1 | shin knee hip | stand uneven | stands one fall
b.moving load 2 | knee hip thigh shin back | squat stairs uneven twist | stands one squat knee fall
t.impact load 3 | back hip thigh knee shin belly | jump run first stand sprint | stands one jar fast fall calf
t.achilles load 3 | back hip thigh knee shin belly | stand run jump first sprint | stands one jar long calf
t.patellar load 3 | back hip thigh knee shin belly | squat stairs jump run first | stands one jar fast squat knee
t.hamtendon load 3 | thigh hip back knee shin belly arm | hinge sprint sit lift run bend | flat stands one weight spine hinge jar fast knee
t.cufftendon load 3 | shoulder neck arm upback back | overhead all press lift up | stands grip weight heavy over fast push
t.elbowtendon load 3 | arm shoulder | grip twist lift type | grip weight long
t.spine load 3 | back hip thigh knee belly upback arm shoulder | lift bend hinge grip cough | stands grip weight heavy spine brace hinge deephip max
t.bone move 1 | | |
k.hinge load 2 | back hip thigh knee arm shoulder | bend lift hinge grip | stands grip weight spine hinge
k.squat load 3 | hip knee thigh shin back belly shoulder | squat stairs socks overhead | stands squat deep knee deephip over
k.run load 3 | back hip thigh knee shin belly | run jump sprint walk first stairs stand | stands jar long calf sweat
k.land load 3 | back hip thigh knee shin belly | jump run squat stairs twist first | stands one jar fast fall squat knee
k.overhead load 3 | shoulder neck upback back arm belly | overhead press all lift up | stands grip weight over brace push
k.breathbrace load 2 | belly back hip | situp cough breath lift | flat brace weight spine
c.muscle move 1 | | | body
c.fat move 1 | | | body
r.sleep move 1 | | |
r.fuel move 1 | | | body
r.stress move 1 | | |
`);
// What a part of a goal asks them to do by themselves, without an exercise of the app: sprints, games, a climbing wall, a hard ride. The same records, so every safety rule knows it too. None of them is ever offered as an exercise. ASKS in goals.js says which part asks what.
// Words only these use: puff (so hard that you can no longer talk, on any machine), allout (everything you have for some seconds), snap (a light move done fast), water (in deep water), endhip (the hip at its very end).
const SELF = ROW(`
do.run load 3 | back hip thigh knee shin belly | run jump sprint walk first stairs stand uneven | stands jar long calf sweat | Running
do.fastrun load 3 | back hip thigh knee shin belly | sprint run jump walk first stairs stand uneven | stands jar fast long calf sweat puff | Running
do.sprint load 3 | back hip thigh knee shin belly | sprint run jump hinge walk stairs first | stands one jar fast calf sweat puff max allout | Running
do.turns load 3 | back hip thigh knee shin belly | sprint run jump twist uneven stairs first | stands one jar fast fall calf sweat puff max allout | Running
do.jumps load 3 | back hip thigh knee shin belly | jump run squat sprint stairs first | stands jar fast squat knee sweat | Jumping
do.game load 3 | back hip thigh knee shin belly shoulder arm | sprint run jump twist uneven stairs first | stands one jar fast fall twist calf sweat puff | Running
do.court load 3 | back hip thigh knee shin shoulder arm | sprint run twist uneven first grip | stands one jar fast twist calf sweat grip | Running
do.serve load 3 | shoulder arm upback back belly neck | overhead twist arch grip | stands over fast twist grip arch jar
do.contact load 3 | back hip thigh knee shin belly shoulder arm chest neck upback | sprint run jump press twist all | stands one jar fast fall twist sweat puff max | Running
do.clean load 3 | back hip thigh knee shin belly upback arm shoulder neck | lift bend hinge grip cough breath jump | stands grip weight heavy spine fast jar brace hinge deephip pull | Deadlift
do.throw load 3 | shoulder arm chest upback back belly | overhead all press twist grip | over fast twist grip
do.easythrow load 2 | shoulder arm upback | overhead all grip | over grip
do.swing load 3 | back hip shoulder arm upback belly | twist turn grip | stands twist fast grip
do.golf load 2 | back hip knee shin shoulder arm | twist walk grip | stands twist grip long
do.handstand hold 3 | shoulder arm chest upback neck belly | overhead press all type up | hands over headlow brace fall
do.halfstand hold 3 | shoulder arm chest upback neck belly | overhead press all type up hinge | hands over headlow brace fall
do.overcarry load 3 | shoulder arm neck upback back belly | overhead lift all walk | stands over weight grip
do.pistol load 3 | hip knee thigh shin back belly | squat stairs socks uneven | stands one squat deep knee deephip fall | Squat
do.onelegsit load 3 | hip knee thigh shin back | squat stairs uneven | stands one squat knee | Squat
do.wall load 3 | shoulder arm upback neck belly back hip thigh knee shin | overhead all grip stairs | hang grip over fall pull brace | Pull-ups or pulldowns
do.hardwall load 3 | shoulder arm upback neck belly back hip thigh knee shin | overhead all grip stairs | hang grip over fall pull brace max puff | Pull-ups or pulldowns
do.fingerhang hold 3 | arm shoulder upback neck | overhead all grip | hang grip over fall max | Pull-ups or pulldowns
do.muscleup load 3 | shoulder arm upback chest neck belly back | overhead all grip lift press | hang grip over fall brace pull push fast max | Pull-ups or pulldowns
do.lsit hold 3 | shoulder arm belly hip chest | press situp all type | hands push brace situp
do.bridge stretch 3 | back shoulder arm upback hip neck | arch overhead press all type | arch hands over headlow spine fall
do.split stretch 3 | hip thigh knee | hinge sprint squat stretch | inner deephip endhip
do.heels stretch 1 | knee shin | squat sit bend | kneel deep knee
do.neckpush hold 2 | neck | up turn |
do.ride load 2 | hip thigh knee back | | knee long
do.hardride load 3 | hip thigh knee back | stairs sprint | knee sweat puff | Cycling
do.road load 2 | hip thigh knee back neck arm | | knee long one fall hinge grip
do.hardroad load 3 | hip thigh knee back neck arm | stairs sprint | knee sweat puff one fall hinge grip | Cycling
do.allride load 3 | hip thigh knee | stairs sprint | knee sweat puff allout | Cycling
do.hill load 2 | back hip thigh knee shin | stairs walk first | stands calf
do.hardhill load 3 | back hip thigh knee shin | stairs walk first | stands calf knee sweat puff
do.stairs load 2 | hip knee thigh shin | stairs walk | stands knee
do.hardstairs load 3 | hip knee thigh shin back | stairs walk first | stands knee calf sweat puff
do.bag load 3 | shoulder arm upback chest back hip thigh knee shin | press all twist type | stands jar fast twist push sweat puff
do.swim load 2 | shoulder arm upback neck | overhead all | over pull long water
do.hardswim load 3 | shoulder arm upback neck back | overhead all | over pull sweat puff water
do.row load 2 | back hip thigh knee arm shoulder upback | bend hinge lift grip | hinge grip pull long knee round
do.hardrow load 3 | back hip thigh knee arm shoulder upback | bend hinge lift grip | hinge grip pull spine knee sweat puff round | Rows
do.longwalk load 2 | back hip thigh knee shin | walk stand first | stands long
do.pack load 3 | back hip thigh knee shin shoulder neck upback | walk stairs lift stand first | stands long weight spine calf
do.bigpack load 3 | back hip thigh knee shin shoulder neck upback | walk stairs lift stand first | stands long weight heavy spine calf
do.bags load 3 | arm shoulder neck upback back hip thigh knee shin | lift grip stairs walk | stands grip weight heavy spine brace knee
do.shovel load 3 | back shoulder arm upback hip thigh knee belly neck | lift bend twist grip hinge | stands grip weight heavy spine brace twist round hinge fast puff
do.popup load 3 | shoulder arm chest belly back hip knee | press all squat | hands front fast fall toes push
do.floor load 2 | knee hip thigh shoulder arm back | squat stairs press | kneel hands knee deephip
do.hardset load 3 | | | max
do.quick load 2 | | | snap
do.harder load 2 | | | sweat puff
`);
// What the older exercises do to the body, for the same rules about a pregnancy, an operation, weak bones and so on. The rules for a sore spot do not read this.
const ACTS = Object.fromEntries(`
wall_press: stands push|wall_slide: stands over|band_row: stands grip pull|band_turnout: stands grip|light_raise: stands grip weight|push_up_incline: stands hands push toes|overhead_press: stands grip weight over push brace spine|stick_turnout: stands|cross_body: stands|doorway_stretch: stands
ball_back_shoulder: stands|ball_chest: stands|chin_tuck:|head_turns:|chair_extension: arch|neck_tilt:|thumb_traps:|ball_upper_back: stands|roll_upper_back: flat round arch|cat_camel: kneel hands round arch|walk: stands|bird_dog: kneel hands|glute_bridge: flat knee arch|hip_hinge: stands grip weight spine hinge
rock_back: kneel hands deephip deep knee round|knee_hug: flat round deephip deep knee|ball_glute: stands|hip_flexor_stretch: kneel knee|hip_push: stands|pillow_squeeze: flat|sit_to_stand: stands squat knee deephip|wall_sit: stands squat knee|split_squat: stands one squat knee deephip|step_up: stands one squat knee
heel_slide: flat knee|quad_stretch: stands one knee deep|roll_thigh: front hands|thigh_squeeze: flat|heel_dig: flat|hamstring_stretch: flat hinge|roll_hamstring: hands|heel_hold: stands calf|calf_raise: stands calf|calf_stretch: stands calf|roll_calf: hands|sole_stretch: deephip|ball_foot:|knee_to_wall: stands calf knee|balance: stands one
wrist_hold:|wrist_lower: grip weight|forearm_press:`.trim().split(/[|\n]/).map(l => { const [id, s] = l.split(':'); return [id, new Set(s.trim() ? s.trim().split(' ') : [])]; }));
// When no pattern fits: the gentle, general choice for each area.
const PLAIN = { back: ['walk', 'cat_camel'], neck: ['chin_tuck'], upback: ['chair_extension'], shoulder: ['wall_slide', 'wall_press'], hip: ['glute_bridge'], thigh: ['thigh_squeeze', 'glute_bridge'], knee: ['wall_sit', 'glute_bridge'], shin: ['calf_raise', 'balance'], arm: [] };
// Usual gym lifts: which sore directions they go into, and what to change if one of those hurts.
const LIFTS = {
  shoulder: [['Bench press', ['press'], 'Use dumbbells, stop a little above the chest, and drop the weight until it stays at 3 out of 10 or less.'], ['Overhead press', ['overhead', 'press'], 'Swap it for a press at an angle, or stop at forehead height for now.'], ['Dips', ['press', 'behind'], 'Leave these until normal pressing feels fine. They stretch the front of the shoulder hard.'], ['Lateral raise', ['overhead'], 'Stop at shoulder height, thumbs slightly up, lighter weight.'], ['Rows', [], ''], ['Pull-ups or pulldowns', ['overhead'], 'Use a pulldown with a grip that doesn’t hurt.']],
  neck: [['Shrugs and heavy carries', ['lift'], 'Go lighter and shorter for now.'], ['Overhead press', ['up'], 'Look straight ahead, and go lighter.'], ['Rows', [], '']],
  upback: [['Deadlift', ['lift'], 'Go lighter and stop the set before your back rounds.'], ['Rows', [], ''], ['Bench press', [], '']],
  back: [['Deadlift', ['bend', 'lift'], 'Start from a raised bar or blocks, with less weight.'], ['Squat', ['lift'], 'Hold one weight at your chest and use less of it.'], ['Bent-over row', ['bend'], 'Use a bench or a cable that supports you.'], ['Overhead press', ['arch'], 'Do it seated with back support.'], ['Hip thrust', ['arch'], 'Stop before your low back arches.']],
  hip: [['Squat', ['squat'], 'Go less deep, to a box or bench.'], ['Lunges', ['stairs', 'squat'], 'Shorter steps, or hold on to something.'], ['Deadlift', [], ''], ['Running', ['sprint', 'stairs'], 'Shorter and slower, on flat ground.']],
  thigh: [['Deadlift', ['hinge'], 'Shorten the range and slow it down.'], ['Squat', ['squat'], 'Less depth, less weight.'], ['Sprinting', ['sprint'], 'Stay under about 7 out of 10 effort for now.'], ['Leg curl', ['sprint', 'hinge'], 'Slow and light, and only as far as it stays easy.']],
  knee: [['Squat', ['squat'], 'Use a box to stop higher, and less weight.'], ['Lunges', ['stairs', 'squat'], 'Step backward instead of forward.'], ['Leg press', ['squat'], 'Stop before the deepest part.'], ['Running', ['run', 'jump'], 'Shorter runs, quicker and smaller steps.'], ['Deadlift', [], '']],
  shin: [['Running', ['run', 'first'], 'Cut the distance, keep it flat, and add a little each week.'], ['Jumping', ['jump', 'run'], 'Leave it until slow calf raises feel easy.'], ['Squat', [], ''], ['Cycling', [], '']],
  arm: [['Curls', ['lift', 'twist'], 'Use a neutral, hammer-style grip and less weight.'], ['Pull-ups and rows', ['grip'], 'Use straps or a thicker grip for now.'], ['Bench press', [], '']],
};
root.PROOF = { FIT, STUDY, FAIR, MV, PLAIN, LIFTS, ALSO, TESTED, SELF, ACTS };
})(typeof window !== 'undefined' ? window : globalThis);
