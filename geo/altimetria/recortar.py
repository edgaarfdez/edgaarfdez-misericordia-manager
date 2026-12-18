import rasterio, sys, hashlib, json
from rasterio.windows import from_bounds
B=(612600,4834960,613555,4835835)
out={}
for p in sys.argv[1:]:
    h=hashlib.sha256(open(p,'rb').read()).hexdigest()
    with rasterio.open(p) as d:
        info=dict(crs=str(d.crs),res=d.res,bounds=list(d.bounds),nodata=d.nodata,dtype=d.dtypes[0],sha256=h,bytes=__import__('os').path.getsize(p))
        if str(d.crs)!='EPSG:25829': out[p]=info;continue
        w=from_bounds(*B,d.transform).round_offsets().round_lengths()
        a=d.read(1,window=w,boundless=True,fill_value=d.nodata if d.nodata is not None else -9999)
        prof=d.profile.copy();prof.update(width=a.shape[1],height=a.shape[0],transform=d.window_transform(w),compress='deflate',predictor=3 if a.dtype.kind=='f' else 2,tiled=False,driver='GTiff')
        prof.pop('blockxsize',None);prof.pop('blockysize',None)
        o='recortes/'+p.split('/')[-1].replace('.tif','').replace('.TIF','')+'_recorte.tif'
        with rasterio.open(o,'w',**prof) as q:q.write(a,1)
        info['recorte']=o;info['recorte_shape']=a.shape
    out[p]=info
print(json.dumps(out,indent=1))
