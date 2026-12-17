set -e
export OPENBLAS_NUM_THREADS=1
python solve.py > ajuste.log
python surface.py >fit.log
blender -b --factory-startup --python-exit-code 1 -P maestro.py > blender.log 2>&1
