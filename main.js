'use strict';
const $=s=>document.querySelector(s);
const iconPaths={
 save:'<path d="M6 20.7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15.7l-6-4.3z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
 download:'<path d="M12 3v11m-4-4 4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 info:'<circle cx="12" cy="12" r="9.25"/><path d="M12 11v5.5m0-9v.25"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6"/>',
 sort:'<path d="M3 6h18M3 12h12M3 18h6"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 spark:'<path d="m10 4 2.2 6.1L18 12.5l-5.8 2.1L10 21l-2.2-6.4L2 12.5l5.8-2.4zM19 2v6m-3-3h6"/>'
};
const ico=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[k]+'</svg>';
document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=ico(n.dataset.i));
const safe=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const norm=x=>x.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0080-\uffff]/g,'');
const byCode=new Map(), byID=new Map(), games=window.catalog;
const dogImage = token => 'https://apkdog.in/images:' + token;
const shivaSource = 'https://shiva-fruit.apkdog.in/';
if (!games.some(g=>g.ed.some(e=>e.bundle==='com.Shiva.Fruit'))) {
 games.push({
  code:'J125',name:'Shiva Fruit',platform:'Android',kind:'Candidate',
  ed:[{name:'Shiva Fruit',by:'web.resk',date:'2017-12-08',dateLabel:'Last checked',
   url:shivaSource,source:'APK.dog',platform:'Android',id:'',bundle:'com.Shiva.Fruit',details:'Version 3.0',new:true}],
  note:'The cowboy jumps between green wheels under arcs of fruit. The screenshots show Score and Points at upper left, three purple controls, and the combo bonus results panel. APK.dog lists December 8, 2017 as its check date. The release date is unknown.',
  icon:dogImage('bz03eGFsZmkmbD04YmcmaD1wbmcmZj1HbGk5MCZpPTI'),iconSource:shivaSource,more:[],
  pics:[
   'bz04YWMyNDQmbD0yOXRsJmg9cG5nJmY9Z2xtJmk9MTc4',
   'bz04YTk5NG4mbD0yc3poJmg9cG5nJmY9Z2xtJmk9MTc4',
   'bz04YWVieHAmbD0yYmY2Jmg9cG5nJmY9Z2xtJmk9MTc4',
   'bz04YWduY3YmbD0yMmU1Jmg9cG5nJmY9Z2xtJmk9MTc4',
   'bz04YWlwcjAmbD0xdTdyJmg9cG5nJmY9Z2xtJmk9MTc4',
   'bz04YWtqeXImbD0yMW83Jmg9cG5nJmY9Z2xtJmk9MTc4'
  ].map((token,i)=>['J125_'+i,dogImage(token)])
 });
}
function pictureURL([key,url]){
 return url.startsWith('https://apkdog.in/images:') ? safe(url) : 'images/'+key+'.webp';
}
const order='c1 c2 J130 J131 J132 J129 J126 J127 J128 J125 J114 J124 J115 J116 J120 J121 J117 J118 J119 J122 J123 J113 J101 J102 J103 J56 J58 u25 J22 ad3 J32 u26 g2 g3 J8 J7 J0 J3 J5 J2 J26 J19 J18 J21 J28 J23 J24 ad1 J38 J36 J35 J33 ad2 ac1 ab1 ab2 fg1 fg2 fg3 aa1 aa2 aa3 aa4 aa5 aa6 aa7 aa8 aa9 aa10 aa11 o1 o2 m1 l1 l2 l3 g1 g2 g3 a1 f1 f2 f3 f4 f5 d1 d2 d3 d4 d5 d6 b1 b2 p1 p2 p3 p4 q1 q2 q3 q4 q5 q6 k1 k2 j1 j2 j3 j4 h1 h9 h2 h10 h3 h11 h4 h12 h5 h13 h6 h14 h8 h7 t12 t1 t38 t3 t13 t7 t40 t8 t2 t37 t10 t4 t14 t5 t15 t6 t16 t9 t17 t11 t39 t41 t42 r1 r8 r3 r9 r4 r10 r2 r11 r5 r12 r6 r7 r13 r14 r15 r16 r17 r18 r19 r20 r21 r22 r23 r24 r25 r26 r27 r28 r29 r30 r31 r32 r33 r34 r35 z1 z2 z3 c3 y1 x1 x2 x3 w1 w2 w3 w4 w5 w6 v6 v4 v1 v3 v5 v7 v2 v8 v9 u22 u20 u14 u17 u24 u23 u2 u1 u4 u12 u3 u13 u5 n16 n21 n27 s1 n25 n32 s5 n7 c7 n11 n2 n20 c15 n12 s8 c8 n23 n5 s7 n29 c17 s10'.split(' ');
const vertical='s23 s31 s32 s44 s47 n10 n11 n12 n13 n14 n15'.split(' ');
const tagFor=g=>g.kind==='Fictional concept'?'Fictional concepts':g.kind==='Fan game'?'2026 fangames':g.code.startsWith('J')||g.code==='ad3'||g.recovered?'New finds':g.code.startsWith('ad')?'Supplement 27':g.code.startsWith('aa')?'Previous finds':({c:'Original catalog',s:'First supplement',n:'Second supplement',u:'Third supplement',v:'Fourth supplement',w:'Fifth supplement',x:'Sixth supplement',y:'Seventh supplement',z:'Eighth supplement',r:'Ninth supplement',t:'Tenth supplement',h:'Eleventh supplement',j:'Twelfth supplement',k:'Thirteenth supplement',q:'Fourteenth supplement',p:'Fifteenth supplement',b:'Sixteenth supplement',d:'Seventeenth supplement',f:'Eighteenth supplement',a:'Nineteenth supplement',g:'Twentieth supplement',l:'Twenty-first supplement',m:'Twenty-second supplement',o:'Twenty-third supplement',aa:'New finds'}[g.code[0]]);
const groups=[['','All games'],['downloadable','Downloadable'],['ad','New finds'],['pc','PC'],['android','Android'],['ios','iOS'],['recovered','Recovered galleries'],['prior','Supplement 27'],['ac','Supplement 26'],['ab','Supplement 25'],['fictional','Fictional concepts'],['fangames','2026 fangames'],['aa','Supplement 24'],['o','Supplement 23'],['m','Supplement 22'],['l','Supplement 21'],['g','Supplement 20'],['a','Supplement 19'],['f','Supplement 18'],['d','Supplement 17'],['b','Supplement 16'],['p','Supplement 15'],['q','Supplement 14'],['k','Supplement 13'],['j','Supplement 12'],['h','Supplement 11'],['t','Supplement 10'],['family','Chawakorn'],['r','Supplement 9'],['z','Supplement 8'],['y','Supplement 7'],['x','Supplement 6'],['w','Supplement 5'],['v','Supplement 4'],['u','Supplement 3'],['c','Original catalog'],['s','Supplement 1'],['n','Supplement 2']];
const dateText=x=>x?.length===7?new Date(x+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'}):x&&x.length===4?x:x?new Date(x+'T12:00:00Z').toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Date unknown';
const records=games.flatMap(g=>g.ed);
const archiveID = 'kingdom.prince.the.castle.realms.hero.adventure.story.pro_202608';
const archiveFiles = new Map([
  ['644469250', ['kingdom.Prince.The.Castle.Realms.Hero.Adventure.Story.Pro.ipa',48586313]],
  ['com.apprisetec9.minionjump', ['MinionJump.ipa',41154590]],
  ['c3', ['superking_LUqrfkII.apk',4833184]],
  ['com.cclab.american.bot.jump', ['Iron Bot Jumpv1.5.apk',8665857]],
  ['com.gomango.games.hulk.jump', ['Incredible+Titan+Endless+Jump_1.25_APKPure.apk',7152730]],
  ['com.chawakorn.basejump', ['Base+Jump+Games_1.0_APKPure.apk',8809181]]
]);
const ninjaFiles = [
  ['1.0.2','mr.-ninja-v.-1.0.2/Mr.Ninja%20v.1.0.2.ipa',9095045],
  ['1.0.1','over800iosgames/Mr.Ninja.v1.0.1.ipa',8668108],
  ['1.0.0','94iOSApps/iOS%20Apps%20IPAs%2Fusenet%2FMr.Ninja-v1.0.0.ipa',8665260]
];
// Keep download information on individual editions so a free and a Pro
// listing, or Android and iOS versions, never inherit each other's links.
const downloads = new Map();
const archiveURL = 'https://archive.org/download/';
const sizeText = bytes => (bytes/1048576).toFixed(1)+' MiB';
function collectDownloads(g,e) {
 const links=[];
 const file=archiveFiles.get(e.id||e.bundle||g.code);
 if(file){
  const [name,bytes]=file;
  links.push({label:name.endsWith('.ipa')?'IPA':'APK',url:archiveURL+archiveID+'/'+encodeURIComponent(name),bytes,source:'Internet Archive'});
 }
 if(e.id==='423513095'){
  links.push({label:'Legacy Store',url:'https://legacystore.app/app/5156',source:'Legacy Store'});
  for(const [v,path,bytes] of ninjaFiles)links.push({label:'IPA '+v,url:archiveURL+path,bytes,source:'Internet Archive'});
 }
 if(e.url && /^https:\/\/(?:www\.)?apkpure\.(?:com|net)\//i.test(e.url)){
  links.push({label:'APKPure',url:e.url,source:'APKPure'});
 }
 if(links.length)downloads.set(e,links);
}
function matchesYear(e){return !years.value||(e.date.slice(0,4)||'na')===years.value}
function downloadSection(g){
 const editions=g.ed.filter(e=>downloads.has(e)&& (scope!=='downloadable'||matchesYear(e)));
 if(!editions.length)return '';
 const items=editions.map(e=>{
  const links=downloads.get(e).map(d=>{
   const text=d.bytes?d.label+' · '+sizeText(d.bytes):d.label;
   return '<a class="downloadLink" href="'+safe(d.url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+safe(e.name+' · '+text+' · '+d.source)+'">'+(d.bytes?ico('download'):'')+safe(text)+'</a>';
  }).join('');
  return '<div class="downloadRow">'+(g.ed.length>1?'<strong>'+safe(e.name)+'</strong>':'')+'<div class="downloadLinks">'+links+'</div></div>';
 }).join('');
 const sources=editions.some(e=>archiveFiles.has(e.id||e.bundle||g.code))
   ? link('https://archive.org/details/'+archiveID,'Internet Archive') :
     editions.some(e=>e.id==='423513095')?'Internet Archive · iOS 4.1+':'';
 return '<section class="downloadPanel" aria-label="Downloads"><div class="downloadTitle"><b>Downloads</b>'+sources+'</div>'+items+'</section>';
}
const numIDs=records.filter(x=>x.id).length;
const yearList=[...new Set(records.map(x=>x.date.slice(0,4)).filter(Boolean))].sort();
const srcURL=e=>e.url||'https://mixrank.com/appstore/apps/'+e.id;
const groupName=g=>(g.platform|| (g.code==='c3'?'Android':'iOS'));
const editionPlatform=(g,e)=>e.platform||(e.id?'iOS':e.source?'Android':groupName(g));
const isNew=g=>g.recovered||g.ed.some(e=>e.new)&&g.kind!=='Fan game'&&g.kind!=='Fictional concept';
const updated=g=>!isNew(g)&&g.ed.some(e=>e.new);
const inScope=(g,type)=>type==='downloadable'?g.ed.some(e=>downloads.has(e)&&matchesYear(e)):type==='ad'?isNew(g):type==='prior'?['ad1','ad2','ad3','l1'].includes(g.code):type==='recovered'?!!g.recovered:type==='pc'?groupName(g).includes('PC'):type==='fictional'?g.kind==='Fictional concept':type==='fangames'?g.kind==='Fan game':type==='family'?g.ed.some(e=>e.bundle.startsWith('com.chawakorn.')):type==='ios'?groupName(g).includes('iOS'):type==='android'?groupName(g).includes('Android'):type==='e'?updated(g):g.code.startsWith(type);
const timelineCodes=new Set(games.find(g=>g.lineage).lineage.steps.map(step=>step.code));
function videoDetails(v){
 return [v.status,dateText(v.date),v.duration,v.views.toLocaleString('en-US')+' views',v.category].join(' · ');
}
function evidenceText(g){
 const a=g.artwork,r=g.rumor,b=g.book,t=g.lineage,s=g.reskin;
 return [g.note,a&&a.text,s&&[s.text,s.listing,'Demo ID',s.demo].join(' '),r&&'Rumor (unverified) · '+r.text,
  b&&['Book lead',b.title,b.author,b.asin,b.text,b.finding,b.video.title,videoDetails(b.video),b.video.id,b.video.site,...b.video.description].join(' · '),
  t&&['Timeline',t.intro,...t.steps.map(step=>[step.title,step.date,step.year,step.event,step.detail].join(' · ')),t.evidence,t.path,t.comparison,t.minion].join(' ')].filter(Boolean).join(' ');
}
function evidenceSources(g){
 return [...new Set([...g.more,g.rumor?.url,g.book?.url,g.artwork?.url,g.artwork?.portfolio,
  g.artwork?.site,g.artwork?.arcadeURL,g.lineage?.source,g.reskin?.url,g.reskin?.revision,g.reskin?.shop,g.reskin?.store,
  g.book?.announcement,g.book?.video.site,g.book?.amazon,g.book?.coverURL,...Object.values(g.alsoShown||{})].filter(Boolean))];
}
for (const [index,g] of games.entries()){
 byCode.set(g.code,g);
 for(const e of g.ed)collectDownloads(g,e);
 g.downloadable=g.ed.some(e=>downloads.has(e));
 for(const e of g.ed)if(e.id)byID.set(e.id,g);
 g.index=order.includes(g.code)?order.indexOf(g.code):index+100;
 g.search=norm([g.name,...g.ed.flatMap(e=>[e.name,e.by,e.id,e.bundle,e.date,e.details,e.source,...(downloads.get(e)||[]).flatMap(d=>[d.source,d.label])]),evidenceText(g),groupName(g),g.kind].join(' '));
 g.date=g.ed.map(e=>e.date).filter(Boolean).sort()[0]||'';
}
$('#num').textContent=games.length;
$('#ios').textContent=numIDs;$('#androidCount').textContent=games.filter(g=>inScope(g,'android')).length;
$('#pcCount').textContent=games.filter(g=>inScope(g,'pc')).length;
$('#numpics').textContent=new Set(games.flatMap(g=>g.pics.map(p=>p[0]))).size;
$('#years').innerHTML+=yearList.map(y=>'<option>'+y+'</option>').join('')+'<option value="na">Undated</option>';
let saved=new Set(),savedOnly=false,scope='',list=false,visible=[],lastFocus,toastTimer;
try{saved=new Set(JSON.parse(localStorage.jumpBookmarks||'[]').filter(x=>byCode.has(x)));list=localStorage.jumpView==='icons'?'icons':localStorage.jumpView==='list'}catch{}
if(new URLSearchParams(location.search).get('view')==='icons')list='icons';
const initialScope=new URLSearchParams(location.search).get('collection');
scope=({downloadable:'downloadable',new:'ad',pc:'pc',recovered:'recovered',prior:'prior',lastreal:'ac',olderfinds:'ab',fictional:'fictional',fangames:'fangames',previousbatch:'aa',twentythird:'o',twentysecond:'m',twentyfirst:'l',twentieth:'g',nineteenth:'a',eighteenth:'f',seventeenth:'d',sixteenth:'b',fifteenth:'p',fourteenth:'q',thirteenth:'k',twelfth:'j',eleventh:'h',tenth:'t',family:'family',ninth:'r',ios:'ios',eighth:'z',android:'android',seventh:'y',sixth:'x',fifth:'w',fourth:'v',editions:'u',third:'u',previous:'n',original:'c',supplement:'s'})[initialScope]||'';
function changeCollection(v){
 scope=v;
 const u=new URL(location.href);
 if(v)u.searchParams.set('collection',({downloadable:'downloadable',ad:'new',pc:'pc',recovered:'recovered',prior:'prior',ac:'lastreal',ab:'olderfinds',fictional:'fictional',fangames:'fangames',aa:'previousbatch',o:'twentythird',m:'twentysecond',l:'twentyfirst',g:'twentieth',a:'nineteenth',f:'eighteenth',d:'seventeenth',b:'sixteenth',p:'fifteenth',q:'fourteenth',k:'thirteenth',j:'twelfth',h:'eleventh',t:'tenth',family:'family',r:'ninth',ios:'ios',z:'eighth',android:'android',y:'seventh',x:'sixth',w:'fifth',v:'fourth',u:'third',e:'editions',n:'previous',c:'original',s:'supplement'})[v]);
 else u.searchParams.delete('collection');
 history.replaceState(null,'',u);
}
const realOnly=$('#realOnly');
try{realOnly.checked=localStorage.jumpRealOnly==='true'}catch{}
if(new URLSearchParams(location.search).has('real'))realOnly.checked=new URLSearchParams(location.search).get('real')==='1';
realOnly.onchange=()=>{try{localStorage.jumpRealOnly=String(realOnly.checked)}catch{}const u=new URL(location.href);if(realOnly.checked)u.searchParams.set('real','1');else u.searchParams.delete('real');history.replaceState(null,'',u);render()};
const q=$('#q'),years=$('#years'),evidence=$('#evidence'),sort=$('#sort'),modal=$('#modal');
function placeholder(){q.placeholder=window.innerWidth<1020?'Search titles, developers or IDs':'Search titles, developers, IDs or packages'}
placeholder();window.addEventListener('resize',placeholder);
function announce(t){$('#toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2700)}
function book(g){return '<button class="book" data-book="'+g.code+'" aria-label="Save '+safe(g.name)+'" title="'+(saved.has(g.code)?'Remove from saved':'Save game')+'" aria-pressed="'+saved.has(g.code)+'">'+ico('save')+'</button>'}
function bookmark(code){
 if(saved.has(code))saved.delete(code);else saved.add(code);
 try{localStorage.jumpBookmarks=JSON.stringify([...saved])}catch{announce('Saved for this visit only')}
 if(savedOnly)render();
 $('#savecount').textContent=saved.size;
 document.querySelectorAll('[data-book="'+code+'"]').forEach(el=>{el.setAttribute('aria-pressed',saved.has(code));el.title=saved.has(code)?'Remove from saved':'Save game'});
}
const tag=g=>'<span class="tag '+(g.kind==='Possible'?'maybe':['Reference','Comparison','Inspired by'].includes(g.kind)?'ref':'')+'">'+(g.kind==='Possible'?'Possible lead':g.kind)+'</span>';
function card(g,i){
 if(list==='icons')return homeCard(g,i);
 const e=g.ed[0], yr=g.code==='c2'?'Unreleased':g.code==='c3'?'Android':g.date.slice(0,4)||'Undated';
 const label=g.platform==='Fan mockup'?'Fan mockup':g.kind==='Possible'?(isNew(g)?'New lead':'Possible'):isNew(g)?'New':updated(g)?'New edition':g.code==='c3'?'Android':'';
 const badge=g.downloadable?'<span class="hasDownload" title="Downloadable" aria-label="Downloadable">'+ico('download')+'</span>':'';
 const thumb=g.pics.length?'<img class="'+(vertical.includes(g.code)?'tall':'')+'" src="' + pictureURL(g.pics[0]) + '" alt="" loading="'+(i<10?'eager':'lazy')+'">':'<div class="listingCard">'+ico('list')+'Listing only</div>';
 const by=e.by==='Go Free Games - Best Top Fun Apps'?'Go Free Games':e.by;
 return '<article class="game"><div class="picture">'+thumb+badge+(label?'<span class="flag '+(g.kind==='Possible'?'maybe':'')+'">'+label+'</span>':'')+'</div><div class="caption"><h3><a data-open="'+g.code+'" href="#'+g.code+'" title="'+safe(g.name)+'">'+safe(g.name)+'</a></h3><div class="details"><span title="'+safe(e.by)+'">'+safe(by)+'</span><span>'+yr+'</span></div></div><div class="extra">'+tag(g)+'<span>'+(g.kind==='Fan game'||g.kind==='Fictional concept'?safe(g.platform):g.platform?.includes('PC')||g.platform==='iOS + Android'?safe(g.platform):e.id?g.ed.length+' listing'+(g.ed.length===1?'':'s'):g.platform==='iOS'?e.source||'iOS':g.platform?(g.ed.length>1?g.ed.length+' packages':'Android'):e.url?'TouchArcade':'Catalog only')+'</span></div>'+book(g)+'</article>';
}
function homeCard(g,i){
 const image=g.icon?'<img src="'+safe(g.icon)+'" alt="" loading="'+(i<24?'eager':'lazy')+'">':'<span class="missingIcon" aria-hidden="true">'+safe(g.name.split(/\s+/).slice(0,2).map(w=>w[0]).join(''))+'</span>';
 const status=g.kind==='Fictional concept'?'Fictional':g.icon?'':'Icon unavailable';
 return '<article class="homeApp"><a data-open="'+g.code+'" href="#'+g.code+'" title="'+safe(g.name)+(status?' · '+status:'')+'"><span class="homeIcon">'+image+'</span><span class="homeName">'+safe(g.name)+'</span>'+(status?'<span class="homeStatus">'+status+'</span>':'')+'</a></article>';
}
let homePage=0,homeSignature='',swipeStart=null,suppressHomeClickUntil=0,homeAnimating=false;
function phoneMarkup(){
 const pages=Math.max(1,Math.ceil(visible.length/20));homePage=Math.min(homePage,pages-1);
 const pageGrid=index=>'<div class="phoneApps" '+(index===homePage?'tabindex="0"':'inert aria-hidden="true"')+' aria-label="App page '+(index+1)+' of '+pages+'; swipe left or right, or use arrow keys">'+(index>=0&&index<pages?visible.slice(index*20,(index+1)*20).map(homeCard).join(''):'')+'</div>';
 return '<section class="iphoneFrame" aria-label="iPhone home screen"><div class="phoneSpeaker" aria-hidden="true"></div><div class="phoneScreen"><div class="phoneStatus"><span>▂▄▆ Jump</span><span>9:41 AM</span><span>100% ▰</span></div><div class="phonePages"><div class="phoneTrack">'+[homePage-1,homePage,homePage+1].map(pageGrid).join('')+'</div></div><div class="phoneDots" aria-label="Home screen pages">'+Array.from({length:pages},(_,i)=>'<button data-home-page="'+i+'" aria-label="Page '+(i+1)+'" aria-current="'+(i===homePage?'page':'false')+'"></button>').join('')+'</div><div class="phoneDock"><span class="dockCaption">Jump Archive</span><span>'+visible.length+' apps · '+pages+' pages</span></div></div><div class="phoneHome" aria-hidden="true"><span></span></div></section><div class="phoneNavigation"><button data-home-step="-1" '+(homePage===0?'disabled':'')+'>Previous</button><span aria-live="polite">Page '+(homePage+1)+' of '+pages+'</span><button data-home-step="1" '+(homePage===pages-1?'disabled':'')+'>Next</button></div>';
}
function settleHomePage(next,offset=0){
 const track=$('.phoneTrack'),viewport=$('.phonePages');if(!track||!viewport)return;
 const width=viewport.clientWidth,direction=Math.sign(next-homePage),target=-width-direction*width;
 const finish=()=>{homeAnimating=false;if(track.isConnected){homePage=next;render()}};
 if(typeof track.animate!=='function'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
 homeAnimating=true;
 const animation=track.animate([{transform:'translateX('+(-width+offset)+'px)'},{transform:'translateX('+target+'px)'}],{duration:280,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'});
 animation.finished.then(finish,finish);
}
function changeHomePage(page){if(homeAnimating)return;const next=Math.max(0,Math.min(page,Math.ceil(visible.length/20)-1));if(next!==homePage)settleHomePage(next);}
const homeRoot=$('#results');
homeRoot.addEventListener('click',e=>{if(list!=='icons')return;if(Date.now()<suppressHomeClickUntil){e.preventDefault();e.stopImmediatePropagation();return}const page=e.target.closest('[data-home-page]'),step=e.target.closest('[data-home-step]');if(page)changeHomePage(Number(page.dataset.homePage));if(step)changeHomePage(homePage+Number(step.dataset.homeStep));},true);
homeRoot.addEventListener('dragstart',e=>{if(list==='icons')e.preventDefault()});
homeRoot.addEventListener('pointerdown',e=>{if(list!=='icons'||homeAnimating||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;const viewport=e.target.closest('.phonePages');if(viewport)swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId,lastX:e.clientX,lastTime:e.timeStamp,velocity:0,offset:0,locked:false,viewport,track:viewport.querySelector('.phoneTrack')};});
homeRoot.addEventListener('pointermove',e=>{const d=swipeStart;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.locked){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){swipeStart=null;return}if(Math.abs(dx)<6)return;d.locked=true;d.viewport.setPointerCapture(e.pointerId)}
 const elapsed=e.timeStamp-d.lastTime;if(elapsed>0)d.velocity=(e.clientX-d.lastX)/elapsed;d.lastX=e.clientX;d.lastTime=e.timeStamp;
 const edge=(homePage===0&&dx>0)||(homePage===Math.ceil(visible.length/20)-1&&dx<0);d.offset=edge?dx*.25:Math.max(-d.viewport.clientWidth,Math.min(d.viewport.clientWidth,dx));d.track.style.transform='translateX('+(-d.viewport.clientWidth+d.offset)+'px)';suppressHomeClickUntil=Date.now()+450;
});
function releaseHomeDrag(e,cancelled=false){const d=swipeStart;if(!d||e.pointerId!==d.id)return;swipeStart=null;if(!d.locked)return;suppressHomeClickUntil=Date.now()+450;const width=d.viewport.clientWidth,velocity=e.timeStamp-d.lastTime<100?d.velocity:0;const advance=!cancelled&&(Math.abs(d.offset)>width*.22||(Math.abs(d.offset)>12&&Math.abs(velocity)>.4&&Math.sign(velocity)===Math.sign(d.offset)));const next=Math.max(0,Math.min(homePage+(advance?(d.offset<0?1:-1):0),Math.ceil(visible.length/20)-1));settleHomePage(next,d.offset);}
homeRoot.addEventListener('pointerup',e=>releaseHomeDrag(e));
homeRoot.addEventListener('pointercancel',e=>releaseHomeDrag(e,true));
homeRoot.addEventListener('keydown',e=>{if(list==='icons'&&e.target.closest('.phoneApps')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changeHomePage(homePage+(e.key==='ArrowRight'?1:-1));$('.phoneApps[tabindex]').focus();}});
function setView(v){
 list=v;
 $('#results').className=v==='icons'?'homescreen':v?'list':'';
 $('#grid').setAttribute('aria-pressed',v===false);
 $('#list').setAttribute('aria-pressed',v===true);
 $('#iconsView').setAttribute('aria-pressed',v==='icons');
 try{localStorage.jumpView=v==='icons'?'icons':v?'list':'grid'}catch{}
 const url=new URL(location);if(v==='icons')url.searchParams.set('view','icons');else url.searchParams.delete('view');history.replaceState(history.state,'',url);
 render();
}
function render(){
 const tokens=q.value.trim().split(/\s+/).map(norm).filter(Boolean);
 const subset=games.filter(g=>(!realOnly.checked||!['Fictional concept','Fan game'].includes(g.kind))&&(!savedOnly||saved.has(g.code))&&g.ed.some(matchesYear)&&(!evidence.value||g.kind===evidence.value)&&tokens.every(s=>g.search.includes(s)));
 $('#saved').setAttribute('aria-pressed',savedOnly);$('#catalog').setAttribute('aria-pressed',!savedOnly);
 $('#savecount').textContent=saved.size;$('#clear').hidden=!q.value;$('.search kbd').hidden=!!q.value;
 for(const [key] of groups){
  const f=$('[data-filter="'+key+'"]');
  f.setAttribute('aria-pressed',key===scope);f.querySelector('span').textContent=subset.filter(g=>inScope(g,key)).length;
 }
 visible=subset.filter(g=>inScope(g,scope));
 const cmp={title:(a,b)=>a.name.localeCompare(b.name,'en'),old:(a,b)=>(a.date||'z').localeCompare(b.date||'z'),new:(a,b)=>b.date.localeCompare(a.date),many:(a,b)=>b.ed.length-a.ed.length};
 visible.sort(cmp[sort.value]||((a,b)=>a.index-b.index));
 const signature=visible.map(g=>g.code).join(',');if(signature!==homeSignature){homePage=0;homeSignature=signature;}
 $('#results').innerHTML=list==='icons'&&visible.length?phoneMarkup():visible.map(card).join('');
 $('#count').textContent=visible.length+(visible.length===1?' result':' results');
 $('#empty').hidden=!!visible.length;
 const noSave=savedOnly&&saved.size===0;
 $('#empty h2').textContent=noSave?'No saved games yet':'No matches';
 $('#empty p').textContent=noSave?'Use the bookmark on a game to keep it here on this device.':'Try a shorter title, another ID or fewer filters.';
 $('#reset').textContent=noSave?'Browse catalog':'Clear filters';
 $('#export').disabled=!visible.length;
}
$('#filters').innerHTML=groups.map(([k,t])=>'<button data-filter="'+k+'">'+(k==='aa'?ico('spark'):k==='downloadable'?ico('download'):'')+t+' <span></span></button>').join('');
function reset(v=false){
 q.value=years.value=evidence.value=sort.value='';changeCollection('');savedOnly=v;
 $('#filters').scrollLeft=0;render()
}
$('#catalog').onclick=()=>reset();$('#saved').onclick=()=>reset(!savedOnly);
$('#reset').onclick=()=>reset(savedOnly&&saved.size>0);$('#home').onclick=e=>{e.preventDefault();reset();window.scrollTo(0,0)};
$('#iconsView').onclick=()=>setView('icons');$('#list').onclick=()=>setView(true);$('#grid').onclick=()=>setView(false);
$('#clear').onclick=()=>{q.value='';render();q.focus()};
q.oninput=render;years.onchange=evidence.onchange=sort.onchange=render;
function link(url,label){return '<a href="'+safe(url)+'" rel="noopener noreferrer" target="_blank">'+safe(label)+'</a>'}
function sourceLabel(pic){if(pic[0].startsWith('fanart-'))return link(pic[1],'Original fan mockup');if(pic[0].startsWith('wccj-'))return link(pic[1],'Contributed screenshot');if(pic[0].startsWith('J'))return link(pic[1],pic[1].includes('mzstatic.com')?'Apple image':'Source image');if(pic[0]==='ad2_gameplay')return link(pic[1],'Contributed gameplay image');if(['fiction26','fiction27','fiction28'].includes(pic[0]))return 'User-contributed fictional concept image';if(pic[0].startsWith('fiction'))return 'AI-generated fictional gameplay concept';if(pic[0].startsWith('fg'))return link(pic[1],'Contributed 2026 fangame screenshot');if(pic[0]==='spider-capture')return link(pic[1],'Contributed ARMpple screenshot');if(pic[0].startsWith('android'))return link(pic[1],'Android image');
 if(pic[1].startsWith('p'))return 'Illustrated catalog · p. '+pic[1].slice(1);
 const id=pic[0].split('_')[0];
 return link(pic[1],'Apple image · '+id);
}
function slide(g,index){
 const pic=g.pics[index],id=pic[0].split('_')[0],other=byID.get(id);
 const name=other?.name||g.name;
 const label=g.labels?.[pic[0]],also=g.alsoShown?.[pic[0]];
 const description=g.mediaSources&&label?name+' · '+label:name+' screenshot '+(index+1);
 $('.gallery').innerHTML='<a href="' + pictureURL(pic) + '" target="_blank" rel="noopener" title="View full image in new tab"><img alt="'+safe(description)+'" src="' + pictureURL(pic) + '"><span class="zoom">'+ico('search')+'</span></a>';
 $('#picSource').innerHTML=(label?safe(label)+' · ':'')+
  (also?link(pic[1],'Free')+' / '+link(also,'Pro'):g.mediaSources?.[pic[0]]?link(pic[1],g.mediaSources[pic[0]]):sourceLabel(pic));
 $('#comparison').innerHTML=other&&other!==g?'Comparison with <a href="#'+other.code+'" data-open="'+other.code+'">'+safe(name)+'</a>':'';
 document.querySelectorAll('.thumbs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',index===i));
}
const closeButton='<button data-dismiss aria-label="Close dialog">'+ico('close')+'</button>';
function edition(g,e){
 const t=g.kind==='Fictional concept'?'Fictional concept · No historical release':g.kind==='Fan game'?safe(g.platform)+' · Fanmade · 2026':e.source?link(e.url,e.source+(e.id?' · '+e.id:'')):e.url?link(e.url,e.id?'AppStorio · '+e.id:'TouchArcade listing'):e.id?link(srcURL(e),'MixRank · '+e.id):(g.code==='c2'?'iOS · Unreleased · v1.2':'Android · v1.0');
 return '<div class="record"><b>'+safe(e.name)+'</b><p>'+(e.platform?safe(e.platform)+' · ':'')+safe(e.by)+' · '+(e.dateLabel?safe(e.dateLabel)+' ':e.source&&e.date&&!e.platform?'Listed ':'')+dateText(e.date)+'</p>'+(e.details?'<p>'+safe(e.details)+'</p>':'')+(e.bundle?'<code>'+safe(e.bundle)+'</code>':'')+'<div class="editionFoot">'+t+(e.new&&!isNew(g)?'<span class="tag">New edition</span>':'')+'</div></div>'
}
function bookVideo(v){
 const original='https://www.youtube.com/watch?v='+encodeURIComponent(v.id);
 return '<section class="record bookVideo"><b>'+safe(v.title)+'</b>'+
  '<p>'+safe(videoDetails(v))+'</p><p>YouTube ID <code>'+safe(v.id)+'</code></p>'+
  '<p>The description promotes a 147-page ebook. It doesn’t name Kingdom Prince.</p>'+
  '<div class="links">'+link(original,'Original YouTube page')+link('https://web.archive.org/web/*/'+original,'Check Wayback Machine')+'</div>'+
  '<details><summary>Recovered description</summary><p>'+safe(v.title)+'<br>'+safe(v.site)+'</p>'+
  v.description.map(line=>'<p>'+safe(line)+'</p>').join('')+'</details></section>';
}
function researchNotes(g){
 const a=g.artwork,r=g.rumor,b=g.book,t=g.lineage,s=g.reskin;
 let html='';
 if(a){
  html+='<h3>Artwork · Lord Bling</h3><div class="record artNote"><div class="artPair">'+
   '<a href="'+safe(a.url)+'" target="_blank" rel="noopener"><img src="'+safe(a.image)+'" alt="Lord Bling with a key and treasure chest">SOSFactory</a>'+
   '<a href="'+safe(a.menu)+'" target="_blank" rel="noopener"><img src="'+safe(a.menu)+'" alt="The same pose facing right on the castle menu">Kingdom Prince</a></div>'+
   '<div class="artPair arcadePair"><a href="'+safe(a.arcadeURL)+'" target="_blank" rel="noopener"><img src="'+safe(a.arcade)+'" alt="Lord Bling at a green arcade machine">SOSFactory</a>'+
   '<a href="'+safe(a.shop)+'" target="_blank" rel="noopener"><img src="'+safe(a.shop)+'" alt="RisingHigh’s version of the arcade pose">RisingHigh</a></div>'+
   '<p>'+safe(a.text)+'</p><div class="links">'+link(a.portfolio,'Artist portfolio')+link(a.site,'Lord Bling history')+'</div></div>';
 }
 if(s)html+='<h3>Tim Buchalka’s account</h3><div class="record"><p>'+safe(s.text)+'</p>'+
  '<div class="links">'+link(s.url,'January capture')+link(s.revision,'March capture')+'</div></div>';
 if(r)html+='<h3>Rumor (unverified)</h3><p>'+safe(r.text)+' '+link(r.url,r.source)+'</p>';
 if(b)html+='<div class="record bookLead"><a href="'+safe(b.coverURL)+'" target="_blank" rel="noopener"><img src="'+safe(b.cover)+'" alt="View the original book cover"></a>'+
  '<b>Book lead · '+safe(b.author)+'</b><p>'+link(b.url,b.title)+'</p><p>'+safe(b.text)+'</p><p>'+safe(b.finding)+'</p>'+
  '<code>Kindle ASIN '+safe(b.asin)+'</code><div class="links">'+link(b.announcement,'Author’s announcement')+link(b.amazon,'Archived Amazon listing')+'</div>'+
  '</div>'+bookVideo(b.video);
 if(s)html+='<h3>RisingHigh’s source code offer</h3><div class="record"><p>'+safe(s.listing)+'</p>'+
  '<div class="links">'+link(s.shop,'Product page')+link(s.store,'Price list')+'</div>'+
  '<p>Game demo · YouTube ID <code>'+safe(s.demo)+'</code> (unavailable)</p></div>';
 if(t)html+='<h3>What the game files show</h3><div class="record"><p>'+safe(t.evidence)+'</p><code>'+safe(t.path)+'</code>'+
   '<p>'+safe(t.comparison)+'</p><p>'+safe(t.minion)+'</p>'+link(t.source,'Preserved IPA and APK files')+'</div>';
 return html;
}
function show(code){
 const g=byCode.get(code);
 if(!g&&code!=='about'){if(modal.open)modal.close();return}
 if(!modal.open)lastFocus=document.activeElement;
 if(g)setRecent([code,...recent.filter(id=>id!==code)].slice(0,12));
 const header='<div class="mtop"><h2 id="heading">'+(g?safe(g.name):'About Jump Archive')+'</h2>'+(g?book(g):'')+closeButton+'</div>';
 let body;
 if(g){
  const orig=g.code[0]==='c';
  const timelineLink=timelineCodes.has(g.code)?'<a class="timelineLink" href="timeline.html#'+safe(g.code)+'">Timeline</a>':'';
  const extra=g.more.map(u=>link(u,u.startsWith('icons/')?'Contributed icon':u.includes('sensortower.com/')?'Sensor Tower · '+u.split('/').pop():new URL(u,location.href).hostname.replace(/^www[.]/,''))).join('');
  const gallery=!g.pics.length?'<p class="source">No verified gameplay screenshot. '+(g.icon?'Only the app icon is available.':'The record below preserves the surviving listing details.')+'</p>':'<div class="gallery"></div><div class="under"><div class="thumbs">'+g.pics.map((p,i)=>'<button data-slide="'+i+'" aria-label="'+safe(g.mediaSources?g.labels[p[0]]:'Screenshot')+' '+(i+1)+' of '+g.pics.length+'"><img src="' + pictureURL(p) + '" alt=""></button>').join('')+'</div><span id="picSource"></span></div><div id="comparison" class="links"></div>';
  body='<div class="tagrow">'+tag(g)+'<span>'+tagFor(g)+(orig?' · p. '+(Number(g.code.slice(1))+3):'')+' · '+groupName(g)+'</span>'+timelineLink+'</div>'+downloadSection(g)+gallery+'<h3>Evidence</h3><p>'+safe(g.note)+'</p>'+researchNotes(g)+(g.recovered&&g.icon?'<p>'+link(g.icon,'View app icon')+'</p>':'')+(g.iconSource&&g.iconSource.startsWith('http')?'<p>'+link(g.iconSource,'Original app icon source')+'</p>':'')+'<h3>'+(g.kind==='Fictional concept'?'Invented game':g.kind==='Fan game'?'2026 fan project':g.platform==='iOS + Android'?'iOS and Android listings':g.platform?safe(g.platform)+' listings ('+g.ed.length+')':g.ed[0].id?'App Store listings ('+g.ed.length+')':'Catalog record')+'</h3>'+g.ed.map(e=>edition(g,e)).join('')+(extra?'<div class="links">'+extra+'</div>':'')+'<div class="source">'+(orig?'Carter Gaming · Illustrated catalog, page '+(Number(g.code.slice(1))+3):'')+'</div>';
 }else{
  body='<p>This visual checklist follows the rotating wheels, coin arcs, cannons and royal achievements that connect Kingdom Prince, Minion Jump and their possible reskins.</p><h3>What’s included</h3><p>Carter Gaming’s illustrated catalog has 33 groups. New finds include Le Sausage Chef, Turkey Toms Escape and the two Pimpina Apps jungle games. The Inspired by label highlights games that build on the core mechanics without assuming a shared developer or release order. The New Adventures of Space Boy remains a listing-only lead. The PC filter includes Flash and desktop games. Recovered galleries shows formerly text-only entries with newly available images. The 2026 fangames section features Carter Gaming’s Zib Planet Hop, Alien Escape and Minion Jump – HTML Extended remake with DLC. The Chawakorn filter shows Android packages beginning with com.chawakorn. The prefix alone does not identify the author. A game on several platforms appears in each relevant filter and counts once in All games.</p><h3>How to read the evidence</h3><p><b>Reference</b> covers three games preserved by the collector. Minion Jump is documented as unreleased. SuperKing has only an Android record. Neither contributes an iOS store ID.</p><p><b>Candidate</b> means the screenshots or listing details suggest a relationship. <b>Comparison</b> identifies games with similar mechanics and no verified link to the family. <b>Shared art</b> marks reused artwork across titles. <b>Possible lead</b> marks games with incomplete or conflicting evidence. <b>Listing only</b> identifies a historical description without a verified ID or image. Similarities alone cannot establish shared source code or unauthorized use.</p><h3>Sources and dates</h3><p>Android dates come from Google Play, Stahuj, APKPure and APKTurbo listings. They may reflect updates or publication dates. Other records link to MixRank, Apple-hosted screenshots, AppStorio and TouchArcade. Some images come from the illustrated catalog, dated December 5, 2026. External pages may change. Each group combines related versions, including free and paid editions. Sorting uses the earliest recorded date. Filtering by year checks every edition.</p><h3>Using the archive</h3><p>Open a game and choose a thumbnail to inspect the evidence. Press / to search. Bookmarks stay in this browser. Platform filters export the selected platform’s records. The Downloadable filter shows editions with Internet Archive files, Legacy Store records or APKPure links. Open a title to choose a file or go to the external listing. APKPure availability may vary. The Downloadable CSV includes only matching editions and their links. Fictional concepts are invented in 2026 and use AI-generated artwork. The icon layout uses recovered app icons. Initials mark entries whose original icon is unavailable.</p>';
 }
 $('#content').innerHTML=header+'<div class="inside">'+body+'</div>';
 if(g?.pics.length)slide(g,0);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;modal.querySelector('[data-dismiss]').focus({preventScroll:true});
}
function go(code){if(location.hash==='#'+code)return show(code);history.pushState({jump:true},'','#'+code);show(code)}
function dismiss(){
 history.replaceState(null,'',location.pathname+location.search);
 if(modal.open)modal.close();
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
}
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-book],[data-filter],[data-slide],[data-dismiss],[data-open]');
 if(b){
  const d=b.dataset;
  if('book'in d)bookmark(d.book);
  if('filter'in d){changeCollection(d.filter);render();b.scrollIntoView({block:'nearest',inline:'nearest'})}
  if('slide'in d)slide(byCode.get(location.hash.slice(1)),+d.slide);
  if('dismiss'in d)dismiss();
  if('open'in d&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();go(d.open)}
 }else if(e.target===modal)dismiss()
});
document.addEventListener('keydown',e=>{
 if(!modal.open&&e.key==='/'&&document.activeElement!==q&&!e.ctrlKey&&!e.metaKey){e.preventDefault();q.focus()}
 const g=byCode.get(location.hash.slice(1));
 if(modal.open&&g?.pics.length&&['ArrowRight','ArrowLeft'].includes(e.key)){
  const n=+$('.thumbs [aria-pressed=true]').dataset.slide;
  slide(g,(n+(e.key==='ArrowRight'?1:-1)+g.pics.length)%g.pics.length)
 }
});
$('#info').onclick=$('#method').onclick=()=>go('about');
$('#export').onclick=()=>{
 const a=[['Group','Collection','Evidence','Platform','Title','Seller','Listing date','App Store ID','Bundle ID or Android package','New ID','Listing','Evidence notes','Images and comparisons','Additional sources','Date type','Listing details','Download sources','Download links']];
 for(const g of visible)for(const e of g.ed.filter(x=>scope==='downloadable'?downloads.has(x)&&matchesYear(x):['ios','android','pc'].includes(scope)?editionPlatform(g,x).toLowerCase()===scope:scope!=='e'||x.new))a.push([g.name,tagFor(g),g.kind,editionPlatform(g,e),e.name,e.by,e.date,e.id,e.bundle,e.new&&e.id?'Yes':'',e.id||e.url?srcURL(e):'',evidenceText(g),g.pics.map(p=>p[1].startsWith('images/')?new URL(p[1],location.href).href:p[1].startsWith('p')?'Catalog page '+p[1].slice(1):p[1]).join(' | '),evidenceSources(g).map(u=>u.startsWith('icons/')?new URL(u,location.href).href:u).join(' | '),e.dateLabel||'',e.details||'',[...new Set((downloads.get(e)||[]).map(d=>d.source))].join(' | '),(downloads.get(e)||[]).map(d=>d.url).join(' | ')]);
 const csv=a.map(row=>row.map(x=>'"'+(/^[=+@-]/.test(x)?"'":'')+x.replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const file=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 const l=document.createElement('a');l.href=file;l.download='Jump-Archive-'+(scope==='downloadable'?'downloadable':scope==='family'?'Chawakorn':scope==='ios'?'ios':scope==='android'?'android':scope==='pc'?'pc':scope==='ad'?'new-finds':scope==='e'?'new-editions':savedOnly?'saved':'catalog')+'.csv';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(file),20000);
 announce('Exported '+(a.length-1)+' records')
};
const shelf=document.createElement('section');
shelf.className='library-shelf';
shelf.setAttribute('aria-label','Library shelf');
shelf.innerHTML='<div class="shelf-bar"><strong></strong><button id="forgetShelf">Clear history</button><button id="shuffleShelf" title="Open a random title from current results">Surprise me</button></div><div class="shelf-row"></div>';
$('.controls').before(shelf);
let recent=[];
try{
 const ids=JSON.parse(localStorage.getItem('jump.recent'));
 if(Array.isArray(ids))recent=ids.filter(id=>byCode.has(id)).slice(0,12);
}catch{}
function paintShelf(){
 const row=shelf.lastElementChild;
 shelf.querySelector('strong').textContent=recent.length?'Recently viewed':'Archive highlights';
 $('#forgetShelf').hidden=!recent.length;
 const picks=games.filter(g=>g.icon&&g.pics.length&&['Candidate','Reference'].includes(g.kind)).sort((a,b)=>a.index-b.index);
 const ids=recent.length?recent:picks.slice(0,12).map(g=>g.code);
 row.replaceChildren();
 for(const id of ids){
  const g=byCode.get(id),link=document.createElement('a'),label=document.createElement('span');
  link.href='#'+id;link.title=label.textContent=g.name;
  link.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();go(id)}};
  const cover=document.createElement('b');
  cover.textContent=g.name.slice(0,2);
  if(g.icon){
   const img=new Image();img.alt='';img.src=g.icon;
   img.onerror=()=>img.remove();cover.append(img);
  }
  if(recent.includes(id))cover.className='recent-cover';
  link.append(cover,label);row.append(link);
 }
 row.scrollLeft=0;
 if(lastFocus && !lastFocus.isConnected && lastFocus.hash){
  lastFocus=Array.from(row.children).find(a=>a.hash===lastFocus.hash);
 }
}
function setRecent(ids){
 recent=ids;
 try{localStorage.setItem('jump.recent',JSON.stringify(ids))}catch{}
 paintShelf();
}
$('#forgetShelf').onclick=()=>setRecent([]);
$('#shuffleShelf').onclick=()=>visible.length?go(visible[Math.floor(Math.random()*visible.length)].code):announce('No titles match these filters.');
paintShelf();
setView(list);render();show(location.hash.slice(1));

