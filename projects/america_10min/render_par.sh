#!/bin/bash
# parallel chunk renderer: worker k of n renders chunks where index % n == k
cd /root/usa10/build
N=$(python3 -c "import json;P=json.load(open('project.json'));print(int(round(P['duration']*P['fps'])))")
k=$1; n=$2; i=0
for ((a=0; a<N; a+=120)); do
  if (( i % n == k )); then
    f=$(printf "seg_%05d.mp4" $a); z=$((a+120)); ((z>N)) && z=$N
    [ -f "$f" ] || node render.js seg $a $z > /dev/null 2>>/root/usa10/render_err_$k.log
  fi
  i=$((i+1))
done
echo "worker $k done"
