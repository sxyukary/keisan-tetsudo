// どの車両が どこを走るか（ROADMAP 20 の③、2026-12-23）。運転画面の車両えらびで「ここを はしる でんしゃ」を上に出すための表。cards.js・drive.js と同じ id。
// 1つの区間は [路線の id, はしの駅, はしの駅, むかし]。駅を書かなければ その路線ぜんぶ。むかし：true＝もう その区間を走っていない（「むかし」の札）、'2027-02-01' のような日＝その日から むかし。
// 同じ形式の車両なら、絵の色や番台が すこし ちがっても入れる（103系は オレンジや水色の線も）。臨時や観光の列車も入れる。期間が おわった ラッピングは「むかし」に しない。
// もと：2026-12-23 に ウィキペディア日本語版の 各路線の「使用車両」（現在・過去）と、cards.js の factSource。公式では 未確認の ところが ある。どこにも 出てこない車両は「ほかの でんしゃ」（WAIT。テストが 見張る）
(function(r){
// 貨物列車：神戸のほうへは 大阪駅を 通らず 北方貨物線で 尼崎へ。新大阪〜大阪〜西九条は 安治川口へ いく 貨物（梅田貨物線）
const RUNS={
 redwing:[['sanyo','新山口','福山'],['kure'],['kabe']],
 carp:[['sanyo','新山口','福山'],['kure']],
 rose:[['sanyo','新山口','福山'],['kure']],
 greenmover:[['sanyo','新山口','福山'],['kure'],['kabe']],
 urara:[['sanyo','三原','姫路'],['seto','岡山','児島']],
 kizashi:[['sanyo','下関','岩国']],
 115:[['sanyo','下関','岩国'],['sanyo','岩国','三原',true],['sanyo','三原','姫路'],['seto','岡山','児島'],['kabe',,,true],['kure',,,true],['kobe','姫路','西明石',true]],
 123:[['sanyo','下関','宇部'],['kabe',,,true]],
 415:[['sanyo','門司','下関'],['kagoshima'],['nagasaki'],['sasebo']],
 103:[['yamanote',,,true],['kanjo',,,true],['yumesaki',,,true],['yamatoji',,,true],['kyoto',,,true],['kobe',,,true],['kabe',,,true],['kure',,,true]],
 e235:[['yamanote']],
 mizukaze:[['sanyo','下関','姫路'],['kobe'],['kyoto','京都','大阪']],
 hanaakari:[['sanyo','岩国','広島']],
 ginga:[['sanyo','下関','姫路'],['kobe'],['kyoto','京都','大阪']],
 etsetora:[['kure'],['sanyo','広島','海田市'],['sanyo','三原','尾道']],
 lamalle:[['sanyo','三原','岡山'],['seto'],['yosan']],
 marineliner:[['seto'],['yosan']],
 7200:[['yosan']],
 anpantorokko:[['seto'],['yosan']],
 kiha40:[['geibi'],['gantoku'],['sanyo','徳山','櫛ケ浜'],['seiryu'],['kabe',,,true],['kashii',,,true]],
 kiha47:[['geibi'],['gantoku'],['sanyo','徳山','櫛ケ浜'],['nagasaki','佐賀','久保田'],['kabe',,,true],['kashii',,,true],['sasebo',,,true]],
 nt3001:[['seiryu'],['gantoku','岩国','川西']],
 nt3002:[['seiryu'],['gantoku','岩国','川西']],
 nt3003:[['seiryu'],['gantoku','岩国','川西']],
 nt3004:[['seiryu'],['gantoku','岩国','川西']],
 c57:[['kure',,,true],['sasebo',,,true]],
 813:[['kagoshima'],['nagasaki'],['sasebo',,,true]],
 811:[['kagoshima'],['nagasaki'],['sasebo']],
 817:[['kagoshima'],['nagasaki'],['sasebo']],
 821:[['kagoshima']],
 dencha:[['kashii'],['kagoshima','二日市','折尾']],
 883:[['kagoshima','博多','小倉']],
 885:[['kagoshima','鳥栖','小倉'],['nagasaki'],['sasebo']],
 787:[['kagoshima'],['nagasaki'],['sasebo']],
 521:[['hokurikuhon'],['kosei','近江塩津','近江今津']],
 '683-4000':[['hokurikuhon'],['kosei'],['kyoto']],
 '683-8000':[['hokurikuhon'],['kosei'],['kyoto']],
 225:[['hokurikuhon'],['kosei'],['kyoto'],['kobe'],['sanyo','上郡','姫路'],['kanjo','福島（大阪）','天王寺']],
 '223-2000':[['hokurikuhon'],['kosei'],['kyoto'],['kobe'],['sanyo','上郡','姫路']],
 223:[['kanjo']],
 aseat:[['kyoto'],['kobe'],['sanyo','網干','姫路']],
 221:[['kanjo'],['yamatoji'],['kosei','永原','山科'],['kyoto',,,true],['kobe',,,true]],
 207:[['kyoto'],['kobe','加古川','大阪'],['kosei','近江今津','山科',true]],
 321:[['kyoto'],['kobe','加古川','大阪'],['kosei','近江舞子','山科',true]],
 323:[['kanjo'],['yumesaki']],
 haruka:[['kyoto'],['kanjo','大阪','天王寺']],
 annei:[['yamatoji'],['kanjo','大阪','天王寺'],['kyoto','新大阪','大阪']],
 hamakaze:[['kobe']],
 rakuraku:[['kyoto','京都','大阪'],['kobe'],['sanyo','網干','姫路']],
 hot7000:[['kyoto','京都','大阪'],['kobe'],['sanyo','上郡','姫路']],
 ef210:[['sanyo','幡生','姫路'],['kobe','姫路','尼崎'],['kyoto'],['kanjo','大阪','西九条'],['seto'],['yosan'],['yumesaki','西九条','安治川口'],['kamotsu','下関貨物駅','広島貨物ターミナル']],
 'ef210-300':[['sanyo','幡生','姫路'],['kobe','姫路','尼崎'],['kyoto'],['kanjo','大阪','西九条'],['yumesaki','西九条','安治川口'],['kamotsu','下関貨物駅','広島貨物ターミナル']],
 'ef510-300':[['kagoshima','鳥栖','門司'],['kamotsu','福岡貨物ターミナル','北九州貨物ターミナル']],
 m250:[['kyoto'],['kanjo','大阪','西九条'],['yumesaki','西九条','安治川口']],
 ef10:[['sanyo','門司','下関',true]],
 n700a:[['tokaido'],['shinkansen']],
 n700s:[['tokaido'],['shinkansen']],
 mizuho:[['shinkansen'],['kyushu']],
 railstar:[['shinkansen']],
 500:[['shinkansen',,,'2027-08-01'],['tokaido',,,true]],
 zero:[['tokaido',,,true],['shinkansen',,,true]],
 doctoryellow:[['tokaido',,,'2027-02-01'],['shinkansen',,,'2027-02-01']],
 800:[['kyushu']],
 kuma800:[['kyushu']],
 e5:[['tohoku'],['hokkaido']],
 h5:[['tohoku'],['hokkaido']],
 e6:[['tohoku','東京','盛岡']],
 e8:[['tohoku','東京','福島']],
 200:[['tohoku',,,true],['hokuriku','大宮','高崎',true]],
 e7:[['hokuriku'],['tohoku','東京','大宮']],
 w7:[['hokuriku'],['tohoku','東京','大宮']],
 e2asama:[['hokuriku','大宮','長野',true],['tohoku','東京','大宮',true]],
 easti:[['tohoku'],['hokkaido'],['hokuriku']],
 'n700s-kamome':[['nishikyushu']]
};
// まだ どの区間にも 入れていない車両：9600形（鹿児島本線の どこを 走ったか 未確認）・227系1000番台（王寺から先の 和歌山線・桜井線の車両。その線路は まだ ない）
const WAIT=['9600','227-1000'];
/* path は 通る駅の id（出発・とおりすぎる駅・着く駅）。1駅ぶんでも走っていれば「ここを走る」。返す値：{車両の id: むかしか}。いまも走る区間が まじれば むかしに しない */
function here(line,path,day){
  const at=path.map(s=>line.stations.indexOf(s)),out={},whole=line.stations.length;
  for(const id in RUNS)for(const [l,a,b,old] of RUNS[id]){
    if(l!==line.id)continue;const i=a?line.stations.indexOf(a):0,j=b?line.stations.indexOf(b):whole-1,lo=Math.min(i,j),hi=Math.max(i,j);
    if(!at.slice(1).some((q,k)=>{const p=[at[k],q].filter(x=>x>=0);return p.length&&p.every(x=>x>=lo&&x<=hi);}))continue;
    const past=typeof old==='string'?day>=old:!!old;out[id]=id in out?out[id]&&past:past;}
  return out;
}
const api={RUNS,WAIT,here};if(typeof module!=='undefined')module.exports=api;else r.RailRuns=api;})(globalThis);
