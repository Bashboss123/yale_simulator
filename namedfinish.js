// Surveyed edge and architectural treatment per named neighborhood record.
// The edges favor street exposure and continuous wall runs. Ornament is interpretive.
// Key by the first mapped point to distinguish apartments with the same name.
const townFaces=new Map([
 [-4174487749480,['deck',0,1]], // 1 Neon Garage
 [5828574119538,['deck',0,2]], // 2 Temple Street Garage
 [2860688671461,['deck',15,3]], // 3 Crown St Garage
 [-20177776087546,['deck',9,4]], // 4 Howe Street Garage
 [16019635834887,['deck',0,5]], // 5 Prospect/Sachem Garage
 [19945929053060,['fin',0,6]], // 6 KeyBank
 [21539406943341,['portico',1,9]], // 9 Hall of Records
 [-9521840982649,['deck',7,11]], // 11 Chapel-York Garage
 [-5532032566124,['grid',0,14]], // 14 272 Elm Street
 [3452657403291,['deck',3,15]], // 15 Lock Street Garage
 [8958239770533,['grid',2,22]], // 22 5 Science Park
 [1897504440284,['grid',0,23]], // 23 25 Science Park at Yale
 [14082173570136,['grid',0,24]], // 24 One Science Park
 [-8761491261301,['balcony',0,25]], // 25 Crown Towers
 [-13378622851809,['balcony',0,26]], // 26 University Towers
 [-11441574381834,['balcony',2,27]], // 27 The Crown Towers
 [-16251901906575,['blade',6,30]], // 30 Walgreens
 [1838555660440,['blade',1,31]], // 31 Criterion Bowtie Cinemas
 [6503071876817,['fin',20,34]], // 34 Knights of Columbus Supreme Council
 [4278411002964,['balcony',12,36]], // 36 Tower One Tower East
 [13262778993610,['arch',5,37]], // 37 82 Wall Street
 [15397395566071,['grid',1,38]], // 38 Slifka Center for Jewish Life
 [-10681323817675,['lintel',7,39]], // 39 350 George
 [20998495409089,['deck',2,40]], // 40 Ninth Square Public Parking
 [21827017380749,['fin',3,47]], // 47 Gold Building
 [24326606165555,['grid',11,49]], // 49 Whitney Grove Square
 [22973649458330,['arch',9,50]], // 50 Rosenfeld Hall
 [-10565828282880,['fin',5,72]], // 72 Bank of America
 [22492971734070,['balcony',6,73]], // 73 Center Court
 [-15672193781664,['balcony',0,75]], // 75 Madison Towers
 [16539921354900,['portico',2,78]], // 78 New Haven Free Public Library
 [24751871956415,['fin',2,82]], // 82 Superior Court
 [1632286212781,['balcony',0,85]], // 85 The Taft
 [-1786518503856,['lintel',10,88]], // 88 Palace Theater Apartments
 [27036499253221,['portico',15,91]], // 91 New Haven Colonial Historical Society Building
 [22054641013846,['arch',9,92]], // 92 Whitney Humanities Center
 [22870666122511,['lintel',0,93]], // 93 246 Church Street
 [18197738491975,['arch',11,94]], // 94 United Church Parish House
 [-756861174145,['utility',10,95]], // 95 Central Campus Chiller Plant
 [36645259452786,['portico',9,96]], // 96 Metropolitan Business Academy
 [-7554358773069,['lintel',1,100]], // 100 College Place
 [-7867820279480,['rose',9,102]], // 102 Saint Anthony Roman Catholic Church
 [-12691075369919,['lintel',1,105]], // 105 Congress Place
 [-5625780634872,['lintel',8,107]], // 107 Parkside
 [28883605330754,['deck',2,109]], // 109 Grove Street Garage
 [6550215657061,['grid',6,110]], // 110 CT State Community College Gateway
 [20603152110472,['fin',1,116]], // 116 Federal Building
 [19649743426082,['lintel',0,118]], // 118 Palladium Building
 [36931780354832,['portico',2,149]], // 149 Masonic Temple
 [36214631440809,['deck',1,154]], // 154 Whitney Avenue Garage
 [38486746342018,['portico',10,156]], // 156 New Haven Lawn Clubhouse
 [37026338906717,['lintel',0,164]], // 164 The Standysh
 [34625478074405,['grid',6,166]], // 166 Human Resources
 [31176808274993,['rose',11,202]], // 202 Christ Presbyterian Church
 [36476865946275,['grid',17,221]], // 221 New Haven Academy
 [29007900580492,['portico',5,223]], // 223 The William H. Taft Mansion
 [18914585612452,['lintel',1,233]], // 233 Founders Hall, on the outline that splitWatson() trims
 [24914659382914,['portico',0,234]], // 234 Horchow Hall
 [23819506554331,['portico',9,236]], // 236 President's House
 [21796526625784,['arch',7,237]], // 237 Steinbach Hall
 [21942520452186,['arch',0,238]], // 238 Thomas Mellon Evans Hall
 [24996476360475,['shutters',0,262]], // 262 Office of New Haven and State Affairs Office of Cooperative Research
 [26306460784573,['grid',0,266]], // 266 International Center for Yale Students and Scholars
 [-1164112953569,['blade',4,288]], // 288 Mory's
 [-5871405041008,['blade',7,289]], // 289 Yale Bookstore
 [-7473371219317,['arch',0,298]], // 298 Arnold Hall
 [-6000187475208,['lintel',0,299]], // 299 294-296 Elm Street
 [35772745785524,['rose',3,301]], // 301 Trinity Baptist Church
 [30996785733108,['fin',0,304]], // 304 FBI
 [26126305270034,['fin',3,305]], // 305 Frontier Communications
 [25168477886066,['fin',12,307]], // 307 One Century Tower
 [23038129345830,['arch',4,308]], // 308 258 Church Street / 96 Grove Street
 [23167006020758,['arch',5,309]], // 309 250 Church Street
 [14237821046054,['portico',4,312]], // 312 Yale Visitor Center
 [11531918969512,['shutters',0,313]], // 313 Elizabethan Club
 [12957909912703,['portico',4,314]], // 314 Graduate Club
 [16204881465119,['shutters',1,316]], // 316 320 Temple
 [15762524671511,['lintel',13,317]], // 317 302 Temple
 [11201224247889,['lintel',6,320]], // 320 451 College Street
 [13984437177673,['lintel',1,321]], // 321 143 Elm
 [10797506562776,['arch',0,324]], // 324 Leigh Hall
 [17527749808038,['arch',5,325]], // 325 Center Church Parish House
 [22338203292716,['fin',9,329]], // 329 Wells Fargo
 [26736208910543,['rose',6,330]], // 330 Trinity Lutheran Church
 [22737560737263,['balcony',0,331]], // 331 The Eli
 [27509325371726,['portico',10,336]], // 336 Connecticut Childrens Museum
 [27238750886237,['shutters',3,340]], // 340 Pinto House
 [25301781518006,['lintel',1,346]], // 346 Imperial Granum-Joseph Parker Buildings
 [34012014321327,['station',4,347]], // 347 New Haven Fire Department Headquarters
 [18382208504047,['arch',6,352]], // 352 Leet Oliver Memorial Hall
 [19988634866121,['shutters',3,358]], // 358 Warner House
 [18790184653055,['shutters',5,361]], // 361 James Dwight Dana House
 [1747562660376,['academy',6,363]], // 363 Rose Center
 [29741641505598,['arch',6,371]], // 371 Marquand Chapel
 [27436414540398,['utility',1,374]], // 374 WTNH-TV
 [16918051229547,['fin',15,382]], // 382 Connecticut Financial Center
 [-8963483961049,['lintel',7,409]], // 409 149 York Street
 [-8417965442889,['lintel',7,412]], // 412 301 Crown Street
 [-6665644607093,['lintel',6,413]], // 413 Cambridge Arms
 [-7915449419444,['shutters',0,417]], // 417 295-297 Crown Street
 [-9642039642502,['lintel',0,418]], // 418 York-Crown Apartments A
 [-9642039642082,['lintel',0,419]], // 419 305 Crown Street
 [22501013460036,['academy',0,426]], // 426 Economic Growth Center
 [-4354942698448,['shutters',0,441]], // 441 Sigma Nu
 [-4629791900676,['shutters',2,442]], // 442 Luther House
 [644387962933,['lintel',0,447]], // 447 The Alluvia
 [-4797307028498,['shutters',0,453]], // 453 Sigma Phi Epsilon
 [545767489892,['balcony',3,477]], // 477 New Haven Hotel
 [9041301014647,['fin',5,489]], // 489 1 Church Street
 [-7949948880620,['grid',6,503]], // 503 Loria Center
 [-9461741062242,['lintel',4,507]], // 507 Elisha Blackman Building
 [-14143280843839,['lintel',0,511]], // 511 Esposito Building
 [-7086671595089,['lintel',1,518]], // 518 202 York Street
 [-6743137519068,['shutters',2,519]], // 519 Rose Alumni House
 [-12854781610613,['academy',0,521]], // 521 Green Hall
 [-15410227449141,['lintel',0,524]], // 524 353 Crown
 [26366687254394,['academy',0,530]], // 530 James W. C. Pennington Center
 [29656620604523,['portico',0,538]], // 538 The Community Foundation Building
 [29570731088400,['deck',2,540]], // 540 Audubon Court Garage
 [17196858675031,['arch',3,590]], // 590 Kirtland Hall
 [23549027030586,['rose',0,591]], // 591 The Church of Jesus Christ of Latter-day Saints
 [20375100330739,['arch',3,592]], // 592 Yale Collection of Musical Instruments
 [24519702484586,['shutters',1,593]], // 593 Yale-China Association
 [20267566109518,['portico',1,597]], // 597 Undergraduate Admissions
 [17956925608061,['academy',8,598]], // 598 Institution for Social and Policy Studies
 [23587584939337,['academy',3,600]], // 600 Department of Economics
 [27006308915321,['shutters',3,602]], // 602 36 Sachem
 [22548248401050,['academy',6,604]], // 604 Allwin Hall
 [24931981989650,['shutters',7,653]], // 653 Russell Henry Chittenden House
 [27629105912181,['academy',1,655]], // 655 Department of Anthropology
 [19799465267704,['academy',7,702]], // 702 Department of Economics
 [19790749766190,['academy',1,703]], // 703 Watson Center
 [-4737133708283,['shutters',0,705]], // 705 270 Crown Street
 [-23622697030925,['rose',0,709]], // 709 Saint Luke's Episcopal Church
 [-21415040324542,['blade',7,710]], // 710 O'Reilly Auto Parts
 [-17231682080581,['balcony',0,712]], // 712 Courtyard New Haven at Yale
 [-19207503352289,['portico',1,713]], // 713 Prince Hall Grand Lodge of Masons
 [-21762958693103,['blade',3,717]], // 717 Family Dollar
 [-22987034137769,['blade',0,718]], // 718 XclusiveCops
 [-20715018195448,['rose',3,719]], // 719 Shaw Memorial African Methodist Episcopal Zion Church
 [-12863711939566,['blade',0,722]], // 722 To Go
 [-24911159563984,['blade',0,739]], // 739 U-Haul
 [-4208475636559,['grid',0,742]], // 742 Prince Annex
 [33930674642634,['rose',2,774]], // 774 Saint Paul & Saint James Episcopal Church
 [38740857004882,['rose',21,856]], // 856 Saint Casimirs Roman Catholic Church
 [-15419136347737,['blade',2,1030]], // 1030 Pizza at the Brick Oven
 [20096005902952,['academy',2,1052]], // 1052 Dow Hall
 [-17441906167354,['grid',4,1093]], // 1093 36 Edgewood Avenue
 [-16595750817481,['lintel',3,1094]], // 1094 1203 Chapel Street
 [-16213570293359,['shutters',0,1097]], // 1097 32 Edgewood Avenue
 [-15650924793354,['shutters',0,1103]], // 1103 28 Edgewood Avenue
 [-27724047259865,['rose',5,1110]], // 1110 Saint Pauls Union African Methodist Episcopal Church
 [-22209076925582,['fin',0,1182]], // 1182 Crawford Manor
 [-3925442495424,['shutters',2,1187]], // 1187 Sigma Alpha Epsilon
 [14361490296087,['utility',7,1203]], // 1203 Office
 [3040544948991,['utility',11,1210]], // 1210 Central Power Plant
 [31923724622864,['shutters',0,1397]], // 1397 160 Saint Ronan
 [40453290206365,['rose',6,1452]], // 1452 Bethesda Lutheran Church
 [37936668222136,['station',0,1454]], // 1454 New Haven Fire Department Engine 8
 [38889900352333,['arch',3,1468]], // 1468 Bethesda Nursery School Chapel
 [-15243345858066,['rose',1,1476]], // 1476 St Martin De Porres
 [-14178111589328,['rose',3,1480]], // 1480 United House of Prayer for all People
 [-15531099491794,['rose',2,1484]], // 1484 Rock Tabernacle Ministries
 [-17399396372497,['rose',2,1493]], // 1493 Mt. Bethel Missionary Baptist Church
 [-17047169470610,['station',2,1494]], // 1494 Goffe Street Fire House | Dixwell Fire Station
 [26468921972753,['portico',2,1505]], // 1505 Betts House
 [27512622684339,['grid',16,1506]], // 1506 Greenberg Conference Center
 [41114900243823,['portico',9,1516]], // 1516 Daughters of Isabella
 [41832142612149,['shutters',8,1519]], // 1519 Mellon House
 [-16527855062561,['rose',0,1532]], // 1532 Trinity Temple Church of God in Christ
 [-18022411145336,['rose',5,1533]], // 1533 Varick Memorial African Methodist Episcopal Zion Church
 [-13246213852033,['rose',5,1545]], // 1545 Morning Star Deliverance Ministries Freewill Holiness Church
 [-17622944911378,['rose',4,1546]], // 1546 New Testament Church
 [-14702365183343,['rose',21,1552]], // 1552 Dixwell Avenue Congregational Church
 [-18696869974290,['rose',0,1586]], // 1586 New Growth Praise Center C.O.G.I.C
 [-22961823421555,['rose',2,1595]], // 1595 Beulah Heights First Pentecostal Church
 [-21844469027759,['oriel',7,1649]], // 1649 Fellowship Place
 [-584535245002,['shutters',0,1731]], // 1731 Alpha Delta Phi
 [94035378466,['shutters',2,1753]], // 1753 100 Ashmun
 [583339474613,['grid',0,1874]], // 1874 Cadence  at Canal
 [-2006150414601,['grid',3,2085]], // 2085 Lanman Center
 [-9706491873396,['lintel',3,2086]], // 2086 York-Crown Apartments B
 [17583232258167,['grid',8,2088]], // 2088 Rosenkranz Hall
 [18296190275775,['academy',14,2089]], // 2089 Luce Hall
 [-3307089363746,['arch',5,2093]], // 2093 Weir Hall
 [-7233007322853,['arch',9,2096]], // 2096 Ray Tompkins House
 [-1915727184485,['blade',1,2102]], // 2102 Off Broadway Theater
 [25760549508960,['arch',22,2105]], // 2105 Sterling Hall
 [13554817043526,['arch',3,2108]], // 2108 Saint Anthony Hall
 [-756861173676,['deck',1,2114]], // 2114 Science Park Parking Structure
 [23875522663956,['shutters',3,2115]], // 2115 405 Temple
 [-21407036740403,['lintel',13,2147]], // 2147 340 Dixwell
 [-8486306579924,['oriel',0,2149]], // 2149 The Maddox
 [-5114794738823,['oriel',1,2150]], // 2150 The Aura
 [-4398167950308,['blade',3,2157]], // 2157 Bulldog Hotdogs
 [-14191198801204,['portico',7,2159]], // 2159 Dixwell Community House (Q House)
 [-9178166789685,['balcony',0,2162]], // 2162 18 High Apartments
 [16505326407361,['grid',9,2265]], // 2265 Tsai CITY
 [29940587830665,['oriel',0,2267]], // 2267 The Whit
 [29725871119199,['oriel',6,2268]], // 2268 The Whit
 [36906531758402,['oriel',1,2276]], // 2276 Audubon phase 3
 [-6709768619603,['grid',19,2277]], // 2277 Axis 201
 [13297682091682,['oriel',2,2278]], // 2278 Anthem at Square 10
 [15032653515992,['oriel',3,2279]], // 2279 The Archive
 [17077072826479,['oriel',1,2280]], // 2280 The Archive II
 [-3306574578131,['oriel',0,2284]], // 2284 Mason
 [26483263282361,['lintel',2,2295]], // 2295 19 Fair St
 [7450799376114,['oriel',5,2296]], // 2296 The Winston
 [30141036829590,['oriel',5,2297]], // 2297 Living Village
 [24141281695791,['utility',1,2299]], // 2299 Chemistry Safety Building
 [32838605282974,['grid',2,2301]], // 2301 Wright Annex
 [18679375270382,['grid',8,2308]], // 2308 Blessed Michael McGivney Pilgrimage Center
 [7412220036949,['utility',4,2324]], // 2324 Winchester Lofts
 [15349196197333,['oriel',0,2327]], // 2327 Mansfield Street Apartments
 [17337762582436,['oriel',4,2328]], // 2328 Mansfield Street Apartments
 [15465183383043,['oriel',8,2329]], // 2329 Mansfield Street Apartments
 [-11209959475833,['arch',13,2345]], // 2345 Saint Thomas More Catholic Chapel & Center at Yale University
 [-9577896872089,['arch',5,2346]], // 2346 Saint Thomas More Catholic Chapel & Center at Yale University
 [29140334877351,['portico',29,2351]], // 2351 Yale Divinity School
 [28680782486005,['portico',29,2352]], // 2352 Yale Divinity School
 [20357186654972,['oriel',0,2353]], // 2353 Esplanade Apartments
 [19326389654029,['oriel',2,2354]], // 2354 Esplanade Apartments
 [16092267024155,['oriel',0,2355]], // 2355 Esplanade Apartments
 [17174602977304,['oriel',0,2356]], // 2356 Esplanade Apartments
 [18226874618125,['oriel',0,2357]], // 2357 Esplanade Apartments
 [2035518734814,['arch',1,2358]], // 2358 Baker Hall
 [-816365436784,['arch',0,2359]], // 2359 Baker Hall
 [25916316194742,['balcony',46,2363]], // 2363 Olive & Wooster
]);
function namedFinish(o,y,top){
 const p=o.p,X=i=>Math.round((p[i][0]-campusOrigin[0])*10);
 const key=(X(0)*65536+Math.round((p[0][1]-campusOrigin[1])*10))*65536+X(1);
 const study=townFaces.get(key);
 if(!study)return;
 const [style,edge,id]=study,faces=scienceEdges(p,y),f=faces[edge],h=top-y;
 if(!f||f.len<3)return;
 o.fabric.namedFinish=style;
 const L=f.len,m=L/2,rows=Math.max(1,Math.round(h/4.15)),dh=h/rows;
 const bays=Math.max(1,Math.round(L/3.65)),span=L/bays;
 const light=[.93,.877,.768],ivory=[.932,.927,.867],slate=[.195,.24,.27],bronze=[.382,.293,.197],
  rust=[.57,.19,.128],steel=[.52,.604,.648],teal=[.123,.302,.287],gold=[1.05,.754,.31],
  dark=[.086,.125,.149],glow=[1.4,1.2,.852],navy=[.045,.16,.32];
 const stone=shade(o.fabric.id===30?ivory:light,.82+.035*(id%6));
 const accent=[rust,teal,navy,bronze,slate][id%5],P=f.pt;
 const panel=(x,k,w,v,c,d=.28,t=13)=>f.face(x,k,w,v,d,t,c);
 const slab=(x,k,w,v,c,d=.39)=>f.block(x,k,w,v,-.02,d,c);
 const triangle=(x,k,w,v,c,d=.32)=>{
  const q=P(x,k+v,d);quad(P(x-w/2,k,d),P(x+w/2,k,d),q,q,13,c)
 };
 // Keep all motifs above the doors, storefront display cases and gate paths.
 const low=Math.min(h-.94,Math.max(3.55,dh*.96));
 const width=Math.min(L*.83,10),rise=h-low;
 const wings=faces.filter(a=>a!==f&&a.len>4).sort((a,b)=>b.len-a.len);
 for(const a of wings.slice(0,2)){
  const bright=['grid','deck','fin','utility'].includes(style);
  a.face(a.len/2,h-.71,a.len,.16,.149,13,bright?slate:stone);
  a.face(a.len/2,h-.53,a.len,.065,.175,13,bright?steel:bronze)
 }
 if(style==='deck'){
  const n=Math.min(7,Math.max(2,Math.round(L/7)));
  for(let i=0;i<=n;i++){
   const u=.34+i*(L-.68)/n;
   panel(u,.22,.52,h-.44,slate,.23);
   panel(u-.068,.22,.38,h-.44,stone,.27)
  }
  for(let j=1;j<=Math.min(rows,8);j++){
   panel(m,j*dh-.61,L,.14,steel,.32);
   panel(m,j*dh-.76,L,.075,id===1?[1.42,.28,.71]:glow,.32)
  }
 }else if(style==='fin'||style==='grid'){
  const tall=style==='fin',n=Math.min(8,Math.max(2,Math.floor(L/(tall?6:4))));
  const edge=id===34?rust:tall?bronze:steel;
  for(let i=0;i<=n;i++){
   const x=.34+i*(L-.68)/n;
   panel(x,low,.43,rise+.2,slate,.246);
   panel(x-.062,low,.255,rise+.22,edge,.282);
   panel(x-.174,low,.035,rise+.22,ivory,.291)
  }
  const count=Math.min(tall?4:6,rows);
  for(let j=1;j<count;j++)panel(m,h-j*dh,L,.165,edge,.209);
  slab(m,h-.16,L+.18,.32,tall?edge:steel,.51)
 }else if(style==='balcony'||style==='oriel'){
  const n=Math.min(rows-1,4),w=Math.min(L*.39,span*1.1);
  for(const s of [-1,1]){
   const x=m+s*L*.255;
   panel(x,h-n*dh,w+.1,n*dh,slate,.25);
   for(let j=1;j<=n;j++){
    const b=h-j*dh;
    panel(x,b+.22,w,dh-.38,ivory,.27,22);
    panel(x,b+.22,.078,dh-.38,steel,.292);
    panel(x,b+.1,w+.13,.21,stone,.49);
    panel(x,b+1.03,w,.09,style==='balcony'?dark:bronze,.486)
   }
  }
  slab(m,h-.19,L,.27,stone)
 }else if(style==='portico'||style==='academy'){
  const w=Math.min(width,Math.max(5,L*.63)),b=Math.min(3.61,h*.49);
  const n=w>8&&id%3!==0?6:4;
  const a=style==='academy'?navy:bronze;
  panel(m,b,w,h-b-.26,a,.237);
  for(let i=0;i<n-1;i++){
   const x=m+((i+.5)/(n-1)-.5)*(w-.5);
   panel(x,b+.18,(w-.5)/(n-1)-.18,h-b-.84,ivory,.25,20)
  }
  for(let i=0;i<n;i++){
   const x=m+(i/(n-1)-.5)*(w-.5);
   panel(x,b,.39,h-b-.17,stone,.362);
   panel(x-.1,b,.105,h-b-.22,ivory,.382);
   panel(x,h-.68,.58,.31,light,.404)
  }
  slab(m,h-.36,w+.44,.42,light,.58);
  if(style==='portico'){
   triangle(m,h+.05,w+.43,w*.176,stone);
   triangle(m,h+.16,w-.6,w*.135,bronze,.35);
   triangle(m,h+.195,w-1.41,w*.106,light,.37)
  }else panel(m,h-.24,w,.085,gold,.6)
 }else if(style==='rose'){
  const R=Math.min(2.22,L*.23,h*.21),k=h-R-.52;
  const ring=(i,r,d)=>P(m+R*r*Math.cos(i*Math.PI/6),k+R*r*Math.sin(i*Math.PI/6),d);
  for(let i=0;i<12;i++){
   quad(ring(i,1,.28),ring(i+1,1,.28),ring(i+1,.84,.28),ring(i,.84,.28),13,stone);
   quad(ring(i,.825,.27),ring(i+1,.825,.27),ring(i+1,.147,.27),ring(i,.147,.27),18,i%2?light:[.62,.47,.86]);
   const a=ring(i,.83,.3),b=ring(i+.107,.83,.3),c=P(m,k,.3);
   quad(a,b,c,c,13,light)
  }
  panel(m,k-R*.13,R*.26,R*.26,gold,.314)
 }else if(style==='arch'){
  const w=Math.min(2.2,L*.18);
  f.lancet(m,low,w*1.45,Math.max(1,rise-.47),.26,18,.114);
  for(const s of [-1,1]){
   panel(m+s*w*.995,low,.247,rise-.33,stone,.295);
   panel(m+s*w*.995,low,.085,rise-.33,ivory,.326)
  }
  slab(m,h-.33,2.53*w,.24,stone)
 }else if(style==='station'||style==='blade'){
  const a=style==='station'?rust:accent,w=Math.min(8,width),k=Math.min(4,h-.72);
  slab(m,k,w,.59,a,.85);
  for(const v of [k+.047,k+.5])panel(m,v,w,.044,gold,.85);
  for(let i=0;i<12;i++)panel(m+w*((i+.5)/12-.5),k+.192,.076,.118,glow,.858);
  if(style==='station'){
   for(const s of [-1,1]){
    panel(m+s*w*.25,.15,w*.44,k-.18,rust,.26);
    panel(m+s*w*.25,2,w*.37,.7,ivory,.28,20)
   }
  }else{
   const x=m+w*.47;
   f.block(x,k-.34,.14,1.42,0,1.11,a);
   for(const s of [-1,1])panel(x+s*.082,k-.34,.027,1.42,gold,1.118)
  }
 }else if(style==='utility'){
  const w=Math.min(10,L*.66);
  slab(m,h-1.9,w,1.64,slate);
  for(let i=0;i<10;i++)panel(m,h-1.79+i*.148,w-.21,.069,steel,.42);
  for(let s of [-1,0,1])panel(m+s*w*.483,h-1.87,.12,1.58,stone,.43)
 }else{
  // Cornice consoles and individual upper-sash trim align to the texture bays.
  const shutters=style==='shutters',n=Math.min(bays,6);
  // Modeled windows bring their own shutters and lintels.
  if(!fitKinds.has(o.fabric.id))for(let i=0;i<n;i++){
   const x=(Math.floor(i*bays/n)+.5)*span,w=span*(o.fabric.id===27?.80:o.fabric.id===30?.51:.44);
   const b=h-dh*.8;
   if(shutters&&rows>1){
    for(const s of [-1,1])panel(x+s*w*.64,b,w*.24,dh*.615,accent,.243)
   }else{
    panel(x,h-.85,.24,.66,stone,.32);
    panel(x,h-.58,.39,.21,ivory,.39)
   }
   panel(x,h-.95,w+.14,.135,stone,.283);
   panel(x,h-.96,.21,.243,ivory,.307)
  }
  slab(m,h-.13,L+.155,.18,stone,.53)
 }
}
