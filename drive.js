// Driving between stations after a section opens: pick a train you have met, close the doors, run and brake.
(function(root){'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* 車両の見た目（横から見たイラスト）。id は cards.js と同じ。redwing は最初から乗れる車両。vmax は本物の最高速度（km/h。メーターの数字だけに使う。2026-10-04） */
const TRAINS=[
 {id:'redwing',name:'Red Wing',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#cfd3d6',roof:'#9aa1a6',win:'#2d3539',doors:3,doorColor:'#bfc4c7',frame:'#d4262d',accent:'#d4262d',panto:[1],motor:'vvvf',vmax:110},
 {id:'mizukaze',name:'瑞風',reading:'みずかぜ',kind:'かんこう',cars:3,front:'round',body:'#1f4a3a',roof:'#2b3a33',stripe:{t:.64,h:.025,c:'#c9a24a'},win:'#15211c',bigWin:true,doors:1,doorsAtEnds:true,doorColor:'#1f4a3a',diesel:true,vmax:110},
 {id:'hanaakari',name:'はなあかり',reading:'キハ189けい',kind:'かんこう',cars:3,front:'flat',body:'#2b2226',skirt:'#b8952e',skirtFrom:.88,roof:'#3a3034',win:'#161213',bigWin:true,doors:1,doorsAtEnds:true,doorColor:'#2b2226',diesel:true,wrap:'hana',vmax:130},
 {id:'ef210',name:'ももたろう',reading:'EF210がた',kind:'かもつ',cars:5,loco:true,front:'flat',body:'#2e5fa9',skirt:'#6f7b86',skirtFrom:.8,stripe:{t:.56,h:.05,c:'#e8ecef'},roof:'#56606a',win:'#1f272c',panto:[0],motor:'loco',vmax:110},
 {id:'ef210-300',name:'EF210 300ばんだい',reading:'うしろから おす',kind:'かもつ',cars:5,loco:true,pusher:true,front:'flat',body:'#2e5fa9',skirt:'#6f7b86',skirtFrom:.8,stripe:{t:.56,h:.05,c:'#e8ecef'},roof:'#56606a',win:'#1f272c',panto:[0],motor:'loco',vmax:110},
 {id:'carp',name:'カープ',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#cfd3d6',roof:'#9aa1a6',win:'#2d3539',doors:3,doorColor:'#bfc4c7',frame:'#d4262d',accent:'#d4262d',panto:[1],motor:'vvvf',wrap:'carp',vmax:110},
 {id:'urara',name:'Urara',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#cfd3d6',roof:'#9aa1a6',win:'#2d3539',doors:3,doorColor:'#bfc4c7',frame:'#e9797b',accent:'#e9797b',panto:[1],motor:'vvvf',vmax:110},
 {id:'greenmover',name:'グリーンムーバーカラー',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#f1f2ef',roof:'#9aa1a6',win:'#2d3539',doors:3,doorColor:'#1d8a78',panto:[1],motor:'vvvf',wrap:'greenmover',vmax:110},
 {id:'etsetora',name:'etSETOra',reading:'エトセトラ',kind:'かいそく',cars:2,front:'flat',body:'#f4f1e8',skirt:'#1f3a70',skirtFrom:.56,stripe:{t:.52,h:.035,c:'#8cc0e6'},roof:'#9b978d',win:'#26323c',bigWin:true,doors:1,doorsAtEnds:true,doorColor:'#f0ede3',emblem:true,diesel:true,vmax:95},
 {id:'rose',name:'ばら',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#eceeee',roof:'#9aa1a6',win:'#2d3539',doors:3,doorColor:'#bfc4c7',frame:'#d4262d',accent:'#d4262d',panto:[1],motor:'vvvf',wrap:'rose',vmax:110},
 {id:'kiha40',name:'キハ40',reading:'しゅいろ',kind:'ふつう',cars:1,front:'flat',body:'#e0572b',roof:'#8a7d72',win:'#343b40',doors:2,doorsAtEnds:true,doorColor:'#d8502a',diesel:true,vmax:95},
 {id:'kiha47',name:'キハ47',reading:'しゅいろ',kind:'ふつう',cars:2,front:'flat',body:'#e0572b',roof:'#8a7d72',win:'#343b40',doors:2,doorColor:'#d8502a',diesel:true,vmax:95},
 {id:'115',name:'115けい',reading:'3000ばんだい',kind:'ふつう',cars:3,front:'flat',body:'#f2b400',roof:'#9c8a55',win:'#343b40',doors:2,doorColor:'#e9ac00',panto:[1],motor:'old',vmax:100},
 {id:'ginga',name:'銀河',reading:'ぎんが',kind:'かんこう',cars:3,front:'flat',body:'#1f2d52',roof:'#3a4460',stripe:{t:.7,h:.02,c:'#c9a24a'},win:'#141c2e',bigWin:true,doors:1,doorsAtEnds:true,doorColor:'#1f2d52',emblem:true,panto:[1],motor:'old',vmax:110},
 {id:'kizashi',name:'Kizashi',reading:'227けい',kind:'ふつう',cars:3,front:'slant',body:'#c9cdd0',stripe:{t:.53,h:.06,c:'#6f5c46'},roof:'#8e959a',win:'#2d3539',doors:3,doorColor:'#bfc4c7',frame:'#6f5c46',accent:'#1f1f22',accent2:'#c9a24a',panto:[1],motor:'vvvf',vmax:110},
 {id:'nt3001',name:'せせらぎ',reading:'NT3000がた',kind:'ふつう',cars:1,front:'nt',body:'#3f86c8',roof:'#8e959a',win:'#2d3539',doors:2,doorsAtEnds:true,doorColor:'#3778b4',diesel:true,tint:'#6fa9dc',deep:'#2f6fae',wrap:'seseragi',vmax:80},
 {id:'nt3002',name:'ひだまり',reading:'NT3000がた',kind:'ふつう',cars:1,front:'nt',body:'#d8468c',roof:'#8e959a',win:'#2d3539',doors:2,doorsAtEnds:true,doorColor:'#c63d7e',diesel:true,tint:'#e77aad',deep:'#b93674',wrap:'hidamari',vmax:80},
 {id:'nt3003',name:'こもれび',reading:'NT3000がた',kind:'ふつう',cars:1,front:'nt',body:'#8cc63f',roof:'#8e959a',win:'#2d3539',doors:2,doorsAtEnds:true,doorColor:'#7db536',diesel:true,tint:'#b2dc6e',deep:'#6fa52c',wrap:'komorebi',vmax:80},
 {id:'nt3004',name:'きらめき',reading:'NT3000がた',kind:'ふつう',cars:1,front:'nt',body:'#e3c23f',roof:'#8e959a',win:'#2d3539',doors:2,doorsAtEnds:true,doorColor:'#d2b135',diesel:true,tint:'#f0d970',deep:'#c9a82a',wrap:'kirameki',vmax:80},
 {id:'c57',name:'SLやまぐち',reading:'C57がた',kind:'かんこう',cars:4,steam:true,body:'#5a2e24',roof:'#3c3f41',win:'#2a2522',doors:2,doorsAtEnds:true,doorColor:'#52291f',vmax:100},
 {id:'lamalle',name:'ラ・マル しまなみ',reading:'213けい',kind:'かんこう',cars:2,front:'flat',body:'#f1f1ee',roof:'#9aa1a6',win:'#1b1f22',doors:2,doorColor:'#e9e9e5',accent:'#1b1f22',panto:[0],motor:'old',wrap:'malle',vmax:110},
 {id:'marineliner',name:'マリンライナー',reading:'5000けい',kind:'かいそく',cars:3,dd:true,front:'round',body:'#d3d8dc',roof:'#a3a9ae',win:'#1f3238',stripe:{t:.8,h:.06,c:'#22305a'},doors:2,doorColor:'#c9ced2',panto:[1],motor:'vvvf',vmax:130},
 {id:'n700a',name:'N700A',reading:'しんかんせん',kind:'しんかんせん',cars:3,front:'aero',body:'#f6f7f8',roof:'#dfe3e6',stripe:[{t:.56,h:.05,c:'#1f4fa0'},{t:.66,h:.018,c:'#1f4fa0'}],win:'#1f262c',doors:1,doorsAtEnds:true,doorColor:'#eef1f3',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:300},
 {id:'mizuho',name:'みずほ・さくら',reading:'N700けい 8りょう',kind:'しんかんせん',cars:3,front:'aero',body:'#e2ebee',roof:'#cdd7db',stripe:[{t:.56,h:.08,c:'#1d3461'},{t:.655,h:.016,c:'#c9a24a'}],win:'#1f262c',doors:1,doorsAtEnds:true,doorColor:'#dbe5e8',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:300},
 {id:'railstar',name:'ひかりレールスター',reading:'700けい',kind:'しんかんせん',cars:3,front:'duck',body:'#d3d8dc',roof:'#b5bcc1',stripe:[{t:.24,h:.3,c:'#2b3135'},{t:.56,h:.045,c:'#f2a33a'},{t:.62,h:.38,c:'#a3aaaf'}],win:'#15191c',doors:1,doorsAtEnds:true,doorColor:'#c9ced2',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:285},
 {id:'500',name:'500けい',reading:'しんかんせん',kind:'しんかんせん',cars:3,front:'nose',body:'#b4bdc6',roof:'#6f8fc4',stripe:[{t:0,h:.16,c:'#6f8fc4'},{t:.27,h:.24,c:'#45525e'},{t:.51,h:.08,c:'#2f78c4'}],win:'#26313a',doors:1,doorsAtEnds:true,doorColor:'#aeb6bd',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:285},
 {id:'zero',name:'0けい',reading:'しんかんせん',kind:'しんかんせん',cars:3,front:'zero',body:'#f1f0eb',roof:'#d9d8d2',stripe:[{t:.22,h:.4,c:'#1d4f9a'},{t:.9,h:.07,c:'#1d4f9a'}],win:'#20262b',doors:1,doorsAtEnds:true,doorColor:'#ebe8df',panto:[1],motor:'old',track:'しんかんせん',vmax:210},
 {id:'doctoryellow',name:'ドクターイエロー',reading:'923がた',kind:'しんかんせん',cars:3,front:'duck',body:'#f3d21c',roof:'#e2c010',stripe:[{t:.56,h:.06,c:'#1f3f8f'},{t:.65,h:.02,c:'#1f3f8f'}],win:'#1b1f22',doors:1,doorsAtEnds:true,doorColor:'#ecc915',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:270},
 {id:'n700s',name:'N700S',reading:'しんかんせん',kind:'しんかんせん',cars:3,front:'supreme',body:'#f7f8fa',roof:'#e3e7eb',stripe:[{t:.61,h:.07,c:'#1a3d9c'},{t:.725,h:.016,c:'#1a3d9c'},{t:.93,h:.07,c:'#c3c8cf'}],winY:.42,winH:.16,win:'#1d2329',doors:1,doorsAtEnds:true,doorColor:'#eef1f3',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:300},
 {id:'e5',name:'はやぶさ',reading:'E5けい',kind:'しんかんせん',cars:3,front:'nose',body:'#f1f3f4',roof:'#0b9a74',stripe:[{t:0,h:.47,c:'#0b9a74'},{t:.47,h:.045,c:'#e5528c'}],win:'#1d2a2a',doors:1,doorsAtEnds:true,doorColor:'#e6e9ea',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:320},
 {id:'200',name:'200けい',reading:'しんかんせん',kind:'しんかんせん',cars:3,front:'zero',body:'#f1efe4',roof:'#dcd9cc',stripe:[{t:.22,h:.4,c:'#0e7a4c'},{t:.9,h:.07,c:'#0e7a4c'}],win:'#20262b',doors:1,doorsAtEnds:true,doorColor:'#ebe8dc',panto:[1],motor:'old',track:'しんかんせん',vmax:240},
 {id:'e8',name:'つばさ',reading:'E8けい',kind:'しんかんせん',cars:3,front:'nose',body:'#f3f3f1',roof:'#4a3a8c',stripe:[{t:0,h:.44,c:'#4a3a8c'},{t:.44,h:.05,c:'#f0a02a'}],win:'#1d2230',doors:1,doorsAtEnds:true,doorColor:'#e8e8e6',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:300},
 {id:'e6',name:'こまち',reading:'E6けい',kind:'しんかんせん',cars:3,front:'nose',body:'#f2f3f4',roof:'#c8102e',stripe:[{t:0,h:.46,c:'#c8102e'},{t:.46,h:.035,c:'#9ea6ad'}],win:'#24191b',doors:1,doorsAtEnds:true,doorColor:'#e6e9ea',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:320},
 {id:'h5',name:'はやぶさ',reading:'H5けい',kind:'しんかんせん',cars:3,front:'nose',body:'#f1f3f4',roof:'#0b9a74',stripe:[{t:0,h:.47,c:'#0b9a74'},{t:.47,h:.045,c:'#8a5aa8'}],win:'#1d2a2a',doors:1,doorsAtEnds:true,doorColor:'#e6e9ea',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:320},
 {id:'800',name:'つばめ',reading:'800けい',kind:'しんかんせん',cars:3,front:'aero',streak:true,body:'#f5f5f2',roof:'#7a1c28',stripe:[{t:0,h:.13,c:'#7a1c28'},{t:.8,h:.022,c:'#c4262e'}],swoop:'#c4262e',winY:.36,winH:.17,win:'#1f262c',doors:1,doorsAtEnds:true,doorColor:'#eeeeea',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260},
 {id:'kuma800',name:'くまモン',reading:'800けい',kind:'しんかんせん',cars:3,front:'aero',streak:true,nose:'#24272b',wrap:'kuma',body:'#f5f5f2',roof:'#7a1c28',stripe:[{t:0,h:.13,c:'#7a1c28'},{t:.8,h:.022,c:'#c4262e'}],swoop:'#c4262e',winY:.36,winH:.17,win:'#1f262c',doors:1,doorsAtEnds:true,doorColor:'#eeeeea',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260},
 {id:'813',name:'813けい',reading:'ふくおかの でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#c8c5bf',roof:'#9a9ea1',win:'#2a3034',doors:3,doorColor:'#d4262d',cab:'#d4262d',panto:[1],motor:'vvvf',vmax:120},
 {id:'dencha',name:'DENCHA',reading:'BEC819けい',kind:'ふつう',cars:2,front:'flat',body:'#f3f4f2',roof:'#c3c7ca',win:'#1d2329',doors:3,doorColor:'#2b6cc4',mask:'#1d2023',panto:[1],battery:true,motor:'vvvf',wrap:'dencha',vmax:120},
 {id:'821',name:'821けい',reading:'あたらしい ふつう でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#eceeef',roof:'#9a9ea1',win:'#1d2329',doors:3,doorColor:'#d4262d',face:'#1b1d20',panto:[1],motor:'vvvf',vmax:120},
 {id:'ef510-300',name:'レッドサンダー',reading:'EF510がた 300ばんだい',kind:'かもつ',cars:5,loco:true,front:'flat',body:'#c3c7ca',skirt:'#20305e',skirtFrom:.78,stripe:{t:.76,h:.025,c:'#d4262d'},roof:'#8e9499',win:'#1f272c',louver:'#7d858b',mark:'thunder',panto:[0],motor:'loco',vmax:110},
 {id:'883',name:'ソニック',reading:'883けい',kind:'とっきゅう',cars:3,front:'round',body:'#2a40a8',roof:'#1f3184',win:'#141b2c',doors:1,doorsAtEnds:true,doorColor:'#2a40a8',panto:[1],motor:'vvvf',vmax:130},
 {id:'811',name:'811けい',reading:'あおい おびの ふつう でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#c9ced1',roof:'#9aa1a5',win:'#22292d',stripe:{t:.55,h:.13,c:'#1f4fc0'},doors:3,doorColor:'#bfc4c7',cab:'#eef0f0',panto:[1],motor:'vvvf',vmax:120}, // 811系（2026-12-21）：銀の 車体の 窓の 下に 青い 帯（ドアで 切れて 青い 四角に 見える）、白い 前の 顔に 黒い 窓。ドアは 片側 3つ。カード（二日市）だけで 運転画面に いなかったのを、子どもの「車両が 出てこない」で 足した
 {id:'817',name:'817けい',reading:'ながさきほんせんの でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#dadee0',roof:'#a3a9ad',win:'#22292d',bigWin:true,doors:2,doorColor:'#cfd3d5',face:'#1b1d20',panto:[1],motor:'vvvf',vmax:120}, // 817系（2026-12-19）：銀の 車体に 帯なし、まっ黒な 平たい 顔（821系と 同じ 顔の 描き方）。ドアは 片側 2つ、窓は 大きい 四角
 {id:'885',name:'リレーかもめ',reading:'885けい',kind:'とっきゅう',cars:3,front:'thunder',cabLen:2,body:'#f3f4f2',roof:'#dcdfe0',win:'#1d2c4a',winW:.34,winPitch:.44,stripe:{t:.86,h:.02,c:'#24408a'},doors:2,doorBack:3.6,noRearDoor:true,doorsAtEnds:true,doorColor:'#eceeec',panto:[1],motor:'vvvf',vmax:130}, // 885系（2026-12-19、見る回で ゆかりさんの 横からの 写真）：白い 車体に、すその 上の 紺の 細い 線。窓は 青っぽい 小さい 四角が 1つずつ ならぶ。先頭の 車両は 運転台の うしろに 乗務員の ドア、窓 4つ、まんなかに ドア、うしろの はしに ドアは ない（noRearDoor）。ながく 下がる 鼻（683系8000番台の 型が いちばん 近かった）
 {id:'787',name:'リレーかもめ',reading:'787けい',kind:'とっきゅう',cars:3,front:'slant',body:'#4c4f52',roof:'#3e4144',win:'#16191c',winW:.4,winPitch:.6,doors:1,doorsAtEnds:true,doorColor:'#4c4f52',panto:[1],motor:'vvvf',vmax:130}, // 787系（2026-12-19）：全身が 黒っぽい 灰色、帯なし。角ばった ななめの 顔、ライトは 下に 横に ならぶ。窓は 四角で 1つずつ 柱で 分かれる
 {id:'n700s-kamome',name:'かもめ',reading:'N700S',kind:'しんかんせん',cars:3,front:'supreme',body:'#f7f8fa',roof:'#e3e7eb',stripe:[{t:.6,h:.014,c:'#c8102e'},{t:.6,h:0,c:'#c8102e'},{t:.7,h:.3,c:'#c8102e'}],noseLine:false,win:'#1d2329',doors:1,doorsAtEnds:true,doorColor:'#eef1f3',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260}, // N700S かもめ（2026-12-19）：白い 車体の 下が 赤（JR東海の N700S の 青い 帯は ない）。窓の 下に 細い 赤い 線。窓は 小さく 1つずつ
 {id:'7200',name:'7200けい',reading:'よさんせんの ふつう でんしゃ',kind:'ふつう',cars:2,front:'flat',body:'#c4c9cc',roof:'#9aa1a5',win:'#2a3236',stripe:[{t:.1,h:.04,c:'#d8282f'},{t:.62,h:.08,c:'#d8282f'},{t:.7,h:.025,c:'#5cb848'}],doors:2,doorColor:'#bcc1c4',mask:'#1d2023',panto:[1],motor:'vvvf',vmax:110}, // 121系を リニューアル（2016年〜）。銀の 車体に 赤と 緑の 帯、前は 黒い 顔（JR四国 7200系。最高速度は 公式では 未確認）
 {id:'anpantorokko',name:'アンパンマントロッコ',reading:'せとおおはし',kind:'かんこう',cars:2,front:'flat',body:'#2f6fc9',roof:'#e9eef2',win:'#2c3d4a',bigWin:true,open:[0],doors:1,doorsAtEnds:true,doorColor:'#2a65b8',wrap:'torokko',diesel:true,vmax:95}, // 先頭は まどの ない トロッコ車両（キクハ32-502）、2両目は 座席の 車両（キロ185-26）。青い 車体に 虹（キャラクターの 絵は かかない。最高速度は 未確認）
 {id:'e7',name:'E7けい',reading:'かがやき',kind:'しんかんせん',cars:3,front:'nose',body:'#ddd5c6',roof:'#2f6fc2',stripe:[{t:.68,h:.02,c:'#2f6fc2'},{t:.6,h:.05,c:'#a8692c'}],swoop:'#a8692c',win:'#5a5d60',doors:1,doorsAtEnds:true,doorColor:'#d6cdbd',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260},
 {id:'w7',name:'W7けい',reading:'かがやき',kind:'しんかんせん',cars:3,front:'nose',body:'#ddd5c6',roof:'#2f6fc2',stripe:[{t:.68,h:.02,c:'#2f6fc2'},{t:.6,h:.05,c:'#a8692c'}],swoop:'#a8692c',win:'#5a5d60',doors:1,doorsAtEnds:true,doorColor:'#d6cdbd',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260},
 {id:'e2asama',name:'あさま',reading:'E2けい',kind:'しんかんせん',cars:3,front:'aero',body:'#f3f4f6',roof:'#d9dde2',stripe:[{t:.55,h:.035,c:'#d4262d'},{t:.6,h:.4,c:'#3b4f93'}],win:'#1d2630',doors:1,doorsAtEnds:true,doorColor:'#e9ebee',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:260},
 {id:'easti',name:'East i',reading:'E926がた',kind:'しんかんせん',cars:3,front:'mini',body:'#f4f4f2',roof:'#dfe1e3',face:'#d4262d',stripe:[{t:.54,h:.04,c:'#d4262d'}],win:'#1d2630',doors:1,doorsAtEnds:true,doorColor:'#eaeae6',panto:[1],motor:'vvvf',track:'しんかんせん',vmax:275},
 {id:'521',name:'521けい',reading:'こせいせんの ふつう でんしゃ',kind:'ふつう',cars:2,front:'flat',body:'#c4c9cc',roof:'#9aa1a5',win:'#2a3236',stripe:[{t:.56,h:.06,c:'#1f4fa0'},{t:.63,h:.025,c:'#6fb0e0'}],doors:3,doorColor:'#bcc1c4',mask:'#1d2023',panto:[0],motor:'vvvf',vmax:120}, // 銀の 車体に 青と 水色の 帯、前は 黒い 顔（最高速度は 公式では 未確認）
 {id:'683-8000',name:'サンダーバード',reading:'683けい まるい かお',kind:'とっきゅう',cars:3,front:'thunder',cabLen:2,body:'#ebe8df',roof:'#b9bcbd',win:'#1d2329',stripe:{t:.51,h:.035,c:'#2d55b8'},doors:1,doorsAtEnds:true,doorColor:'#e3e0d6',panto:[1],motor:'vvvf',vmax:130}, // 8000番台：ながく 下がる 先頭に 小さい 運転席の 窓、すぐ うしろに 乗務員の 扉。パールの 白で、窓の すぐ 下に 青い 帯、鼻は 白い。ライトは 鼻先の 下の 細い 形（2026-10-26 ゆかりさんの 参考の 写真で 描き直し）
 {id:'225',name:'225けい',reading:'しんかいそく',kind:'かいそく',cars:3,front:'slant',body:'#c9ced1',roof:'#9aa1a5',win:'#2a3236',stripe:[{t:.52,h:.035,c:'#efdfae'},{t:.555,h:.07,c:'#5563bd'}],doors:3,doorColor:'#bfc4c7',mask:'#4b5156',panto:[1],motor:'vvvf',vmax:130}, // 銀の 車体の 窓の 下に クリーム色と 青の 帯、前は 大きい 窓の ある こい 灰色の 顔（2026-10-27 ゆかりさん「ラインは クリーム色っぽい 感じに 青」。前は 茶色と ベージュの 帯で、223系の 色だった）
 {id:'haruka',name:'はるか',reading:'281けい',kind:'とっきゅう',cars:3,front:'round',cabLen:1.9,mosaic:'#2f45c8',body:'#f2f3f4',roof:'#4f5fb8',win:'#1d2630',skirt:'#2c4f9e',skirtFrom:.93,doors:1,doorsAtEnds:true,doorColor:'#e8eaec',panto:[1],motor:'vvvf',vmax:130}, // 白い 車体に 青い 屋根と こんの すそ。先頭の 車両の 横に 青い 四角の もよう（2026-10-27 ゆかりさんの 模型の 写真で 描き直し。顔は まるい ままの ほうが はるかっぽい、ゆかりさん。キャラクターと マークの 絵は かかない）
 {id:'321',name:'321けい',reading:'JRきょうとせんの ふつう でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#c9ced1',roof:'#9aa1a5',win:'#2a3236',stripe:[{t:.55,h:.035,c:'#1d3a6e'},{t:.59,h:.025,c:'#e07a2a'}],doors:3,doorColor:'#bfc4c7',mask:'#1d2023',panto:[1],motor:'vvvf',vmax:120}, // 銀の 車体に こんと オレンジの 帯、前は 黒い 顔（最高速度は 公式では 未確認）
 {id:'683-4000',name:'サンダーバード',reading:'683けい かんつうがた',kind:'とっきゅう',cars:3,front:'kantsu',cabLen:1.2,body:'#ebe8df',roof:'#b9bcbd',win:'#1d2329',stripe:{t:.51,h:.035,c:'#2d55b8'},doors:1,doorsAtEnds:true,doorColor:'#e3e0d6',panto:[1],motor:'vvvf',vmax:130}, // 4000番台：客室より 高い 運転台に 大きい 黒い 窓、まえに とびらの ある まっすぐな 顔。青い 帯は 乗務員の 扉で おわる（2026-10-26 ゆかりさんの 参考の 写真で 描き直し）
 {id:'323',name:'323けい',reading:'おおさかかんじょうせんの ふつう でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#c9ced1',roof:'#9aa1a5',win:'#22292d',bigWin:true,stripe:[{t:.6,h:.022,c:'#f0641e'},{t:.63,h:.012,c:'#6b7175'}],doors:3,doorColor:'#b4babd',doorLine:'#f2c200',sidePanel:'#f0641e',mask:'#2b3034',panto:[1],motor:'vvvf',vmax:100}, // 銀の 車体に オレンジの 帯と ドアの まわり、前は 黒い 顔（2026-10-28。最高速度は 公式では 未確認）
 {id:'221',name:'221けい',reading:'やまとじかいそく',kind:'かいそく',cars:3,front:'slant',body:'#f3f1e4',roof:'#a3a7a8',win:'#2a3236',bigWin:true,stripe:[{t:.575,h:.03,c:'#2d4f9e'},{t:.605,h:.1,c:'#cdb47c'},{t:.705,h:.03,c:'#8d6b3a'}],doors:3,doorColor:'#e6e3d6',mask:'#262c30',panto:[1],motor:'old',vmax:120}, // クリーム色の 車体に 茶色と ベージュの 帯、前は 大きい 黒い 窓（2026-10-28。最高速度は 公式では 未確認）
 {id:'223',name:'223けい',reading:'かんくう・きしゅうじかいそく',kind:'かいそく',cars:3,front:'slant',body:'#c9ced1',roof:'#9aa1a5',win:'#22292d',tallWin:true,stripe:[{t:.56,h:.05,c:'#e1e5f5'},{t:.61,h:.05,c:'#c2c8ee'},{t:.66,h:.05,c:'#9aa1e0'},{t:.71,h:.04,c:'#6c72cc'},{t:.75,h:.035,c:'#3f45b0'}],doors:3,doorColor:'#bfc4c7',doorFoot:'#f2b800',mask:'#3b4045',panto:[1],motor:'vvvf',vmax:120}, // 銀の 車体に、窓の 下から だんだん こくなる 青い 帯（阪和線の 2500番台）、柱で 分かれた 窓、ドアの 下の 黄色い 印、前は こい 灰色の 顔（2026-10-29 ゆかりさん「カードの 車両と ちょっと ちがう」で カードの 写真に 合わせた。最高速度は 公式では 未確認）
 {id:'m250',name:'スーパーレールカーゴ',reading:'M250けい',kind:'かもつ',cars:4,loco:true,pusher:true,front:'flat',body:'#3d9be0',skirt:'#1c3f8f',skirtFrom:.6,roof:'#56606a',win:'#1f272c',boxes:['#c9cfd4','#2e5fa9','#c9cfd4','#2e5fa9'],mark:'srcargo',leadLen:1,cabFrac:.27,wagonLen:1,perWagon:2,panto:[0],motor:'vvvf',vmax:130}, // 電車の かもつれっしゃ。前の 車両は 上が 水色・下が こい 青、コンテナは 銀と 青（2026-10-28。最高速度 130キロは JR貨物の 公式）
 {id:'hamakaze',name:'はまかぜ',reading:'キハ189けい',kind:'とっきゅう',cars:3,front:'slant',mask:'#2a3236',body:'#d4d8db',roof:'#a9afb3',win:'#2a3236',stripe:[{t:.17,h:.43,c:'#c8283c'},{t:.64,h:.025,c:'#f4f4f4'}],doors:1,doorsAtEnds:true,doorColor:'#cdd1d4',diesel:true,vmax:120}, // 銀の 車体の 窓の ところが 赤い 太い 帯、その 下に 白い 線（2026-11-07 ゆかりさんの 模型の 写真で 描き直し）
 {id:'rakuraku',name:'らくラクはりま',reading:'289けい',kind:'とっきゅう',cars:3,front:'kantsu',cabLen:1.2,body:'#f4f4f2',roof:'#c3c6c7',win:'#1d2329',stripe:{t:.55,h:.025,c:'#2bb0c6'},doors:1,doorsAtEnds:true,doorColor:'#ebebe7',panto:[1],motor:'vvvf',vmax:130}, // 白い 車体に 水色の 細い 帯、高い 運転台の まっすぐな 顔（683系を つくりかえた 車両。2026-11-07 ゆかりさん「ポイントは 水色の ライン」、顔は 参考の 写真に 合わせた）
 {id:'aseat',name:'Aシート',reading:'しんかいそく',kind:'かいそく',cars:3,front:'slant',body:'#c9ced1',roof:'#9aa1a5',win:'#2a3236',stripe:[{t:.15,h:.42,c:'#1d2440'},{t:.6,h:.012,c:'#f4f4f4'},{t:.615,h:.05,c:'#1f5fc8'},{t:.668,h:.012,c:'#f4f4f4'},{t:.683,h:.02,c:'#1f5fc8'}],doors:2,doorsAtEnds:true,doorBack:1.3,doorColor:'#bfc4c7',frame:'#e8b400',mask:'#4b5156',panto:[1],motor:'vvvf',vmax:130}, // 新快速の Aシートの 車両：窓の まわりが こんで、下に 青い 帯、ドアは 車両の はしに 1まいずつで ふちが 黄色（先頭の 車両は 運転台から すこし はなす）。顔は 225系（2026-11-07 ゆかりさんの 写真で 描き直し）
 {id:'223-2000',name:'223けい',reading:'2000ばんだい',kind:'かいそく',cars:3,front:'slant',body:'#d2cfca',roof:'#aaa59e',win:'#2a3236',bigWin:true,stripe:[{t:.14,h:.44,c:'#a08b7e'},{t:.585,h:.03,c:'#f1ead8'},{t:.62,h:.3,c:'#c9ba98'}],doors:3,doorColor:'#bcb2a6',mask:'#3b4045',panto:[1],motor:'vvvf',vmax:130}, // 銀の 車体の 窓の 高さに 茶色の 太い 帯、その 下に クリーム色の 線と ベージュ、大きい 窓（JR神戸線の 新快速。2026-11-07 ゆかりさんの 写真で 描き直し）
 {id:'hot7000',name:'スーパーはくと',reading:'HOT7000けい',kind:'とっきゅう',cars:3,front:'round',cabLen:2.2,body:'#cfd3d7',roof:'#b4babf',win:'#1b1f24',stripe:[{t:.18,h:.4,c:'#22161c'},{t:.64,h:.025,c:'#2346a8'}],hakuto:true,doors:1,doorsAtEnds:true,doorInset:.85,doorColor:'#2a2026',diesel:true,vmax:130}, // 智頭急行：銀の 車体に 窓の 黒い 帯と 青い 細い 線、ながい 青い 先頭（下は 白に 青い 線 2本）、赤い 四角は 先頭の うしろと、どの 車両も はしに 青と 赤の 四角（その 内側に こい 色の ドア）（2026-11-07 ゆかりさんの 模型の 写真で 描き直し）
 {id:'207',name:'207けい',reading:'JRこうべせんの ふつう でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#cdd2d6',roof:'#a3aaae',win:'#d3dae0',stripe:[{t:.24,h:.34,c:'#1f2f8a'},{t:.6,h:.035,c:'#f2a020'},{t:.645,h:.02,c:'#1f2f8a'}],doors:4,doorColor:'#cfd4d8',mask:'#2a2f33',panto:[1],motor:'vvvf',vmax:120}, // 銀の 車体の 窓の ところが こんの 帯、その 下に オレンジと こんの 線、4つの ドア、前は 黒い 顔（2026-11-07 ゆかりさんの 図で 描き直し。最高速度は 公式では 未確認）
 {id:'annei',name:'らくラクやまと',reading:'683けい あんねい',kind:'とっきゅう',cars:3,front:'round',cabLen:1.9,body:'#c9a54a',roof:'#a9a49a',win:'#1d2329',skirt:'#4a4a4c',skirtFrom:.9,stripe:{t:.54,h:.035,c:'#9c2b3a'},wrap:'annei',doors:1,doorsAtEnds:true,doorColor:'#c39d45',panto:[1],motor:'vvvf',vmax:130}, // 683系 安寧：金色の 車体、先頭は 赤い すおういろから 金色へ ななめに かわる（上の ほうが うしろまで 赤い。さかいめに 明るい すじ）。顔の よこに 金色の まるい 紋。窓の 下に 赤い 細い 帯。顔は 高い 運転台の まるい 鼻（2026-11-14 下書き）
 {id:'227-1000',name:'227けい',reading:'1000ばんだい',kind:'ふつう',cars:2,front:'slant',body:'#cdd1d4',roof:'#9aa1a6',win:'#2d3539',stripe:[{t:.18,h:.34,c:'#1f7a57'},{t:.58,h:.02,c:'#1f7a57'}],doors:3,doorColor:'#bfc4c7',accent:'#1f7a57',panto:[0],motor:'vvvf',vmax:110}, // 227系1000番台：銀の 車体の 窓の 高さに 濃い 緑（窓と 窓の あいだが 緑）、その下に 細い 緑の 線。ドアは 銀で ふちの 色なし。2両（ゆかりさんの 模型の 写真、2026-11-14 下書き）
 {id:'415',name:'415けい',reading:'かんもん トンネルの でんしゃ',kind:'ふつう',cars:3,front:'flat',body:'#efe8d4',roof:'#9a9ea1',win:'#2f383d',stripe:[{t:.04,h:.03,c:'#1f4fa0'},{t:.6,h:.14,c:'#1f4fa0'}],doors:3,doorColor:'#e6dfca',panto:[1],motor:'old',vmax:100}, // 415系（2026-11-20）：クリーム白に 窓の下の 太い青い帯と 屋根のきわの 細い青い線。顔は 115系と同じ（貫通扉と 窓2つ）、ドアは片側3つ。関門トンネルを くぐる
 {id:'123',name:'123けい',reading:'1りょうの でんしゃ',kind:'ふつう',cars:1,bothCabs:true,front:'flat',body:'#f2b400',roof:'#9c8a55',win:'#343b40',doors:2,doorColor:'#e9ac00',panto:[0],motor:'old',vmax:100}, // 123系（2026-11-20）：黄色の 1両だけ。両はしが 運転台。帯なし、ドアは片側2つ
 {id:'9600',name:'9600がた',reading:'じょうききかんしゃ',kind:'かもつ',cars:5,steam:true,loco:true,plate:'59634',body:'#1c1f21',boxes:['#5a3b2b','#4d3427'],perWagon:1,vmax:85}, // 9600形 59634（2026-11-20）：黒い SLと 炭水車、白い へり。うしろは 茶色の 貨車
 {id:'ef10',name:'EF10がた',reading:'でんききかんしゃ',kind:'かもつ',cars:5,loco:true,mark:'deck',front:'flat',body:'#5a3a2c',roof:'#6b6d6e',win:'#1f272c',louver:'#4a3024',boxes:['#5a3b2b','#4d3427'],perWagon:1,panto:[0],motor:'loco',vmax:75}, // EF10形 35（2026-11-20）：こげ茶の 箱形、前に デッキ（手すりつきの台）、屋根の前に 大きな ライト。うしろは 茶色の 貨車
 {id:'103',name:'103けい',reading:'うぐいすいろ',kind:'ふつう',cars:3,front:'flat',body:'#8fc650',roof:'#8f9a92',win:'#343b40',doors:4,doorColor:'#86bd47',panto:[1],motor:'old',vmax:100}, // 103系（2026-11-28）：全身うぐいす色の 1色、帯なし。ドアは 片側4つ、両開き。前の 窓は 2つ
 {id:'e235',name:'E235けい',reading:'やまのてせん',kind:'ふつう',cars:3,front:'flat',body:'#c9ced1',roof:'#9aa1a5',win:'#22292d',bigWin:true,doors:4,doorColor:'#7cc242',mask:'#1d2226',chin:'#7cc242',panto:[1],motor:'vvvf',vmax:120}, // E235系（2026-11-28）：銀の 車体に 帯なし、ドアが 緑（いちばんの めじるし）。顔は 上が 黒い ガラス、下が 黄緑。ドアは 片側4つ
];
/* 広電の車両は、その線路ができたら TRAINS と cards.js に戻す（2026-09-27 にいったん図鑑から外した。500系は 2026-10-04 に山陽新幹線と いっしょに戻した） */
const WAITING_TRAINS=[
 {id:'apex',name:'グリーンムーバー エイペックス',reading:'ひろでん 5200がた',kind:'ろめんでんしゃ',cars:2,front:'slant',body:'#3d454a',skirt:'#eceeee',skirtFrom:.68,stripe:{t:.64,h:.04,c:'#9bd13a'},roof:'#eceeee',win:'#1b2024',bigWin:true,doors:2,doorColor:'#4a5358',accent:'#eceeee',panto:[0],track:'ひろでん'}
];
const STARTER='redwing',byId=Object.fromEntries(TRAINS.map(t=>[t.id,t]));
/* 線路ごとに走れる車両がちがう（2026-10-04）：新幹線の線路（路線の track）は新幹線の車両だけ、ほかの線路は在来線の車両だけ。新幹線は N700A から */
const STARTERS={'':STARTER,'しんかんせん':'n700a'},track=()=>trip.line.track||'',rideable=t=>t&&(t.track||'')===track()&&(!trip.line.freight||t.kind==='かもつ');   // 貨物駅への よりみち（2026-11-20、ROADMAP 17）は 貨物の でんしゃだけ

/* ---------- 車両の絵 ---------- */
function carShape(c,x,y,L,h,isFront,front){
  const r=h*.14;c.beginPath();c.moveTo(x+r*.6,y);
  if(isFront&&front==='nt'){c.lineTo(x+L-h*.18,y);c.quadraticCurveTo(x+L,y,x+L,y+h*.2);c.lineTo(x+L,y+h);}
  else if(isFront&&front==='slant'){c.lineTo(x+L-h*.26,y);c.quadraticCurveTo(x+L-h*.04,y+h*.02,x+L,y+h*.38);c.lineTo(x+L,y+h);}
  else if(isFront&&front==='round'){c.lineTo(x+L-h*.7,y);c.quadraticCurveTo(x+L,y,x+L,y+h*.7);c.lineTo(x+L,y+h);}
  else if(isFront&&front==='thunder'){c.lineTo(x+L-h*1.5,y);c.bezierCurveTo(x+L-h*.85,y+h*.02,x+L-h*.15,y+h*.4,x+L-h*.02,y+h*.7);c.quadraticCurveTo(x+L,y+h*.76,x+L-h*.03,y+h*.82);c.lineTo(x+L,y+h);} // 683系8000番台：ながく 下がる 鼻、先は まるく
  else if(isFront&&front==='kantsu'){c.lineTo(x+L-h*1.05,y);c.quadraticCurveTo(x+L-h*.85,y-h*.13,x+L-h*.65,y-h*.13);c.lineTo(x+L-h*.12,y-h*.13);c.quadraticCurveTo(x+L,y-h*.13,x+L,y+h*.02);c.lineTo(x+L,y+h);} // 683系4000番台：客室より 一だん 高い 運転台、まえは ほとんど まっすぐな 貫通型の 顔
  else if(isFront&&front==='nose'){c.lineTo(x+L-h*2.6,y);c.bezierCurveTo(x+L-h*.8,y+h*.02,x+L,y+h*.55,x+L,y+h);}
  else if(isFront&&front==='aero'){c.lineTo(x+L-h*2.3,y);c.bezierCurveTo(x+L-h*1.1,y,x+L-h*.25,y+h*.4,x+L,y+h*.86);c.lineTo(x+L,y+h);} // N700系：エアロ・ダブルウィング
  else if(isFront&&front==='duck'){c.lineTo(x+L-h*2.1,y);c.bezierCurveTo(x+L-h*1.3,y+h*.04,x+L-h*.75,y+h*.62,x+L-h*.15,y+h*.7);c.quadraticCurveTo(x+L,y+h*.73,x+L,y+h);} // 700系：カモノハシ
  else{c.lineTo(x+L-r*.6,y);c.quadraticCurveTo(x+L,y,x+L,y+r*.6);c.lineTo(x+L,y+h);}
  c.lineTo(x,y+h);c.lineTo(x,y+r*.6);c.quadraticCurveTo(x,y,x+r*.6,y);c.closePath();
}
function wheel(c,x,y,r,ang){
  c.fillStyle='#1d2224';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  c.strokeStyle='#6b7479';c.lineWidth=Math.max(1,r*.18);c.beginPath();
  for(let k=0;k<3;k++){const a=ang+k*Math.PI/3;c.moveTo(x-Math.cos(a)*r*.7,y-Math.sin(a)*r*.7);c.lineTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);}
  c.stroke();
}
function bogie(c,cx,yRail,h,ang){const w=h*.95,bh=h*.16;c.fillStyle='#3a4145';c.fillRect(cx-w/2,yRail-bh-h*.1,w,bh);wheel(c,cx-w*.3,yRail-h*.1,h*.1,ang);wheel(c,cx+w*.3,yRail-h*.1,h*.1,ang);}
function panto(c,x,roofY,h,wireY){
  c.strokeStyle='#2c3134';c.lineWidth=Math.max(1.5,h*.025);
  c.fillStyle='#4c5357';c.fillRect(x-h*.28,roofY-h*.05,h*.56,h*.05);
  const top=wireY??roofY-h*.42,fold=1-Math.max(0,Math.min(1,(roofY-top)/(h*.42))); // たたむほど ひじが 横に はりだして「く」の字に
  c.beginPath();c.moveTo(x-h*.2,roofY-h*.05);c.lineTo(x+h*(.12+.22*fold),(roofY+top)/2);c.lineTo(x-h*(.05+.12*fold),top+2);c.stroke();
  c.beginPath();c.moveTo(x-h*.3,top+2);c.lineTo(x+h*.2,top+2);c.lineWidth=Math.max(2,h*.04);c.stroke();
}
/* NT3000形の「川面」：車体の まんなかに、少し明るい 波の 帯 */
function river(c,x,y,w,h,t){
  c.fillStyle=t.tint;c.beginPath();c.moveTo(x,y+h*.6);
  for(let k=0;k<=24;k++)c.lineTo(x+w*k/24,y+h*(.6+Math.sin(k*.9)*.03));
  for(let k=24;k>=0;k--)c.lineTo(x+w*k/24,y+h*(.84+Math.sin(k*.9+1.3)*.03));
  c.closePath();c.fill();
  c.strokeStyle='#ffffff99';c.lineWidth=Math.max(1,h*.018);
  for(const [yy,ph] of [[.67,0],[.76,1.7]]){c.beginPath();for(let k=0;k<=30;k++){const px=x+w*k/30,py=y+h*(yy+Math.sin(k*1.1+ph)*.02);k?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
}
/* ラッピングの 模様。w は 顔を のぞいた 横の 長さ */
const WRAP={
  annei(c,i,x,y,w,h,isFront){ // 683系 安寧（2026-11-14）：先頭の 車両は 顔の ほうが 赤い すおういろ、ななめに 金色へ。顔の よこに 金色の まるい 紋
    if(!isFront)return;const a=x+w-h*1.9,g=c.createLinearGradient(a,0,a+h*1.1,0);g.addColorStop(0,'#c9a54a');g.addColorStop(1,'#8e1b2c');c.fillStyle=g;c.beginPath();c.moveTo(a+h*.9,y+h);c.lineTo(a,y);c.lineTo(x+w+h*3,y);c.lineTo(x+w+h*3,y+h);c.closePath();c.fill();c.strokeStyle='#f0d9cf99';c.lineWidth=h*.12;c.beginPath();c.moveTo(a+h*1.15,y+h);c.lineTo(a+h*.25,y);c.stroke();
    c.fillStyle='#d8b65a';c.beginPath();c.arc(x+w+h*.05,y+h*.62,h*.13,0,Math.PI*2);c.fill();c.strokeStyle='#8e1b2c';c.lineWidth=Math.max(1,h*.025);c.beginPath();c.arc(x+w+h*.05,y+h*.62,h*.08,0,Math.PI*2);c.stroke();
  },
  torokko(c,i,x,y,w,h,isFront){ // 瀬戸大橋アンパンマントロッコ：先頭の 前の はしに 大きな 虹、車体に 白い くも（アンパンマンたちの 絵は かかない、2026-10-18）
    if(isFront){const cx=x+w+h*.75,cy=y+h*1.1;['#e8423a','#f39a2b','#f6d43a','#5cb848','#3b8fd8','#7a5ab8'].forEach((col,k)=>{c.strokeStyle=col;c.lineWidth=h*.07;c.beginPath();c.arc(cx,cy,h*(1.05-k*.07),Math.PI,Math.PI*1.5);c.stroke();});}
    c.fillStyle='#ffffffcc';for(const [u,v] of [[.2,.8],[.45,.86],[.7,.8]]){const px=x+w*u,py=y+h*v;c.beginPath();c.arc(px,py,h*.05,0,Math.PI*2);c.arc(px+h*.06,py-h*.03,h*.06,0,Math.PI*2);c.arc(px+h*.13,py,h*.045,0,Math.PI*2);c.fill();}
  },
  kuma(c,i,x,y,w,h){ // くまモンアドベンチャー号（800系 U006）：1両目は 鼻の うしろから 緑に 赤い まるい ほっぺと 白い まるい 目、2両目は 黒に 赤と 緑の 帯、3両目は ふつうの 800系（ゆかりさんが見せてくれた写真、2026-10-13。くまモンの 絵は かかない）
    if(i===0){c.fillStyle='#5d6a2c';c.fillRect(x,y,w,h);c.fillStyle='#202326';c.beginPath();c.ellipse(x+w*.7,y+h*.18,w*.24,h*.42,0,0,Math.PI*2);c.fill();
      c.fillStyle='#d8262c';c.beginPath();c.arc(x+w*.86,y+h*.8,h*.36,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(x+w*.06,y);c.lineTo(x+w*.13,y);c.lineTo(x+w*.07,y+h);c.lineTo(x,y+h);c.lineTo(x,y+h*.6);c.closePath();c.fill();
      c.fillStyle='#f5f5f2';c.beginPath();c.arc(x+w*.6,y+h*.3,h*.17,0,Math.PI*2);c.fill();c.fillStyle='#202326';c.beginPath();c.arc(x+w*.62,y+h*.32,h*.07,0,Math.PI*2);c.fill();}
    else if(i===1){c.fillStyle='#202326';c.fillRect(x,y,w,h);c.fillStyle='#d8262c';c.fillRect(x,y+h*.62,w,h*.12);c.fillStyle='#7f9a35';c.fillRect(x,y+h*.57,w,h*.035);c.fillRect(x,y+h*.76,w,h*.035);
      c.fillStyle='#f5f5f2';c.beginPath();c.arc(x+w*.45,y+h*.02,h*.26,0,Math.PI);c.fill();}
  },
  dencha(c,i,x,y,w,h){ // DENCHA：白い 車体の すそに 青い 四角の ならび、青い ひしがたの しるし
    c.fillStyle='#2b6cc4';for(let k=0;k*h*.07<w;k+=2)c.fillRect(x+k*h*.07,y+h*.86,h*.05,h*.05);
    const dx=x+w*.5,dy=y+h*.68,r=h*.1;c.beginPath();c.moveTo(dx,dy-r);c.lineTo(dx+r,dy);c.lineTo(dx,dy+r);c.lineTo(dx-r,dy);c.closePath();c.fill();
    c.fillStyle='#ffffff';c.fillRect(dx-r*.35,dy-r*.12,r*.7,r*.24);
  },
  malle(c,i,x,y,w,h){ // La Malle de Bois：白い 車体に、まどを かばんのように かこむ 黒い 太い 線と、ふだのような 黒い わく
    c.fillStyle='#1b1f22';c.fillRect(x,y+h*.14,w,h*.05);c.fillRect(x,y+h*.52,w,h*.05);
    c.strokeStyle='#1b1f22';c.lineWidth=h*.025;for(const k of [.12,.58])c.strokeRect(x+w*k,y+h*.64,w*.28,h*.13);
  },
  carp(c,i,x,y,w,h){ // 赤い 車体に ほのおと 野球の ボール（ロゴや 選手の 絵は 描かない）
    c.fillStyle='#c8202a';c.fillRect(x,y+h*.1,w,h*.86);
    for(let k=0;k<4;k++){const fx=x+w*(.12+k*.24),fy=y+h*.55,g=c.createLinearGradient(fx,fy+h*.3,fx,fy-h*.4);g.addColorStop(0,'#ffcf3a');g.addColorStop(1,'#ff6a1a00');c.fillStyle=g;
      c.beginPath();c.moveTo(fx-h*.25,fy+h*.4);c.quadraticCurveTo(fx-h*.3,fy-h*.1,fx,fy-h*.45);c.quadraticCurveTo(fx+h*.05,fy,fx+h*.25,fy-h*.2);c.quadraticCurveTo(fx+h*.3,fy+h*.2,fx+h*.2,fy+h*.4);c.fill();}
    for(const k of [.3,.72]){const bx=x+w*k,by=y+h*.72;c.fillStyle='#fff';c.beginPath();c.arc(bx,by,h*.1,0,Math.PI*2);c.fill();c.strokeStyle='#d4262d';c.lineWidth=1;
      c.beginPath();c.arc(bx-h*.13,by,h*.1,-.7,.7);c.stroke();c.beginPath();c.arc(bx+h*.13,by,h*.1,Math.PI-.7,Math.PI+.7);c.stroke();}
  },
  greenmover(c,i,x,y,w,h,isFront){ // 白と 緑の 車体に オレンジの 縦の 帯
    c.fillStyle='#1d8a78';c.fillRect(x,y+h*.14,w,h*.62);c.fillStyle='#f39a26';c.fillRect(x+h*.08,y+h*.14,h*.1,h*.62);if(!isFront)c.fillRect(x+w-h*.18,y+h*.14,h*.1,h*.62);
    c.fillStyle='#ffffffcc';c.fillRect(x,y+h*.76,w,h*.02);
  },
  rose(c,i,x,y,w,h){ // バラと 花びら
    const flower=(fx,fy,r,col)=>{for(let k=0;k<3;k++){c.fillStyle=k%2?'#f6a0b8':col;c.beginPath();c.arc(fx,fy,r*(1-k*.3),0,Math.PI*2);c.fill();}c.fillStyle='#4f9a4a';c.beginPath();c.ellipse(fx-r*1.1,fy+r*.6,r*.55,r*.25,-.4,0,Math.PI*2);c.fill();};
    [[.18,.7,.2,'#e0457b'],[.5,.62,.26,'#d23a6a'],[.8,.72,.18,'#f07a3a'],[.35,.35,.12,'#e0457b'],[.66,.3,.1,'#f07a3a']].forEach(([a,b,r,col])=>flower(x+w*((a+i*.091)%1),y+h*b,h*r,col));
    c.fillStyle='#f7a3b0';for(let k=0;k<8;k++){c.beginPath();c.ellipse(x+w*((k*.137+i*.21)%1),y+h*(.25+(k*.29)%.6),h*.05,h*.025,k,0,Math.PI*2);c.fill();}
  },
  // 錦川鉄道 NT3000形 (2026-09-30): the 「川面」 band every car has, and each car's pictures made simple (t.tint is the lighter body color)
  seseragi(c,i,x,y,w,h,f,t){ // あゆと 葉っぱ
    river(c,x,y,w,h,t);
    const fish=(fx,fy,s,dir)=>{c.save();c.translate(fx,fy);c.scale(dir,1);c.fillStyle='#d9e7c9';c.beginPath();c.ellipse(0,0,h*.16*s,h*.05*s,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-h*.14*s,0);c.lineTo(-h*.24*s,-h*.05*s);c.lineTo(-h*.24*s,h*.05*s);c.closePath();c.fill();c.fillStyle='#5b6b4a';c.fillRect(-h*.06*s,-h*.045*s,h*.12*s,h*.012*s);c.fillStyle='#1d2427';c.beginPath();c.arc(h*.1*s,-h*.01*s,h*.012*s,0,Math.PI*2);c.fill();c.restore();};
    fish(x+w*.2,y+h*.72,1,1);fish(x+w*.55,y+h*.8,.8,-1);fish(x+w*.82,y+h*.7,1,1);
    const leaf=(lx,ly,r,a)=>{c.save();c.translate(lx,ly);c.rotate(a);c.fillStyle='#f0d64a';for(let k=0;k<5;k++){c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(0,-r*.6,r*.22,r*.6,0,0,Math.PI*2);c.fill();}c.restore();};
    leaf(x+w*.1,y+h*.3,h*.1,.3);leaf(x+w*.42,y+h*.52,h*.08,1);leaf(x+w*.9,y+h*.35,h*.09,-.4);
  },
  hidamari(c,i,x,y,w,h,f,t){ // 白い さくら
    river(c,x,y,w,h,t);
    const flower=(fx,fy,r)=>{c.fillStyle='#fff6fa';for(let k=0;k<5;k++){const a=k*Math.PI*2/5-Math.PI/2;c.beginPath();c.ellipse(fx+Math.cos(a)*r*.55,fy+Math.sin(a)*r*.55,r*.42,r*.3,a,0,Math.PI*2);c.fill();}c.fillStyle='#f3c63c';c.beginPath();c.arc(fx,fy,r*.16,0,Math.PI*2);c.fill();};
    [[.14,.62,.2],[.45,.7,.24],[.78,.6,.22],[.3,.35,.12],[.63,.32,.1]].forEach(([a,b,r])=>flower(x+w*a,y+h*b,h*r));
    c.fillStyle='#ffffffcc';for(let k=0;k<9;k++){c.beginPath();c.ellipse(x+w*((k*.113+.05)%1),y+h*(.28+(k*.37)%.55),h*.035,h*.018,k,0,Math.PI*2);c.fill();}
  },
  komorebi(c,i,x,y,w,h,f,t){ // はっぱと カワセミ
    river(c,x,y,w,h,t);
    const leaf=(lx,ly,r,a)=>{c.save();c.translate(lx,ly);c.rotate(a);c.fillStyle='#3f8f3a';c.beginPath();c.ellipse(0,0,r,r*.42,0,0,Math.PI*2);c.fill();c.strokeStyle='#2c6d2a';c.lineWidth=Math.max(1,r*.08);c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();c.restore();};
    [[.1,.4,.1,.5],[.18,.62,.12,-.4],[.5,.38,.09,.9],[.62,.6,.11,.2],[.88,.45,.1,-.7],[.93,.7,.08,.4]].forEach(([a,b,r,g])=>leaf(x+w*a,y+h*b,h*r,g));
    const bx=x+w*.33,by=y+h*.62,s=h*.14;
    c.fillStyle='#e9893a';c.beginPath();c.ellipse(bx,by+s*.25,s*.7,s*.55,0,0,Math.PI*2);c.fill();
    c.fillStyle='#2f7fd0';c.beginPath();c.ellipse(bx-s*.1,by-s*.1,s*.75,s*.5,-.2,0,Math.PI*2);c.fill();c.beginPath();c.arc(bx+s*.55,by-s*.45,s*.42,0,Math.PI*2);c.fill();
    c.fillStyle='#1d2427';c.beginPath();c.moveTo(bx+s*.9,by-s*.5);c.lineTo(bx+s*1.7,by-s*.35);c.lineTo(bx+s*.9,by-s*.3);c.closePath();c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(bx+s*.62,by-s*.52,s*.1,0,Math.PI*2);c.fill();c.fillStyle='#1d2427';c.beginPath();c.arc(bx+s*.64,by-s*.52,s*.05,0,Math.PI*2);c.fill();
    c.strokeStyle='#6b4a2a';c.lineWidth=Math.max(1,s*.12);c.beginPath();c.moveTo(bx-s*1.6,by+s*.85);c.lineTo(bx+s*1.4,by+s*.75);c.stroke();
  },
  kirameki(c,i,x,y,w,h,f,t){ // 草と ほたる
    river(c,x,y,w,h,t);
    c.strokeStyle='#3f8f3a';c.lineCap='round';
    for(let k=0;k<9;k++){const gx=x+w*(.06+k*.11),gy=y+h*.96;c.lineWidth=Math.max(1,h*.03);c.beginPath();c.moveTo(gx,gy);c.quadraticCurveTo(gx+h*(k%2?.2:-.15),gy-h*.35,gx+h*(k%2?.35:-.3),gy-h*(.55+(k%3)*.08));c.stroke();}
    c.lineCap='butt';
    for(const [a,b] of [[.16,.34],[.3,.5],[.52,.3],[.7,.46],[.86,.3],[.42,.62]]){const fx=x+w*a,fy=y+h*b,g=c.createRadialGradient(fx,fy,0,fx,fy,h*.1);g.addColorStop(0,'#fbffcfee');g.addColorStop(1,'#d6ff6a00');c.fillStyle=g;c.beginPath();c.arc(fx,fy,h*.1,0,Math.PI*2);c.fill();c.fillStyle='#2b2a22';c.beginPath();c.ellipse(fx-h*.02,fy,h*.025,h*.012,0,0,Math.PI*2);c.fill();}
  },
  hana(c,i,x,y,w,h){ // こげ茶の 車体に 金色の つる草と 花
    c.strokeStyle='#d4ad3c';c.fillStyle='#d4ad3c';c.lineWidth=Math.max(1,h*.025);
    for(let k=0;k<3;k++){const bx=x+w*(.18+k*.3),by=y+h*.86;c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx-h*.2,by-h*.2,bx+h*.25,by-h*.3,bx+h*.05,by-h*.52);c.stroke();
      for(const [dx,dy,r] of [[.05,-.52,.07],[-.1,-.22,.05],[.16,-.34,.05]]){c.beginPath();c.arc(bx+h*dx,by+h*dy,h*r,0,Math.PI*2);c.fill();}}
  }
};
/* SLやまぐち号 (2026-10-02): C57形1号機。うしろから 炭水車・運転室・ボイラー。動輪3つ（白い ふち）と 前後の 小さい車輪、うごく ロッド、煙よけの 板、赤い 前の はり */
function steamLoco(c,x,yRail,h,L,o){
  const y=yRail-h*1.22,X=f=>x+L*f,blk='#1c1f21',edge='#3a4044',round=(a,b,w,hh,r)=>{c.beginPath();if(c.roundRect)c.roundRect(a,b,w,hh,r);else c.rect(a,b,w,hh);c.fill();}; // 古い Safari には roundRect がない
  c.fillStyle=blk;round(X(0),y+h*.26,L*.28,h*.66,h*.06); // 炭水車
  c.fillStyle='#2a2d2f';for(let k=0;k<4;k++){c.beginPath();c.arc(X(.04+k*.065),y+h*.27,h*.07,Math.PI,0);c.fill();}
  c.strokeStyle=edge;c.lineWidth=Math.max(1,h*.02);c.strokeRect(X(.02),y+h*.4,L*.24,h*.42);
  c.fillStyle=blk;c.fillRect(X(.29),y+h*.06,L*.16,h*.86);c.fillRect(X(.28),y,L*.18,h*.07); // 運転室と 屋根
  c.fillStyle='#e9dcb8';c.fillRect(X(.32),y+h*.16,L*.1,h*.26);c.fillStyle=blk;c.fillRect(X(.365),y+h*.16,L*.01,h*.26);
  c.fillStyle='#1d1d1d';c.fillRect(X(.315),y+h*.52,L*.11,h*.13);c.save();c.translate(X(.37),y+h*.59);if(c.getTransform().a<0)c.scale(-1,1);c.fillStyle='#d6b45a';c.font=`900 ${h*.1}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(o.plate||'C57 1',0,0);c.restore(); // 運転画面は 左右を ひっくりかえして 描くので、文字だけ もどす
  c.fillStyle=blk;round(X(.45),y+h*.28,L*.45,h*.52,h*.2); // ボイラー
  c.fillStyle=edge;c.fillRect(X(.46),y+h*.32,L*.42,h*.04);for(const f of [.55,.67,.79])c.fillRect(X(f),y+h*.29,L*.008,h*.5);
  c.fillStyle=blk;round(X(.58),y+h*.17,L*.06,h*.14,h*.05);round(X(.68),y+h*.15,L*.07,h*.16,h*.06); // ドーム
  c.fillRect(X(.835),y+h*.07,L*.05,h*.24);c.fillRect(X(.825),y+h*.05,L*.07,h*.04); // えんとつ
  c.fillStyle='#232628';c.fillRect(X(.86),y+h*.22,L*.09,h*.5);c.strokeStyle=edge;c.strokeRect(X(.86),y+h*.22,L*.09,h*.5); // 煙よけの 板
  c.fillStyle=blk;c.fillRect(X(.93),y+h*.3,L*.05,h*.5);
  c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.arc(X(.965),y+h*.22,h*.07,0,Math.PI*2);c.fill();c.fillStyle=blk;c.fillRect(X(.95),y+h*.26,L*.03,h*.05);
  c.fillStyle='#e6e6e2';c.fillRect(X(.45),y+h*.82,L*.53,h*.025); // 白い へり
  c.fillStyle='#b8312f';c.fillRect(X(.96),y+h*.8,L*.04,h*.2); // 赤い 前の はり
  c.fillStyle='#2b2f31';c.fillRect(X(.83),yRail-h*.5,L*.1,h*.2); // シリンダー
  const big=(cx,r)=>{c.fillStyle='#1d2224';c.beginPath();c.arc(cx,yRail-r,r,0,Math.PI*2);c.fill();c.strokeStyle='#eeeeea';c.lineWidth=Math.max(1.5,r*.12);c.beginPath();c.arc(cx,yRail-r,r*.92,0,Math.PI*2);c.stroke();
    c.strokeStyle='#6b7479';c.lineWidth=Math.max(1,r*.07);c.beginPath();for(let k=0;k<6;k++){const a=o.ang*.35+k*Math.PI/6;c.moveTo(cx-Math.cos(a)*r*.8,yRail-r-Math.sin(a)*r*.8);c.lineTo(cx+Math.cos(a)*r*.8,yRail-r+Math.sin(a)*r*.8);}c.stroke();c.fillStyle='#6b7479';c.beginPath();c.arc(cx,yRail-r,r*.18,0,Math.PI*2);c.fill();};
  const R=h*.29,drv=[.54,.66,.78].map(X);drv.forEach(cx=>big(cx,R));
  for(const f of [.07,.16,.24,.37,.44,.88,.95])wheel(c,X(f),yRail-h*.12,h*.12,o.ang);
  const a=o.ang*.35,pin=cx=>[cx+Math.cos(a)*R*.5,yRail-R+Math.sin(a)*R*.5];
  c.strokeStyle='#a9afb2';c.lineCap='round';c.lineWidth=Math.max(2,h*.05);c.beginPath();c.moveTo(...pin(drv[0]));c.lineTo(...pin(drv[2]));c.stroke(); // 連結棒
  c.lineWidth=Math.max(2,h*.06);c.beginPath();c.moveTo(...pin(drv[1]));c.lineTo(X(.87),yRail-h*.4);c.stroke();c.lineCap='butt'; // 主連棒
}
/* マリンライナー (2026-10-03): JR四国 5000系の 先頭は 2かいだて。上と 下に まどが ならび、下のほうに オレンジ・赤・むらさきの 帯。大きい 前の まどと こんの 帯 */
function doubleDecker(c,t,x,yRail,h,L,o){
  const H=h*1.5,y=yRail-h*.22-H,r=h*.14,shape=()=>{c.beginPath();c.moveTo(x+r,y);c.lineTo(x+L-h*1.2,y);c.quadraticCurveTo(x+L-h*.05,y+h*.04,x+L,y+H*.6);c.lineTo(x+L,y+H);c.lineTo(x,y+H);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();};
  c.save();shape();c.fillStyle=t.body;c.fill();c.clip();c.fillStyle=t.roof;c.fillRect(x,y,L,H*.05);
  const a=x+h*.3,b=x+L-h*1.7;c.fillStyle=t.win;c.fillRect(a,y+H*.12,b-a,H*.24);c.fillStyle='#ffffff22';c.fillRect(a,y+H*.12,b-a,H*.06); // 2かいの まど
  const n=5,gw=(b-a-h*.5)/n;for(let k=0;k<n;k++){c.fillStyle=t.win;c.fillRect(a+h*.5+k*gw+h*.04,y+H*.46,gw-h*.08,H*.17);} // 1かいの まど
  [['#f2a33a',.7],['#e23b52',.75],['#6a4fb3',.8]].forEach(([col,f])=>{c.fillStyle=col;c.fillRect(x,y+H*f,b-x,H*.035);}); // 3色の 帯
  const d=a+h*.05,dw=h*.3,open=o.door*dw*.5;c.fillStyle='#20282b';c.fillRect(d,y+H*.42,dw,H*.54);c.fillStyle=t.doorColor;c.fillRect(d-open,y+H*.42,dw/2,H*.54);c.fillRect(d+dw/2+open,y+H*.42,dw/2,H*.54);
  if(o.door>0){c.fillStyle='#ffe9a8';c.globalAlpha=.35*o.door;c.fillRect(d+dw/2-open,y+H*.42,open*2,H*.54);c.globalAlpha=1;}
  c.fillStyle='#22305a';c.fillRect(x+L-h*1.5,y+H*.56,h*1.5,H*.07);c.fillRect(x+L-h*1.5,y+H*.86,h*1.5,H*.05); // こんの 帯
  c.fillStyle=t.win;c.beginPath();c.moveTo(x+L-h*1.2,y+H*.1);c.quadraticCurveTo(x+L-h*.25,y+H*.12,x+L-h*.04,y+H*.52);c.lineTo(x+L-h*1.2,y+H*.52);c.closePath();c.fill(); // 前の 大きい まど
  c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.arc(x+L-h*.14,y+H*.72,h*.05,0,Math.PI*2);c.fill();
  c.restore();c.strokeStyle='#00000030';c.lineWidth=1.2;shape();c.stroke();
  c.fillStyle='#394044';c.fillRect(x+L*.3,y+H,L*.4,h*.1);c.fillStyle='#2b3134';c.beginPath();c.moveTo(x+L-h*.35,y+H);c.lineTo(x+L,y+H);c.lineTo(x+L-h*.05,yRail-h*.08);c.lineTo(x+L-h*.35,yRail-h*.08);c.fill();
  bogie(c,x+L*.17,yRail,h,o.ang);bogie(c,x+L*.83,yRail,h,o.ang);
}
/* 新幹線（2026-10-04 描き直し）：在来線より 長く 低い 車体、鼻の 長い 先頭、小さい 窓が 一列、片開きの ドア。front：aero＝N700系、duck＝700系（カモノハシ）、nose＝500系（とがった 長い 鼻） */
function shinCar(c,t,i,x,yRail,h,L,o){
  const isFront=i===0,bodyH=h*.9,y=yRail-h*1.1,nl=L*({aero:.4,duck:.38,nose:.5,zero:.2,supreme:.42,mini:.38}[t.front]||.4),P=(u,v)=>[x+L-u*nl,y+v*bodyH],r=bodyH*(t.front==='nose'?.42:.26);
  const shape=()=>{c.beginPath();c.moveTo(x+r,y);
    if(!isFront){c.lineTo(x+L-r,y);c.quadraticCurveTo(x+L,y,x+L,y+r);c.lineTo(x+L,y+bodyH);}
    else if(t.front==='duck'){c.lineTo(x+L-nl,y);c.bezierCurveTo(x+L-nl*.66,y,x+L-nl*.5,y+bodyH*.12,x+L-nl*.42,y+bodyH*.32);c.quadraticCurveTo(x+L-nl*.3,y+bodyH*.5,x+L-nl*.12,y+bodyH*.52);c.lineTo(x+L-bodyH*.3,y+bodyH*.53);c.bezierCurveTo(x+L-bodyH*.05,y+bodyH*.54,x+L,y+bodyH*.62,x+L,y+bodyH*.76);c.quadraticCurveTo(x+L,y+bodyH,x+L-bodyH*.4,y+bodyH);} // 700系：運転席の 下から 平たい くちばしが 前に のび、先は まるい
    else if(t.front==='nose'){c.lineTo(x+L-nl,y);c.bezierCurveTo(x+L-nl*.55,y+bodyH*.02,x+L-nl*.2,y+bodyH*.42,x+L-bodyH*.12,y+bodyH*.66);c.quadraticCurveTo(x+L,y+bodyH*.72,x+L-bodyH*.14,y+bodyH*.79);c.bezierCurveTo(x+L-nl*.3,y+bodyH*.92,x+L-nl*.5,y+bodyH,x+L-nl*.72,y+bodyH);} // 500系：とても 長い 鼻、先は 下から 3わりくらいの ところ
    else if(t.front==='supreme'){c.lineTo(...P(1,0));c.quadraticCurveTo(...P(.78,.06),...P(.49,.32));c.bezierCurveTo(...P(.3,.43),...P(.06,.58),...P(.005,.76));c.quadraticCurveTo(...P(-.006,.88),...P(.03,.93));c.quadraticCurveTo(...P(.045,1),...P(.12,1));} // N700S：ひくく 長い 鼻。先は 下の ほうで まるい（ゆかりさんが見せてくれた写真、2026-10-06）
    else if(t.front==='mini'){c.lineTo(x+L-nl,y);c.bezierCurveTo(x+L-nl*.55,y,x+L-nl*.22,y+bodyH*.3,x+L-bodyH*.22,y+bodyH*.52);c.bezierCurveTo(x+L-bodyH*.02,y+bodyH*.6,x+L+bodyH*.01,y+bodyH*.8,x+L-bodyH*.22,y+bodyH*.84);c.bezierCurveTo(x+L-nl*.3,y+bodyH*.92,x+L-nl*.5,y+bodyH,x+L-nl*.72,y+bodyH);} // E3系（East i）：なめらかに さがる 長めの 鼻、先は ひくい ところで まるい（ゆかりさんが見せてくれた写真、2026-10-20）
    else if(t.front==='zero'){c.lineTo(x+L-nl,y);c.bezierCurveTo(x+L-nl*.45,y,x+L-nl*.05,y+bodyH*.3,x+L-bodyH*.02,y+bodyH*.55);c.quadraticCurveTo(x+L+bodyH*.01,y+bodyH*.66,x+L-bodyH*.12,y+bodyH*.72);c.bezierCurveTo(x+L-nl*.3,y+bodyH*.9,x+L-nl*.5,y+bodyH,x+L-nl*.75,y+bodyH);} // 0系：まるく ふくらんだ 鼻（ゆかりさんが見せてくれた側面図、2026-10-06）
    else{c.lineTo(x+L-nl,y);c.bezierCurveTo(x+L-nl*.7,y,x+L-nl*.5,y+bodyH*.12,x+L-nl*.35,y+bodyH*.26);c.bezierCurveTo(x+L-nl*.18,y+bodyH*.42,x+L-bodyH*.15,y+bodyH*.5,x+L,y+bodyH*.66);c.quadraticCurveTo(x+L-bodyH*.02,y+bodyH*.95,x+L-bodyH*.7,y+bodyH);}
    c.lineTo(x,y+bodyH);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();};
  bogie(c,x+L*.14,yRail,h,o.ang);bogie(c,x+L*(isFront?.7:.86),yRail,h,o.ang);
  c.save();shape();c.fillStyle=t.body;c.fill();c.clip();
  if(isFront&&t.nose){c.fillStyle=t.nose;c.beginPath();c.moveTo(...P(.3,0));c.lineTo(...P(-.1,0));c.lineTo(...P(-.1,1.1));c.lineTo(...P(.2,1.1));c.quadraticCurveTo(...P(.33,.5),...P(.3,0));c.fill();} // くまモンの800系：鼻先が くろい（くまモンの おはな）
  const sl=isFront?L-nl*(t.front==='supreme'?.9:.98):L; // 帯は 鼻の 手前で おわる（鼻は 無地）
  if(t.front==='zero'){const [band,low]=t.stripe,bt=y+bodyH*band.t,bb=bt+bodyH*band.h;c.fillStyle=band.c;c.beginPath();c.moveTo(x,bt);c.lineTo(isFront?x+L-nl*1.05:x+L,bt);if(isFront)c.quadraticCurveTo(x+L-nl*.8,bt+(bb-bt)*.3,x+L-nl*.7,bb);else c.lineTo(x+L,bb);c.lineTo(x,bb);c.fill();c.fillRect(x,y+bodyH*low.t,L,bodyH*low.h);} // 0系：窓の 青い帯は 鼻の 手前で まるく おわり、下の 青い線は 鼻先まで
  else if(t.front==='supreme'){const [thick,thin,skirt]=t.stripe;c.fillStyle=skirt.c;c.fillRect(x,y+bodyH*skirt.t,L,bodyH*skirt.h);c.fillStyle=thick.c;c.beginPath();c.moveTo(x,y+bodyH*thick.t);c.lineTo(x+sl,y+bodyH*thick.t);c.lineTo(x+sl-bodyH*.12,y+bodyH*(thick.t+thick.h));c.lineTo(x,y+bodyH*(thick.t+thick.h));c.fill();c.fillRect(x,y+bodyH*thin.t,sl-bodyH*.2,bodyH*thin.h);} // N700S：太い帯の 前は ななめ、下の 灰色は 鼻先まで
  else for(const st of [].concat(t.stripe||[])){c.fillStyle=st.c;c.fillRect(x,y+bodyH*st.t,sl,bodyH*st.h);}
  if(t.wrap)WRAP[t.wrap](c,i,x,y,sl,bodyH,isFront,t);
  if(isFront&&t.front==='supreme'&&t.noseLine!==false){c.fillStyle=t.stripe[0].c;c.beginPath();c.moveTo(...P(.44,.605));c.quadraticCurveTo(...P(.66,.55),...P(.88,.52));c.quadraticCurveTo(...P(.97,.512),...P(1.03,.61));c.lineTo(...P(1.03,.66));c.lineTo(...P(.9,.66));c.lineTo(...P(.86,.575));c.quadraticCurveTo(...P(.66,.6),...P(.44,.605));c.closePath();c.fill();} // N700S：鼻の 青い線。前で とがり、うしろは 帯に しっかり つながる（とちゅうで 細く なりすぎない。2026-10-06 ゆかりさん）
  if(isFront&&t.face){const B=u=>{const v=1-u,a=v*v*v,b=3*v*v*u,d=3*v*u*u,e=u*u*u;return [a*(x+L-nl)+b*(x+L-nl*.55)+d*(x+L-nl*.22)+e*(x+L-bodyH*.22),a*y+b*y+d*(y+bodyH*.3)+e*(y+bodyH*.52)];},line=(u0,u1,dy)=>{c.beginPath();for(let k=0;k<=20;k++){const [px,py]=B(u0+(u1-u0)*k/20);k?c.lineTo(px,py+dy):c.moveTo(px,py+dy);}};c.strokeStyle=t.face;c.lineWidth=bodyH*.17;line(.42,1,0);c.quadraticCurveTo(x+L-bodyH*.05,y+bodyH*.57,x+L-bodyH*.02,y+bodyH*.66);c.stroke();c.strokeStyle='#ffffffd9';c.lineWidth=bodyH*.014;for(const dy of [.035,.055]){line(.84,1,bodyH*dy);c.stroke();}c.fillStyle=t.body;c.fillRect(x+L-nl-bodyH*1.5,y+bodyH*(t.stripe[0].t-.01),nl*.02+bodyH*1.5,bodyH*(t.stripe[0].h+.02));c.fillStyle=t.face;for(let k=0;k<3;k++)c.fillRect(x+L-nl-bodyH*(.62+k*.32),y+bodyH*.52,bodyH*.18,bodyH*.08);} // East i：鼻の 上の ふちに そって あかい 帯（先に 白い 線）。よこは ドアの うしろに あかい 四角が 3つ、その うしろから あかい 線
  if(isFront&&t.swoop){const st=t.stripe[1];c.strokeStyle=t.swoop;c.lineWidth=bodyH*st.h;c.beginPath();c.moveTo(x+sl-2,y+bodyH*(st.t+st.h/2));c.bezierCurveTo(...P(.75,st.t+st.h/2),...P(.45,.78),...P(.2,.68));c.stroke();} // 800系：すその 赤い線は 鼻で 上へ はねあがる（つばめの とぶ すじ。ゆかりさんが見せてくれた側面図、2026-10-13）
  if(isFront&&t.front==='nose'){c.fillStyle=t.roof;c.beginPath();c.moveTo(x+L-nl-2,y-2);c.lineTo(x+L+4,y-2);c.lineTo(x+L+4,y+bodyH*.74);c.quadraticCurveTo(x+L-nl*.3,y+bodyH*.52,x+L-nl-2,y+bodyH*.16);c.closePath();c.fill();} // 500系：屋根の 青が 鼻の 上がわを 鼻先まで ながれる
  c.fillStyle=t.roof;c.fillRect(x,y,sl,bodyH*.06);c.fillStyle='#00000018';c.fillRect(x,y+bodyH*.9,L,bodyH*.1);
  const dw=bodyH*.24,doors=[x+bodyH*.55,isFront?x+L-nl-bodyH*.3:x+L-bodyH*.55];
  const a=x+bodyH*.95,b=isFront?x+L-nl-bodyH*.65:x+L-bodyH*.95,ww=bodyH*.26,gap=bodyH*.15,n=Math.max(1,Math.floor((b-a+gap)/(ww+gap))),off=a+((b-a)-(n*ww+(n-1)*gap))/2;
  c.fillStyle=t.win;for(let k=0;k<n;k++){const wx=off+k*(ww+gap);c.beginPath();c.roundRect?c.roundRect(wx,y+bodyH*(t.winY||.3),ww,bodyH*(t.winH||.19),bodyH*.04):c.rect(wx,y+bodyH*(t.winY||.3),ww,bodyH*(t.winH||.19));c.fill();}
  for(const d of doors){c.fillStyle=t.doorColor;c.fillRect(d-dw/2,y+bodyH*.14,dw,bodyH*.76);c.strokeStyle='#0000002a';c.lineWidth=1;c.strokeRect(d-dw/2,y+bodyH*.14,dw,bodyH*.76);c.fillStyle=t.win;c.fillRect(d-dw*.25,y+bodyH*.24,dw*.5,bodyH*.2);
    if(o.door>0){c.fillStyle=`rgba(32,40,43,${.8*o.door})`;c.fillRect(d-dw/2,y+bodyH*.14,dw,bodyH*.76);c.fillStyle=`rgba(255,233,168,${.3*o.door})`;c.fillRect(d-dw/2,y+bodyH*.14,dw,bodyH*.76);}}
  if(isFront){c.fillStyle=t.win;c.beginPath();
    if(t.front==='duck'){c.moveTo(x+L-nl*.7,y+bodyH*.06);c.quadraticCurveTo(x+L-nl*.52,y+bodyH*.1,x+L-nl*.45,y+bodyH*.3);c.lineTo(x+L-nl*.5,y+bodyH*.4);c.quadraticCurveTo(x+L-nl*.62,y+bodyH*.36,x+L-nl*.74,y+bodyH*.3);c.closePath();}
    else if(t.front==='supreme'){c.moveTo(...P(.46,.43));c.quadraticCurveTo(...P(.55,.3),...P(.7,.27));c.quadraticCurveTo(...P(.73,.31),...P(.69,.34));c.quadraticCurveTo(...P(.6,.39),...P(.46,.43));c.closePath();c.fill();c.beginPath();for(const [u,w] of [[.96,.05]]){const [cx,cy]=P(u,.36);c.roundRect?c.roundRect(cx-bodyH*w/2,cy,bodyH*w,bodyH*.15,bodyH*.02):c.rect(cx-bodyH*w/2,cy,bodyH*w,bodyH*.15);}} // N700S：鼻の 上の 小さな まど と、運転席の よこの まど
    else if(t.front==='zero'){c.moveTo(x+L-nl*.95,y+bodyH*.05);c.quadraticCurveTo(x+L-nl*.62,y+bodyH*.08,x+L-nl*.5,y+bodyH*.19);c.lineTo(x+L-nl*.6,y+bodyH*.23);c.quadraticCurveTo(x+L-nl*.78,y+bodyH*.2,x+L-nl*.93,y+bodyH*.2);c.closePath();}
    else if(t.streak){c.moveTo(...P(.8,.03));c.quadraticCurveTo(...P(.52,.08),...P(.3,.3));c.quadraticCurveTo(...P(.2,.4),...P(.12,.47));c.quadraticCurveTo(...P(.24,.44),...P(.4,.33));c.quadraticCurveTo(...P(.6,.22),...P(.78,.2));c.closePath();} // 800系：運転席の まどから 鼻の 先へ ほそく のびる 黒い すじ（ライトも この中。ゆかりさんの側面図、2026-10-13）
    else if(t.front==='mini'){c.moveTo(...P(1.02,.03));c.lineTo(...P(.72,.05));c.quadraticCurveTo(...P(.62,.1),...P(.57,.17));c.lineTo(...P(.64,.24));c.quadraticCurveTo(...P(.82,.2),...P(1.02,.2));c.closePath();} // East i：鼻の 上に 細長い まど
    else if(t.front==='nose'){c.moveTo(x+L-nl*.66,y+bodyH*.13);c.quadraticCurveTo(x+L-nl*.5,y+bodyH*.15,x+L-nl*.4,y+bodyH*.27);c.quadraticCurveTo(x+L-nl*.52,y+bodyH*.28,x+L-nl*.66,y+bodyH*.22);c.closePath();}
    else{c.moveTo(x+L-nl*.66,y+bodyH*.05);c.quadraticCurveTo(x+L-nl*.5,y+bodyH*.1,x+L-nl*.36,y+bodyH*.26);c.lineTo(x+L-nl*.42,y+bodyH*.36);c.quadraticCurveTo(x+L-nl*.56,y+bodyH*.27,x+L-nl*.7,y+bodyH*.22);c.closePath();}
    c.fill();if(t.streak){const [sx,sy]=P(.24,.39);c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.ellipse(sx,sy,bodyH*.09,bodyH*.022,.55,0,Math.PI*2);c.fill();}else{const [lx,ly]={aero:[.32,.64],duck:[.42,.62],nose:[.35,.74],zero:[.2,.56],supreme:[.27,.76],mini:[.2,.6]}[t.front]||[.32,.64];c.fillStyle=t.front==='supreme'?(o.light?'#fff6c8':'#3a4248'):o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.ellipse(x+L-bodyH*lx,y+bodyH*ly,bodyH*(t.front==='supreme'?.09:.1),bodyH*(t.front==='supreme'?.022:.032),t.front==='supreme'?.2:.3,0,Math.PI*2);c.fill();}}
  c.restore();c.strokeStyle='#00000030';c.lineWidth=1.2;shape();c.stroke();
  if(isFront&&t.front==='zero'){c.fillStyle=t.stripe[1].c;c.beginPath();c.moveTo(x+L-nl*.95,y+bodyH*.9);c.lineTo(x+L-bodyH*.22,y+bodyH*.8);c.quadraticCurveTo(x+L-bodyH*.06,y+bodyH*.84,x+L-bodyH*.1,y+bodyH*1.04);c.lineTo(x+L-nl*.95,y+bodyH*1.04);c.fill();
    c.fillStyle='#3a4146';c.beginPath();c.arc(x+L-bodyH*.2,y+bodyH*.56,bodyH*.055,0,Math.PI*2);c.fill();c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.arc(x+L-bodyH*.2,y+bodyH*.56,bodyH*.035,0,Math.PI*2);c.fill();} // 0系：鼻の 下の 青い スカートと、まるい ライト
  if(t.panto&&t.panto.includes(i)){c.fillStyle='#b9c0c5';c.beginPath();c.roundRect?c.roundRect(x+L*.5-bodyH*.5,y-bodyH*.06,bodyH,bodyH*.08,bodyH*.04):c.rect(x+L*.5-bodyH*.5,y-bodyH*.06,bodyH,bodyH*.08);c.fill();panto(c,x+L*.5,y-bodyH*.04,h*.9,o.wireY);}
}
function drawCar(c,t,i,x,yRail,h,L,o){
  if(t.bothCabs&&!o.half){drawCar(c,t,i,x,yRail,h,L,{...o,half:1});c.save();c.beginPath();c.rect(x-h,-1e4,L/2+h,2e4);c.clip();c.translate(2*x+L,0);c.scale(-1,1);drawCar(c,t,i,x,yRail,h,L,{...o,half:1,light:false});c.restore();return;} // 1両で 両はしが 運転台（123系、2026-11-20）：うしろの 半分に、左右を かえした 顔を 描く
  if(t.track)return shinCar(c,t,i,x,yRail,h,L,o);
  if(t.steam&&i===0)return steamLoco(c,x,yRail,h,L,t.plate?{...o,plate:t.plate}:o); // ナンバーは 設定で（9600形は 59634、2026-11-20）
  if(t.dd&&i===0)return doubleDecker(c,t,x,yRail,h,L,o);
  const isFront=i===0,y=yRail-h*1.22,bodyH=h,isLoco=t.loco&&i===0,isWagon=t.loco&&i>0;
  if(isLoco&&t.mark==='srcargo'&&!o.cabOnly){ // スーパーレールカーゴ：電車なので、先頭の 車両は 前から 運転台・低い 荷台に 大きい コンテナ 1つ・うしろの 機器室（2026-10-30 ゆかりさんが 見せてくれた 横からの 図に 合わせて 描き直し）
    const cab=L*(t.cabFrac||.42),box=L*.2,deckY=yRail-h*.26,c0=x+box+h*.06,c1=x+L-cab-h*.06,top=y+h*.08;
    c.fillStyle='#6d5a44';c.fillRect(x+box,deckY,L-cab-box,h*.16);c.fillStyle='#3a3026';for(let k=0;k<5;k++){c.beginPath();c.ellipse(c0+(c1-c0)*(k+.5)/5,deckY+h*.08,h*.09,h*.035,0,0,Math.PI*2);c.fill();} // 荷台の 穴
    c.fillStyle='#c9cfd4';c.fillRect(c0,top,c1-c0,deckY-top);const cw=c1-c0,bx=c0+cw*.42,bulge=cw*.13,arcAt=(dx,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(bx+dx,top);c.quadraticCurveTo(bx+dx-bulge,(top+deckY)/2,bx+dx,deckY);c.stroke();};
    c.save();c.beginPath();c.rect(c0,top,cw,deckY-top);c.clip();c.fillStyle='#2e5fa9';c.beginPath();c.moveTo(c0,top);c.lineTo(bx,top);c.quadraticCurveTo(bx-bulge,(top+deckY)/2,bx,deckY);c.lineTo(c0,deckY);c.closePath();c.fill(); // 31フィートの コンテナ：銀と 青の さかいめは 弓なり（絵は 左右を 返して 描くので、青は うしろがわ）
    arcAt(cw*.11,'#ffffffcc',Math.max(1,h*.02));arcAt(cw*.07,'#ffffff',h*.06);arcAt(cw*.025,'#2e5fa9',h*.05);arcAt(-cw*.02,'#ffffff',h*.05);c.restore(); // 白と 青の 弓の 模様（図の「)))」）
    c.strokeStyle='#0002';c.lineWidth=1;for(let k=1;k<10;k++){const lx=c0+(c1-c0)*k/10;c.beginPath();c.moveTo(lx,top+h*.03);c.lineTo(lx,deckY-h*.03);c.stroke();}c.strokeStyle='#8e979d';c.lineWidth=1.5;c.strokeRect(c0,top,c1-c0,deckY-top);
    const by=y+h*.06,bh=y+h-by;c.fillStyle='#2b4fa3';c.fillRect(x+2,by,box-2,bh);c.fillStyle=t.body;c.beginPath();c.moveTo(x+2,by);c.lineTo(x+box,by);c.lineTo(x+box,by+bh*.18);c.quadraticCurveTo(x+box*.5,by+bh*.42,x+2,by+bh*.3);c.closePath();c.fill(); // うしろの 機器室：こい 青に 水色の 波
    c.fillStyle='#8f989e';c.fillRect(x+box*.2,by-h*.06,box*.45,h*.06);c.fillStyle='#24345f';c.fillRect(x+box*.45,by+bh*.45,box*.38,bh*.32);c.strokeStyle='#ffffff40';for(let k=1;k<4;k++){c.beginPath();c.moveTo(x+box*.45,by+bh*(.45+k*.08));c.lineTo(x+box*.83,by+bh*(.45+k*.08));c.stroke();}c.fillStyle='#dfe9f0';c.fillRect(x+box*.15,by+bh*.28,box*.12,bh*.2); // 網の 窓は コンテナがわ、小さい 窓は うしろがわ
    c.strokeStyle='#00000030';c.lineWidth=1.2;c.strokeRect(x+2,by,box-2,bh);c.fillStyle='#394044';c.fillRect(x+2,y+h,box-2,h*.08);
    bogie(c,x+box*.5,yRail,h,o.ang);return drawCar(c,t,i,x+L-cab,yRail,h,cab,{...o,cabOnly:true});
  }
  if(isWagon){ // コンテナ車
    const deckY=yRail-h*.36,cols=t.boxes||['#b8343f','#3d74b5','#5a9a57','#c58a2a','#b8343f','#7c8c96'],per=t.perWagon||3,cw=(L-h*.4)/per;
    c.fillStyle='#4a4f52';c.fillRect(x+2,deckY,L-4,h*.1);
    for(let k=0;k<per;k++){const cx=x+h*.2+k*cw;c.fillStyle=cols[(i*per+k)%cols.length];c.fillRect(cx+2,deckY-h*.62,cw-4,h*.62);
      c.strokeStyle='#0002';c.lineWidth=1;for(let s=1;s<6;s++){c.beginPath();c.moveTo(cx+2+s*(cw-4)/6,deckY-h*.6);c.lineTo(cx+2+s*(cw-4)/6,deckY-h*.02);c.stroke();}}
    bogie(c,x+L*.17,yRail,h*.85,o.ang);bogie(c,x+L*.83,yRail,h*.85,o.ang);return;
  }
  c.save();carShape(c,x,y,L,bodyH,isFront,t.front);c.fillStyle=t.body;c.fill();c.clip();
  if(t.skirt){c.fillStyle=t.skirt;c.fillRect(x,y+bodyH*t.skirtFrom,L,bodyH);}
  for(const st of [].concat(t.stripe||[])){c.fillStyle=st.c;c.fillRect(x,y+bodyH*st.t,L,bodyH*st.h);}
  if(t.wrap)WRAP[t.wrap](c,i,x,y,isFront?L-bodyH*.75:L,bodyH,isFront,t);
  if(t.front==='nt'){c.fillStyle='#b9bec1';c.fillRect(x,y+bodyH*.93,L,bodyH*.07);} // NT3000形の グレーの 床下
  c.fillStyle=t.roof;c.fillRect(x,y,L,bodyH*.07);
  const doors=[],dw=bodyH*.3;
  if(!isLoco&&t.doors){
    if(t.doorsAtEnds){const inset=bodyH*(t.doorInset||.55);if(!(isFront&&t.noRearDoor))doors.push(x+inset);if(t.doors>1||!isFront)doors.push(x+L-inset-(isFront?bodyH*(t.doorBack||.5):0));} // doorBack：先頭の 車両の ドアを 運転台から はなす（Aシート、2026-11-07）
    else for(let k=0;k<t.doors;k++)doors.push(x+L*(k+.5)/t.doors-(isFront?bodyH*.12:0));
  }
  const wy=y+bodyH*(t.tallWin?.16:.2),wh=bodyH*(t.bigWin||t.tallWin?.36:.3);
  if(isLoco){if(t.mark!=='srcargo')for(let k=0;k<7;k++){c.fillStyle=t.louver||'#24476f';c.fillRect(x+L*.25+k*L*.065,y+bodyH*.22,L*.035,bodyH*.26);}}
  else{
    const edges=[x+bodyH*.3,...doors.flatMap(d=>[d-dw/2-bodyH*.12,d+dw/2+bodyH*.12]),x+L-(isFront?bodyH*(t.cabLen||.7):bodyH*.3)].sort((a,b)=>a-b);
    for(let k=0;k+1<edges.length;k+=2){const a=edges[k],b=edges[k+1];if(b-a<bodyH*.3)continue;
      const n=Math.max(1,Math.round((b-a)/(bodyH*(t.winPitch||(t.bigWin?.9:.62))))),gw=(b-a)/n,ww=t.winW?bodyH*t.winW:gw-bodyH*.08; // winPitch・winW：小さい 窓が 間を あけて ならぶ（885系、2026-12-19）
      for(let j=0;j<n;j++){c.fillStyle=t.win;c.fillRect(a+j*gw+(gw-ww)/2,wy,ww,wh);c.fillStyle='#ffffff22';c.fillRect(a+j*gw+(gw-ww)/2,wy,ww,wh*.25);}}
  }
  if(isFront&&t.cabBand){const [c0,c1]=t.cabBand.at;c.fillStyle=t.cabBand.c;c.fillRect(x+L-bodyH*c0,wy-bodyH*.04,bodyH*(c0-c1),wh+bodyH*.08);} // 885系：運転台の うしろの 窓の まわりが 黒い（2026-12-19）
  if(t.open&&t.open.includes(i)){c.strokeStyle='#e9eef2';c.lineWidth=Math.max(1.5,bodyH*.03);for(const k of [.45,.78]){c.beginPath();c.moveTo(x+bodyH*.3,wy+wh*k);c.lineTo(x+L-(isFront?bodyH*.7:bodyH*.3),wy+wh*k);c.stroke();}} // トロッコ：まどの ない 車両の 手すり
  for(const d of doors){
    if(t.sidePanel){c.fillStyle=t.sidePanel;for(const f of [-1,1])c.fillRect(f<0?d-dw/2-bodyH*.36:d+dw/2+bodyH*.06,y+bodyH*.18,bodyH*.3,bodyH*.4);} // 323系：ドアの 両横の オレンジの 四角
    if(t.frame){c.fillStyle=t.frame;c.fillRect(d-dw/2-bodyH*.07,y+bodyH*.08,dw+bodyH*.14,bodyH*.9);}
    const open=o.door*dw*.5;
    c.fillStyle='#20282b';c.fillRect(d-dw/2,y+bodyH*.12,dw,bodyH*.84);
    c.fillStyle=t.doorColor;c.fillRect(d-dw/2-open,y+bodyH*.12,dw/2,bodyH*.84);c.fillRect(d+open,y+bodyH*.12,dw/2,bodyH*.84);
    c.fillStyle=t.win;c.fillRect(d-dw/2-open+bodyH*.04,y+bodyH*.22,dw/2-bodyH*.07,bodyH*.26);c.fillRect(d+open+bodyH*.03,y+bodyH*.22,dw/2-bodyH*.07,bodyH*.26);
    if(t.doorFoot){c.fillStyle=t.doorFoot;for(const f of [-1,1])c.fillRect(f<0?d-dw/2-bodyH*.07:d+dw/2,y+bodyH*.86,bodyH*.07,bodyH*.07);} // 223系：ドアの 下の はしの 黄色い 印
    if(t.doorLine){c.fillStyle=t.doorLine;c.fillRect(d-open-bodyH*.035,y+bodyH*.12,bodyH*.035,bodyH*.84);c.fillRect(d+open,y+bodyH*.12,bodyH*.035,bodyH*.84);} // 323系：ドアの まんなかの 黄色い 線
    if(o.door>0){c.fillStyle='#ffe9a8';c.globalAlpha=.35*o.door;c.fillRect(d-open,y+bodyH*.12,open*2,bodyH*.84);c.globalAlpha=1;}
  }
  if(t.hakuto)for(const e of isFront?[0]:[0,1]){const bx=e?x+L-bodyH*.32:x,rx=e?x+L-bodyH*.62:x+bodyH*.32;c.fillStyle='#2346a8';c.fillRect(bx,y+bodyH*.07,bodyH*.32,bodyH*.51);c.fillStyle='#e8333a';c.fillRect(rx,y+bodyH*.18,bodyH*.3,bodyH*.4);} // スーパーはくと：車両の はしの 青と 赤の 四角（中間車は 両はし、2026-11-07 ゆかりさんの 模型の 写真）
  if(t.mosaic&&isFront){const a=x+L-bodyH*(t.cabLen-.08),sq=bodyH*.13,g=bodyH*.045;c.fillStyle=t.mosaic;for(let r=0;r<3;r++)for(let q=2;q<6;q++)c.fillRect(a+q*(sq+g),y+bodyH*(.17+r*.12),sq,bodyH*.1);for(let r=0;r<6;r++)c.fillRect(a,y+bodyH*(.17+r*.06),(sq+g)*2-g,bodyH*.03);} // はるか：先頭の 車両の 横線と 青い 四角の もよう
  if(t.emblem){const ex=x+L*.5,ey=y+bodyH*.72;c.fillStyle='#c9a24a';c.beginPath();c.arc(ex,ey,bodyH*.12,0,Math.PI*2);c.fill();c.strokeStyle='#1f3a70';c.lineWidth=bodyH*.02;c.stroke();}
  if(isLoco&&t.mark==='thunder'){ // レッドサンダーの印：赤い いなずま
    const ex=x+L*.55,ey=y+bodyH*.36,r=bodyH*.16;c.fillStyle='#d4262d';c.beginPath();c.moveTo(ex+r*.3,ey-r);c.lineTo(ex-r*.5,ey+r*.1);c.lineTo(ex,ey+r*.1);c.lineTo(ex-r*.3,ey+r);c.lineTo(ex+r*.5,ey-r*.15);c.lineTo(ex,ey-r*.15);c.closePath();c.fill();
  }
  else if(isLoco&&t.mark==='srcargo'){ // スーパーレールカーゴ：水色と こい 青の あいだの 白い 波の 線と、横の 小さい 窓
    c.strokeStyle='#ffffff';c.lineWidth=Math.max(1.5,bodyH*.03);c.beginPath();c.moveTo(x,y+bodyH*.66);c.bezierCurveTo(x+L*.3,y+bodyH*.5,x+L*.6,y+bodyH*.72,x+L,y+bodyH*.52);c.stroke();
    c.fillStyle=t.win;c.fillRect(x+L*.3,y+bodyH*.22,bodyH*.22,bodyH*.18);
  }
  else if(isLoco&&t.mark==='deck'){} // EF10形：デッキと ライトは 車体の 外なので、下（クリップの あと）で 描く
  else if(isLoco){ // ももたろうの印
    const ex=x+L*.55,ey=y+bodyH*.36;c.fillStyle='#f6a7b0';c.beginPath();c.arc(ex,ey,bodyH*.13,0,Math.PI*2);c.fill();
    c.fillStyle='#5aa84a';c.beginPath();c.ellipse(ex-bodyH*.08,ey+bodyH*.1,bodyH*.07,bodyH*.035,-.5,0,Math.PI*2);c.fill();
    c.strokeStyle='#ffffff99';c.lineWidth=2;for(let k=0;k<5;k++){c.beginPath();c.moveTo(x+L*.12+k*6,y+bodyH*.62);c.lineTo(x+L*.12+k*6,y+bodyH*.78);c.stroke();}
  }
  if(isFront){
    if(t.front==='nt'){ // NT3000形：角まで回りこむ 大きい 前面窓、運転席の 窓、まんなかの 扉の へり、低い ライト
      c.fillStyle=t.win;c.fillRect(x+L-bodyH*.58,y+bodyH*.16,bodyH*.26,bodyH*.34);
      c.fillStyle='#1d2427';c.beginPath();c.moveTo(x+L-bodyH*.22,y+bodyH*.12);c.lineTo(x+L,y+bodyH*.16);c.lineTo(x+L,y+bodyH*.54);c.lineTo(x+L-bodyH*.22,y+bodyH*.54);c.closePath();c.fill();
      c.fillStyle='#ffffff30';c.fillRect(x+L-bodyH*.2,y+bodyH*.16,bodyH*.18,bodyH*.08);
      c.fillStyle=t.deep;c.fillRect(x+L-bodyH*.07,y+bodyH*.56,bodyH*.07,bodyH*.36);
      c.fillStyle=o.light?'#fff6c8':'#f1edd6';c.beginPath();c.arc(x+L-bodyH*.13,y+bodyH*.78,bodyH*.05,0,Math.PI*2);c.fill();c.fillStyle='#d23a3a';c.beginPath();c.arc(x+L-bodyH*.13,y+bodyH*.66,bodyH*.03,0,Math.PI*2);c.fill();
    }
    else if(t.front==='aero'||t.front==='duck'){const k=t.front==='aero'?1:.92;c.fillStyle=t.win;c.beginPath();c.moveTo(x+L-bodyH*1.95*k,y+bodyH*.1);c.quadraticCurveTo(x+L-bodyH*1.15*k,y+bodyH*.12,x+L-bodyH*.85*k,y+bodyH*.34);c.lineTo(x+L-bodyH*1.75*k,y+bodyH*.36);c.closePath();c.fill();c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.ellipse(x+L-bodyH*(t.front==='aero'?.42:.5),y+bodyH*.66,bodyH*.09,bodyH*.035,.35,0,Math.PI*2);c.fill();}
    else if(t.front==='thunder'||t.front==='kantsu'){const k=t.front==='thunder',cd=x+L-bodyH*(k?1.75:1),lit=o.light?'#fff6c8':'#d8d2b4'; // 683系：乗務員の 扉、運転席の 窓、ライト、グレーの すそ
      c.fillStyle=t.body;c.fillRect(cd+bodyH*.1,y+bodyH*.45,L,bodyH*.12); // 青い 帯は 乗務員の 扉まで（どちらの 顔も、まえは 白い）
      c.fillStyle=t.doorColor;c.fillRect(cd-bodyH*.1,y+bodyH*.12,bodyH*.2,bodyH*.8);c.strokeStyle='#00000030';c.lineWidth=1;c.strokeRect(cd-bodyH*.1,y+bodyH*.12,bodyH*.2,bodyH*.8);c.fillStyle=t.win;c.fillRect(cd-bodyH*.06,y+bodyH*.2,bodyH*.12,bodyH*.24);
      c.fillStyle=t.win;c.beginPath();
      if(k){c.moveTo(x+L-bodyH*1.35,y+bodyH*.13);c.quadraticCurveTo(x+L-bodyH*1.02,y+bodyH*.15,x+L-bodyH*.82,y+bodyH*.4);c.lineTo(x+L-bodyH*1.35,y+bodyH*.4);c.closePath();c.fill(); // 運転席の 横の 窓
        c.strokeStyle=t.win;c.lineWidth=bodyH*.06;c.lineCap='round';c.beginPath();c.moveTo(x+L-bodyH*1.2,y+bodyH*.11);c.quadraticCurveTo(x+L-bodyH*.68,y+bodyH*.18,x+L-bodyH*.47,y+bodyH*.4);c.stroke();c.lineCap='butt'; // 鼻の 上の カーブに そう 前の 窓
        c.fillStyle='#3a4045';c.beginPath();c.ellipse(x+L-bodyH*.07,y+bodyH*.7,bodyH*.06,bodyH*.022,1.1,0,Math.PI*2);c.fill();c.fillStyle=lit;c.beginPath();c.ellipse(x+L-bodyH*.07,y+bodyH*.7,bodyH*.04,bodyH*.013,1.1,0,Math.PI*2);c.fill();} // 鼻先の 下の 細い ライト
      else{c.moveTo(x+L-bodyH*.62,y-bodyH*.05);c.lineTo(x+L-bodyH*.13,y-bodyH*.05);c.quadraticCurveTo(x+L-bodyH*.02,y-bodyH*.04,x+L-bodyH*.01,y+bodyH*.08);c.lineTo(x+L-bodyH*.01,y+bodyH*.2);c.lineTo(x+L-bodyH*.62,y+bodyH*.2);c.closePath();c.fill(); // 高い ところの 大きい 前の 窓
        c.fillStyle='#ffffff22';c.fillRect(x+L-bodyH*.58,y-bodyH*.02,bodyH*.4,bodyH*.04);
        c.fillStyle='#00000026';c.fillRect(x+L-bodyH*.03,y+bodyH*.24,bodyH*.03,bodyH*.6); // まえの とびらの へり
        c.fillStyle='#2a3f7a';c.beginPath();c.ellipse(x+L-bodyH*.05,y+bodyH*.52,bodyH*.05,bodyH*.03,0,0,Math.PI*2);c.fill();c.fillStyle=lit;c.beginPath();c.arc(x+L-bodyH*.04,y+bodyH*.52,bodyH*.018,0,Math.PI*2);c.fill();} // 帯の 高さの ライト
      c.fillStyle='#a3a9ad';c.fillRect(x+L-bodyH*(k?1.1:.55),y+bodyH*.86,bodyH*(k?1.1:.55),bodyH*.14);
    }
    else if(t.front==='nose'){c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.ellipse(x+L-bodyH*.55,y+bodyH*.72,bodyH*.08,bodyH*.03,.3,0,Math.PI*2);c.fill();c.fillStyle=t.win;c.beginPath();c.moveTo(x+L-bodyH*2.1,y+bodyH*.12);c.quadraticCurveTo(x+L-bodyH*1.2,y+bodyH*.14,x+L-bodyH*.9,y+bodyH*.36);c.lineTo(x+L-bodyH*1.9,y+bodyH*.38);c.closePath();c.fill();}
    else{
      if(t.cab){c.fillStyle=t.cab;c.fillRect(x+L-bodyH*.85,y,bodyH*.85,bodyH);} // 813系：ステンレスの 車体に 赤い 運転台
      if(t.hakuto){const B='#2346a8',R='#e8333a',W='#f4f5f7',w=bodyH*2.2,x0=x+L-w; // スーパーはくと：ながい 青い 先頭（上は 青、下は 白に 青い 線 2本、運転台の うしろの 上は 白い ななめ）、赤い 四角、うしろの はしは 赤と 青
        c.fillStyle=B;c.fillRect(x0,y,w,bodyH*.58);c.fillStyle=W;c.fillRect(x0,y+bodyH*.58,w,bodyH*.42);c.fillStyle=B;c.fillRect(x0,y+bodyH*.64,w,bodyH*.035);c.fillRect(x0,y+bodyH*.72,w,bodyH*.025);
        c.fillStyle=W;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+bodyH*1.15,y);c.lineTo(x0+bodyH*.85,y+bodyH*.16);c.lineTo(x0,y+bodyH*.16);c.closePath();c.fill();
        c.fillStyle=t.win;c.fillRect(x0+bodyH*.15,y+bodyH*.22,bodyH*.6,bodyH*.3);c.beginPath();c.moveTo(x+L-bodyH*.55,y+bodyH*.14);c.quadraticCurveTo(x+L-bodyH*.2,y+bodyH*.18,x+L-bodyH*.08,y+bodyH*.42);c.lineTo(x+L-bodyH*.55,y+bodyH*.42);c.closePath();c.fill();
        c.fillStyle=R;c.fillRect(x0-bodyH*.3,y+bodyH*.18,bodyH*.3,bodyH*.4);}
      if(t.mask){c.fillStyle=t.mask;c.fillRect(x+L-bodyH*.3,y+bodyH*.1,bodyH*.3,bodyH*.62);} // DENCHA：黒い 前の 顔
      if(t.chin){c.fillStyle=t.chin;c.fillRect(x+L-bodyH*.3,y+bodyH*.46,bodyH*.3,bodyH*.54);} // E235系：黒い 顔の 下半分が 黄緑（2026-11-28）
      if(t.face){const fx=x+L-bodyH*.32;c.fillStyle=t.win;c.fillRect(fx-bodyH*.3,y+bodyH*.2,bodyH*.2,bodyH*.3);c.fillStyle=t.face;c.fillRect(fx,y,bodyH*.32,bodyH);c.fillStyle='#f4f1e4';for(let k=0;k<9;k++){c.beginPath();c.arc(fx+bodyH*.035,y+bodyH*(.06+k*.105),bodyH*.018,0,Math.PI*2);c.fill();}c.beginPath();c.arc(fx+bodyH*.135,y+bodyH*.05,bodyH*.018,0,Math.PI*2);c.fill();} // 821系：横から 見た まっ黒な 顔の はしと ふちの LED の 点、運転席の 横の 窓。ライトは 下の 1つだけ（正面の 顔を 描くと ライトが 2つ 見えて「線路が 曲がってる」ように 見えた、2026-10-10 子ども）
      if(t.accent){c.fillStyle=t.accent;c.fillRect(x+L-bodyH*.62,y+bodyH*.5,bodyH*.62,bodyH*.16);if(t.accent2){c.fillStyle=t.accent2;c.fillRect(x+L-bodyH*.62,y+bodyH*.66,bodyH*.62,bodyH*.03);}}
      c.fillStyle=t.front==='slant'?'#1d2427':t.win;c.fillRect(x+L-bodyH*.26,y+bodyH*.14,bodyH*.26,bodyH*.34);
      c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.arc(x+L-bodyH*.08,y+bodyH*.8,bodyH*.045,0,Math.PI*2);c.fill();
    }
  }
  c.restore();
  c.strokeStyle='#00000030';c.lineWidth=1.2;carShape(c,x,y,L,bodyH,isFront,t.front);c.stroke();
  c.fillStyle='#394044';c.fillRect(x+L*.3,y+bodyH,L*.4,h*.1);
  if(isFront){c.fillStyle='#2b3134';c.beginPath();c.moveTo(x+L-bodyH*.35,y+bodyH);c.lineTo(x+L,y+bodyH);c.lineTo(x+L-bodyH*.05,yRail-h*.08);c.lineTo(x+L-bodyH*.35,yRail-h*.08);c.fill();}
  if(o.cabOnly)bogie(c,x+L*.6,yRail,h,o.ang);else{bogie(c,x+L*.17,yRail,h,o.ang);bogie(c,x+L*.83,yRail,h,o.ang);}if(isLoco&&!o.cabOnly)bogie(c,x+L*.5,yRail,h,o.ang);
  if(t.panto&&t.panto.includes(i)){const fold=y-h*.26;panto(c,x+L*(isLoco&&!o.cabOnly?.25:.5),y,h,o.wireY??(t.battery?fold+((o.chargeY??fold)-fold)*(o.up||0):undefined));if(isLoco&&!o.cabOnly)panto(c,x+L*.75,y,h,o.wireY);}  // DENCHA は 架線の ない ところでは パンタグラフを「く」の字に たたみ、香椎駅の 充電用の 架線の 下で 上げる（o.up）
  if(t.diesel){c.fillStyle='#3b3f41';c.fillRect(x+L*.45,y-bodyH*.06,bodyH*.12,bodyH*.07);}
  if(isLoco&&t.mark==='deck'&&!o.cabOnly){ // EF10形（2026-11-20）：前の デッキ（手すりつきの 台）と、屋根の 前の 大きな ライト
    const fx=x+L,dy=y+bodyH*.8;c.fillStyle='#2a2d2f';c.fillRect(fx-2,dy,h*.32,h*.09);c.strokeStyle='#2a2d2f';c.lineWidth=Math.max(1.2,h*.025);c.beginPath();for(const k of [.08,.28]){c.moveTo(fx+h*k,dy);c.lineTo(fx+h*k,dy-h*.36);}c.moveTo(fx+h*.08,dy-h*.36);c.lineTo(fx+h*.28,dy-h*.36);c.moveTo(fx+h*.08,dy-h*.18);c.lineTo(fx+h*.28,dy-h*.18);c.stroke();
    c.fillStyle='#3a3d3f';c.fillRect(fx-bodyH*.3,y-bodyH*.14,bodyH*.18,bodyH*.14);c.fillStyle=o.light?'#fff6c8':'#d8d2b4';c.beginPath();c.arc(fx-bodyH*.21,y-bodyH*.08,bodyH*.07,0,Math.PI*2);c.fill();
  }
}
/* 先頭の鼻先を x=0 として、うしろ（マイナス方向）へ車両をならべる */
function drawTrain(c,t,yRail,h,o){
  const L=h*(t.track?6.4:5),len=i=>t.loco&&i===0?L*(t.leadLen||.85):t.loco?L*(t.wagonLen||.75):L;
  for(let i=t.cars-1;i>=0;i--){let x=0;for(let k=0;k<i;k++)x-=len(k)+h*.08;x-=len(i);
    if(i<t.cars-1){c.fillStyle='#2a2f31';c.fillRect(x-h*.1,yRail-h*.55,h*.12,h*.1);}
    drawCar(c,t,i,x,yRail,h,len(i),o);}
  if(t.pusher){let x=-h*.08;for(let k=0;k<t.cars;k++)x-=len(k)+h*.08; // いちばん うしろに、うしろ向きの 補機
    c.fillStyle='#2a2f31';c.fillRect(x-h*.02,yRail-h*.55,h*.12,h*.1);c.save();c.translate(x,0);c.scale(-1,1);drawCar(c,t,0,0,yRail,h,len(0),o);c.restore();}
}

/* ---------- おと ---------- */
/* おと あり／なしは アプリ全体の 設定（ホームと 運転画面の ボタン）。このブラウザに おぼえておく */
const SOUND_KEY='keisan-tetsudo-sound';
let soundOn=true,ac=null,motor=null,hornNode=null,shapeCurve=null,jaVoice=null;try{soundOn=localStorage.getItem(SOUND_KEY)!=='off';}catch(e){}
/* iPadでは 読み上げなどの あとで 音が 止まったまま（interrupted）に なることがある。
   さわるたびに 動かしなおし、止まったままなら 作りなおす（読みこんだ 効果音は そのまま つかえる） */
function audio(){if(ac&&ac.state!=='running'&&ac.state!=='suspended'){try{ac.close().catch(()=>{});}catch(e){}ac=null;motor=null;hornNode=null;rainNode=null;}if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ac=null;return null;}}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac;}
/* おうちの方へ の「おとの テスト」：正解の音を 鳴らして、音の じょうたいを かえす */
function soundTest(){const a=audio();loadSfx();if(a&&soundOn&&!play('seikai',0))beep(1047,.3,'triangle',.08);return new Promise(ok=>setTimeout(()=>ok(`おと：${soundOn?'あり':'なし'} ／ しくみ：${ac?ac.state:'つかえない'} ／ 音ファイル：${Object.values(sfx).filter(b=>b instanceof AudioBuffer).length}/${Object.keys(SFX).length}`),500));}
function soundUI(){const t=soundOn?'おと あり':'おと なし',i=soundOn?'🔊':'🔈',d=$('drive-sound'),h=$('sound-toggle');d.setAttribute('aria-pressed',String(soundOn));d.textContent=`${i} ${t}`;if(h){h.setAttribute('aria-pressed',String(soundOn));h.setAttribute('aria-label',t);h.innerHTML=`${i}<span class="wide-only"> ${t}</span>`;}}
function toggleSound(){soundOn=!soundOn;try{localStorage.setItem(SOUND_KEY,soundOn?'on':'off');}catch(e){}soundUI();if(!soundOn){hornStop();try{speechSynthesis.cancel();}catch(e){}}else if(audio())beep(880,.18,'sine',.1);updateMotor(v,notch);}
function makeMotor(t){
  stopMotor();const a=audio();if(!a||t.steam)return; // SLは モーターの 音の かわりに シュッシュッ（tick）
  const g=a.createGain();g.gain.value=0;const f=a.createBiquadFilter();f.type='lowpass';
  const o1=a.createOscillator(),o2=a.createOscillator();
  if(t.diesel){o1.type='square';o2.type='sawtooth';f.frequency.value=260;}else{o1.type='sawtooth';o2.type='triangle';f.frequency.value=t.motor==='old'?500:1100;}
  o1.connect(f);o2.connect(f);f.connect(g);g.connect(a.destination);o1.start();o2.start();motor={g,o1,o2,t};
}
function stopMotor(){if(motor){try{motor.o1.stop();motor.o2.stop();}catch(e){}motor=null;}}
function updateMotor(v,notch){
  if(!motor||!ac)return;const now=ac.currentTime,t=motor.t;let f,gain;
  if(t.diesel){f=48+(notch===1?22:0)+v*2.2;gain=notch===1?.05:.022;}
  else if(t.motor==='old'){f=60+v*9;gain=notch===1?.035:notch===-1&&v>1?.02:.008;}
  else{const band=v<8?420+v*90:v<16?300+(v-8)*55:260+(v-16)*20;f=notch===1?band:60+v*6;gain=notch===1?.03:notch===-1&&v>1?.02:.006;} // VVVF：はやさで音が上がる
  if(!soundOn)gain=0;
  motor.o1.frequency.setTargetAtTime(f,now,.08);motor.o2.frequency.setTargetAtTime(f*1.5,now,.08);motor.g.gain.setTargetAtTime(gain,now,.12);
}
function beep(freq,dur,type='sine',vol=.12,when=0){
  const a=ac;if(!a||!soundOn)return;const t0=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+dur+.05);
}
function click(vol){
  const a=ac;if(!a||!soundOn)return;const n=a.sampleRate*.05|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);
  const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=700;g.gain.value=vol;s.buffer=buf;s.connect(f);f.connect(g);g.connect(a.destination);s.start();
}
/* えきスタンプを おす音（モックアップの打刻音）。スタンプは タップの 0.18びょうあとに 紙に つく（style.css の stamp-slam）→ トン＋カツッ → キラキラ → よみあげ */
function sweep(f0,f1,dur,type,vol,when){
  const a=ac;if(!a||!soundOn)return;const t0=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+dur+.05);
}
function hiss(dur,vol,when,f0,f1){
  const a=ac;if(!a||!soundOn)return;const t0=a.currentTime+when,n=a.sampleRate*dur|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
  const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);g.gain.value=vol;s.buffer=buf;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t0);
}
/* 効果音ファイル（OtoLogic、CC BY 4.0。クレジットは sources.html）。どれも 頭に 約0.1びょうの 無音がある。
   キラーンは iPadで 聞きくらべて 低い音に きめた（2026-09-26 ゆかりさん）
   けいさんの 正解の音は iPadで 聞きくらべて 2に きめた（2026-09-26 ゆかりさん）
   車両カードの キラーン（高い音）と ジャジャーンは もじ鉄図鑑と おなじ（2026-10-01 ゆかりさん） */
const SFX={press:'assets/sound/stamp-press.mp3',kira:'assets/sound/stamp-kira-low.mp3',seikai:'assets/sound/correct-2.mp3',retry:'assets/sound/retry.mp3',cardKira:'assets/sound/card-kira.mp3',jajaan:'assets/sound/card-jajaan.mp3'},sfx={};
function loadSfx(){const a=audio();if(!a)return;for(const [k,u] of Object.entries(SFX))if(!sfx[k])sfx[k]=fetch(u).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer();}).then(b=>new Promise((ok,ng)=>a.decodeAudioData(b,ok,ng))).then(b=>sfx[k]=b,()=>{delete sfx[k];});}
function play(k,when,vol=1){
  const a=ac,b=sfx[k];if(!(b instanceof AudioBuffer))return false;if(!a||!soundOn)return true;
  const s=a.createBufferSource(),g=a.createGain();g.gain.value=vol;s.buffer=b;s.connect(g);g.connect(a.destination);s.start(a.currentTime+Math.max(0,when));return true;
}
function pon(reading){
  if(!audio())return;const hit=.18;loadSfx();
  if(!play('press',hit-.1))sweep(170,36,.14,'triangle',.7,hit),hiss(.04,.35,hit,1400,1400); // ポン（ファイルが まだ なければ 合成音の トン・カツッ）
  if(!play('kira',hit-.06,.8))[1047,1319,1568,2093].forEach((f,i)=>beep(f,.4,'triangle',.05,hit+.25+i*.07)); // キラーン（星と いっしょ）
  if(reading)setTimeout(()=>say(`${reading}えき、スタンプ ゲット！`),1100);
}
/* 起動して さいしょの 正解は、音ファイルが まだ 読みこみ中の ことがある。0.6びょうまでは 読みこみを まって ファイルの音を 鳴らし、まにあわなければ 合成音 */
function seikai(){if(!audio())return;loadSfx();const b=sfx.seikai;if(play('seikai',0))return;const beeps=()=>{beep(1047,.3,'triangle',.08);beep(1568,.5,'triangle',.08,.12);};if(!b)return beeps();let done=false;const t=setTimeout(()=>{done=true;beeps();},600);b.then(()=>{if(done)return;clearTimeout(t);if(!play('seikai',0))beeps();});} // けいさん 正解
function cardGet(){if(!audio())return;loadSfx();if(!play('cardKira',0))[1047,1319,1568,2093].forEach((f,i)=>beep(f,.4,'triangle',.05,i*.07));play('jajaan',.9,.6);} // 車両カード ゲット（キラーンの 0.9びょう あとに ジャジャーン。もじ鉄図鑑と おなじ）
function retry(){if(!audio())return;loadSfx();if(!play('retry',0))beep(523,.3,'sine',.08),beep(392,.45,'sine',.08,.2);} // もう一回（やさしく）
function chime(){beep(784,.5,'sine',.14);beep(659,.8,'sine',.14,.32);}
/* けいてき：おしている あいだ鳴る。2つの音を重ね、息の立ち上がりと ひずみ・山びこで空気笛らしくする */
function hornStart(){
  const a=audio();if(!a||!soundOn||hornNode)return;
  const t=cur||{};if(t.steam)return whistleStart(a);const notes=t.diesel?[262,330]:t.loco?[392,494]:[311,392],now=a.currentTime;
  if(!shapeCurve){shapeCurve=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;shapeCurve[i]=Math.tanh(3.5*x)/Math.tanh(3.5);}}
  const pre=a.createGain();pre.gain.value=.16;const sh=a.createWaveShaper();sh.curve=shapeCurve;
  const pk=a.createBiquadFilter();pk.type='peaking';pk.frequency.value=t.diesel?900:1500;pk.Q.value=1.1;pk.gain.value=7;
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=t.diesel?2400:4800;
  const out=a.createGain();out.gain.setValueAtTime(0,now);out.gain.linearRampToValueAtTime(.55,now+.07);
  const comp=a.createDynamicsCompressor(),dly=a.createDelay(1),fb=a.createGain(),wet=a.createGain();dly.delayTime.value=.26;fb.gain.value=.25;wet.gain.value=.3;
  pre.connect(sh);sh.connect(pk);pk.connect(lp);lp.connect(out);out.connect(comp);out.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(comp);comp.connect(a.destination);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=5.5;lg.gain.value=2.5;lfo.connect(lg);lfo.start();
  const oscs=[];
  for(const f of notes)for(const d of [-8,0,8]){const o=a.createOscillator();o.type='sawtooth';o.detune.value=d;o.frequency.setValueAtTime(f*.88,now);o.frequency.exponentialRampToValueAtTime(f,now+.14);lg.connect(o.frequency);o.connect(pre);o.start();o.base=f;oscs.push(o);}
  hornNode={oscs,out,lfo,t0:now};
}
/* SLの 汽笛（ポーッ）：やわらかい 3つの 音に、ふく 息の シューという 音を まぜる */
function whistleStart(a){
  const now=a.currentTime,out=a.createGain();out.gain.setValueAtTime(0,now);out.gain.linearRampToValueAtTime(.32,now+.12);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;const dly=a.createDelay(1),fb=a.createGain(),wet=a.createGain();dly.delayTime.value=.3;fb.gain.value=.22;wet.gain.value=.35;
  out.connect(lp);lp.connect(a.destination);lp.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(a.destination);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=4.2;lg.gain.value=3;lfo.connect(lg);lfo.start();
  const oscs=[];for(const [f,type,vol] of [[392,'triangle',.5],[466,'sine',.4],[587,'triangle',.3],[784,'sine',.08]]){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f*.86,now);o.frequency.exponentialRampToValueAtTime(f,now+.22);g.gain.value=vol;lg.connect(o.frequency);o.connect(g);g.connect(out);o.start();o.base=f;oscs.push(o);}
  const n=a.sampleRate*2|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const air=a.createBufferSource(),bp=a.createBiquadFilter(),ag=a.createGain();air.buffer=buf;air.loop=true;bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=.8;ag.gain.value=.12;air.connect(bp);bp.connect(ag);ag.connect(out);air.start();
  hornNode={oscs,out,lfo,air,t0:now};
}
function hornStop(){
  if(!hornNode||!ac)return;const h=hornNode;hornNode=null;const end=Math.max(ac.currentTime,h.t0+.45);if(h.air)h.air.stop(end+.8);
  h.out.gain.setTargetAtTime(0,end,.08);h.oscs.forEach(o=>{o.frequency.setTargetAtTime(o.base*.95,end,.12);o.stop(end+.8);});h.lfo.stop(end+.8);
}
function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang));jaVoice=vs.find(v=>/Kyoko|O-ren|Otoya|Siri/i.test(v.name))||vs[0]||null;}catch(e){}}
if('speechSynthesis' in root){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
// 読み上げで読み方やアクセントが変わる駅は、routes.js の say（読み上げ用の表記）を使う
const spoken=st=>st.say||st.reading;
// `then` (optional) runs a moment after this reading ends; not if another reading has taken its place. Safari may miss onend, so a long timer is the fallback.
let sayId=0;
function say(text,then){const id=++sayId;if(!soundOn||!('speechSynthesis' in root)){then?.();return;}let done=false;const end=()=>{if(done||id!==sayId)return;done=true;then&&setTimeout(()=>{if(id===sayId)then();},700);};try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';if(jaVoice)u.voice=jaVoice;u.rate=.92;u.pitch=1.05;u.onend=u.onerror=end;speechSynthesis.speak(u);if(then)setTimeout(end,6000);}catch(e){end();}}

/* ---------- はしる ---------- */
const BASE=220,PASS_GAP=45,VMAX=25,ACC=5,BRK=5,STOP_OK=6; // m, m/s, m/s²。停止位置の手前 STOP_OK m 以内で とうちゃく
/* のぞみ（2026-10-12）・みずほ（九州新幹線、`express`、2026-10-14）・シティライナー（山陽本線、2026-10-31。新幹線でない線では「かいそく シティライナー」と読む）・新快速（JR神戸線、2026-11-13。「しんかいそく」と読む）・らくラクやまと（大和路線、2026-11-14。特急なので「とっきゅう らくラクやまと」と読む）・リレーかもめ（鹿児島本線・長崎本線・佐世保線、2026-12-19。特急。鳥栖・江北で 次の路線へ 乗りついで 走る）：とばす駅 1つにつき PASS_GAP m 長く走り（9駅とばす 名古屋→新横浜で 約30秒）、とちゅうの駅は 短いホームを「つうか」する */
let END=BASE;const passAt=i=>{const long=trip.seikanAt>=0?SEIKAN_LONG:0;return 43+(END-long-128)*(i+.5)/trip.nozomi.length+(long&&i>=trip.seikanAt?long:0);}; // 青函トンネル・関門トンネルの区間だけ SEIKAN_LONG m 長い
let prefAt=[],prefSay='',prefNow='',prefTalk=false,cur=null,trip=null,phase='closed',s=0,v=0,notch=0,auto=false,doorT=1,doorTarget=1,up=0,bat=75,batWay='',lastJoint=0,lastChuff=0,near=false,tenkiTalk=false,smoke=[],raf=0,lastT=0,timers=[];
let cv,ctx,W=0,H=0;
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
function resize(){if(!cv)return;const dpr=Math.min(2,root.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
function setMsg(m){$('drive-msg').textContent=m;}
function setNotch(n){notch=n;notchUI(true);}
function notchUI(enabled){
  document.querySelectorAll('#drive .notch').forEach(b=>{b.disabled=!enabled;b.classList.toggle('on',+b.dataset.n===notch);b.setAttribute('aria-pressed',String(+b.dataset.n===notch));});
  const top={1:0,0:50,'-1':100}[notch];$('drive-knob').style.top=`calc(${top}% - ${top*.26}px)`;
}
function showScreen(name){$('drive-run').hidden=name!=='run';$('drive-choose').hidden=name!=='choose';}
/* DENCHA（蓄電池電車、2026-10-10 子どもが香椎線で見たもの）：香椎線は 架線が なく、香椎駅の 構内にだけ 充電用の 架線が ある。止まっているあいだ パンタグラフを 上げて 充電し、ブレーキの ときは モーターで 発電して 充電する（回生ブレーキ）。運転画面に、車内の 画面に にせた 電池の 表示を 出す */
const PANTO_BACK=30; // 2両目の まんなかの パンタグラフは、先頭から 約30 m うしろ
function chargeAt(){return trip&&trip.line.id==='kashii'?(trip.from.id==='香椎'?0:trip.to.id==='香椎'?END:null):null;}
function batteryTick(dt){
  if(!cur.battery)return;const at=chargeAt(),m=s-PANTO_BACK,under=at!==null&&m>at-66&&m<at+16;
  up+=((under&&phase!=='run'&&doorTarget===1?1:0)-up)*Math.min(1,dt*2.5);
  const electric=!['geibi','gantoku','seiryu','kashii'].includes(trip.line.id),brake=phase==='run'&&v>.3&&(notch===-1||auto),power=phase==='run'&&notch===1&&!auto;
  const way=up>.9?'wire':electric&&phase==='run'&&v>0?'line':brake?'brake':power?'power':'';
  bat=Math.max(5,Math.min(100,bat+dt*{wire:30,line:1,brake:2.5,power:-1.5,'':0}[way]));
  $('drive-bat-level').style.height=bat+'%';
  if(way===batWay)return;batWay=way;const [from,arrow,text]={wire:['かせん','›››','かせんから じゅうでん ちゅう！'],line:['かせん','›››','かせんの でんきで はしってるよ'],brake:['モーター','›››','ブレーキで じゅうでん ちゅう！'],power:['モーター','‹‹‹','でんちで はしってるよ'],'':['','','でんちの のこり']}[way];
  $('drive-bat-from').textContent=from;$('drive-bat-arrow').textContent=arrow;$('drive-bat-arrow').className='bat-arrow'+(arrow==='‹‹‹'?' out':arrow?' in':'');$('drive-bat-text').textContent=text;$('drive-battery').classList.toggle('charging',['wire','brake','line'].includes(way));
}
/* いま何県（ROADMAP 20、2026-12-07 ゆかりさん：景色の左上に いまの県の札〔C〕、県境では「ここから ◯◯けん」の看板が流れる〔A〕）。
   県と県境は prefs.js（tools/make_map.py が地球地図日本から作る）。区間の a→b の とちゅうの割合を、その区間を走る長さに あてはめる（駅のホームには かからないように）。
   初めての県（app.js が これまでに行った県を seenPrefs で わたす）は NEW。読み上げは、ほかの放送が 終わってから */
const PREF_INK=['#2f7fb8','#c8651f','#2e8b57','#b03a6f','#7656b3','#9a7414','#1f8585','#c2453b'],PREF_SHIFT={14:0,15:3,18:4,19:2},prefInk=code=>PREF_INK[PREF_SHIFT[Number(code)]??Number(code)%PREF_INK.length],prefPath={};
const prefShape=code=>prefPath[code]||(prefPath[code]=new Path2D(root.RailPrefs.prefs[code].shape));
function prefBorders(path){
  const PR=root.RailPrefs,R=root.RailRoutes;if(!PR||!R)return [];const P=[0,...(trip.nozomi||[]).map((_,i)=>passAt(i)),END],out=[];
  for(let k=0;k<path.length-1;k++){
    const a=path[k].id,b=path[k+1].id,same=x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a),e=R.edges.find(x=>x.line===trip.line.id&&same(x))||R.edges.find(same),bs=e&&PR.borders[e.id];
    const list=bs?(e.a===a?bs:bs.map(([t,f,to])=>[1-t,to,f]).reverse()):PR.stations[a]&&PR.stations[b]&&PR.stations[a]!==PR.stations[b]?[[.5,PR.stations[a],PR.stations[b]]]:[];
    let lo=P[k]+(k?20:30),hi=P[k+1]-(k+1===P.length-1?80:30);if(hi<lo)lo=hi=(P[k]+P[k+1])/2;
    for(const [t,,to] of list)out.push({at:lo+t*(hi-lo),to,done:false});
  }
  return out;
}
function setPref(code,pop){
  const el=$('drive-pref'),p=code&&root.RailPrefs?.prefs[code];el.hidden=!p;prefNow=code||'';if(!p)return;
  const fresh=!!trip.seenPrefs&&!trip.seenPrefs.has(code),svg=el.querySelector('svg');
  el.style.setProperty('--pc',prefInk(code));el.classList.toggle('new',fresh);el.querySelector('b').textContent=p.reading;
  svg.setAttribute('viewBox',`-3 -3 ${p.w+6} ${p.h+6}`);svg.style.aspectRatio=`${p.w+6}/${p.h+6}`;svg.querySelector('path').setAttribute('d',p.shape);
  el.classList.remove('pop');if(pop){void el.offsetWidth;el.classList.add('pop');}
}
function crossPref(x){x.done=true;const fresh=!!trip.seenPrefs&&!trip.seenPrefs.has(x.to);setPref(x.to,true);trip.seenPrefs?.add(x.to);const r=root.RailPrefs.prefs[x.to].reading;prefSay=`ここから、${r}！${fresh?' はじめての けんだね！':''}`;}
function prefSign(c,x,code,hC,yRail){
  const bw=Math.min(hC*2.9,W*.44),bh=hC*.95,by=yRail-hC*2.45;if(x+bw<-20||x-bw>W+20)return;
  const p=root.RailPrefs.prefs[code],font='-apple-system,"Hiragino Sans",sans-serif';
  c.fillStyle='#6d6d6d';c.fillRect(x-bw*.3,by+bh,4,yRail-by-bh);c.fillRect(x+bw*.3-4,by+bh,4,yRail-by-bh);
  c.fillStyle='#1f6fb0';const box=(a,b,w,hh,r)=>{c.beginPath();if(c.roundRect)c.roundRect(a,b,w,hh,r);else c.rect(a,b,w,hh);};box(x-bw/2,by,bw,bh,6);c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(2,hC*.05);box(x-bw/2+4,by+4,bw-8,bh-8,4);c.stroke(); // 古い Safari には roundRect がない
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${bh*.2}px ${font}`;c.fillText('ここから',x,by+bh*.28);
  const sh=bh*.42,sw=sh*p.w/Math.max(1,p.h),gap=bh*.08;c.font=`900 ${bh*.3}px ${font}`;let tw=c.measureText(p.reading).width;const room=bw*.86-sw-gap;if(tw>room){c.font=`900 ${bh*.3*room/tw}px ${font}`;tw=room;}
  const x0=x-(sw+gap+tw)/2,ym=by+bh*.66;c.save();c.translate(x0,ym-sh/2);c.scale(sh/p.h,sh/p.h);c.fill(prefShape(code),'evenodd');c.restore();
  c.textAlign='left';c.fillText(p.reading,x0+sw+gap,ym);
}
function resetRun(){
  timers.forEach(clearTimeout);timers=[];
  up=chargeAt()===0&&cur.battery?1:0;bat=chargeAt()===0?90:75;batWay=null;$('drive-battery').hidden=!cur.battery;
  phase='ready';s=0;v=0;notch=0;auto=false;doorT=1;doorTarget=1;lastJoint=0;lastChuff=0;near=false;tenkiTalk=false;smoke=[];prefAt.forEach(x=>x.done=false);prefSay='';prefTalk=false;trip.seenPrefs=trip.seenFirst&&new Set(trip.seenFirst);setPref(root.RailPrefs?.stations[trip.from.id],false);
  $('drive-console').hidden=false;$('drive-arrive').hidden=true;$('drive-door').hidden=false;$('drive-door').disabled=false;$('drive-change').hidden=false;$('drive-skip').hidden=false;
  notchUI(false);setMsg('ドアを しめて しゅっぱつ しよう！');$('drive-led').textContent=`${trip.nozomi&&!trip.line.freight?trip.line.express+' ':''}${trip.to.reading} ゆき`;$('drive-kind').textContent=trip.nozomi&&!trip.line.track&&!trip.line.freight?(trip.line.express==='新快速'?'しんかいそく':['らくラクやまと','リレーかもめ'].includes(trip.line.express)?'とっきゅう':'かいそく'):cur.kind;
  document.querySelector('#drive .n-brake').classList.remove('hint');
}
function start(id){
  cur=rideable(byId[id])?byId[id]:byId[trip.line.freight?'ef210':STARTERS[track()]||STARTER];showScreen('run');resize();resetRun();makeMotor(cur);rainStart();
  say(trip.nozomi&&trip.line.freight?`この かもつれっしゃは、${spoken(trip.to)} ゆき です。${trip.nozomi.length?'とちゅうの えきには とまりません。':''}`:trip.nozomi?`この でんしゃは、${trip.line.track?trip.line.express+'ごう':trip.line.express==='新快速'?'しんかいそく':['らくラクやまと','リレーかもめ'].includes(trip.line.express)?'とっきゅう '+trip.line.express:'かいそく '+trip.line.express}、${spoken(trip.to)} ゆき です。${trip.nozomi.length?'とちゅうの えきには とまりません。':''}`:`この でんしゃは、${spoken(trip.to)} ゆき です。`); // のぞみは 本物どおり「のぞみ号」と 区切る（「のぞみ こくら」が 駅名に 聞こえないように。2026-10-12 ゆかりさん）
  if(!raf){lastT=performance.now();raf=requestAnimationFrame(tick);}
}
function arrive(kind){
  phase='arrived';notch=0;notchUI(false);doorTarget=1;prefAt.forEach(x=>x.done=true);prefSay='';prefTalk=false;const pa=root.RailPrefs?.stations[trip.to.id];if(pa&&pa!==prefNow)setPref(pa,false);$('drive-skip').hidden=true;$('drive-change').hidden=true;
  document.querySelector('#drive .n-brake').classList.remove('hint');
  const r=trip.to.reading,quick=kind==='skip';$('drive-led').textContent=r;
  later(()=>{chime();say(`${spoken(trip.to)}、${spoken(trip.to)}。`);},quick?50:500);
  later(()=>{
    $('drive-console').hidden=true;$('drive-arrive').hidden=false;
    $('drive-rating').textContent=kind==='skip'?`${r}に ついたよ`:kind==='perfect'?'ぴったり ていしゃ！ すごい うんてんしさん！':kind==='auto'?'じどうブレーキで ぴたっと とまったよ':'じょうずに とまれたね！';
    $('drive-done').focus();
  },quick?200:1700);
}
function skipRun(){if(phase!=='ready'&&phase!=='run')return;s=END;v=0;auto=false;notch=0;$('drive-door').hidden=true;arrive('skip');}
function finish(){
  if(phase==='closed')return;phase='closed';timers.forEach(clearTimeout);timers=[];stopMotor();rainStop();hornStop();
  try{speechSynthesis.cancel();}catch(e){}
  cancelAnimationFrame(raf);raf=0;const done=trip.onDone;trip=null;$('drive').close();done();
}
function tick(now){
  raf=requestAnimationFrame(tick);
  const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(phase==='closed'||$('drive-run').hidden)return;
  doorT+=(doorTarget-doorT)*Math.min(1,dt*3);
  if(phase==='run'){
    const rem=END-s,need=v*v/(2*BRK);let a;
    if(!auto&&v>1&&need>=rem-.5&&notch!==-1)auto=true;
    if(auto)a=rem>.02?-Math.min(8,v*v/(2*rem)):-8;
    else a=notch===1?(v<VMAX?ACC*(1-v/VMAX*.4):0):notch===-1?-BRK:-.05;
    v=Math.max(0,Math.min(VMAX,v+a*dt));s=Math.min(END,s+v*dt); // 最高速度を こえない（こえると メーターが 321km/h などに なった。2026-10-06）
    if(s>=END-.01){s=END;v=0;}
    if(auto&&v===0)s=END;
    if(s-lastJoint>=25&&v>1){lastJoint=Math.floor(s/25)*25;const vol=Math.min(.5,v/40+.08);click(vol);later(()=>click(vol*.8),Math.max(40,Math.min(260,2600/v)));} // レールのつなぎめ
    if(cur.diesel&&notch===1&&Math.random()<dt*14)smoke.push({x:s-10,y:0,r:4,life:1});
    if(cur.steam&&v>.5&&s-lastChuff>=2.2){lastChuff=s;hiss(.16,notch===1?.5:.18,0,1100,420);if(notch===1)smoke.push({x:s-2.9,y:0,r:H*.025,g:H*.07,life:1,dark:true});} // シュッシュッと 黒い けむり
    const r=END-s,hintBrake=!auto&&notch!==-1&&v>3&&need>=r-40;
    document.querySelector('#drive .n-brake').classList.toggle('hint',hintBrake);
    if(trip.nozomi&&!near){const i=trip.nozomi.findIndex((st,k)=>Math.abs(s-passAt(k))<30),led=i<0?`${trip.line.freight?'':trip.line.express+' '}${trip.to.reading} ゆき`:`${trip.nozomi[i].reading} つうか`;if($('drive-led').textContent!==led)$('drive-led').textContent=led;}
    for(const x of prefAt)if(!x.done&&s>=x.at)crossPref(x);
    if(prefSay&&!near&&!tenkiTalk&&!('speechSynthesis' in root&&speechSynthesis.speaking)){prefTalk=true;say(prefSay,()=>{const f=prefTalk;prefTalk=false;if(typeof f==='function')f();});prefSay='';} // 県境の読み上げは、ほかの放送が 終わってから。「まもなく」は 県の読み上げが 終わってから（短い区間で 県境の すぐあとに 切れた）
    if(!near&&r<110){near=true;prefSay='';$('drive-led').textContent=`まもなく ${trip.to.reading}`;const m=()=>say(`まもなく、${spoken(trip.to)} です。`);if(tenkiTalk)tenkiTalk=m;else if(prefTalk)prefTalk=m;else m();} // 天気の放送の とちゅうなら、終わってから
    if(auto)setMsg('じどうブレーキが はたらいているよ');
    else if(hintBrake)setMsg('そろそろ ブレーキ！');
    else if(notch===1)setMsg(v>=VMAX-.3?'さいこう そくど！':'かそく ちゅう');
    else if(notch===-1&&v>0)setMsg('ブレーキ ちゅう');
    else if(v>0)setMsg('そのまま すすむよ');
    if(v===0&&s>40&&(notch!==1||s>=END||auto)){
      if(r<=STOP_OK)arrive(auto?'auto':r<=1.5?'perfect':'ok');
      else if(notch!==1)setMsg('「3」の ひょうしきまで もうすこし！「すすむ」で すすもう');
    }
  }
  if(cur.steam&&phase!=='closed'&&Math.random()<dt*2)smoke.push({x:s-2.9,y:0,r:H*.02,g:H*.05,life:.8}); // とまっていても すこし 白い ゆげ
  smoke.forEach(p=>{p.y+=dt*18;p.r+=dt*(p.g||14);p.life-=dt*.8;});smoke=smoke.filter(p=>p.life>0);
  $('drive-speed').textContent=Math.round(v*3.6*(cur.vmax||90)/90); // 走る長さは同じで、メーターは車両の最高速度に合わせる
  $('drive-state').textContent=phase==='ready'?'とまっています':phase==='arrived'?'とうちゃく':notch===1?'すすむ':notch===-1?'ブレーキ':'そのまま';
  const pct=100-s/END*100;$('drive-me').style.left=pct+'%';$('drive-done-bar').style.width=(100-pct)+'%';
  batteryTick(dt);updateMotor(v,phase==='run'?notch:0);weatherTick(dt);draw();
}

/* ---------- けしき（東へ すすむと 左。線路の山がわから見る）。広島・防府〜新山口・福山・倉敷〜岡山〜備前西市・博多〜福間・水巻〜小倉の街なか、内陸と岡山〜児島・福間〜水巻の山あい（上の町〜児島は海ぞい）、それ以外は瀬戸内の海ぞい。岡山〜姫路〜大阪（2026-11-06）は、上道〜有年が山あい、朝霧〜須磨が海ぞい（明石海峡）、ほかは街なか ----------。大和路線（2026-11-14）は、天王寺〜柏原が街なか、柏原〜王寺が山あい（大和川の谷） */
const TOWN=new Set(['竹下','笹原','南福岡','春日','大野城','水城','都府楼南','二日市','長崎','新鳥栖','新下関','幡生','下関','門司','小森江','門司港','新井口','西広島','横川','新白島','広島','天神川','向洋','海田市','三滝','安芸長束','下祇園','矢賀','防府','大道','四辻','新山口','東福山','福山','倉敷','中庄','庭瀬','北長瀬','岡山','大元','備前西市','博多','吉塚','箱崎','千早','香椎','和白','九産大前','福工大前','新宮中央','ししぶ','古賀','千鳥','福間','水巻','折尾','陣原','黒崎','八幡','スペースワールド','枝光','戸畑','九州工大前','西小倉','小倉','上野','大宮','香西','高松','大津京','山科','京都','西大路','桂川','向日町','長岡京','高槻','摂津富田','JR総持寺','茨木','千里丘','岸辺','吹田','東淀川','新大阪','大阪','福島（大阪）','野田','西九条','弁天町','大正','芦原橋','今宮','新今宮','天王寺','寺田町','桃谷','鶴橋','玉造','森ノ宮','大阪城公園','京橋','桜ノ宮','天満','安治川口','ユニバーサルシティ','桜島','西川原','高島','東岡山','相生','竜野','網干','はりま勝原','英賀保','手柄山平和公園','姫路','東姫路','御着','ひめじ別所','曽根','宝殿','加古川','東加古川','土山','魚住','大久保','西明石','明石','須磨海浜公園','鷹取','新長田','兵庫','神戸','元町','三ノ宮','灘','摩耶','六甲道','住吉','摂津本山','甲南山手','芦屋','さくら夙川','西宮','甲子園口','立花','尼崎','塚本','東部市場前','平野','加美','久宝寺','八尾','志紀','柏原','東京','有楽町','新橋','浜松町','田町','高輪ゲートウェイ','品川','大崎','五反田','目黒','恵比寿','渋谷','原宿','代々木','新宿','新大久保','高田馬場','目白','池袋','大塚','巣鴨','駒込','田端','西日暮里','日暮里','鶯谷','御徒町','秋葉原','神田']);
const INLAND=new Set(['嘉川','本由良','厚東','宇部','小野田','安芸中野','中野東','瀬野','八本松','寺家','西条','西高屋','白市','入野','河内','本郷','妹尾','備中箕島','早島','久々原','茶屋町','植松','木見','東福間','東郷','赤間','教育大前','海老津','遠賀川','八十場','鴨川','讃岐府中','国分','端岡','鬼無','新疋田','近江塩津','山崎','島本','上道','瀬戸','万富','熊山','和気','吉永','三石','上郡','有年','高井田','河内堅上','三郷','王寺','天拝山','原田','けやき台','基山','弥生が丘','田代','鳥栖','肥前麓','中原','吉野ヶ里公園','神埼','伊賀屋','佐賀','鍋島','久保田','牛津','江北','大町（佐賀）','北方','高橋','武雄温泉','嬉野温泉']);   // 博多〜長崎（2026-12-19）：博多のまわりと長崎は街なか、大村湾ぞい（新大村・諫早）は海ぞい、新鳥栖は今までどおり街なか、ほかは山あい（佐賀平野の田んぼの景色はないので山あいで代わり）
const SHORE=new Set(['糸魚川']);   // 山あいの路線でも、日本海のすぐそばの駅はスタンプを海の模様に（北陸新幹線、2026-10-20）
/* 東海道新幹線の車窓（2026-10-05）：本物で富士山が見える 三島〜新富士・新横浜〜小田原は 富士山、浜名湖が見える 浜松〜豊橋は 湖。どちらも トンネルなし、かべは ひくい（JR東海ツアーズ 東海道新幹線の座席） */
/* 青函トンネル（2026-10-15）：奥津軽いまべつ〜木古内は、ほとんどトンネルの中。運転は SEIKAN_LONG m だけ長い。
   はやぶさで駅をとばすときは、その2駅のあいだだけがトンネル（2026-10-16 ゆかりさん：通過する駅がトンネルの中にあるのは おかしい） */
const SEIKAN=new Set(['奥津軽いまべつ|木古内']),SEIKAN_LONG=100;
function seikanAt(){const P=[0,...(trip.nozomi||[]).map((_,i)=>passAt(i)),END],k=Math.max(0,trip.seikanAt);return [P[k]+40,P[k+1]-(k+2===P.length?90:40)];}
/* 瀬戸大橋（2026-10-18）：児島〜坂出は、ほとんど橋の上（海の上の トラスと つり橋の塔）。運転は青函トンネルと同じ SEIKAN_LONG m だけ長い（ゆかりさん） */
const SETO=new Set(['児島|坂出']);function bridgeAt(){return [40,END-90];}
/* 関門トンネル（2026-11-20）：在来線の下関〜門司は、海の下のトンネル。青函トンネルと同じく SEIKAN_LONG m だけ長く、入口に「かんもん トンネル」（ゆかりさん） */
const KANMON=new Set(['下関|門司']);
const FUJI=new Set(['三島|新富士','小田原|新横浜']),LAKE=new Set(['浜松|豊橋']),pair=(a,b)=>[a.id,b.id].sort().join('|');
function sceneFor(from,to,line){if(SETO.has(pair(from,to)))return 'bridge';if(KANMON.has(pair(from,to)))return 'kanmon';if(line.track)return SEIKAN.has(pair(from,to))?'seikan':FUJI.has(pair(from,to))?'fuji':LAKE.has(pair(from,to))?'lake':'shin';if(TOWN.has(from.id)&&TOWN.has(to.id))return 'town';if(['kabe','geibi','gantoku','seiryu'].includes(line.id)||INLAND.has(from.id)||INLAND.has(to.id))return 'hills';return 'sea';}
/* えきスタンプの模様。lines はその駅を通る路線の id */
function stationScene(id,lines){if(TOWN.has(id)||lines.every(l=>['shinkansen','tokaido','kyushu'].includes(l)))return 'town';if(SHORE.has(id))return 'sea';if(INLAND.has(id)||lines.every(l=>['kabe','geibi','gantoku','seiryu','tohoku','hokkaido','hokuriku'].includes(l)))return 'hills';return 'sea';}
const rnd=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const loop=(k,gap,p,sc)=>((k*gap+s*sc*p)%(W+gap)+W+gap)%(W+gap)-gap/2;
function draw(){
  if(!W||!H)return;const c=ctx,hC=H*.2,L=hC*5,sc=L/20,yRail=H*.86,frontX=W*.37,wx=m=>frontX-(m-s)*sc;
  const tk=trip.tenki,[sky0,sky1]=SKY[tk],[cloudCol,nCloud]=CLOUD[tk],gap=nCloud>6?(W+400)/nCloud:420;
  let g=c.createLinearGradient(0,0,0,H*.55);g.addColorStop(0,sky0);g.addColorStop(1,sky1);c.fillStyle=g;c.fillRect(0,0,W,H);
  if(tk==='niji'){const cx=W*.55+s*sc*.01,cy=H*.66,R=H*.52;c.lineWidth=H*.02;['#e8423a','#f39a2b','#f6d43a','#5cb848','#3b8fd8','#7a5ab8'].forEach((col,k)=>{c.strokeStyle=col+'99';c.beginPath();c.arc(cx,cy,R-k*H*.02,Math.PI,0);c.stroke();});} // 虹は 遠くの 山の うしろ
  c.fillStyle=cloudCol;for(let k=0;k<nCloud;k++){const px=((k*gap+(nCloud>6?k%2*90:0)+s*sc*.03)%(W+400))-200,py=H*(.08+(k%3)*.07)-(nCloud>6?H*.04:0);cloud(c,px,py,H*(nCloud>6?.06+(k%2)*.02:.05));}
  ({sea,hills,town,shin:hills,seikan:hills,fuji,lake:sea,bridge:sea,kanmon:town})[trip.scene](c,sc);if(trip.scene==='bridge')bridgeBack(c,wx,hC,yRail);
  if(VEIL[tk]){c.fillStyle=VEIL[tk];c.fillRect(0,0,W,yRail);}if(tk==='yuki'){c.fillStyle='#f7f9fbaa';c.fillRect(0,H*.71,W,yRail-H*.71);} // 雨は くらく、霧は 白く かすむ。雪は 地面が 白い
  const wireY=yRail-hC*1.22-hC*.42,electric=!['geibi','gantoku','seiryu','kashii'].includes(trip.line.id); // 芸備線・岩徳線・錦川清流線・香椎線は非電化
  const at=chargeAt();if(at!==null){c.strokeStyle='#5e6a6e';c.lineWidth=Math.max(2,hC*.05);for(const m of [at-62,at+12]){const x=wx(m);c.beginPath();c.moveTo(x,yRail-hC*.1);c.lineTo(x,wireY-hC*.3);c.lineTo(x-hC*.5,wireY-hC*.3);c.stroke();}c.strokeStyle='#394245aa';c.lineWidth=1.4;c.beginPath();c.moveTo(wx(at-66),wireY);c.lineTo(wx(at+16),wireY);c.moveTo(wx(at-66),wireY-hC*.3);c.lineTo(wx(at+16),wireY-hC*.3);c.stroke();} // 香椎駅の 構内だけに ある 充電用の 架線
  if(electric){c.strokeStyle='#5e6a6e';c.lineWidth=Math.max(2,hC*.05);const p0=Math.floor((s-40)/50)*50;
    for(let m=p0-100;m<s+W/sc+100;m+=50){const x=wx(m);if(x<-20||x>W+20)continue;c.beginPath();c.moveTo(x,yRail-hC*.1);c.lineTo(x,wireY-hC*.3);c.lineTo(x+hC*.5,wireY-hC*.3);c.stroke();}
    c.strokeStyle='#39424599';c.lineWidth=1.2;c.beginPath();c.moveTo(0,wireY);c.lineTo(W,wireY);c.moveTo(0,wireY-hC*.3);c.lineTo(W,wireY-hC*.3);c.stroke();}
  c.fillStyle='#a79d8c';c.fillRect(0,yRail-2,W,H-yRail+2);
  c.fillStyle='#6d5a48';const sl=.65*sc,off=((s*sc)%sl+sl)%sl;for(let x=-sl+off;x<W+sl;x+=sl)c.fillRect(x,yRail+2,sl*.45,H*.03);
  c.fillStyle='#8c9296';c.fillRect(0,yRail-1,W,3);
  if(trip.scene==='bridge')bridgeDeck(c,wx,hC,yRail);
  if(trip.line.track)shinkansen(c,wx,hC,yRail,trip.scene);else if(trip.scene==='kanmon')tunnelMouths(c,wx,hC,yRail,'かんもん トンネル');
  for(const x of prefAt)prefSign(c,frontX-(x.at-s)*sc*.3,x.to,hC,yRail); // 看板は遠くの景色のように ゆっくり流す（線路と同じ速さだと 1秒ほどで 消えて 読めなかった）。県境で ちょうど 列車の先頭
  c.save();c.translate(frontX,0);c.scale(-1,1);drawTrain(c,cur,yRail,hC,{ang:-s/.43,door:doorT,light:true,wireY:electric?wireY:undefined,chargeY:wireY,up});c.restore();
  for(const p of smoke){c.fillStyle=p.dark?`rgba(55,55,58,${.5*p.life})`:`rgba(${cur.steam?'235,235,235':'90,90,90'},${(cur.steam?.6:.35)*p.life})`;c.beginPath();c.arc(wx(p.x),yRail-hC*1.3-p.y,p.r,0,Math.PI*2);c.fill();}
  platform(c,wx,0,trip.from,trip.to,hC,yRail);platform(c,wx,END,trip.to,trip.next,hC,yRail);(trip.nozomi||[]).forEach((st,i)=>platform(c,wx,passAt(i),st,null,hC,yRail,true));
  weather(c,wx,hC,yRail);
}
/* 天気（2026-10-29 子どものアイデア、ROADMAP 16）：運転画面を開いたときに1回だけ決め、走っているあいだは変えない。走り方は変えない。
   晴れ5・くもり3・雨2、虹・雷・霧は それぞれ 2%（2026-11-05 ゆかりさん：1%から上げた）。雪の降る区間（SNOW の駅どうし）だけ、雨の半分が雪。雨の音あり、アナウンスなし。
   レアの天気だけ、ドアが しまって「つぎは」の案内のあとに車内放送（2026-10-30 ゆかりさん、2026-11-05 から走りだしてから）。トンネルの中は降らない・光らない。確認用に ?tenki=hare|kumori|ame|yuki|niji|kaminari|kiri で決められる */
const TENKI={hare:'はれ',kumori:'くもり',ame:'あめ',yuki:'ゆき',niji:'にじ',kaminari:'かみなり',kiri:'きり'},TENKI_FIX=((root.location&&root.location.search||'').match(/[?&]tenki=([a-z]+)/)||[])[1];
const TENKI_SAY={kaminari:'ほんじつは、てんこうが わるく なっておりますので、あしもとに おきをつけ ください。',kiri:'ただいま、きりが でております。そとが みえにくく なっておりますので、ごちゅうい ください。',niji:'みなさま、ただいま まどの そとに、にじが みえております。'};
const SKY={hare:['#8ec5e6','#d9edf5'],niji:['#8ec5e6','#d9edf5'],kumori:['#a9b7c0','#dde3e6'],ame:['#8794a0','#bcc6cc'],yuki:['#b7c1c9','#e4e9ec'],kaminari:['#5d6974','#949fa7'],kiri:['#cfd7db','#eef1f2']};
const CLOUD={hare:['#ffffffcc',6],niji:['#ffffffcc',4],kumori:['#f1f3f4dd',12],ame:['#9aa5adee',14],yuki:['#dfe4e7ee',12],kaminari:['#6f7a83f0',14],kiri:['#ffffff99',6]};
const VEIL={kumori:'rgba(120,130,140,.08)',ame:'rgba(70,80,92,.18)',yuki:'rgba(230,235,240,.22)',kaminari:'rgba(40,48,58,.3)',kiri:'rgba(236,240,242,.74)'}; // 霧は 遠くが ほとんど 見えないくらい（2026-10-30 ゆかりさん：もう少し深く）
/* 雪の降る区間（2026-10-29）：東北新幹線の那須塩原から北・北海道新幹線、北陸新幹線の軽井沢から西、北陸本線（敦賀〜近江塩津）、湖西線の堅田から北、
   東海道新幹線の岐阜羽島〜米原（関ヶ原。JR東海が スプリンクラーで雪対策をしている区間。乗りものニュース https://trafficnews.jp/post/48453/ ）。
   湖西線は 大雪で 堅田〜近江塩津が 止まったことがある（乗りものニュース https://trafficnews.jp/post/124021 ）。東北・北陸新幹線の線引きは晴乃の判断 */
const SNOW=new Set(['那須塩原','新白河','郡山','福島','白石蔵王','仙台','古川','くりこま高原','一ノ関','水沢江刺','北上','新花巻','盛岡','いわて沼宮内','二戸','八戸','七戸十和田','新青森','奥津軽いまべつ','木古内','新函館北斗',
  '軽井沢','佐久平','上田','長野','飯山','上越妙高','糸魚川','黒部宇奈月温泉','富山','新高岡','金沢','小松','加賀温泉','芦原温泉','福井','越前たけふ','敦賀','新疋田','近江塩津',
  '永原','マキノ','近江中庄','近江今津','新旭','安曇川','近江高島','北小松','近江舞子','比良','志賀','蓬莱','和邇','小野','堅田','岐阜羽島','米原']);
function pickTenki(path){
  if(TENKI[TENKI_FIX])return TENKI_FIX;const snowy=path.slice(1).some((t,i)=>SNOW.has(path[i].id)&&SNOW.has(t.id)),r=Math.random();
  if(r<.02)return 'niji';if(r<.04)return 'kaminari';if(r<.06)return 'kiri';const u=(r-.06)/.94;return u<.5?'hare':u<.8?'kumori':snowy&&Math.random()<.5?'yuki':'ame';
}
let drops=[],flash=0,nextBolt=3,bolt=null,rainNode=null;
const tunnels=()=>trip.scene==='kanmon'?[seikanAt()]:!trip.line.track?[]:trip.scene==='seikan'?[seikanAt()]:trip.scene!=='shin'||trip.nozomi?.length?[]:[[70,135]],inTunnel=()=>tunnels().some(([a,b])=>s>=a&&s<=b);
function weatherTick(dt){
  const tk=trip.tenki,n=Math.round((tk==='yuki'?110:tk==='kaminari'?180:tk==='ame'?140:0)*W/1000),wind=v*H*.004; // 走ると 雨や 雪が うしろへ ながれる
  if(drops.length>n)drops.length=n;while(drops.length<n)drops.push({x:Math.random()*(W+H)-H*.5,y:Math.random()*H,k:Math.random()});
  for(const d of drops){if(tk==='yuki'){d.y+=dt*H*(.1+d.k*.08);d.x+=dt*(wind*8+Math.sin(d.y/40+d.k*6)*20);}else{d.y+=dt*H*(1.5+d.k*.5);d.x+=dt*H*(1.5+d.k*.5)*(.12+wind*.02);}
    if(d.y>H){d.y=-Math.random()*H*.2;d.x=Math.random()*(W+H)-H*.5;}else if(d.x>W+H*.5){d.x=-Math.random()*H*.5;d.y=Math.random()*H;}}
  if(tk==='kaminari'){flash=Math.max(0,flash-dt*2.2);nextBolt-=dt;if(nextBolt<=0){nextBolt=4+Math.random()*5;if(!inTunnel()){flash=1;const p=[[W*(.15+Math.random()*.7),0]];while(p[p.length-1][1]<H*.42){const [x,y]=p[p.length-1];p.push([x+(Math.random()-.5)*H*.08,y+H*(.04+Math.random()*.04)]);}bolt=p;rumble(.4+Math.random()*.8);}}}
  if(rainNode&&ac)rainNode.g.gain.setTargetAtTime(soundOn&&!inTunnel()?rainNode.vol:0,ac.currentTime,.3);
}
function weather(c,wx,hC,yRail){
  const tk=trip.tenki;if(tk==='kiri'){c.fillStyle='rgba(236,240,242,.34)';c.fillRect(0,0,W,H);}if(!drops.length&&!flash)return;
  c.save();const tn=tunnels(),pad=hC*.18;if(tn.length){c.beginPath();c.rect(0,0,W,H);for(const [m0,m1] of tn)c.rect(wx(m1)-pad,0,wx(m0)-wx(m1)+pad*2,H);c.clip('evenodd');}
  if(tk==='yuki'){c.fillStyle='#ffffffe6';for(const d of drops){c.beginPath();c.arc(d.x,d.y,H*(.004+d.k*.005),0,Math.PI*2);c.fill();}}
  else if(drops.length){const len=H*.045,lean=.12+v*H*.004*.02;c.strokeStyle='rgba(225,233,240,.55)';c.lineWidth=1.3;c.beginPath();for(const d of drops){c.moveTo(d.x,d.y);c.lineTo(d.x-len*lean,d.y-len);}c.stroke();}
  if(flash>0){if(bolt&&flash>.55){c.strokeStyle='#fff8d6';c.lineWidth=Math.max(2,H*.008);c.beginPath();bolt.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}c.fillStyle=`rgba(255,255,255,${flash*.4})`;c.fillRect(0,0,W,H);}
  c.restore();
}
/* 雨の音：ザーッという 雑音を くりかえす（雪は 音なし）。雷は 光ってから すこし あとに ゴロゴロ */
function rainStart(){
  const a=audio();if(!a||rainNode||!trip||!['ame','kaminari'].includes(trip.tenki))return;const n=a.sampleRate*2|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=a.createBufferSource(),hp=a.createBiquadFilter(),lp=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;src.loop=true;hp.type='highpass';hp.frequency.value=500;lp.type='lowpass';lp.frequency.value=4500;g.gain.value=0;
  src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(a.destination);src.start();rainNode={src,g,vol:trip.tenki==='kaminari'?.05:.035};
}
function rainStop(){if(rainNode){try{rainNode.src.stop();}catch(e){}rainNode=null;}}
function rumble(when){
  const a=ac;if(!a||!soundOn)return;const t0=a.currentTime+when,dur=2.4,n=a.sampleRate*dur|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++){const u=i/n;d[i]=(Math.random()*2-1)*Math.min(1,u*12)*Math.pow(1-u,2)*(.6+.4*Math.sin(u*23));}
  const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=160;g.gain.value=.5;s.buffer=buf;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t0);
}
/* 新幹線（2026-10-04）：むこうがわの防音壁と、トンネル（区間のまんなかあたり）。トンネルの中は暗く、入口は コンクリートの坑口 */
function shinkansen(c,wx,hC,yRail,scene){
  const view=!['shin','seikan'].includes(scene),wallTop=yRail-hC*(view?.16:.5);c.fillStyle='#c9cdcf';c.fillRect(0,wallTop,W,yRail-wallTop);c.fillStyle='#b3b8bb';c.fillRect(0,wallTop,W,hC*.06);
  c.strokeStyle='#a9aeb1';c.lineWidth=1;const step=hC*.9,off=((s*(hC*5/20))%step+step)%step;for(let x=off-step;x<W+step;x+=step){c.beginPath();c.moveTo(x,wallTop+hC*.06);c.lineTo(x,yRail);c.stroke();}
  tunnelMouths(c,wx,hC,yRail,scene==='seikan'?'せいかん トンネル':'');
}
// トンネルの中は暗く、入口は コンクリートの坑口。名前があれば 入口の上に（新幹線・関門トンネル）
function tunnelMouths(c,wx,hC,yRail,name){
  for(const [m0,m1] of tunnels()){const x0=wx(m1),x1=wx(m0);if(x1<-50||x0>W+50)continue;
    c.fillStyle='#2a2f33';c.fillRect(x0,0,x1-x0,yRail);c.fillStyle='#f3d27a55';for(let m=m0+8;m<m1;m+=16){const x=wx(m);c.fillRect(x-3,H*.25,6,3);}
    for(const x of [x0,x1]){c.fillStyle='#9ea4a7';c.fillRect(x-hC*.18,0,hC*.36,yRail);c.fillStyle='#878d90';c.fillRect(x-hC*.18,yRail-hC*1.9,hC*.36,hC*.12);}
    if(name){c.fillStyle='#f3f1e8';c.font=`bold ${Math.round(hC*.22)}px sans-serif`;c.textAlign='center';for(const x of [x0,x1])c.fillText(name,x,yRail-hC*2.15);}}
}
// 瀬戸大橋：橋の下は海。つり橋の塔と ケーブル、線路のまわりの トラス（うしろ）、線路の下の けた（まえ）。橋の入口に「せとおおはし」
function bridgeBack(c,wx,hC,yRail){
  const [m0,m1]=bridgeAt(),x0=Math.max(-60,wx(m1)),x1=Math.min(W+60,wx(m0));if(x1<=x0)return;
  const g=c.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'#4e8fb5');g.addColorStop(1,'#3f7fa6');c.fillStyle=g;c.fillRect(x0,H*.56,x1-x0,H*.44); // 岸の家は かくす
  const col='#c5ced2',dark='#a3aeb3',chord=yRail-hC*1.85,top=yRail-hC*3.6;
  const towers=[];for(let m=m0+25;m<=m1-15;m+=75)towers.push(m);
  c.strokeStyle='#8e9ba1';c.lineWidth=Math.max(1.5,hC*.04);
  for(let i=0;i+1<towers.length;i++){const a=wx(towers[i]),b=wx(towers[i+1]),mid=(a+b)/2;if(Math.max(a,b)<-80||Math.min(a,b)>W+80)continue;
    c.beginPath();c.moveTo(a,top);c.quadraticCurveTo(mid,chord+hC*.9,b,top);c.stroke(); // ケーブル
    c.lineWidth=1;for(let k=1;k<12;k++){const u=k/12,x=a+(b-a)*u,y=(1-u)*(1-u)*top+2*u*(1-u)*(chord+hC*.9)+u*u*top;c.beginPath();c.moveTo(x,y);c.lineTo(x,chord);c.stroke();}c.lineWidth=Math.max(1.5,hC*.04);}
  for(const m of towers){const x=wx(m);if(x<-80||x>W+80)continue;c.fillStyle=col;c.fillRect(x-hC*.2,top-hC*.15,hC*.12,yRail-top+hC*.15);c.fillRect(x+hC*.08,top-hC*.15,hC*.12,yRail-top+hC*.15);
    c.fillStyle=dark;for(const y of [top,top+hC*.9,chord-hC*.2])c.fillRect(x-hC*.2,y,hC*.4,hC*.1);}
  c.strokeStyle=dark;c.lineWidth=Math.max(2,hC*.05);c.beginPath();c.moveTo(x0,chord);c.lineTo(x1,chord);c.stroke(); // トラス
  c.lineWidth=Math.max(1.5,hC*.035);const step=hC*.9,off=((s*(hC*5/20))%step+step)%step;c.beginPath();
  for(let x=off-step*2;x<W+step;x+=step){if(x<x0||x+step>x1)continue;c.moveTo(x,chord);c.lineTo(x+step/2,yRail-hC*.05);c.lineTo(x+step,chord);}c.stroke();
  c.fillStyle='#f3f1e8';c.strokeStyle='#40525a';c.lineWidth=3;c.font=`bold ${Math.round(hC*.22)}px sans-serif`;c.textAlign='center';
  for(const m of [m0,m1]){const x=wx(m);if(x<-100||x>W+100)continue;c.strokeText('せとおおはし',x,chord-hC*.35);c.fillText('せとおおはし',x,chord-hC*.35);}
}
function bridgeDeck(c,wx,hC,yRail){
  const [m0,m1]=bridgeAt(),x0=Math.max(-60,wx(m1)),x1=Math.min(W+60,wx(m0));if(x1<=x0)return;
  c.fillStyle='#3f7fa6';c.fillRect(x0,yRail+H*.075,x1-x0,H);c.strokeStyle='#ffffff55';c.lineWidth=1.5;
  for(let k=0;k<8;k++){const px=((k*173+s*hC*5/20*.6)%(W+60))-30;if(px<x0||px>x1)continue;const py=yRail+H*(.09+(k%3)*.012);c.beginPath();c.moveTo(px,py);c.lineTo(px+14,py);c.stroke();}
  c.fillStyle='#9aa6ab';c.fillRect(x0,yRail+H*.035,x1-x0,H*.04);c.fillStyle='#7d898e';c.fillRect(x0,yRail+H*.07,x1-x0,H*.008); // けた
}
// 富士山：遠くに大きく、ゆっくり うごく。頭は 平らで 雪をかぶる。手前は いつもの 山と たんぼ
function fuji(c,sc){
  const mx=W*.6+s*sc*.012,top=H*.08,base=H*.6,half=W*.62,cap=W*.035;
  c.fillStyle='#6f87a0';c.beginPath();c.moveTo(mx-half,base);c.quadraticCurveTo(mx-half*.35,base-H*.18,mx-cap,top);c.lineTo(mx+cap,top);c.quadraticCurveTo(mx+half*.35,base-H*.18,mx+half,base);c.fill();
  c.fillStyle='#fbfcfd';c.beginPath();c.moveTo(mx-cap,top);c.lineTo(mx+cap,top);c.lineTo(mx+cap*2.6,top+H*.08);
  for(let k=0;k<=8;k++){const u=k/8,x=mx+cap*2.6-u*cap*5.2;c.lineTo(x,top+H*(k%2?.13:.09)+Math.sin(k*1.7)*H*.008);}
  c.lineTo(mx-cap*2.6,top+H*.08);c.closePath();c.fill();
  hills(c,sc);
}
function sea(c,sc){
  const mx=W*.62+s*sc*.035,seaY=H*.5; // 沖の島
  c.fillStyle='#7f9aa4';c.beginPath();c.moveTo(mx-W*.5,seaY);c.bezierCurveTo(mx-W*.3,seaY-H*.08,mx-W*.15,seaY-H*.22,mx,seaY-H*.27);c.bezierCurveTo(mx+W*.08,seaY-H*.2,mx+W*.12,seaY-H*.23,mx+W*.2,seaY-H*.16);c.bezierCurveTo(mx+W*.35,seaY-H*.08,mx+W*.45,seaY-H*.03,mx+W*.6,seaY);c.fill();
  c.fillStyle='#96b0b8';c.beginPath();c.moveTo(mx-W*.9,seaY);c.bezierCurveTo(mx-W*.75,seaY-H*.06,mx-W*.62,seaY-H*.1,mx-W*.5,seaY-H*.05);c.lineTo(mx-W*.45,seaY);c.fill();
  const g=c.createLinearGradient(0,seaY,0,H*.7);g.addColorStop(0,'#4e8fb5');g.addColorStop(1,'#6fb0cf');c.fillStyle=g;c.fillRect(0,seaY,W,H*.25);
  c.strokeStyle='#ffffff55';c.lineWidth=1.5;for(let k=0;k<14;k++){const px=((k*137+s*sc*.12)%(W+60))-30,py=seaY+H*(.02+((k*7)%5)*.035);c.beginPath();c.moveTo(px,py);c.lineTo(px+14,py);c.stroke();}
  c.strokeStyle='#3d4b4f';c.lineWidth=1.2; // かきいかだ
  for(let k=0;k<5;k++){const px=((k*310+s*sc*.18)%(W+300))-150,py=seaY+H*(.05+(k%2)*.05),rw=H*.22,rh=H*.018;
    for(let j=0;j<=6;j++){c.beginPath();c.moveTo(px+j*rw/6,py);c.lineTo(px+j*rw/6-rh,py+rh);c.stroke();}c.beginPath();c.moveTo(px,py);c.lineTo(px+rw,py);c.moveTo(px-rh,py+rh);c.lineTo(px+rw-rh,py+rh);c.stroke();}
  const landY=H*.7;c.fillStyle='#9fbf86';c.fillRect(0,landY,W,H);
  for(let k=0;k<12;k++){const px=((k*190+s*sc*.45)%(W+300))-150,hh=H*(.05+(k%3)*.018);
    if(k%3===1){c.fillStyle='#5f8c55';c.beginPath();c.arc(px,landY-hh*.4,hh*.7,0,Math.PI*2);c.fill();}
    else{c.fillStyle=['#e8e1d3','#d9d2c4','#efe9dc'][k%3];c.fillRect(px,landY-hh,hh*1.6,hh);c.fillStyle=['#7a4b3a','#465a6b','#8a6a45'][k%3];c.beginPath();c.moveTo(px-hh*.15,landY-hh);c.lineTo(px+hh*.8,landY-hh*1.55);c.lineTo(px+hh*1.75,landY-hh);c.fill();}}
}
function hills(c,sc){
  const ridge=(p,base,amp,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);const off=s*sc*p;for(let x=0;x<=W+20;x+=20){const u=(x-off)/W;c.lineTo(x,base-amp*(.55+.25*Math.sin(u*5.1+seed)+.2*Math.sin(u*11.3+seed*2)));}c.lineTo(W,H);c.fill();};
  ridge(.03,H*.52,H*.26,'#a7bcc0',1);ridge(.08,H*.6,H*.2,'#86a58f',4);
  const fieldY=H*.6;c.fillStyle='#b9cf8f';c.fillRect(0,fieldY,W,H);
  c.strokeStyle='#a2bb78';c.lineWidth=2;for(let k=0;k<5;k++){const y=fieldY+H*(.02+k*.022);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();} // たんぼの あぜ
  for(let k=0;k<7;k++){const px=loop(k,260,.3,sc),y=fieldY+H*.02;c.strokeStyle='#8fa865';c.beginPath();c.moveTo(px,y);c.lineTo(px-H*.05,fieldY+H*.11);c.stroke();}
  for(let k=0;k<10;k++){const px=loop(k,210,.5,sc),hh=H*(.05+rnd(k)*.04),y=H*.72;
    if(rnd(k+9)<.6){c.fillStyle=rnd(k+3)<.5?'#4f7d4a':'#628f55';c.beginPath();c.ellipse(px,y-hh*.7,hh*.45,hh*.8,0,0,Math.PI*2);c.fill();c.fillStyle='#6b4f3a';c.fillRect(px-2,y-hh*.1,4,hh*.2);}
    else{c.fillStyle='#ece5d6';c.fillRect(px,y-hh,hh*1.5,hh);c.fillStyle='#5b5f66';c.beginPath();c.moveTo(px-hh*.2,y-hh);c.lineTo(px+hh*.75,y-hh*1.6);c.lineTo(px+hh*1.7,y-hh);c.fill();}}
  c.fillStyle='#9fbf86';c.fillRect(0,H*.72,W,H);
}
function town(c,sc){
  for(const [p,base,col,win] of [[.05,H*.62,'#b8c6cf',null],[.18,H*.7,null,'#e9f2f6']]){
    for(let k=0;k<16;k++){const bw=W*(.07+rnd(k*7+p*100)*.06),px=loop(k,W*.14,p,sc),bh=H*(win?.14+rnd(k+p)*.2:.2+rnd(k*3)*.22);
      c.fillStyle=col||['#d7d2c8','#c9d3d8','#e3ddd0','#b9c2c9'][k%4];c.fillRect(px,base-bh,bw,bh);
      if(win){c.fillStyle='#7f98a8';for(let y=base-bh+6;y<base-8;y+=12)for(let x=px+5;x<px+bw-8;x+=11)c.fillRect(x,y,6,6);}}}
  c.fillStyle='#b9bdb8';c.fillRect(0,H*.7,W,H);c.fillStyle='#8f9591';c.fillRect(0,H*.72,W,H*.02); // 道路
  for(let k=0;k<9;k++){const px=loop(k,230,.45,sc);c.fillStyle='#5f8c55';c.beginPath();c.arc(px,H*.7,H*.035,0,Math.PI*2);c.fill();}
}
function cloud(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.arc(x+r*1.1,y-r*.4,r*1.2,0,Math.PI*2);c.arc(x+r*2.3,y,r*.9,0,Math.PI*2);c.fill();}
function platform(c,wx,stop,st,next,hC,yRail,pass=false){
  const a=wx(stop+(pass?15:18)),b=wx(stop-(pass?25:70));if(Math.max(a,b)<-400||Math.min(a,b)>W+400)return;
  const x0=Math.min(a,b),x1=Math.max(a,b),top=yRail-hC*.3,font='-apple-system,"Hiragino Sans",sans-serif';
  c.fillStyle='#d8d4ca';c.fillRect(x0,top,x1-x0,yRail-top+H);c.fillStyle='#f2c230';c.fillRect(x0,top+hC*.06,x1-x0,hC*.06);c.fillStyle='#b9b3a6';c.fillRect(x0,top,x1-x0,hC*.04);
  const sx=wx(stop);if(!pass){c.fillStyle='#2b3336';c.fillRect(sx-1.5,top-hC*.55,3,hC*.55); // 停止位置目標
  c.fillStyle='#fff';c.strokeStyle='#e0572e';c.lineWidth=2.5;c.beginPath();c.rect(sx-hC*.17,top-hC*.85,hC*.34,hC*.32);c.fill();c.stroke();
  c.fillStyle='#e0572e';c.font=`900 ${hC*.22}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText('3',sx,top-hC*.69);}
  const bw=Math.min(hC*2.6,W*.3),bh=hC*.95,by=top-hC*1.35,nx=wx(stop+Math.min(9,(W*.37-bw/2-8)/(wx(stop)-wx(stop+1)))); // 駅名標（縦長の画面では小さくして、画面の左からはみ出さない位置へ寄せる）
  c.fillStyle='#2b3336';c.fillRect(nx-bw*.35,by+bh,4,top-by-bh);c.fillRect(nx+bw*.35,by+bh,4,top-by-bh);
  c.fillStyle='#fff';c.fillRect(nx-bw/2,by,bw,bh);c.strokeStyle='#9aa4a6';c.lineWidth=1;c.strokeRect(nx-bw/2,by,bw,bh);
  c.fillStyle=trip.line.color;c.fillRect(nx-bw/2,by+bh*.62,bw,bh*.14);
  const fit=(t,w,px,max)=>{c.font=`${w} ${px}px ${font}`;const m=c.measureText(t).width;if(m>max)c.font=`${w} ${px*max/m}px ${font}`;}; // 長い駅名は 看板から はみ出さないよう 小さく
  c.fillStyle='#193d47';c.textAlign='center';c.textBaseline='alphabetic';fit(st.reading,800,Math.min(bh*.36,bw*.9/Math.max(3,st.reading.length)),bw*.92);c.fillText(st.reading,nx,by+bh*.45);
  fit(st.name,700,bh*.14,bw*.92);c.fillText(st.name,nx,by+bh*.58);
  if(next){c.textAlign='left';fit('← '+next.reading,700,bh*.14,bw*.94);c.fillText('← '+next.reading,nx-bw*.47,by+bh*.93);}
}

/* ---------- 車両をえらぶ ---------- */
function thumb(canvas,t,locked){
  const dpr=Math.min(2,root.devicePixelRatio||1),w=canvas.clientWidth||220,hh=84;canvas.width=w*dpr;canvas.height=hh*dpr;
  const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const h=30,yRail=hh*.72+h*.1;
  c.save();c.translate(w-12,0);drawTrain(c,t,yRail,h,{ang:0,door:0,light:!locked});c.restore();
  c.fillStyle='#8a8172';c.fillRect(0,yRail,w,2);
  if(locked){c.globalCompositeOperation='source-atop';c.fillStyle='#3f5057';c.fillRect(0,0,w,yRail);c.globalCompositeOperation='source-over';c.fillStyle='#fff';c.font='900 26px system-ui';c.textAlign='center';c.fillText('？',w*.55,yRail-h*.45);}
}
function choose(){
  stopMotor();phase='ready';showScreen('choose');const g=$('drive-grid');g.innerHTML='';g.style.setProperty('--line',trip.line.color);
  // Only the trains for this track (2026-10-18, ゆかりさん's 1+3): the ones the child has first, then the ones still to come; the rest are in the card book.
  // ここを はしる でんしゃ (2026-12-23, ゆかりさん's A): the trains that run on this very section come first, the ones that used to with a むかし tag; the others stay a tap away (runs.js).
  const have=t=>trip.owned.includes(t.id),path=[trip.from,...(trip.nozomi||[]),trip.to].map(s=>s.id),here=root.RailRuns?.here(trip.line,path,new Date().toLocaleDateString('sv'))||{},KINDS=['ふつう','かいそく','しんかんせん','とっきゅう','かんこう','かもつ'],
    all=TRAINS.filter(rideable).sort((a,b)=>have(b)-have(a)),near=all.filter(t=>t.id in here).sort((a,b)=>have(b)-have(a)||here[a.id]-here[b.id]||KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind)),far=all.filter(t=>!(t.id in here));
  const grid=list=>{const d=document.createElement('div');d.className='drive-grid';for(const t of list)d.appendChild(trainButton(t,have(t),here[t.id]));return d;},draw=d=>requestAnimationFrame(()=>d.querySelectorAll('.drive-train').forEach(b=>thumb(b.querySelector('canvas'),byId[b.dataset.train],b.disabled)));
  if(!near.length){const d=grid(far);g.appendChild(d);draw(d);return;}
  const h=document.createElement('h3');h.className='drive-here';h.textContent='ここを はしる でんしゃ';const top=grid(near);top.classList.add('near');g.append(h,top);draw(top);
  if(!far.length)return;
  const more=document.createElement('button'),rest=grid(far);more.id='drive-others';more.type='button';rest.hidden=true;const label=()=>{more.textContent=`ほかの でんしゃ ${rest.hidden?'▼':'▲'}`;more.setAttribute('aria-expanded',String(!rest.hidden));};
  more.onclick=()=>{rest.hidden=!rest.hidden;label();if(!rest.hidden)draw(rest);};label();g.append(more,rest);
}
function trainButton(t,have,old){
  const card=trip.cards.find(c=>c.id===t.id),b=document.createElement('button');
  b.className='drive-train '+(have?'ok':'locked')+(t.id===cur.id?' current':'');b.disabled=!have;b.dataset.train=t.id;
  b.innerHTML=`<canvas aria-hidden="true"></canvas>${old?'<i class="drive-old">むかし</i>':''}<span class="drive-train-body"><small>${have?esc(t.reading):'？？？'}</small><b>${have?esc(t.name):'？？？？'}</b><span>${have?(t.id===cur.id?'いま えらんでいる でんしゃ':'▶ これで はしる'):card&&card.first&&card.first!==true?`${esc(root.RailRoutes?.lines.find(l=>l.id===card.first)?.name||'')}を かいつうすると のれるよ`:`${esc(card?root.RailRoutes?.stations[card.station]?.name||card.station:'')}えきで のれるように なるよ`}</span></span>`;
  b.onclick=()=>{trip.onTrain(t.id);start(t.id);};return b;
}

let wired=false;
function wire(){
  if(wired)return;wired=true;cv=$('drive-canvas');ctx=cv.getContext('2d');new ResizeObserver(resize).observe(cv);
  document.querySelectorAll('#drive .notch').forEach(b=>b.addEventListener('click',()=>{if(phase==='run')setNotch(+b.dataset.n);}));
  $('drive').addEventListener('keydown',e=>{if(phase!=='run'||e.target.closest('button:not(.notch)'))return;if(e.key==='ArrowUp'){setNotch(Math.min(1,notch+1));e.preventDefault();}if(e.key==='ArrowDown'){setNotch(Math.max(-1,notch-1));e.preventDefault();}});
  $('drive-door').onclick=()=>{
    if(phase!=='ready')return;audio();if(!motor)makeMotor(cur);rainStart();$('drive-door').disabled=true;$('drive-change').hidden=true;chime();doorTarget=0;setMsg('ドアが しまります…');
    later(()=>{if(phase!=='ready')return;phase='run';$('drive-door').hidden=true;setNotch(0);setMsg('「すすむ」で しゅっぱつ！');$('drive-led').textContent=`つぎは ${trip.to.reading}`;say(`つぎは、${spoken(trip.to)}。${spoken(trip.to)} です。`,TENKI_SAY[trip.tenki]&&(()=>{tenkiTalk=true;say(TENKI_SAY[trip.tenki],()=>{const f=tenkiTalk;tenkiTalk=false;if(typeof f==='function')f();});}));},1300); // レアの天気の放送は 走りだしてから（ドアを しめると 発車の案内が 止まって 聞こえなかった。2026-11-05 ゆかりさん）
  };
  const hb=$('drive-horn');
  hb.addEventListener('pointerdown',e=>{e.preventDefault();try{hb.setPointerCapture(e.pointerId);}catch(_){}hornStart();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>hb.addEventListener(n,hornStop));
  hb.addEventListener('contextmenu',e=>e.preventDefault());
  hb.addEventListener('click',e=>{if(e.detail===0){hornStart();setTimeout(hornStop,700);}});
  $('drive-skip').onclick=skipRun;$('drive-change').onclick=choose;$('drive-back').onclick=()=>start(cur.id);$('drive-again').onclick=()=>start(cur.id);$('drive-done').onclick=finish;
  $('drive-sound').onclick=toggleSound;
  $('drive').addEventListener('cancel',e=>{e.preventDefault();if(!$('drive-choose').hidden)start(cur.id);else if(phase==='arrived')finish();else skipRun();});
}
/* 開通した区間を走る。from→to、next は to の先の駅（駅名標の矢印用）。owned は乗れる車両の id */
function open(o){
  wire();loadSfx();$('drive-heading').textContent=o.trial?'おためし うんてん':o.nozomi&&o.line.freight?'コンテナを はこぶよ！':o.nozomi?`${o.line.express||'のぞみ'}で しゅっぱつ！`:o.ride?'しゅっぱつ！':'かいつう！';const path=[o.from,...(o.nozomi||[]),o.to],scenes=path.slice(1).map((t,i)=>sceneFor(path[i],t,o.line));trip={...o,line:{...o.line,express:o.line.express||(o.line.freight?'かもつ':'のぞみ')},nozomi:o.nozomi||null,scene:['seikan','bridge','kanmon','fuji','lake'].find(x=>scenes.includes(x))||scenes[0],seikanAt:scenes.findIndex(x=>x==='seikan'||x==='kanmon'),tenki:pickTenki(path)};drops=[];flash=0;bolt=null;nextBolt=3;rainStop();$('drive-canvas').setAttribute('aria-label',`でんしゃが はしる けしき（${TENKI[trip.tenki]}）`);END=BASE+PASS_GAP*(trip.nozomi?.length||0)+(['seikan','bridge','kanmon'].includes(trip.scene)?SEIKAN_LONG:0);trip.seenFirst=o.seenPrefs||null;prefAt=prefBorders(path);$('drive-title').classList.toggle('long',(o.from.name+o.to.name).length>6);$('drive-title').innerHTML=`<ruby>${esc(o.from.name)}<rt>${esc(o.from.reading)}</rt></ruby><i style="background:${o.line.color}"></i><ruby>${esc(o.to.name)}<rt>${esc(o.to.reading)}</rt></ruby>`;
  $('drive-from').textContent=o.from.reading;$('drive-to').textContent=o.to.reading;$('drive-arrive-title').innerHTML=`<ruby>${esc(o.to.name)}<rt>${esc(o.to.reading)}</rt></ruby> に とうちゃく！`;
  if(!$('drive').open)$('drive').showModal();start(o.train);
}
// のりかえ案内：チャイムのあとに読み上げ
function norikae(text){if(!audio())return;chime();setTimeout(()=>say(text),900);}
soundUI();
root.RailDrive={open,pon,norikae,seikai,cardGet,retry,say,toggleSound,soundTest,loadSfx,stationScene,prefInk,TRAINS,STARTER};
})(globalThis);
