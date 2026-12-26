# The tone of the skin, point by point: lips, cheeks, ears, knuckles, elbows, knees, palms, beard shade. python skin.py  writes mid/skin.tin (128 = the plain skin colour)
import numpy as np, json
from flesh import B, layer
P,I,J=layer('mid','skin'); N=np.fromfile(B+'mid/skin.nor',np.float32).reshape(-1,3); T=np.ones((len(P),3)); C=np.fromfile(B+'mid/skin.col',np.uint8).reshape(-1,3).astype(float)
g=lambda c,r,p: np.exp(-(((p-np.array(c))/np.array(r))**2).sum(1)) # a soft patch
p0=next(p for p in J if p['n']=='Skin'); s=slice(p0['v0'],p0['v0']+p0['nv']); p=P[s].copy(); n=N[s]; sd=np.sign(p[:,0]); p[:,0]=np.abs(p[:,0]); t=np.ones((len(p),3))
def put(a,c): global t; t=t*(1+a[:,None]*(np.array(c)-1))
RED=(1.10,.86,.82); DARK=(.90,.80,.74); PALE=(1.08,1.07,1.05)
src=C[s]; m=np.median(src,0); t*=np.clip((src/m),.75,1.25)**.8 # what the source itself paints
for c,r,a in [((.042,1.562,.070),(.026,.020,.04),.30),((.0,1.560,.112),(.014,.012,.03),.30),((.075,1.60,-.01),(.012,.035,.03),.55), # cheeks, nose tip, ears
 ((.217,1.105,-.075),(.035,.045,.035),.30),((.09,.455,.06),(.045,.05,.05),.22),((.10,.02,-.10),(.05,.05,.05),.5)]: put(g(c,r,p)*a,RED)
hand=(p[:,1]<.86)&(p[:,0]>.2); foot=p[:,1]<.09; put(np.clip((.86-p[:,1])/.05,0,1)*(p[:,0]>.2)*np.clip(n[:,2]*1.4,0,1)*.8,(1.10,1.0,.98)); put(np.clip((.80-p[:,1])/.10,0,1)*(p[:,0]>.2)*.35,RED)
put(np.clip((.035-p[:,1])/.02,0,1)*np.clip(-n[:,1],0,1),PALE); put(np.clip((.06-p[:,1])/.04,0,1)*(p[:,2]>.06)*.4,RED)
beard=np.clip((1.585-p[:,1])/.02,0,1)*np.clip((p[:,1]-1.505)/.02,0,1)*np.clip((p[:,2]-.005)/.03,0,1); put(beard*.55,(.90,.92,.95))
T[s]=t; q0=next(p for p in J if p['n']=='Nails'); T[q0['v0']:q0['v0']+q0['nv']]=C[q0['v0']:q0['v0']+q0['nv']]/128; (np.clip(T*128,0,255)).round().astype(np.uint8).tofile(B+'mid/skin.tin'); print(len(P),t.mean(0).round(3),t.min(0).round(2),t.max(0).round(2))
