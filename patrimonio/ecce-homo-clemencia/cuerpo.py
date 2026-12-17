from pathlib import Path
import cv2 as cv,numpy as np,pycolmap as pc,sqlite3
paths=sorted(Path('../inputs/juego misericordia').glob('IMG*'))
# Delimitación interior de la talla. Se evita la fábrica de la capilla.
masks={
0:[(933,220),(1030,145),(1120,225),(1089,466),(1200,532),(1345,664),(1310,730),(1150,743),(1290,870),(1118,820),(978,802),(860,842),(699,1197),(450,1090),(465,835),(630,709),(760,505),(815,417),(909,418)],
4:[(950,520),(1108,440),(1220,495),(1264,705),(1207,832),(1130,940),(1377,997),(1755,1386),(1560,1390),(1130,1177),(958,1250),(601,1500),(627,973),(730,856),(863,933),(1014,889),(926,697)],
5:[(892,566),(963,522),(1007,582),(966,693),(927,761),(1123,911),(1164,970),(1073,994),(924,984),(819,975),(706,936),(578,992),(395,1410),(294,1242),(424,870),(535,890),(706,746),(820,691),(889,700)],
8:[(720,184),(785,170),(816,221),(773,328),(775,399),(908,420),(970,510),(829,485),(656,543),(548,573),(479,698),(347,867),(184,746),(302,545),(438,544),(550,420),(622,312),(685,338),(713,300)],
9:[(817,566),(929,445),(1076,518),(1026,716),(961,843),(873,761),(747,824),(839,1080),(1088,1108),(1223,1008),(1358,1065),(1243,1186),(999,1175),(845,1254),(604,1210),(343,1281),(236,1404),(0,1734),(0,1095),(121,1113),(294,941),(530,816),(706,687),(811,735)],
10:[(656,590),(791,487),(895,564),(921,748),(809,926),(700,866),(668,962),(559,864),(433,848),(370,988),(431,1206),(289,1328),(136,1510),(436,1661),(613,1486),(739,1257),(929,1241),(1183,1306),(1093,1228),(1293,1173),(993,1053),(794,1011),(581,1161),(533,956)],
17:[(1085,212),(1157,180),(1181,216),(1157,350),(1272,459),(1296,498),(1129,543),(1008,564),(913,596),(753,880),(741,512),(867,484),(974,351),(1045,321),(1087,325)]
}
folder=Path('todo');folder.mkdir(exist_ok=True);out=Path('recon');out.mkdir(exist_ok=True);db='todo.db'
for k,p in masks.items():
 im=cv.imread(str(paths[k]));mask=np.zeros(im.shape[:2],np.uint8);cv.fillPoly(mask,[np.int32(p)],255)
 cv.imwrite(str(folder/f'{k}.png'),im);Path('mask').mkdir(exist_ok=True);cv.imwrite(f'mask/{k}.png.png',mask)
options=pc.ImageReaderOptions();options.mask_path=Path('mask').resolve()
op=pc.FeatureExtractionOptions();op.num_threads=3
pc.extract_features(db,folder,camera_mode=pc.CameraMode.PER_IMAGE,reader_options=options,extraction_options=op,device=pc.Device.cpu)
mo=pc.FeatureMatchingOptions();mo.num_threads=3
pc.match_exhaustive(db,matching_options=mo,device=pc.Device.cpu)
print('pares',sqlite3.connect(db).execute('select rows from two_view_geometries order by rows desc').fetchall(),flush=True)
rec=pc.incremental_mapping(db,folder,out)
for i,r in rec.items():
 print('RESULT',i,r.summary(),[(q.name,q.camera.params) for q in r.images.values()])
 r.export_PLY(str(out/f'puntos{i}.ply'))
