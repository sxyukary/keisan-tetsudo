/* オフライン対応（2026-12-10）。版ごとに1つの保存。ページは sw.js?v=<版> で登録する（もじ鉄・もじまちと同じ作り）。 */
'use strict';
const VERSION=new URL(self.location.href).searchParams.get('v')||'dev',CACHE='keisan-tetsudo-'+VERSION,NAV_TIMEOUT=4000;
// index.html とそこから読むファイル（?v=<版> つき）は必ず。写真・音は assets/files.json から、できるだけ。
async function precache(){
 const cache=await caches.open(CACHE),response=await fetch('index.html',{cache:'no-store'});
 if(!response.ok)throw Error('index.html '+response.status);
 const html=await response.text(),linked=[...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m=>m[1]);
 await cache.put('index.html',new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 await cache.addAll([...new Set(linked)]);
 const list=await(await fetch('assets/files.json',{cache:'no-store'})).json();
 await Promise.allSettled(list.map(url=>cache.match(url).then(hit=>hit||cache.add(url))));
}
self.addEventListener('install',event=>event.waitUntil(precache().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('keisan-tetsudo-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
// ページ：通信できれば新しい版、できなければ（4秒待っても来なければ）保存した版
async function page(request){
 const fallback=new URL(request.url).pathname.endsWith('sources.html')?'sources.html':'index.html';
 const timeout=new Promise(resolve=>setTimeout(resolve,NAV_TIMEOUT,null));
 try{const response=await Promise.race([fetch(request),timeout]);if(response)return response;}catch{}
 return (await caches.match(fallback,{cacheName:CACHE}))||fetch(request);
}
// ファイル：保存したものを先に。?v=<べつの版> のファイルは、保存してある この版のもので答えない（版を上げた直後の1回めに、新しい index.html へ 前の版の app.js を返さないため。もじまち 2026-11-15）。通信できないときだけ 保存したもの
async function file(request){
 const v=new URL(request.url).searchParams.get('v'),other=v!==null&&v!==VERSION;
 const cache=await caches.open(CACHE),hit=await cache.match(request)||!other&&await cache.match(request,{ignoreSearch:true});
 if(hit)return hit;
 if(other){try{return await fetch(request,{cache:'no-store'});}catch(e){const old=await cache.match(request,{ignoreSearch:true});if(old)return old;throw e;}}
 const response=await fetch(request);
 if(response.ok&&!/\.html$/.test(new URL(request.url).pathname))cache.put(request,response.clone());
 return response;
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL('./',self.location.href).pathname))return;
 // 「アプリを最新に更新」の確かめ（index.html?update=…）は いつも通信で。保存した index.html で答えると、電波がなくても「最新版を開きます」になってしまう
 if(request.mode!=='navigate'&&url.searchParams.has('update'))return;
 event.respondWith(request.mode==='navigate'?page(request):file(request));
});
