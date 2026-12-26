# all steps for bones, organs, nerves and vessels: bash rest.sh
cd "$(dirname "$0")"; PY=python3; L="skeleton organs nerves arteries veins sheath"; $PY other.py $L && $PY way.py && node thin.mjs ${L// /,} && $PY sky.py $L 2>&1 | grep -v rray && node pack.mjs out ${L// /,} && for l in $L; do cp out/$l*.bin ../site/body3d/; done
