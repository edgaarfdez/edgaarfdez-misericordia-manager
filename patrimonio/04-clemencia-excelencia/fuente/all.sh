(python3 post.py; python3 photo.py 900 1.3 .6 2>/dev/null; bash lb.sh; python3 tex.py; python3 compose.py; python3 align_model.py) 2>&1 | grep -i "error\|globo\|empuje"
