set -eu
export OPENBLAS_NUM_THREADS=1
python prep.py
python solve.py > ajuste
python refine2.py > fit.log
python holdout.py >> fit.log
blender -b --factory-startup --python-exit-code 1 -P maestro.py > blender.log 2>&1
