# the lines from studies, tidied for the system graph: free-text names become list ids, every sign speaks about the better state of a lever
import json,glob,re
import os,sys
N=os.path.dirname(os.path.abspath(__file__))+'/../'; C=[]
for f in sorted(glob.glob(N+'problems/*.json')): C+=json.load(open(f))
if not C: sys.exit('no files in knowledge/problems: nothing written')
ids=[c['id'] for c in C]
M={
'concussion':'hd_concussion','depression':'gb_depress','foot blisters':'ft_blister',
'low back pain':'lb_acute lb_repeat lb_long lb_flex lb_ext lb_morning lb_sens lb_disc lb_facet','chronic low back pain':'lb_long lb_sens lb_morning lb_repeat','low back pain in adolescence':'lb_teen','achilles tendinopathy':'an_ach_mid an_ach_insert an_ach_early','patellofemoral pain':'kn_pfp kn_pfp_teen','neck pain':'nk_ordinary_long nk_ordinary_new nk_desk nk_facet nk_worn nk_trapezius','neck pain in adults':'nk_ordinary_long nk_desk nk_worn','rotator cuff tendinopathy':'sh_cuff_tendon sh_infraspinatus_tendon sh_subscap_tendon','knee osteoarthritis':'kn_oa_med kn_oa_med_late kn_oa_lat kn_oa_pf kn_oa_flare','knee osteoarthritis pain':'kn_oa_med kn_oa_med_late kn_oa_lat kn_oa_pf kn_oa_flare','contralateral knee osteoarthritis':'kn_oa_med kn_oa_med_late kn_oa_lat','hamstring strain':'th_ham_strain1 th_ham_strain2 th_ham_again','earlier hamstring strain':'th_ham_strain1 th_ham_strain2 th_ham_strain3','plantar heel pain':'ft_plantar_fasc',"golfer's elbow":'el_golfer','subacromial shoulder pain':'sh_cuff_tendon sh_bursitis sh_cuff_partial','subacromial pain':'sh_cuff_tendon sh_bursitis','medial tibial stress syndrome':'sn_mtss','bone stress injury':'sn_tib_stress ft_mt_stress th_fem_stress hp_neck_stress sn_fib_stress','iliotibial band syndrome':'kn_itb','biceps tendinopathy':'sh_biceps_tendon el_biceps_tendon','patellar tendinopathy':'kn_pat_ten kn_pat_ten_new','calf strain':'sn_calf_strain sn_soleus_strain sn_calf_recur','earlier calf strain':'sn_calf_strain sn_soleus_strain sn_calf_tear','femoroacetabular impingement syndrome':'hp_fai','acromioclavicular joint pain':'sh_ac_arthritis sh_ac_osteolysis','running-related injury':'kn_pfp kn_itb sn_mtss an_ach_mid ft_plantar_fasc ft_runner kn_runner sn_tib_stress','overuse running injury':'kn_pfp kn_itb sn_mtss an_ach_mid ft_plantar_fasc ft_runner kn_runner sn_tib_stress','lateral ankle sprain':'an_sprain_mild an_sprain_severe','ankle sprain':'an_sprain_mild an_sprain_severe an_cai','earlier ankle sprain':'an_sprain_mild an_sprain_severe an_cai','tennis elbow':'el_tennis_new el_tennis_long','wrist sprain or overload':'wr_sprain wr_pushup wr_desk_ache','adductor strain':'hp_adductor_strain','proximal hamstring tendinopathy':'hp_hamstring_top','shoulder instability':'sh_instab_front sh_instab_multi sh_instab_back','hip osteoarthritis':'hp_oa_mild hp_oa_late','hip or knee osteoarthritis':'hp_oa_mild hp_oa_late kn_oa_med kn_oa_med_late','tension-type headache':'hd_tension_some hd_tension_daily','lumbar facet joint pain':'lb_facet','inguinal hernia':'be_groinhernia','carpal tunnel syndrome':'nv_cts nv_cts_severe','quadriceps tendinopathy':'kn_quad_ten','trigger finger':'wr_trigger','gluteal tendinopathy':'hp_gtps hp_runner_side','iliopsoas related groin pain':'hp_flexor_tendon','shoulder pain':'sh_cuff_tendon sh_bursitis sh_cuff_partial sh_lifter sh_blade_control','falls':'gb_falls','shoulder injury in throwers':'sh_thrower sh_slap sh_swimmer','arm injury in throwers':'sh_thrower el_ucl_wear','adhesive capsulitis':'sh_frozen_early sh_frozen_stiff','rotator cuff tear':'sh_cuff_partial sh_cuff_full_wear','contralateral rotator cuff tear':'sh_cuff_full_wear','cervical radiculopathy':'nv_c5_root nv_c6_root nv_c7_root nv_c8_root','temporomandibular disorder':'hd_jaw_muscle hd_jaw_headache hd_jaw_click','delayed onset muscle soreness':'gb_doms th_quad_doms th_ham_doms sn_doms','pubic related groin pain':'hp_pubic','groin pain':'hp_adductor_strain hp_adductor_tendon hp_groin_mix','earlier groin injury':'hp_adductor_strain hp_groin_mix','triceps tendinopathy':'el_triceps_tendon','pectoralis major strain':'up_pec sh_pec_strain','lumbar disc herniation with sciatica':'nv_l5_root nv_s1_root','lumbar radiculopathy':'nv_l5_root nv_s1_root nv_l4_root','slipped disc':'nv_l5_root nv_s1_root lb_disc_new','meniscus tear':'kn_men_med_tear kn_men_med_wear kn_men_lat_tear','gallbladder disease':'be_gall','anterior cruciate ligament injury':'kn_acl_new','anterior cruciate ligament tear':'kn_acl_new','anterior cruciate ligament reinjury':'kn_acl_new','earlier anterior cruciate ligament injury':'kn_acl_new kn_acl_old kn_after_acl kn_after_acl_late','knee injury':'kn_acl_new kn_men_med_tear kn_mcl_2','urinary incontinence':'hp_floor_leak','hand osteoarthritis':'wr_finger_oa wr_thumb_oa','nocturnal leg cramps':'sn_cramp_night','muscle cramps':'sn_cramp_ex sn_cramp_night th_cramp','thumb base osteoarthritis':'wr_thumb_oa','pelvic organ prolapse':'hp_floor_prolapse','pelvic floor muscle overactivity':'hp_floor_tight','prepatellar bursitis':'kn_burs_pre','hip fracture':'hp_fracture','hallux valgus':'ft_bunion','osteoarthritis':'gb_oa_many hp_oa_mild kn_oa_med','knee pain':'kn_pfp kn_oa_med kn_men_med_wear','foot pain':'ft_plantar_fasc ft_metatarsalgia ft_midfoot_oa','chronic pain':'gb_widespread lb_long nk_ordinary_long lb_sens','myofascial trigger point':'nk_trapezius lb_trig up_trig hp_glute_knots','chronic ankle instability':'an_cai','knee replacement':'kn_after_tkr','fracture':'gb_osteoporosis lb_compress hp_fracture wr_radius_break','earlier fracture':'wr_radius_break lb_compress up_compress','achilles tendon rupture':'an_ach_rupture','contralateral achilles tendon rupture':'an_ach_rupture','migraine':'hd_migraine hd_migraine_aura','de quervain tenosynovitis':'wr_dequervain','chronic exertional compartment syndrome':'sn_cecs_ant sn_cecs_post','peroneal tendinopathy':'an_peroneal','tibialis posterior tendinopathy':'an_tibpost','metatarsalgia':'ft_metatarsalgia','costochondritis':'up_costo','deep gluteal syndrome':'hp_deep_buttock nv_deep_gluteal','finger pulley injury':'wr_pulley','shoulder labral tear':'sh_slap','thoracic spine pain':'up_long up_acute','rib stress injury':'up_ribstress','sacroiliac joint pain':'lb_si','medial collateral ligament sprain':'kn_mcl_1 kn_mcl_2','pes anserine bursitis':'kn_pes','anterior ankle impingement':'an_imp_ant','hallux rigidus':'ft_hallux_rigidus','sesamoiditis':'ft_sesamoid','cubital tunnel syndrome':'nv_cubital','breathing problems':'gb_asthma_ex','depression':'gb_depress','earlier concussion':'hd_concussion hd_concussion_long','relative energy deficiency in sport':'gb_reds','forward head posture':'','high blood pressure':'','foot blisters':''}
M={k:[i for i in v.split() if i in ids] for k,v in M.items()}
FLIP={'life:sleep','life:stress','life:mood','life:fear','life:sitting','life:job','life:load_jump','life:energy','life:alcohol','life:smoking','life:weight','life:shoes'}
MAPLIFE={'life:energy':'life:fuel'}
WORD={'strong':3,'moderate':2,'weak':1,'expert':1,'against':0}
import math
BAND={'tiny':(.02,.14),'small':(.12,.32),'medium':(.3,.6),'large':(.55,.9)}
def strength(l):
    if l.get('ev')=='against': return 0
    s=abs(l.get('size') or 0); u=l.get('unit'); lo,hi=BAND.get(l.get('degree'),(.1,.3))
    if u=='d': x=s
    elif u in('rr','or','hr'): x=abs(math.log(max(.02,s)))/math.log(4) if s>0 else lo
    elif u=='pct': x=s/50
    elif u=='r': x=2*s
    else: x=(lo+hi)/2
    return round(min(hi,max(lo,x)),2)
out=[];lost=set();n=0
for f in sorted(glob.glob(N+'links/body_*.json')):
    for l in json.load(open(f)):
        a,b=l['a'],l['b']; sg=l['sign']; flip=a in FLIP
        if a=='life:shoes' and 'Softer' in l['say']: flip=True
        A=[a] if not a.startswith('cond:') else M.get(a[5:]); B=[b] if not b.startswith('cond:') else M.get(b[5:])
        if A is None: A=['x:'+a[5:]]
        if B is None: lost.add(b); B=['x:'+b[5:]]
        if a.startswith('cond:') and not A: A=['x:'+a[5:]]
        if b.startswith('cond:') and not B: B=['x:'+b[5:]]
        r={'a':A,'b':B,'s':strength(l),'g':-sg if flip else sg,'ev':l['ev'],'deg':l['degree'],'kind':l['kind'],'say':l['say'],'real':l['real'],'both':1 if l.get('both') else 0,'src':l['src'][0] if l.get('src') else None,'d':l.get('delay')}
        if l.get('ev')=='against': r['myth']=1
        r['id']='b%d'%n; n+=1; out.append(r)
json.dump({'links':out,'names':{k:v for k,v in M.items() if v}},open(N+'arena/links.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'lines; no list id for:',sorted(lost)); print('names without any id yet:',[k for k,v in M.items() if not v])
stir=set()
for f in glob.glob(N+'goals/goals_*.json'):
    for g in json.load(open(f)):
        for s in g['stirs']:
            if s[0][5:] not in M or not M[s[0][5:]]: stir.add(s[0])
print('goal stirs without id',stir)
