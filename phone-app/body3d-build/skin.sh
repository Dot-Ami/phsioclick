# all steps for the skin: bash skin.sh
cd "$(dirname "$0")"; PY=python3; $PY other.py skin && $PY skin.py && node thin.mjs skin && $PY sky.py skin 2>&1 | tail -1 && node pack.mjs out skin && cp out/skin*.bin ../site/body3d/
