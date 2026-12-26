# all steps for the muscles: bash flesh.sh
cd "$(dirname "$0")"; PY=python3; $PY flesh.py && node thin.mjs muscles && $PY sky.py muscles | tail -1 && node pack.mjs out muscles && cp out/muscles*.bin ../site/body3d/
