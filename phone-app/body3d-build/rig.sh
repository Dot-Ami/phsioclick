#!/bin/bash
# after rig.py was changed: the skeleton that moves the body, the weights, and all layers packed again
cd "$(dirname "$0")"; mkdir -p out; python3 rig.py | tail -1; python3 -c "
import numpy as np,pickle,json
np.load('raw/field.npy').astype(np.float32).tofile('raw/field.f32'); json.dump({k:[round(float(x),4) for x in v] for k,v in pickle.load(open('raw/rigid.pkl','rb')).items()},open('raw/rigid.json','w'))"
for l in skin,sheath,organs muscles skeleton nerves,arteries,veins; do node pack.mjs out $l; done; cp out/*.bin ../site/body3d/
