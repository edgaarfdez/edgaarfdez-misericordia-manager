set -e
cd /home/claude/w; python3 lipbuild.py >/dev/null; python3 nostril.py; python3 sculpt.py|tail -1; python3 tex0.py 2048 >/dev/null; python3 tex1.py 2048|tail -1; python3 tex2.py 2048
