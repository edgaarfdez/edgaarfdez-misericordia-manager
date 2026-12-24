python3 sculpt.py && python3 zoom.py final.npz boca && cp zo.jpg z1.jpg && python3 zoom.py final.npz nariz && python3 -c "
import cv2,numpy as np;cv2.imwrite('z2.jpg',np.vstack([cv2.imread('z1.jpg')[600:],cv2.imread('zo.jpg')[600:]]))"
