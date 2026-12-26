# research muscle -> the app's muscle groups (webdata G)
import re
R=[('^Ps_|^psoas|^iliacus','hip_flexors'),('^rect_abd','abs'),('^IL_L|^LTpL|^MF_|^IL_R1[0-2]|^LTpT_T1[0-2]|^LTpT_R1[0-2]','low_back'),('^IL_R|^LTpT','mid_back'),('^QL','side_low_back'),('^EO|^IO','obliques'),
('^DELT1','front_deltoid'),('^DELT2','side_deltoid'),('^DELT3','rear_deltoid'),('^SUPSP|^SUBSC|^TMIN','rotator_cuff'),('^INFSP','infraspinatus'),('^PECM','chest'),('^LAT|^TMAJ','lats'),('^CORB|^BIC|^BRA','biceps'),('^TRI|^ANC','triceps'),
('^SUP|^BRD|^ECR|^ECU|^FC|^PL|^PT|^PQ|^FDS|^FDP|^EDC|^EDM|^EIP|^EPL|^EPB|^FPL|^APL','forearm'),('^OP|^RI|^LU|^UI','hand'),
('^add|^grac','inner_thigh'),('^bf|^semi','hamstrings'),('^gas','calf_big'),('^soleus','calf_deep'),('^tibant|^edl|^ehl','shin_muscle'),('^per','side_shin'),('^tibpost|^fdl','inner_ankle'),('^fhl','big_toe'),('^glmax','glute_max'),('^glmed|^glmin','side_glutes'),('^piri','deep_rotators'),('^recfem|^vas','front_thigh'),('^sart','front_thigh'),('^tfl','outer_thigh')]
def group(a):
    b=re.sub(r'_[rl]$','',a)
    if b=='SUP': return 'forearm'
    if b=='SUPSP': return 'rotator_cuff'
    for p,g in R:
        if re.search(p,b): return g
    raise KeyError(a)
def side(a): return 'l' if a.endswith('_l') else 'r'
