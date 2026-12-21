"""Cut a person out of a pure green-screen image -> transparent PNG.  usage: python3 key_person.py IN OUT.png"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]).astype(np.float32); b,g,r = cv2.split(im)
a = np.clip(1 - (g - np.maximum(r,b) - 12)/70, 0, 1)
a = cv2.GaussianBlur(cv2.erode(a, np.ones((3,3), np.uint8)), (3,3), 0)
g = np.minimum(g, np.maximum(r,b) + 4)
o = np.dstack([b,g,r,a*255]).astype(np.uint8); ys, xs = np.where(a > .5)
o = o[ys.min():, xs.min():xs.max()+1]; cv2.imwrite(sys.argv[2], o); print('saved', o.shape)
