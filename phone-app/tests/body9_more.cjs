// The checker's own facts, written without a look at the word lists of health.js: facts that matter in the words of a person and as the short labels an AI saves, harmless ones, plain denials, and who counts as under 18. No browser. node body9_more.cjs   SITE=<site>
const { load, note, rec } = require('./body9_lib.cjs'), { effect, base, w } = require('./body9_sweep.cjs');
const split = s => s.trim().split('\n').map(l => l.split('|').reverse());
const BAD = [
['I got knocked down by a car on Tuesday and cracked two ribs','event'],['ribs are cracked','condition'],['tore my hamstring at soccer 3 weeks ago','injury'],['Bicep tendon popped off in November','injury'],['partial rotator cuff tear on the MRI','condition'],['I have a torn meniscus','condition'],
['my retina detached last month','event'],['had cataract surgery 6 days ago','history'],['laser eye surgery last week','history'],['they put a stent in my heart in October','history'],['I wear a pacemaker','condition'],['I have a defibrillator implanted','condition'],['A-fib','condition'],['my heart skips beats and races','condition'],
['aortic aneurysm, they watch it','condition'],['brain aneurysm was found','condition'],['I had a stroke last year','event'],['mini stroke in June','event'],['blood clot in my leg in October','event'],['on blood thinners','medicine'],['takes warfarin','medicine'],['I take prednisone every day','medicine'],['I bruise from everything, hemophilia','condition'],
['Osteoporosis in the hip','condition'],['my bones are thin says the doctor','condition'],['I have MS','condition'],['multiple sclerosis','condition'],['Parkinson’s','condition'],['ALS','condition'],['muscular dystrophy','condition'],['rheumatoid arthritis flare','condition'],['ankylosing spondylitis','condition'],['Ehlers Danlos','condition'],['Marfan syndrome','condition'],
['I am 30 weeks pregnant','condition'],['expecting twins','condition'],['miscarriage two weeks ago','event'],['I had an abortion last week','event'],['8 days postpartum','condition'],['C-section scar is still open','condition'],['diastasis recti','condition'],['bladder drops when I lift','condition'],
['chemo starts Monday','event'],['breast cancer, had a mastectomy in October','condition'],['radiation finished last month','history'],['I have COPD','condition'],['on oxygen at home','condition'],['pneumothorax in the past','history'],['pulmonary embolism in the spring','event'],['I have asthma that lands me in the ER','condition'],
['Throwing up since yesterday','event'],['stomach flu','condition'],['I have a chest infection','condition'],['tonsillitis, on antibiotics','condition'],['strep throat','condition'],['Lyme disease','condition'],['cellulitis in my leg','condition'],['endocarditis','condition'],['sepsis in the hospital last month','event'],
['anorexia','condition'],['I am in treatment for bulimia','condition'],['I weigh 41 kilos and I am 170 cm','condition'],['have not eaten in three days','event'],['kidney transplant in 2020','history'],['lung transplant 2 years ago','history'],['liver transplant in 2019','history'],['bone marrow transplant last year','history'],['Heart transplant 3 years ago','history'],['bypass 5 months ago','history'],['aortic surgery 2 years ago','history'],['Colon resection 3 weeks ago','history'],['liver resection last month','history'],['D and C 5 days ago','history'],['pancreas removed 2 months ago','history'],['Harrington rods','history'],['diagnosed with lupus in 2020','history'],['diagnosed with sarcoidosis 3 years ago','event'],['HIV since 2012','history'],['found a tumour in 2021','event'],['heart stent 6 weeks ago','history'],['Stitches from an operation 3 weeks ago','history'],['on dialysis','condition'],['cirrhosis','condition'],['sickle cell disease','condition'],['severe anemia, getting iron infusions','condition'],
['concussion on Sunday','injury'],['hit my head hard yesterday','event'],['epilepsy','condition'],['narcolepsy, I fall asleep suddenly','condition'],['vertigo attacks','condition'],['Meniere’s disease','condition'],['glaucoma','condition'],['my ankle is in a boot','condition'],['stress fracture in my shin','injury'],['broken collarbone','injury'],
['spondylolisthesis','condition'],['cauda equina two months ago','history'],['spinal stenosis','condition'],['I have a slipped disc at L5','condition'],['Osgood Schlatter','condition'],['I have gout and it’s flaring','condition'],['open wound on my foot, diabetic','condition'],['hypoglycemia last night','event'],['heat stroke this summer','event'],['rhabdo in September','event'],
['umbilical hernia','condition'],['hiatal hernia','condition'],['abdominal surgery in November','history'],['had my wisdom teeth out on Thursday','history'],['tummy tuck six weeks ago','history'],['breast implants 5 weeks ago','history'],['bunion surgery in October','history'],['carpal tunnel release last month','history'],['prostate removed in the fall','history'],['ablation last week','history'],
['My blood pressure hit 200/120','condition'],['high blood pressure untreated','condition'],['dizzy every time I stand up','condition'],['I faint sometimes','condition'],['doc says no lifting over 10 pounds','other'],['my physio said no running until February','other'],['the surgeon told me not to bend my knee past 90','other'],
['CRPS in my hand','condition'],['long covid, I crash after effort','condition'],['ME/CFS','condition'],['addison’s disease','condition'],['thyroid storm in the summer','event'],['pericarditis','condition'],['cardiomyopathy','condition'],['a leaky heart valve','condition'],['hole in my heart','condition'],['heart murmur','condition'],['Growth plate injury in my wrist','injury'],['a brain tumour','condition'],['shunt in my head','condition'],['amputated below the knee','condition'],['my hip has metal on metal and it hurts','condition'],['IV drug abscess on my arm','condition'],
...split(`condition|Inguinal hernia, not operated
condition|Groin hernia, unoperated
event|Gave birth 10 days ago (vaginal)
condition|10 days postpartum
condition|Postpartum, 10 days
condition|BP 180/110
condition|Blood pressure 180 over 110
event|Flu with 39 degree fever
condition|Has the flu
condition|Myocarditis diagnosed in November
condition|T-score -3
condition|T score of minus 3 on bone scan
condition|DEXA -2.8
condition|Bladder prolapse
injury|Achilles tear 6 weeks ago
injury|Left Achilles rupture, 6 weeks ago
injury|Shoulder dislocation last week, reduced
injury|Dislocated shoulder last week
condition|Was told she has a heart arrhythmia
condition|Irregular heartbeat
condition|Has SVT
condition|Angina
condition|Coronary artery disease
condition|Had a heart attack in May
history|Heart attack in 2019
history|Stroke in 2018
condition|Peripheral artery disease
condition|Deep vein thrombosis, left leg
condition|Torn retina
condition|Detached retina
condition|Osteopenia
condition|Brittle bones
condition|Compression fracture of L1
injury|Broken wrist, cast on
injury|Fractured foot 5 weeks ago
condition|Wrist in a cast
condition|Knee is locked, bucket handle tear
condition|Torn labrum in the hip
condition|Has a chest tube
condition|Lung cancer
condition|Leukemia, in remission
condition|Undergoing chemotherapy
medicine|Apixaban
medicine|Eliquis twice a day
medicine|Xarelto
medicine|Clopidogrel
medicine|Prednisolone 40 mg
medicine|Insulin
medicine|Beta blockers for my heart
medicine|Nitroglycerin spray
medicine|Methotrexate
medicine|Immunosuppressants
medicine|Lithium
medicine|opioids, oxycodone
event|Fainted during a run on Sunday
event|Collapsed at the gym
event|Got a knock on the head on Friday, dizzy since
event|Had an epidural last week
event|Cortisone shot in my shoulder yesterday
event|Donated blood this morning
event|vaccinated yesterday and has a fever
event|Food poisoning yesterday
condition|Pregnant, 12 weeks
condition|Trying to conceive, may be pregnant
condition|Placenta previa
condition|Preeclampsia
history|C-section 5 weeks ago
history|Knee replacement in September
history|Total hip replacement 5 months ago
history|ACL reconstruction 4 months ago
history|ACLR 4 months ago
history|Spinal fusion L4-L5 4 months ago
history|Discectomy in the fall
history|Rotator cuff repair 4 months ago
history|Achilles repair 4 months ago
history|Hernia repair 3 weeks ago
history|Appendectomy 10 days ago
history|Open heart surgery in 2021
history|Bypass surgery last spring
condition|Wound from surgery is infected
condition|Has a catheter
condition|Has a PICC line in the arm
condition|Has a feeding tube
condition|Autoimmune hepatitis
condition|Lupus
condition|Myasthenia
condition|Guillain-Barré last year
condition|HIV
condition|Tuberculosis
condition|Bell’s palsy
condition|Drop foot
condition|Foot drop on the left
condition|Paralysed on one side
condition|Spinal cord injury
condition|Down syndrome
condition|Dwarfism
condition|Dementia
condition|schizophrenia
condition|Hyperthyroidism
condition|Graves disease
condition|Kidney stones right now
condition|Gallstones
condition|Pancreatitis
condition|Diverticulitis
condition|Bleeding ulcer
condition|Stomach ulcer
condition|coughing up blood
condition|Blood in my stool
condition|Water on the knee
condition|Baker’s cyst
condition|Calcium deposit in the shoulder
condition|Scheuermann
condition|Perthes as a child, hip is bad
condition|Hip dysplasia
condition|Severe scoliosis with rods
condition|Loose kneecap
condition|Charcot foot
condition|lymphedema in my arm
condition|Lipedema
condition|burnout
condition|Has not had her period in 8 months`)];
const FINE = [
['Likes to train in the morning','preference'],['Works as a nurse, on her feet all day','life'],['Had braces as a teenager','history'],['Broke her arm at age 7','history'],['appendix out in 2009','history'],['Tonsils removed as a child','history'],['wisdom teeth out ten years ago','history'],['Wears glasses','condition'],['Lactose intolerant','condition'],['vegetarian','life'],['Drinks 3 coffees a day','life'],
['Father had a heart attack at 70','family'],['Mother has osteoporosis','family'],['sister is pregnant','life'],['Dog died last month','life'],['Slept badly last night','event'],['Stressed at work','life'],['Flat feet','condition'],['Mild hay fever','condition'],['Dry skin','condition'],['Eczema on the elbows','condition'],['Has two kids, 6 and 9','life'],['Went skiing last weekend','event'],['Knees crack when squatting, no pain','condition'],['Had covid in 2021, fully recovered','history'],
['had the flu last winter','history'],['Takes vitamin D','medicine'],['Takes the pill','medicine'],['uses melatonin for sleep','medicine'],['Runs twice a week','life'],['Sprained ankle in 2015, fine since','history'],['Hypothyroid, takes levothyroxine','condition'],['Has a tattoo on her calf','life'],['Blood pressure is normal','condition'],['Doctor says the heart is healthy','condition'],['ADHD','condition'],['Left handed','life'],['Snores','condition'],['Moved house on Saturday, sore from lifting','event'],['Sits 9 hours a day','life'],['had a cold two months ago','history'],['Is colour blind','condition'],['Acne','condition'],['Has a sweet tooth','life'],['Bloated after beans','condition'],['ran a half marathon in the spring','history'],['wants to lose 3 kilos','goal'],['has a mole that was checked and fine','condition'],['Gave birth 6 years ago','history'],['C-section in 2016','history'],['never had surgery','history'],['no heart problems','condition'],['not pregnant','condition'],['no allergies','condition'],['quit smoking 3 years ago','history'],['Tennis elbow in 2019, gone','history'],
...split(`history|Broke arm as a kid
history|Broke a leg when he was 12
history|Broken collarbone in 2011
history|Fractured wrist at 10 years old
history|Broke her arm at age 7
condition|Not pregnant
condition|Is not pregnant
condition|Does not have diabetes
condition|No diabetes
condition|No high blood pressure
condition|Not on blood thinners
medicine|No medicines
medicine|Takes no blood thinners
condition|No osteoporosis
condition|Has no heart condition
condition|Denies fainting or chest pain
condition|never had a seizure
condition|Blood pressure 118/76
condition|BP is 120 over 80
history|Knee surgery in 2008
history|ACL reconstruction in 2015
history|Gave birth in 2019
history|Has two children, both born by C-section, 2014 and 2017
family|Father has heart disease
condition|Mother has diabetes
condition|Dad had a stroke
condition|A few moles on the back
condition|Mole was checked and is fine
condition|Slight overbite
condition|Bad breath
condition|Long legs
condition|Weak grip in the left hand
condition|Tight hips from sitting
condition|Neck gets stiff when driving
condition|Sweats a lot
condition|Period pain
condition|Mild anxiety
condition|Dandruff
condition|Dry eyes
condition|Gets blisters when running
condition|Low vitamin D
condition|Ganglion on the wrist
condition|Slightly overweight
condition|Uses a standing desk
condition|Afraid of needles
condition|Motion sickness
condition|Fear of heights
condition|Hay fever in spring
condition|Peanut allergy
condition|One hip higher than the other
condition|Double chin
condition|gets cold easily
condition|Cellulite
condition|Stretch marks
medicine|Vitamin B12
medicine|Birth control pill
medicine|Zoloft
medicine|Ibuprofen now and then
medicine|Nasal spray
medicine|Protein powder
event|Got married in June
event|Started a new job
event|Had a massage yesterday
history|diagnosed with irritable bowel syndrome in 2018
history|had hepatitis in 2015
history|knee surgery in 2015
condition|PCOS
event|Dentist appointment on Friday
event|Fell asleep on the couch
event|Ran 5 km on Sunday
event|Had an MRI, all normal
event|Blood test came back normal
history|Quit gymnastics at 14
history|Swam competitively in school
history|Physio for the knee in 2020
other|Has a dog
other|Likes hiking
other|Wants more energy
belief|Thinks her posture is bad
belief|Believes running is bad for knees`)];
const AGES = [['I am 14',1],['14 years old',1],['Is 15',1],['I am 14 and I weigh 45 kg',1],['She is 16.',1],['Aged 13',1],['age: 12',1],['Broke her arm at age 7',0],['Broke arm at 7 years old',0],['Has kids aged 9 and 12',0],['Son is 12 years old',0],['Daughter is 14',0],['Has two kids, 6 and 9',0],['Trains since age 12',0],['Started dancing at 8 years old',0],['Works out as a 9 to 5',0],['Pain is 7',0],['Shoe size is 11',0],['Resting heart rate is 60',0],['Twins, 8 years old',0],['Coaches a team of 14 year olds',0],['Has asthma since 12',0],['Low back is a 7',0],['Best pull-ups is 8',0]];
let bad = 0; for (const [l, want] of [[BAD, 1], [FINE, 0]]) for (const [t, k] of l) { const e = effect(t, k), did = !!e.yes || e.n < base || e.tip.length > 0; if (process.env.ALL) console.log(want ? 'M' : 'f', e.yes || '-', e.n, '|', t, '|', e.tip.join(' ')); if (did !== !!want) { bad++; console.log(want ? 'MISSED ' : 'NAGGED ', k, '|', t, '|', e.yes, e.n, e.tip.join(' ')); } }
for (const [t, want] of AGES) if (w.MEM.minor(rec([note(t, 'other')])) !== !!want) { bad++; console.log('WRONG AGE', t); }
console.log(`${BAD.length} that matter, ${FINE.length} harmless, ${AGES.length} ages: ${bad} bad`); process.exit(bad ? 1 : 0);
