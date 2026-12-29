#!/bin/bash
# all moves, first and last pose, small, 48 on a sheet: pics/<prefix>_0..5.png
cd "$(dirname "$0")"; mkdir -p ../pics; split -l 48 -d all_moves.txt out_part_
for f in out_part_*; do COLS=8 DSF=1 node gym.cjs ${1:-all}_${f#out_part_}.png "$(paste -sd, $f)" 192; done; rm -f out_part_*
