// CT ECO Statewide2023 DEM, Get Samples, bilinear multipoint, 4326.
// US survey feet converted to centimeters. Values are ground samples, not floor surveys.
// x=-90..330 z=-450..-30, 30m spacing relative to Yale origin, west to east.
const ctElevations=[
1383,1369,1392,1430,1460,1462,1451,1436,1456,1433,1415,1424,1392,1323,1258,
1407,1416,1393,1396,1438,1466,1422,1424,1418,1407,1393,1374,1340,1292,1216,
1458,1440,1481,1415,1420,1437,1421,1425,1411,1399,1376,1349,1291,1233,1136,
1158,1288,1416,1426,1297,1412,1445,1445,1401,1376,1377,1303,1254,1193,1142,
1406,1356,1427,1427,1370,1390,1350,1354,1370,1354,1326,1304,1241,1175,1027,
1398,1409,1400,1430,1382,1266,1231,1230,1229,1321,1397,1231,1199,1162,1013,
1398,1415,1427,1396,1361,1336,1247,1233,1177,1154,1197,1208,1163,1075,995,
1389,1392,1409,1394,1164,1278,1283,1240,1238,1159,754,1154,1202,1070,990,
1379,1386,1383,1384,1339,1327,1313,1250,1185,1181,1151,1149,1144,1047,986,
1377,1377,1366,1367,1322,1327,1348,1253,1335,1270,1154,1135,1133,1027,1016,
1396,1357,1309,1350,1326,1364,1188,805,1181,1024,1149,1103,1063,1044,1015,
1407,1348,1346,1332,1325,1314,1302,1340,1190,1160,1138,1105,1052,970,936,
1275,1359,1348,1326,1324,1311,1318,1349,1195,1168,1130,1071,1097,860,904,
1339,1397,1373,1340,1346,1332,1264,1214,1171,1188,1052,1054,1076,805,815,
1297,1356,1371,1406,1337,1430,1340,1214,1136,1115,1040,894,879,751,810];
// Additional samples at (89.3 + 8.8*i, -176.1 + 4.75*i) along Cross Campus.
const smlProfile=[1352,1298,1265,1265,1263,1189,1183,1182,1180,1180,1170,1163,1147,1143,1132,1114,1100];
const smoothGrade=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function surveyHeight(X,Z,estimate){
 const x=X-campusOrigin[0],z=Z-campusOrigin[1],margin=Math.min(x+90,330-x,z+450,-30-z);
 if(margin<=0)return hillHeight(x,z,estimate);
 const u=(x+90)/30,v=(z+450)/30,i=Math.floor(u)+15*Math.floor(v),a=u%1,b=v%1;
 // Reject isolated sunken courts below the walking deck.
 const h=k=>[105+10,150+7].includes(k)?1185:ctElevations[k];
 let y=((1-b)*((1-a)*h(i)+a*h(i+1))+b*((1-a)*h(i+15)+a*h(i+16)))*.01;
 const blend=(target,t)=>y+=(target-y)*smoothGrade(t);
 const d=(x-89.3)*.88+(z+176.1)*.475,s=(z+176.1)*.88-(x-89.3)*.475;
 const t=clamp(d/10,0,15.99999),j=Math.floor(t);
 blend((smlProfile[j]*(1-t%1)+smlProfile[j+1]*(t%1))*.01,Math.min((32-Math.abs(s))/22,(185-d)/25,(d+65)/12));
 // Keep the modeled library floors level, fading into nearby measured grades.
 blend(13.52,Math.min((29-Math.abs(s))/12,(d+69)/12,(8-d)/6));
 // So is the lawn of the courtyard. The grade fades out under the rooms beyond it.
 blend(13.52,Math.min((s+52)/8,(10-s)/10,(8-d)/8,(d+45)/8));
 const r=(x-180.5)*.878+(z+242.225)*.479,q=(z+242.225)*.878-(x-180.5)*.479;
 blend(11.85,Math.min((39-Math.abs(q))/12,(r+31)/10,(82-r)/16));
 return estimate+(y-estimate)*smoothGrade(margin/55)
}
