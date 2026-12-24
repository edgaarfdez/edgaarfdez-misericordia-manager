"""Lectura manual de la ortofoto PNOA-MA (IGN, CC BY 4.0). Es la fuente editable: corrige aquí y ejecuta generar.py.

Coordenadas: ETRS89 / UTM 29N con desplazamiento  E = 612000 + e ,  N = 4834000 + n   (metros).
Certeza de cada lectura:
  A  la forma se ve en la ortofoto y se ha medido sobre ella (error típico 0,3 m)
  B  existe con seguridad, pero parte de la geometría está en sombra, tapada o deducida del módulo de la fila
  C  indicio; no usar como dato real sin comprobar en la calle
"""
# --- PASOS DE PEATONES -------------------------------------------------------------------------------
# id, lugar, bandas[(centro 1.ª franja, centro última, n.º franjas, largo de franja, dirección de la franja)], certeza, nota
PASOS = [
 ('PP01','Misericordia · acceso oeste a la glorieta',[((703.5,1523.8),(706.6,1516.0),10,2.6,(.78,.62))],'A',''),
 ('PP02','LU-862 · salida sur de la glorieta de la Misericordia',[((699.2,1469.6),(701.2,1470.2),3,3.9,(.36,.93)),((702.6,1468.3),(707.5,1466.2),6,3.9,(.36,.93))],'A','El tramo junto a la acera oeste está adelantado 1 m respecto al resto.'),
 ('PP03','Avenida de Martín Ledesma · Cruz Roja',[((899.6,1533.6),(907.2,1535.9),9,4.3,(-.33,.94))],'A','Paso sobreelevado: tiene dientes triangulares de aviso en los dos sentidos.'),
 ('PP04','Cruz Roja · entrada del aparcamiento',[((911.0,1502.6),(917.8,1489.8),15,2.7,(.89,.45))],'A','Cruza la boca del aparcamiento, paralelo a la avenida.'),
 ('PP05','Ponte da Misericordia · paso semaforizado',[((975.6,1415.3),(978.7,1421.2),8,4.3,(.87,-.49))],'B','Se leen cinco franjas; las otras tres las tapa un coche y siguen el mismo módulo. OSM 1227767482.'),
 ('PP06','Estación de autobuses · entrada desde la glorieta',[((1279.3,1543.2),(1286.4,1555.6),15,2.5,(.87,-.5))],'B','El extremo norte queda en la hoja que falta: puede continuar.'),
 ('PP07','Glorieta de la estación · ramal noreste',[((1341.7,1553.6),(1346.7,1546.7),9,4.2,(.8,.6))],'A',''),
 ('PP08','Aparcamiento del muelle · salida a la avenida',[((1251.2,1489.2),(1254.1,1482.0),9,2.7,(.93,.36))],'A',''),
 ('PP09','Avenida de Galicia · paso semaforizado del muelle',[((1223.7,1447.2),(1232.1,1441.4),11,5.8,(.61,.79))],'A','OSM 1970232369, 4512038535 y 7999569865.'),
 ('PP10','Muelle · paso entre el paseo y el lateral de la estación',[((1188.0,1495.3),(1197.0,1496.4),9,2.0,(-.12,.99))],'B','Pintura muy gastada.'),
 ('PP11','Travesía da Marina · Mercado',[((1123.2,1156.4),(1129.7,1157.0),7,3.6,(0,1))],'B','Mitad en sombra.'),
 ('PP12','Travesía da Marina · Praza de Lugo, norte',[((1135.4,1075.7),(1141.6,1076.3),7,4.2,(-.08,1))],'A',''),
 ('PP13','Praza de Lugo · embocadura desde la avenida',[((1147.5,1071.0),(1148.1,1063.9),7,2.9,(1,.03))],'A',''),
 ('PP14','Avenida García Dóriga · Praza de Lugo, este',[((1180.8,1079.6),(1182.0,1075.2),6,5.0,(.96,.28))],'A',''),
 ('PP15','Praza de Lannion · norte',[((1262.6,1089.6),(1268.0,1088.0),6,4.2,(.36,.93))],'A',''),
 ('PP16','Praza de Lannion · sureste',[((1253.2,1069.0),(1257.0,1066.5),6,4.0,(.6,.8))],'B','Pintura gastada.'),
 ('PP17','Avenida García Dóriga · este',[((1283.8,1115.4),(1283.3,1110.2),6,2.6,(.97,.22))],'A',''),
 ('PP18','Avenida García Dóriga · centro',[((1246.8,1099.7),(1246.0,1096.4),4,4.2,(.93,.33))],'B','En sombra.'),
 ('PP19','Avenida Nicolás Cora Montenegro · Concepcionistas',[((1442.9,1224.3),(1446.9,1221.3),7,3.9,(.6,.8))],'A',''),
 ('PP20','Rúa Rego das Flores · centro',[((1483.2,1323.3),(1488.3,1323.3),7,4.0,(-.04,1))],'A',''),
 ('PP21','Rúa Rego das Flores · norte',[((1485.8,1372.3),(1484.3,1367.5),5,2.4,(.97,-.15))],'B','En sombra.'),
 ('PP22','Rúa Rego das Flores · sur',[((1479.3,1297.0),(1479.0,1292.9),5,2.3,(.87,-.5))],'B','En sombra.'),
 ('PP23','Rúa Antonio Bas · San Francisco, sur',[((1424.0,1402.3),(1428.3,1402.8),5,3.0,(0,1))],'A',''),
 ('PP24','Rúa Antonio Bas · esquina de Rego das Flores',[((1428.3,1393.0),(1426.0,1388.4),6,2.6,(.85,-.53))],'A',''),
 ('PP25','Avenida de Cervantes · cruce con Benito Galcerán',[((1428.5,1491.2),(1434.3,1490.7),7,3.0,(0,1))],'A',''),
 ('PP26','Avenida de Cervantes · paso lateral entre bloques',[((1428.6,1488.2),(1427.8,1475.0),14,1.9,(1,0))],'A','Franja estrecha pegada a la fachada; salva el hueco entre dos bloques.'),
 ('PP27','Avenida Benito Galcerán · sur',[((1439.7,1486.3),(1444.2,1483.3),6,3.0,(.5,.87))],'A',''),
 ('PP28','Rúa Jesús Noya · embocadura',[((1434.3,1445.0),(1433.7,1438.2),8,2.9,(1,.05))],'A',''),
 ('PP30','Avenida de Ramón Canosa · salida a la carretera del puerto',[((1355.9,1722.0),(1354.2,1716.2),6,3.2,(.98,-.17))],'A',''),
 ('PP31','Avenida de Ramón Canosa · escuela infantil',[((1412.0,1741.5),(1415.7,1736.9),7,4.0,(.84,.54))],'A',''),
 ('PP32','Avenida de Ramón Canosa · ramal sur',[((1378.6,1710.4),(1382.3,1711.8),4,1.9,(-.5,.86))],'C','Marcas borrosas en la hoja de menor resolución.'),
 ('PP33','Avenida Benito Galcerán · Lodeiro',[((1493.6,1763.8),(1502.7,1760.3),10,4.2,(.37,.93))],'A',''),
 ('PP35','Avenida de Ramón Canosa · supermercado',[((1316.2,1611.2),(1323.7,1610.1),8,4.9,(.1,.99))],'B','Un coche tapa dos franjas.'),
 ('PP36','Supermercado · senda peatonal del aparcamiento',[((1287.5,1601.5),(1306.0,1597.8),19,4.5,(.12,.99))],'B','Termina en el borde de la hoja disponible.'),
]
# Sendas peatonales pintadas a lo largo de la calzada (no son pasos)
SENDAS = [
 ('SP01','Rúa Antonio Bas · senda junto a San Francisco',((1424.9,1431.0),(1423.8,1404.6)),28,1.2,(1,0),'A'),
 ('SP02','Cruz Roja · senda oeste del aparcamiento',((880.9,1505.6),(880.9,1486.2)),24,1.7,(1,0),'A'),
 ('SP03','Cruz Roja · senda sur del aparcamiento',((882.6,1484.9),(896.6,1484.9)),18,1.4,(0,1),'A'),
]
# --- LÍNEAS DE DETENCIÓN Y CEDAS: id, a, b, rumbo del tráfico (vector), clase, paso o cruce, certeza ----
DETENCION = [
 ('LD01',(972.4,1420.5),(969.9,1416.0),(.87,-.49),'semaforo','PP05','A'),
 ('LD02',(981.4,1416.2),(983.6,1420.2),(-.87,.49),'semaforo','PP05','A'),
 ('LD03',(1224.6,1441.1),(1228.3,1438.5),(.64,.77),'semaforo','PP09','B'),
 ('LD04',(1229.6,1448.3),(1227.0,1450.3),(-.64,-.77),'semaforo','PP09','A'),
 ('LD05',(1137.3,1072.9),(1142.8,1073.4),(0,1),'paso','PP12','A'),
 ('LD06',(1151.0,1071.5),(1151.8,1065.4),(-1,-.03),'paso','PP13','A'),
 ('LD07',(1184.4,1080.7),(1185.1,1078.4),(-.96,-.28),'paso','PP14','A'),
 ('LD08',(1285.8,1115.8),(1287.7,1113.1),(-.9,-.4),'paso','PP17','A'),
 ('LD09',(1444.8,1226.7),(1447.8,1224.9),(-.6,-.8),'paso','PP19','A'),
 ('LD10',(1255.0,1072.0),(1257.5,1070.3),(-.6,-.8),'paso','PP16','B'),
 ('LD11',(1483.5,1373.0),(1482.5,1367.8),(1,-.15),'paso','PP21','B'),
 ('LD12',(1430.2,1488.2),(1434.6,1487.9),(0,-1),'paso','PP25','B'),
 ('LD13',(1430.3,1493.7),(1432.4,1493.7),(0,-1),'paso','PP25','A'),
 ('LD14',(1440.6,1488.5),(1443.0,1487.2),(-.5,-.87),'paso','PP27','A'),
 ('LD15',(1440.8,1482.4),(1443.0,1481.0),(.5,.87),'paso','PP27','A'),
 ('LD16',(1351.1,1719.4),(1351.0,1716.5),(-1,.1),'paso','PP30','A'),
 ('LD17',(1359.0,1721.4),(1359.0,1718.7),(-1,.1),'paso','PP30','B'),
 ('LD18',(1409.3,1739.7),(1411.2,1737.3),(.84,.54),'paso','PP31','A'),
 ('LD19',(1496.3,1757.0),(1499.0,1755.7),(.37,.93),'paso','PP33','A'),
 ('LD20',(1340.7,1548.5),(1343.6,1543.9),(.8,.6),'paso','PP07','A'),
 ('LD21',(1344.7,1555.7),(1347.3,1553.4),(-.8,-.6),'paso','PP07','B'),
 ('LD22',(626.9,1440.1),(629.8,1443.2),(-.3,-.95),'stop','ST01','A'),
 ('LD23',(1378.0,1716.1),(1383.2,1718.3),(-.37,.93),'stop','ST02','A'),
 ('CE01',(722.3,1518.6),(729.0,1517.4),(.45,.89),'ceda','Glorieta de la Misericordia · entrada sur','A'),
 ('CE02',(917.0,1452.6),(925.0,1448.6),(-.75,-.66),'ceda','Martín Ledesma → LU-862','A'),
 ('CE03',(1331.9,1555.0),(1333.7,1547.6),(-1,-.2),'ceda','Glorieta de la estación · entrada noreste','A'),
 ('CE04',(1311.5,1524.8),(1322.5,1525.8),(.6,.8),'ceda','Glorieta de la estación · entrada desde la avenida','A'),
 ('CE05',(1296.4,1537.6),(1297.5,1533.6),(1,.2),'ceda','Glorieta de la estación · salida de la estación','A'),
 ('CE06',(1295.6,1528.0),(1293.8,1523.6),(.7,.7),'ceda','Salida de la estación · incorporación a la avenida','B'),
 ('CE07',(1164.7,1075.2),(1165.4,1072.4),(-1,-.2),'ceda','Praza de Lugo','A'),
 ('CE08',(948.9,1446.4),(945.7,1452.4),(.6,.8),'ceda','LU-862 → Martín Ledesma','B'),
 ('CE09',(1347.6,1723.8),(1347.9,1720.4),(-1,.1),'ceda','Ramón Canosa → carretera del puerto','B'),
]
# Símbolos pintados: id, tipo, e, n, rumbo (grados, 0 = este, antihorario), certeza
# tipos: recto, izquierda, derecha, recto_izquierda, recto_derecha, doble, ceda, STOP
SIMBOLOS = [
 ('ST01','STOP',628.7,1445.4,252,'A'),('ST02','STOP',1380.9,1714.9,112,'A'),
 ('TR01','ceda',726.3,1515.0,62,'A'),('TR02','ceda',713.6,1517.6,20,'B'),('TR03','ceda',758.4,1555.2,215,'B'),
 ('TR04','ceda',925.6,1452.0,205,'A'),('TR05','ceda',1335.6,1551.2,185,'A'),('TR06','ceda',1311.6,1521.8,52,'A'),
 ('TR07','ceda',1294.6,1535.2,18,'A'),('TR08','ceda',1292.9,1526.2,45,'B'),('TR09','ceda',1168.9,1075.3,190,'A'),
 ('TR10','ceda',1430.8,1484.9,268,'A'),('TR11','ceda',1425.4,1409.3,268,'A'),('TR12','ceda',1238.7,1455.9,228,'A'),
 ('TR13','ceda',944.7,1449.4,65,'A'),
 ('FL01','recto',708.8,1483.0,250,'A'),('FL02','recto',712.4,1483.3,70,'A'),
 ('FL03','recto',909.0,1520.2,287,'A'),('FL04','recto',911.7,1521.2,107,'A'),
 ('FL05','recto',904.0,1500.1,180,'A'),('FL06','recto',904.5,1492.2,0,'A'),
 ('FL07','recto',931.6,1459.0,240,'A'),('FL08','recto',947.6,1431.8,330,'A'),
 ('FL09','recto',1287.2,1537.8,245,'A'),('FL10','recto',1268.4,1506.4,230,'A'),('FL11','recto',1257.0,1492.4,230,'A'),
 ('FL12','recto',1288.4,1551.6,315,'A'),('FL13','recto_derecha',1285.8,1525.6,58,'B'),
 ('FL14','izquierda',1256.8,1471.0,50,'B'),('FL15','recto',1189.6,1365.6,247,'A'),('FL16','recto',1193.5,1363.8,67,'A'),
 ('FL17','recto',1197.3,1536.2,75,'B'),('FL18','recto',1144.0,997.6,265,'A'),('FL19','recto',1149.4,998.2,75,'B'),
 ('FL20','recto',1160.4,1034.2,63,'A'),('FL21','recto',1163.2,1031.0,63,'B'),
 ('FL22','recto',1426.3,1420.3,268,'A'),('FL23','recto',1432.6,1512.5,268,'A'),
 ('FL24','derecha',1363.4,1719.6,175,'B'),('FL25','izquierda',1363.8,1715.8,175,'B'),('FL26','recto',1407.4,1736.6,33,'A'),
 ('FL27','recto',644.4,1282.4,262,'A'),('FL28','recto',647.8,1282.2,82,'A'),('FL29','recto',632.8,1072.4,280,'A'),('FL30','recto',635.3,1074.2,100,'A'),
 ('FL31','recto',1277.3,1644.5,180,'A'),('FL32','recto',1312.8,1648.0,180,'B'),
]
# Zonas cebreadas: id, polígono, rumbo de las barras, color, certeza
CEBREADOS = [
 ('CB01',[(734.5,1548.5),(737.5,1552.8),(740.5,1553.8),(743.5,1552.8),(744.5,1549.5),(743.5,1546.5),(741,1543.5),(740.5,1547),(737,1548.8)],10,'blanco','A'),
 ('CB02',[(753.5,1548.3),(755.5,1553.2),(759,1552.5),(766,1548.2),(760,1549.2)],115,'blanco','A'),
 ('CB03',[(720.8,1518),(723.6,1517.6),(721.6,1511),(720.9,1512)],60,'blanco','A'),
 ('CB04',[(710.5,1525),(714,1529),(714.1,1525.4)],30,'blanco','B'),
 ('CB05',[(935.2,1468.3),(936.6,1467.3),(937.2,1463.2),(935.4,1458),(934,1454),(933.3,1450.3),(934.2,1448),(937.3,1446.3),(939.2,1445.8),(934.5,1444.3),(926.3,1447.8),(929.5,1451),(932.3,1455),(934.2,1459),(935.3,1463.5)],25,'blanco','A'),
 ('CB06',[(941.5,1440.5),(945.8,1441.8),(952.7,1438.4),(954.2,1440.8),(957,1436),(960.5,1431.5),(963,1428.8),(955,1433.3),(948,1437.2)],155,'blanco','A'),
 ('CB07',[(1288,1534),(1291,1537.8),(1295.5,1542.3),(1296.3,1538.7),(1292,1536.3),(1288.4,1533.3)],40,'blanco','A'),
 ('CB08',[(1290,1529.5),(1293.5,1532.7),(1297.3,1533.8),(1297,1531),(1295.7,1528.5),(1294,1528.8)],50,'blanco','A'),
 ('CB09',[(1290,1553),(1293,1551.8),(1296.8,1551.2),(1296,1547.7),(1293,1549.8)],125,'blanco','A'),
 ('CB10',[(1300.6,1528),(1302,1524.5),(1300,1519),(1297,1514.3),(1293.8,1509.3),(1287,1500.4),(1281,1494.1),(1277.5,1489.9),(1282.5,1498.3),(1291.2,1509.3),(1296,1518)],35,'blanco','A'),
 ('CB11',[(1147.5,1021.5),(1150,1019.5),(1154.3,1018.5),(1150.5,1013),(1149.3,1007.5),(1148.3,1008),(1147.8,1014)],55,'blanco','A'),
 ('CB12',[(1164.5,1073),(1167.5,1073),(1177.8,1076.2),(1173.5,1067.7),(1171.5,1070.3),(1168,1072)],165,'blanco','A'),
 ('CB13',[(1121.4,1154.3),(1126,1155),(1126.4,1150.2),(1121.5,1149.8)],135,'blanco','B'),
 ('CB14',[(1120.5,1179.8),(1123.5,1182.2),(1124.1,1179.3)],45,'blanco','A'),
 ('CB15',[(1132.5,1080),(1134.6,1086.3),(1136.6,1079)],120,'blanco','A'),
 ('CB16',[(1484,1325.4),(1484.3,1327),(1487,1327),(1487,1325.4)],50,'blanco','A'),
 ('CB17',[(1340.6,1784.8),(1346.6,1784.4),(1346,1787.2),(1342,1787)],40,'blanco','A'),
 ('CB18',[(1339.8,1779.6),(1343.8,1779.9),(1346.4,1777),(1341.2,1777)],125,'blanco','A'),
 ('CB19',[(890.3,1496),(891.5,1498.5),(893.5,1498.5),(895.6,1494.3),(891.5,1494)],125,'blanco','A'),
 ('CB20',[(1140,1228.3),(1142.3,1228.5),(1143,1233),(1141,1233)],65,'blanco','A'),
 ('CB21',[(1435.6,1444.4),(1441.5,1445),(1440.6,1440.6),(1435.8,1440.2)],45,'blanco','A'),
 ('CB22',[(1129.6,1176),(1131,1176),(1132,1160),(1130.4,1160)],150,'blanco','A'),
 ('CB23',[(1280.3,1538.2),(1280.4,1540.6),(1283.6,1542.8),(1288.6,1543.5),(1291.4,1545.2),(1287.2,1541),(1285.6,1539),(1282.8,1540.3)],50,'amarillo','A'),
 ('CB24',[(1280.3,1532),(1282.6,1532),(1281.4,1528),(1280.1,1525.3)],60,'amarillo','A'),
 ('CB25',[(1274,1520.5),(1277.5,1520.7),(1275,1517)],90,'amarillo','A'),
 ('CB26',[(1282.7,1515.6),(1289.3,1523.4),(1291.7,1524.1),(1292.2,1523.2),(1290.1,1521.1),(1284.3,1514.5)],120,'amarillo','A'),
 ('CB27',[(1451.6,1226),(1452.6,1224.6),(1465.5,1214.8),(1475.3,1208.3),(1475.3,1210.5),(1466.5,1217)],150,'amarillo','A'),
 ('CB28',[(1282.6,1538.6),(1284.4,1540),(1286,1538.6),(1284.6,1536.8)],120,'blanco','A'),
 ('CB29',[(1204.5,1447.2),(1206.6,1447.2),(1206.9,1452),(1204.9,1452)],0,'blanco','B'),
]
# Líneas longitudinales: id, trazado, clase (continua | discontinua), ancho, certeza
LINEAS = [
 ('LC01',[(786,1529.6),(798,1522),(826,1505.3),(843.5,1493.3),(862,1479.8),(881,1467.8),(909,1453),(931,1441.7),(959,1427.4),(972.4,1420.5)],'continua',.12,'A'),
 ('LC02',[(636.4,1190),(638.2,1212),(640.2,1240),(643.4,1262),(646.6,1285),(650.6,1300),(654.0,1312),(656.2,1335),(660,1355),(664.7,1372),(672,1392),(681,1410),(687.5,1429),(695.3,1445),(702,1463)],'continua',.12,'A'),
 ('LC03',[(706.0,1473),(710.1,1483.3),(713.2,1491),(718.0,1503),(720.4,1510.8)],'continua',.12,'A'),
 ('LC04',[(1179.4,1341.5),(1187.8,1353),(1192.6,1365),(1197.2,1378),(1203.2,1394),(1209,1410),(1216,1427),(1224.4,1441)],'continua',.12,'A'),
 ('LC05',[(1285.5,1495.6),(1290,1499.5),(1299.9,1508.9),(1306.2,1513.2)],'discontinua',.12,'A'),
 ('LC09',[(1236.9,1452.6),(1251.9,1467.2),(1260,1474.2),(1270.8,1483)],'discontinua',.12,'B'),
 ('LC06',[(1140.8,1063),(1141.4,1059.5),(1143.4,1048.6),(1145.7,1033),(1147.2,1021.8)],'continua',.12,'A'),
 ('LC07',[(1148.3,1007.8),(1146,1000),(1141.6,985.5)],'continua',.12,'A'),
 ('LC08',[(1258.8,1492.6),(1262.3,1496.9),(1274.8,1510.4),(1281.7,1517.1),(1283.8,1520.3),(1285.1,1524.5),(1286.5,1530.5),(1290.5,1536.8)],'continua',.12,'A'),
]
# --- APARCAMIENTO -----------------------------------------------------------------------------------
# id, zona, clase, trazado de centros de plaza, n, rumbo del eje de la plaza (g; None = paralela al trazado), largo, ancho, certeza, base de la lectura
P=[(0,0)]
FILAS = [
 ('MU-A1','muelle','bateria',[(1179.0,1484.9),(1235.0,1488.2)],22,94,4.8,2.45,'B','coches'),
 ('MU-A2','muelle','bateria',[(1174.2,1479.7),(1225.7,1482.6)],20,94,4.8,2.45,'B','coches'),
 ('MU-B1','muelle','bateria',[(1176.4,1470.2),(1232.4,1473.0)],22,93,4.8,2.45,'B','coches'),
 ('MU-B2','muelle','bateria',[(1163.8,1465.2),(1226.7,1467.8)],24,92,4.8,2.45,'B','coches'),
 ('MU-C1','muelle','bateria',[(1165.5,1454.5),(1200.3,1455.0)],14,91,4.8,2.45,'B','coches'),
 ('MU-C2','muelle','bateria',[(1208.0,1454.7),(1215.8,1454.5)],4,91,4.8,2.45,'B','coches'),
 ('MU-C3','muelle','bateria',[(1163.5,1449.8),(1202.5,1449.7)],15,91,4.8,2.45,'B','coches'),
 ('MU-D1','muelle','bateria',[(1169.6,1439.0),(1199.4,1439.1)],12,91,4.8,2.45,'B','coches'),
 ('MU-D2','muelle','bateria',[(1164.4,1433.3),(1197.4,1433.8)],13,91,4.8,2.45,'B','coches'),
 ('MU-E1','muelle','bateria',[(1168.2,1421.4),(1194.0,1423.1)],10,93,4.8,2.45,'B','coches'),
 ('MU-E2','muelle','bateria',[(1166.8,1416.3),(1192.4,1417.8)],11,93,4.8,2.3,'B','coches'),
 ('MU-F1','muelle','bateria',[(1179.0,1406.0),(1191.5,1406.5)],6,91,4.8,2.4,'B','coches'),
 ('MU-F2','muelle','bateria',[(1178.9,1400.9),(1191.3,1401.6)],6,91,4.8,2.4,'B','coches'),
 ('MU-G1','muelle','bateria',[(1179.3,1388.0),(1189.6,1388.9)],5,92,4.8,2.4,'B','coches'),
 ('MU-W','muelle','bateria',[(1154.7,1487.0),(1158.4,1417.0)],28,3,4.8,2.45,'A','líneas pintadas'),
 ('MU-N1','muelle','linea',[(1205.5,1495.0),(1233.4,1497.6)],6,None,5.2,2.1,'B','coches'),
 ('MU-N2','muelle','linea',[(1163.4,1490.7),(1184.3,1492.5)],4,None,5.2,2.1,'B','coches'),
 ('LE-A','lateral-estacion','bateria_oblicua',[(1195.7,1503.6),(1205.6,1552.0)],18,18,4.8,2.5,'A','líneas pintadas'),
 ('ES-A','estacion','bateria_oblicua',[(1259.9,1501.6),(1271.0,1515.3)],6,95,5.0,2.2,'A','líneas pintadas; el pictograma no se lee'),
 ('ES-B','estacion','linea',[(1267.0,1493.3),(1282.5,1513.7)],6,None,5.0,2.1,'A','líneas pintadas; el pictograma no se lee'),
 ('CR-A','cruz-roja','bateria_oblicua',[(887.7,1505.6),(906.2,1504.8)],8,113,5.2,2.45,'A','líneas pintadas'),
 ('CR-B','cruz-roja','bateria_oblicua',[(896.4,1496.4),(907.2,1496.0)],5,122,4.8,2.3,'A','líneas pintadas'),
 ('CR-C','cruz-roja','bateria_oblicua',[(886.5,1487.7),(914.0,1488.2)],11,113,4.8,2.45,'A','líneas pintadas'),
 ('RI-A','avenida-ria','linea',[(628.4,1194),(630.4,1212),(633.0,1230),(636.4,1250),(639.4,1265),(642.2,1285),(646.7,1312),(649.3,1332),(651.5,1346),(654.2,1357),(657.0,1366),(661.4,1380),(664.7,1388.4),(671.4,1403),(676.4,1414.7),(679.9,1424),(685.3,1436.2),(691,1449.6),(694.7,1458.4)],50,None,5.0,2.1,'B','carril delimitado; el módulo de 5,5 m no está pintado'),
 ('RI-B','avenida-ria','linea',[(702.4,1476.6),(710.4,1497.4)],4,None,5.0,2.1,'B','carril delimitado; módulo teórico'),
 ('NV-A','noriega-varela','bateria_oblicua',[(1136.5,1241.0),(1132.4,1229.0),(1128.8,1218.8),(1125.6,1209.8),(1123.6,1200.0),(1122.7,1190.5),(1121.9,1183.8)],20,22,4.7,2.35,'B','coches'),
 ('NV-B','noriega-varela','bateria_oblicua',[(1124.4,1147.5),(1125.7,1138.0),(1127.3,1128.5),(1129.1,1115.4),(1131.0,1103.2),(1132.2,1095.0),(1133.5,1086.8)],20,36,4.7,2.35,'B','coches'),
 ('NV-C','noriega-varela','linea',[(1130.5,1190.5),(1130.2,1184.6)],2,None,5.0,2.0,'B','coches'),
 ('PL-A','praza-de-lugo','linea',[(1135.9,1066.0),(1137.4,1055.0),(1139.2,1044.0),(1141.5,1034.0),(1142.8,1022.0),(1142.9,1007.0)],11,None,5.0,2.0,'B','coches'),
 ('PL-B','praza-de-lugo','linea',[(1147.9,1050.0),(1149.4,1039.7),(1151.0,1030.3)],5,None,4.6,2.0,'A','coches; cinco plazas ocupadas'),
 ('LN-A','praza-de-lannion','bateria',[(1204.3,1064.6),(1199.0,1047.8)],8,170,4.7,2.3,'B','coches'),
 ('LN-B','praza-de-lannion','bateria',[(1214.6,1061.3),(1210.1,1049.2)],6,163,4.7,2.35,'A','líneas pintadas'),
 ('LN-C','praza-de-lannion','linea',[(1220.4,1072.2),(1240.6,1079.0),(1257.5,1084.8)],8,None,4.8,2.0,'B','coches'),
 ('LN-D','praza-de-lannion','bateria',[(1275.8,1104.8),(1268.7,1092.0)],7,150,4.7,2.2,'B','coches'),
 ('LN-E','praza-de-lannion','linea',[(1249.5,1064.0),(1238.6,1046.4)],4,None,5.0,2.0,'B','coches'),
 ('GD-A','garcia-doriga','linea',[(1214.7,1090.7),(1227.0,1095.3),(1242.3,1100.7),(1263.3,1107.5),(1279.0,1113.4)],13,None,4.8,2.0,'B','coches; se descuentan los alcorques'),
 ('NC-A','nicolas-cora','linea',[(1386.0,1177.5),(1393.0,1181.7),(1400.5,1186.5),(1410.3,1194.0),(1418.0,1200.0),(1425.5,1207.0),(1431.5,1212.5),(1437.3,1218.5)],13,None,4.8,2.0,'A','trece coches en la foto'),
 ('BG-A','benito-galceran','linea',[(1457.5,1507.0),(1465.0,1516.5),(1471.3,1524.6),(1478.3,1532.6),(1486.0,1541.2),(1493.7,1550.0)],11,None,4.8,2.0,'A','once coches en la foto'),
 ('CV-A','cervantes','linea',[(1433.0,1450.0),(1434.2,1455.3),(1435.0,1460.3),(1436.5,1465.7)],4,None,4.6,2.0,'A','cuatro coches en la foto'),
 ('CV-B','cervantes','linea',[(1425.6,1443.0),(1427.5,1469.8)],6,None,4.7,2.0,'B','coches en sombra'),
 ('CV-C','cervantes','linea',[(1429.5,1503.0),(1431.4,1522.0),(1433.0,1538.0)],7,None,4.7,2.0,'B','coches en sombra'),
 ('JN-A','jesus-noya','bateria',[(1443.4,1443.6),(1464.0,1443.8),(1486.7,1447.1)],17,95,4.6,2.35,'B','coches en sombra'),
 ('RF-A','rego-das-flores','bateria_oblicua',[(1432.6,1380.2),(1449.1,1376.1),(1478.7,1370.6)],18,108,4.6,2.3,'B','coches en sombra'),
 ('RF-B','rego-das-flores','linea',[(1436.0,1390.2),(1452.8,1385.4)],4,None,4.8,2.0,'A','coches'),
 ('RF-C','rego-das-flores','linea',[(1471.8,1380.2),(1477.0,1381.2),(1486.8,1383.9)],4,None,4.6,2.0,'A','coches'),
 ('RF-D','rego-das-flores','bateria_oblicua',[(1488.9,1357.2),(1486.0,1332.4)],9,24,4.6,2.3,'B','coches en sombra'),
 ('RF-E','rego-das-flores','bateria_oblicua',[(1484.3,1317.8),(1481.9,1302.6)],6,22,4.6,2.2,'B','coches en sombra'),
 ('RC-A','ramon-canosa','bateria_oblicua',[(1395.1,1723.4),(1410.4,1733.6)],7,100,4.6,2.5,'A','líneas pintadas y coches'),
 ('RC-M','ramon-canosa','bateria_oblicua',[(1386.3,1718.1),(1392.9,1722.6)],6,100,3.0,1.2,'B','líneas pintadas cada 1,36 m'),
 ('RC-B','ramon-canosa','bateria_oblicua',[(1458.6,1770.8),(1468.5,1800.0)],11,130,4.6,2.4,'B','coches y líneas pintadas'),
 ('LO-A','lodeiro-comercial','bateria',[(1372.0,1799.0),(1409.0,1790.7)],14,80,4.7,2.5,'B','coches'),
 ('LO-B','lodeiro-comercial','bateria',[(1421.0,1793.0),(1443.3,1788.2)],9,80,4.7,2.5,'B','coches'),
 ('LO-C','lodeiro-comercial','bateria',[(1419.3,1802.4),(1451.3,1798.0)],13,80,4.7,2.4,'B','coches'),
 ('SU-A','supermercado','linea',[(1250.5,1647.4),(1295.5,1649.3)],9,None,5.0,2.1,'A','líneas pintadas'),
 ('SU-B','supermercado','bateria',[(1255.0,1641.6),(1289.3,1634.6)],14,80,4.7,2.4,'A','líneas pintadas'),
 ('SU-C','supermercado','linea',[(1289.4,1628.8),(1287.3,1619.0)],3,None,4.6,2.0,'B','coches'),
 ('SU-D','supermercado','bateria',[(1299.2,1638.9),(1291.6,1604.8)],14,168,4.7,2.4,'A','líneas pintadas'),
 ('SU-E','supermercado','bateria',[(1304.9,1643.3),(1297.2,1603.4)],16,170,4.7,2.4,'A','líneas pintadas'),
 ('SU-F','supermercado','bateria',[(1315.3,1642.8),(1307.5,1603.3)],16,170,4.7,2.4,'A','líneas pintadas'),
 ('SU-G','supermercado','bateria_oblicua',[(1227.5,1624.8),(1221.5,1601.0)],9,139,4.8,2.4,'B','líneas pintadas, hoja incompleta'),
]
# Plazas singulares: id, zona, uso, e, n, rumbo, largo, ancho, certeza, nota
SINGULARES = [
 ('PMR01','avenida-ria','pmr',696.4,1462.9,70,4.8,2.2,'A','Fondo azul visible.'),
 ('PMR02','estacion','pmr',1282.4,1534.6,68,5.2,3.4,'A','Fondo azul y pictograma visibles.'),
 ('PMR03','noriega-varela','pmr',1143.6,1235.9,70,5.4,2.5,'A','Fondo azul y pictograma visibles.'),
 ('PMR04','rego-das-flores','pmr',1485.6,1328.8,88,3.6,2.6,'A','Fondo azul visible, parcialmente ocupada.'),
 ('RES01','cruz-roja','reservada',883.2,1487.6,90,4.0,3.0,'B','Recuadro con pictograma ilegible.'),
 ('CD01','noriega-varela','carga_descarga',1138.4,1221.6,72,6.0,2.1,'C','Furgoneta en recuadro propio; uso por confirmar.'),
 ('CD02','noriega-varela','carga_descarga',1135.4,1214.0,72,6.0,2.1,'C','Furgoneta en recuadro propio; uso por confirmar.'),
 ('CD03','noriega-varela','carga_descarga',1132.3,1200.7,78,5.0,2.2,'B','Recuadro amarillo con aspa: reserva o prohibición; uso por confirmar.'),
]
ALCORQUES = [(1219.2,1093.4),(1238.2,1099.6),(1250.3,1103.8),(1270.0,1110.9)]
ZIGZAG = [('ZZ01',[(1146.9,1057.6),(1146.9,1052.4)],1.2,'amarillo','A','Prohibido estacionar o parada; uso por confirmar.')]
# Aparcamientos sin plazas legibles: solo se registra la zona
ZONAS_SIN_PLAZAS = [
 ('ZA01','Antigo Casino · explanada',[(1281,1741),(1335,1739),(1322,1700),(1312,1657),(1309,1700),(1303,1717),(1281,1716)],'A','Coches y autocaravanas sin marcas en el suelo.'),
 ('ZA02','Muelle · extremo suroeste',[(1152,1412),(1178,1412),(1178,1384),(1152,1384)],'C','Hoja no disponible. Continúan las filas F y G.'),
]
# --- MOBILIARIO VISIBLE ------------------------------------------------------------------------------
FAROLAS = [ # pie del báculo y punta de la sombra
 (635.0,1250.2),(632.0,1225.5),(627.8,1202.0),(638.8,1275.7),(642.5,1299.5),(650.2,1348.5),(646.5,1324.0),(695.3,1462.8),
 (1193.8,1382.5),(1181.3,1354.0),(1206.0,1410.5),(1246.6,1470.5),(1153.0,1491.0),(1154.5,1433.5),(1206.2,1545.0),(1200.7,1515.5),
 (902.5,1525.5),(925.0,1475.5),(951.0,1440.5),(715.0,1511.6),(1283.8,1509.5),(1427.0,1386.3),(1349.5,1722.5),(1135.0,1241.5),(1120.5,1176.5),(1132.5,1079.0)]
CONTENEDORES = [(1457.4,1384.3,'verde','B'),(1459.4,1383.9,'verde','B'),(1461.2,1383.3,'verde','B'),
 (1437.0,1445.6,'amarillo','A'),(1439.3,1445.5,'verde','A'),(1441.4,1445.5,'verde','B'),(1448.8,1506.6,'verde','C'),(1450.4,1509.2,'verde','C')]
REGISTROS = [(932.3,1479.9),(666.4,1477.3),(1482.3,1541.5),(1480.7,1538.0),(1469.4,1524.7),(1458.8,1513.0),(1452.0,1499.5),(1434.0,1466.5),(1442.8,1488.0)]
# --- SEMÁFOROS ---------------------------------------------------------------------------------------
# Existen con seguridad (OSM y líneas de detención). El pie exacto de cada poste NO se ve: se sitúa en el bordillo.
SEMAFOROS = [
 dict(id='SF01',cruce='PP05',nombre='Ponte da Misericordia',osm=['1227767482'],osm_etiquetas=dict(button_operated='yes',crossing='traffic_signals',tactile_paving='no',sound='no',vibration='no'),
  cabezas=[('SF01-V1','vehiculo',(970.4,1415.6),(.87,-.49),'LD01','B'),('SF01-V2','vehiculo',(983.9,1420.9),(-.87,.49),'LD02','C'),
           ('SF01-P1','peaton',(975.0,1413.9),(.46,.89),None,'C'),('SF01-P2','peaton',(980.4,1423.0),(-.46,-.89),None,'C')],pulsador=True),
 dict(id='SF02',cruce='PP09',nombre='Avenida de Galicia · muelle',osm=['1970232369','4512038535','7999569865'],osm_etiquetas={},
  cabezas=[('SF02-V1','vehiculo',(1229.0,1438.0),(.64,.77),'LD03','C'),('SF02-V2','vehiculo',(1226.3,1450.9),(-.64,-.77),'LD04','C'),
           ('SF02-P1','peaton',(1221.6,1448.6),(.82,-.57),None,'C'),('SF02-P2','peaton',(1234.2,1440.0),(-.82,.57),None,'C')],pulsador=None),
]
# Pasos dibujados hoy en el juego (viarioP0.py): x, z, ángulo, ancho
PASOS_JUEGO = [(-58.37,302.62),(-89,512.7),(-12.6,57),(14,13),(-60,23),(-19,26),(-34,255),(-12,225),(192.79,89.52),(95.68,134.56),(26.98,184)]
