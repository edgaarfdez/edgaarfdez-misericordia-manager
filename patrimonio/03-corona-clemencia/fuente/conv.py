import glob,os,json
import pillow_heif; pillow_heif.register_heif_opener()
from PIL import Image, ImageOps
names="6142 6147 6149 6155 6152 6170 6176 6168 6169 6167 6166 6165 6163 6164 6157 6161 6158 6159 6162 6160 6156 6151 6154 6153 6139 6140 6148 6141 6138 6144 6145 6143 6146".split()
size={"6142":2115905,"6147":2334354,"6149":2283870,"6155":2344020,"6152":1935057,"6170":2093524,"6176":2750147,"6146":2372627,"6138":3123242,"6160":2192896}
fs=sorted(glob.glob('/tmp/claude-tool-results/*/mcp-Google_Drive-blob-*.bin'))
assert len(fs)==33,len(fs)
for n,f in zip(names,fs):
    if n in size: assert os.path.getsize(f)==size[n],n
    im=Image.open(f); ex=im.getexif(); sub=ex.get_ifd(0x8769)
    im2=ImageOps.exif_transpose(im).convert('RGB'); im2.save(f'jpg/{n}.jpg',quality=95)
    v=im2.copy(); v.thumbnail((1500,1500)); v.save(f'view/{n}.jpg',quality=88)
    print(n,im2.size,ex.get(272),sub.get(37386),sub.get(41989),sub.get(36867),im.info.get('depth_images') and 'depth')
