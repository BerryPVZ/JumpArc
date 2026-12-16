(()=>{
const lab=document.createElement('dialog');
lab.id='artLab';
lab.innerHTML=`<style>
#artLab{background:#132032;color:#eef6ff;border:1px solid #466077;border-radius:16px;width:1040px;max-width:96vw;max-height:92dvh;padding:16px;overflow:auto}
#artLab::backdrop{background:#040b17cf}
#artLab :is(input,button,select){font:inherit;min-width:0;max-width:100%;padding:8px;border-radius:8px;border:1px solid #495d76;color:inherit;background:#26394e}
#artLab button:hover{border-color:#6be9cb}
#artLab button:disabled{opacity:.45}
#artLab .row45{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:8px 0}
#artLab :is(input[type=text],input[type=range]){flex:1;accent-color:#69e3ca}
#artLab h2{margin:0 auto 0 0;font-size:21px}
#artLab p,#artLab small{font-size:13px;line-height:1.4;color:#b3c8dd}
#artLab a,#labStatus{color:#75e6d4}
#artLab .go45{background:#71e6cb;color:#132032;font-weight:bold}
#labBody{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:18px}
#labBody>div{min-width:0}
#labStage{display:grid;place-items:center;background:#2b3e52;border-radius:10px;min-height:200px;overflow:hidden}
#labCanvas{touch-action:none;cursor:crosshair;max-width:100%;max-height:39dvh;width:auto;height:auto;background:repeating-conic-gradient(#acb5bf 0% 25%,#eaf0f4 0% 50%) 0/22px 22px}
#labGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(95px,1fr));gap:7px;max-height:52dvh;overflow:auto}
#labGrid button{display:flex;align-items:center;flex-direction:column;gap:4px;font-size:12px;overflow-wrap:anywhere}
#labGrid img{width:100%;height:69px;object-fit:contain}
#labGrid strong{grid-column:1/-1;margin-top:9px;font-size:13px}
@media(max-width:780px){#labBody{grid-template-columns:100%}#labGrid{max-height:38dvh}.top-actions{grid-template-columns:repeat(5,minmax(0,1fr))!important}}
#resize48{position:relative;outline:2px solid #6cdac9}
#labStage{padding:17px}
#resize48 #labCanvas{display:block;width:100%;height:100%;max-height:none}
.grip48{position:absolute;display:block;width:15px;height:15px;transform:translate(-50%,-50%);border:2px solid #113746;background:#8af4dd;border-radius:4px;touch-action:none}
#artLab .sizes48 input{width:76px}
#webGrid,#tray48{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;max-height:37dvh;overflow:auto;font-size:11px}
#webGrid img,#tray48 img{width:100%;height:88px;object-fit:contain}
#webGrid button,#tray48 button{display:block;width:100%;padding:3px}
#webGrid button:hover{outline:2px solid #76e5cc;outline-offset:-2px}
#artLab #webPane:not([hidden])~#labGrid{max-height:22dvh}
#searchNote,#attribution48{display:block;font-size:12px;color:#94dacf;overflow-wrap:anywhere;margin:6px 0}
#artLab #labTarget{flex:1;max-width:70%}
#artLab [hidden]{display:none!important}
#artLab #drop48{border:2px dashed #6adbc9;background:#132e3a;color:#a8f5ea;width:100%;padding:17px 8px;font-weight:bold}
#artLab #drop48.over{background:#245958;border-color:white}
#tray48:not(:empty){margin:9px 0;max-height:170px}
#labUpload{position:relative;display:inline-flex;align-items:center;min-height:46px;padding:0 14px;border-radius:12px;background:#1266bc;color:white;font-weight:bold;overflow:hidden}
#labUpload:focus-within{outline:3px solid orange}
#labUpload #labFile{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
</style>
<div class="row45"><h2>Asset studio</h2><button id="labClose">Close</button></div>
<form id="labSearch" class="row45"><input type="text" required id="labQuery" placeholder="Search for an image" aria-label="Google Images query"><small>before:2019</small><button class="go45">Google Images ↗</button></form>
<div id="labBody"><div>
<div class="row45"><label id="labUpload">Choose photos<input id="labFile" type="file" multiple accept="image/*"></label><button type="button" id="browse50">Browse files</button><input type="file" hidden id="files50"><button type="button" id="paste50">Paste image</button><button id="labLayer">From layer</button></div><small id="help50" role="status">On Android, long-press a Google image and choose Download image. Return here and tap Browse files → Downloads.</small>
<div id="labStage"><div id="resize48"><canvas id="labCanvas" width="360" height="240"></canvas></div></div>
<div class="row45 sizes48"><label>W <input type="number" min="1" max="2048" id="width48"></label><label>H <input type="number" min="1" max="2048" id="height48"></label><button id="reset48">Original size</button></div>
<small>Drag corners to scale or edges to stretch. Dimensions are in pixels.</small><output id="attribution48"></output>
<div class="row45"><select id="labTool" aria-label="Edit tool"><option value="wand">Magic wand</option><option value="crop">Crop rectangle</option><option value="erase">Erase brush</option><option value="restore">Restore brush</option></select><button id="labAuto">Remove background</button><button id="labTrim">Trim</button></div>
<div class="row45"><label id="labLabel" for="labAmount">Tolerance</label><input id="labAmount" type="range" min="1" max="180" value="48"><output id="labValue">48</output></div>
<small id="labHint"></small>
<div class="row45"><button id="labUndo">Undo</button><button id="labRedo">Redo</button><button id="labFlip">Flip</button><button id="labPNG">PNG ↓</button></div>
<div class="row45"><input id="labName" type="text" maxlength="62" placeholder="Asset name"><button id="labSave">Save locally</button></div>
<div class="row45"><select id="labTarget" aria-label="Apply destination"></select><button class="go45" id="labApply">Apply asset</button></div>
<output id="labStatus" role="status"></output></div>
<div><button id="drop48" type="button">Drop images here, paste, or choose files</button><output id="searchNote"></output><div id="tray48"></div>
<div class="row45"><button id="importResults">Import images / results HTML</button><input type="file" multiple hidden id="resultFiles" accept="image/*,.html,.htm"><button id="clearTray">Clear tray</button></div>
<div class="row45"><b>Asset library</b><button type="button" id="gallery46">Screenshots</button><select id="labFilter"><option value="">All collections</option><option>Saved</option></select></div>
<p>Screenshot cutouts appear first. Repaired wheels use reflected pixels where the original was obscured. Original designs are marked separately.</p>
<div id="labGrid"></div></div></div>`;
document.body.append(lab);
const cv=$('labCanvas'),ctx=cv.getContext('2d',{willReadFrequently:true}),status=t=>$('labStatus').textContent=t;
let base=null,history=[],future=[],drag=null;
const snapshot=()=>({base,pixels:ctx.getImageData(0,0,cv.width,cv.height)});
function paint(im){if(im.width!==cv.width||im.height!==cv.height)customSize=false;cv.width=im.width;cv.height=im.height;ctx.putImageData(im,0,0)}
function controls(){if(!base||!customSize||cv.width!==base.width||cv.height!==base.height)reset48();
 $('labUndo').disabled=!history.length;$('labRedo').disabled=!future.length;
 status(cv.width+' × '+cv.height+' px')
}
function remember(){history.push(snapshot());if(history.length>8)history.shift();future=[]}
function undo(a,b){if(!a.length)return;b.push(snapshot());const v=a.pop();base=v.base;paint(v.pixels);controls()}
$('labUndo').onclick=()=>undo(history,future);$('labRedo').onclick=()=>undo(future,history);
function load(im,name){customSize=false;$('attribution48').textContent='';
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,2048/Math.max(w,h));
 cv.width=Math.max(1,Math.round(w*s));cv.height=Math.max(1,Math.round(h*s));
 ctx.drawImage(im,0,0,cv.width,cv.height);base=snapshot().pixels;history=[];future=[];
 $('labName').value=name;controls();if(s<1)status('Scaled to '+cv.width+' × '+cv.height+' for editing.')
}
async function openFile(f){if(!f)return;try{load(await readImage(f),f.name.replace(/\.[^.]*$/,''))}catch{status('Choose a valid image file.')}}
const help50=t=>$('help50').textContent=t;
$('browse50').onclick=()=>$('files50').click();
for(const input of [$('labFile'),$('files50')])input.onchange=async()=>{
 const files=Array.from(input.files).slice(0,100);
 input.value='';
 for(const file of files)await import48(file)
};
$('paste50').onclick=async()=>{
 try{
  for(const item of await navigator.clipboard.read()){
   const type=item.types.find(t=>t.startsWith('image/'));
   if(type)return import48(new File([await item.getType(type)],'Clipboard',{type}))
  }
  help50('No image on the clipboard. Download the picture and tap Browse files.')
 }catch{help50('Clipboard unavailable. Tap Choose photos or Browse files to open a downloaded image.')}
};
lab.ondragover=e=>e.preventDefault();lab.ondrop=e=>{e.preventDefault();openFile(e.dataTransfer.files[0])};
document.addEventListener('paste',e=>{if(lab.open&&e.clipboardData.files.length){e.preventDefault();import48(e.clipboardData.files[0])}});
$('labLayer').onclick=()=>{const l=current(),im=l&&previewImage(l);if(im)load(im,l.name);else status('Select a layer with image artwork first.')};
$('labClose').onclick=()=>lab.close();
$('labTool').onchange=()=>{
 const tool=$('labTool').value;
 $('labHint').textContent={wand:'Tap a background color to remove connected pixels. Automatic removal samples the corners.',crop:'Drag around the part to keep.',erase:'Paint over unwanted pixels.',restore:'Paint back the original pixels.'}[tool];
 $('labLabel').textContent=tool==='wand'?'Tolerance':'Brush diameter';
 $('labAmount').parentElement.style.display=tool==='crop'?'none':'flex'
};
$('labTool').onchange();$('labAmount').oninput=e=>$('labValue').textContent=e.target.value;
// Flood from the sampled background, keeping disconnected interior colors.
function removeColor(seeds){
 const {width:w,height:h}=cv,im=snapshot().pixels,d=im.data,N=w*h,q=new Int32Array(N);
 const tol=+$('labAmount').value;
 remember();
 for(const root of seeds){
  const z=root*4;if(!d[z+3])continue;
  const r=d[z],g=d[z+1],b=d[z+2],seen=new Uint8Array(N);
  let i=0,n=0;
  function push(p){if(!seen[p]){seen[p]=1;q[n++]=p}}
  push(root);
  while(i<n){
   const p=q[i++],j=p*4;
   if(!d[j+3])continue;
   const delta=Math.sqrt(((d[j]-r)**2+(d[j+1]-g)**2+(d[j+2]-b)**2)/3);
   if(delta>tol+7)continue;
   d[j+3]*=Math.max(0,(delta-tol)/7);
   if(delta>tol)continue;
   if(p%w)push(p-1);if(p%w<w-1)push(p+1);if(p>=w)push(p-w);if(p<N-w)push(p+w)
  }
 }
 paint(im);controls()
}
$('labAuto').onclick=()=>removeColor([0,cv.width-1,cv.width*(cv.height-1),cv.width*cv.height-1]);
function crop(x,y,w,h){customSize=false;
 if(w<1||h<1)return;
 remember();const im=ctx.getImageData(x,y,w,h);ctx.putImageData(base,0,0);
 base=ctx.getImageData(x,y,w,h);paint(im);controls()
}
$('labTrim').onclick=()=>{
 const w=cv.width,h=cv.height,d=snapshot().pixels.data;
 let x=w,y=h,X=-1,Y=-1;
 for(let i=0;i<w*h;i++)if(d[4*i+3]){x=Math.min(x,i%w);X=Math.max(X,i%w);y=Math.min(y,Math.floor(i/w));Y=Math.max(Y,Math.floor(i/w))}
 if(X<0)return status('Nothing visible. Try Undo.');crop(x,y,X-x+1,Y-y+1)
};
function flipped(im){
 const copy=new ImageData(im.width,im.height);
 for(let i=0;i<im.data.length;i+=4){const j=i+4*(im.width-1-2*((i/4)%im.width));for(let k=0;k<4;k++)copy.data[j+k]=im.data[i+k]}
 return copy
}
$('labFlip').onclick=()=>{remember();base=flipped(base);paint(flipped(snapshot().pixels));controls()};
function pos(e){
 const r=cv.getBoundingClientRect();return [Math.max(0,Math.min(cv.width-1,Math.floor((e.clientX-r.left)*cv.width/r.width))),Math.max(0,Math.min(cv.height-1,Math.floor((e.clientY-r.top)*cv.height/r.height)))]
}
function brush(x,y){
 const rad=+$('labAmount').value/2;
 const n=Math.max(1,Math.ceil(Math.hypot(x-drag.x,y-drag.y)/Math.max(.5,rad*.45)));
 ctx.save();ctx.beginPath();
 for(let i=1;i<=n;i++){const a=drag.x+(x-drag.x)*i/n,b=drag.y+(y-drag.y)*i/n;ctx.moveTo(a+rad,b);ctx.arc(a,b,rad,0,Math.PI*2)}
 ctx.clip();ctx.clearRect(0,0,cv.width,cv.height);
 if(drag.tool==='restore')ctx.drawImage(drag.original,0,0);
 ctx.restore();drag.x=x;drag.y=y
}
cv.onpointerdown=e=>{
 const [x,y]=pos(e),tool=$('labTool').value;
 if(tool==='wand')return removeColor([x+y*cv.width]);
 cv.setPointerCapture(e.pointerId);drag={x,y,tool};
 if(tool==='crop'){drag.before=snapshot().pixels;return}
 remember();
 if(tool==='restore'){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').putImageData(base,0,0);drag.original=c}
 brush(x,y)
};
cv.onpointermove=e=>{
 if(!drag)return;const [x,y]=pos(e);
 if(drag.tool!=='crop')return brush(x,y);
 ctx.putImageData(drag.before,0,0);ctx.strokeStyle='#16ffd6';ctx.lineWidth=Math.max(1,cv.width/300);ctx.strokeRect(drag.x,drag.y,x-drag.x,y-drag.y)
};
cv.onpointerup=cv.onpointercancel=e=>{
 if(!drag)return;
 if(drag.before){ctx.putImageData(drag.before,0,0);const [x,y]=pos(e);if(e.type==='pointerup'&&x!==drag.x&&y!==drag.y)crop(Math.min(x,drag.x),Math.min(y,drag.y),Math.abs(x-drag.x)+1,Math.abs(y-drag.y)+1)}
 drag=null;controls()
};
$('labPNG').onclick=()=>{const a=document.createElement('a');a.href=png48();a.download=($('labName').value||'asset')+'.png';a.click()};
const sets=[['Angry Alien Creeps / Mega Sonic Jump','c7'],
 ['White Cows Can Jump','u25'],['Angry King','ad3','#ea5142','Crown'],['Kingdom Prince','c1','#b579e9','Crystal'],['Mr.Ninja','J38','#5b80bb','Moon'],['Minion Jump','c2','#f6bc36','Bolt'],['Bunny Spin','J124','#ef789e','Flower'],['Donut King','p2','#f488b7','Candy'],['Bubble Wheel','J113','#26b4c5','Bubble'],['Le Sausage Chef','J114','#61b34d','Leaf']];
const library=[];
for(const item of window.archiveCutouts||[]){
 const group=sets.find(pair=>pair[1]===item.id)[0];
 library.push({...item,group})
}
function addTile(group,name,c){library.push({group,name,url:c.toDataURL()})}
function original(color,icon,kind){
 const c=document.createElement('canvas');c.width=c.height=192;
 const p=c.getContext('2d');p.translate(96,96);p.lineJoin='round';p.lineWidth=6;p.strokeStyle='#28314b';
 const g=p.createLinearGradient(0,-85,0,85);g.addColorStop(0,'#fff6ce');g.addColorStop(.31,color);g.addColorStop(1,'#412a58');
 function disk(x,y,r,fill){p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=fill;p.fill();p.stroke()}
 function path(points,fill){p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fillStyle=fill;p.fill();p.stroke()}
 if(kind===0){
  disk(0,0,90,g);disk(0,0,68,'#233046');
  const count={Crown:6,Crystal:8,Moon:4,Bolt:7,Flower:9,Candy:12,Bubble:5,Leaf:10}[icon];
  for(let i=0;i<count;i++){p.rotate(2*Math.PI/count);path([[-9,-12],[-13,-59],[0,-70],[13,-59],[9,-12]],color);disk(0,-79,4,'#fff1b3')}
  disk(0,0,28,g);disk(0,0,12,'#fee194')
 }else if(kind===2){
  p.beginPath();p.roundRect(-92,-37,184,74,23);p.fillStyle=g;p.fill();p.stroke();
  for(let x=-66;x<=66;x+=33)disk(x,6,9,'#fff2bd');
  p.fillStyle='#ffffff92';p.fillRect(-72,-28,144,6)
 }else{
  const shapes={Crown:[[-71,-43],[-34,-10],[0,-75],[34,-10],[71,-43],[55,53],[-55,53]],Crystal:[[0,-84],[60,-22],[0,84],[-60,-22]],Bolt:[[9,-84],[-64,9],[-13,9],[-27,84],[63,-18],[12,-18]],Leaf:[[-56,62],[-59,-10],[-16,-59],[63,-75],[50,19],[14,54]]};
  if(shapes[icon])path(shapes[icon],g);
  else if(icon==='Flower'){for(let i=0;i<6;i++){p.rotate(Math.PI/3);disk(0,-51,31,color)}disk(0,0,30,'#ffd669')}
  else if(icon==='Moon'){disk(0,0,77,g);p.globalCompositeOperation='destination-out';disk(37,-21,62,'black');p.globalCompositeOperation='source-over'}
  else{disk(0,0,78,g);if(icon==='Candy'){for(let i=0;i<8;i++){p.rotate(Math.PI/4);path([[0,0],[14,-71],[35,-62]],'#fff5bb')}}}
  if(icon!=='Moon'){p.fillStyle='#ffffffaf';p.beginPath();p.ellipse(-17,-27,13,7,-.6,0,Math.PI*2);p.fill()}
 }
 return c
}
for(const [group,,color,icon] of sets){
 $('labFilter').add(new Option(group,group));
 if(color)[icon+' wheel',icon,icon+' ledge'].forEach((name,i)=>addTile(group,'Original · '+name,original(color,icon,i)))
}
const screen=new Image();
screen.onload=()=>{
 function cut(name,x,y,w,h,outline){
  const c=document.createElement('canvas');c.width=w;c.height=h;const p=c.getContext('2d');
  p.beginPath();
  if(outline){for(const [a,b] of outline)p.lineTo(a-x,b-y);p.closePath()}
  else p.ellipse(w/2,h/2,w/2-.6,h/2-.6,0,0,Math.PI*2);
  p.clip();p.drawImage(screen,-x,-y);addTile(sets[0][0],name,c)
 }
 cut('Gold wheel',82,285,196,196);
 cut('Silver pickup',462,119,21,30);
 cut('Pause',919,19,72,70);
 cut('Star barrel',665,277,121,111,[[666,345],[670,323],[680,306],[708,287],[730,279],[750,278],[769,288],[781,304],[784,325],[777,343],[755,366],[730,384],[709,388],[690,383],[674,369]]);
 cut('Flying cow',282,167,56,58,[[284,204],[285,190],[298,179],[297,169],[308,175],[317,175],[333,192],[331,201],[320,216],[311,223],[294,217]]);
 render()
};
screen.src='images/wccj-gameplay.webp';
const storeKey='jumpArchive.savedArt.v1';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(storeKey)||'[]')}catch{}
function save(list){
 try{localStorage.setItem(storeKey,JSON.stringify(list));saved=list;return true}
 catch{status('Browser storage full or blocked. Download a PNG instead.');return false}
}
let browsing=false;
const shots={"c7":["p10-4", "918626378_0", "918606391_1"],"c1": ["644291766_0", "644291766_1", "644469250_1"], "c2": ["p5-52", "p5-53"], "u25": ["J50-2", "J50-0", "J50-1", "J50-3", "J50-4", "J50-5", "J50-6", "J50-7", "J50-8", "J50-9", "wccj-gameplay", "wccj-menu", "wccj-levels"], "p2": ["683804090_1", "683804090_2", "683804090_0"], "ad3": ["J27-2", "J27-0", "J27-1", "J27-3", "J27-4", "J27-5", "J27-6", "J27-7", "ad3_angry_2", "ad3_angry_5", "ad3_angry_6", "ad3_angry_1", "ad3_angry_3", "ad3_angry_4"], "J38": ["J38-0", "J38-1", "J38-2", "J38-3", "J38-4"], "J113": ["J113-0", "J113-1", "J113-2", "J113-3", "J113-4"], "J114": ["J114-v39-0", "J114-v39-1", "J114-v39-2"], "J124": ["J124-v39-0", "J124-v39-1", "J124-v39-2"]};
const viewer=document.createElement('dialog');
viewer.style.cssText='max-width:94vw;background:#142439;color:white;border:1px solid #587697;border-radius:14px;padding:12px';
viewer.innerHTML='<div class="row45"><button id="prev46">Previous</button><span id="label46"></span><button id="next46">Next</button><button id="close46">Close</button></div><img id="shot46" style="display:block;max-width:86vw;max-height:76vh;margin:auto;object-fit:contain">';
lab.append(viewer);
let activeGroup,slideIndex;
function showShot(group,index){
 activeGroup=group;
 const [name,id]=group,list=shots[id];
 slideIndex=(index+list.length)%list.length;
 $('shot46').src='images/'+list[slideIndex]+'.webp';
 $('label46').textContent=name+' · '+(slideIndex+1)+' / '+list.length;
 if(!viewer.open)viewer.showModal()
}
$('close46').onclick=()=>viewer.close();
$('prev46').onclick=()=>showShot(activeGroup,slideIndex-1);
$('next46').onclick=()=>showShot(activeGroup,slideIndex+1);
viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showShot(activeGroup,slideIndex+(e.key==='ArrowLeft'?-1:1))}};
$('gallery46').onclick=()=>{
 browsing=!browsing;$('gallery46').textContent=browsing?'Back to assets':'Screenshots';
 $('labFilter').options[1].disabled=browsing;
 if($('labFilter').value==='Saved')$('labFilter').value='';
 render()
};
function render(){
 const grid=$('labGrid'),filter=$('labFilter').value;grid.replaceChildren();
 if(browsing){
 for(const pair of sets){
  const [group,id]=pair;if(filter&&filter!==group)continue;
  const title=document.createElement('strong');title.textContent=group;grid.append(title);
  shots[id].forEach((key,i)=>{
   const btn=document.createElement('button'),img=new Image();img.loading='lazy';img.alt=group+' screenshot '+(i+1);
   img.src='images/'+key+'.webp';btn.append(img);btn.onclick=()=>showShot(pair,i);grid.append(btn)
  })
 }
 return
}
for(const [group,code] of [['Saved'],...sets]){
  if(filter&&filter!==group)continue;
  const items=code?library.filter(i=>i.group===group):saved;
  if(!items.length&&!filter)continue;
  const label=document.createElement('strong'),link=document.createElement(code?'a':'span');
  link.textContent=group+(code?' ↗':' · this browser');
  if(code){link.href='./#'+code;link.target='_blank';link.rel='noopener'}
  label.append(link);grid.append(label);
  if(!items.length)label.append(' · No saved items yet.');
  for(const item of items){
   const btn=document.createElement('button'),img=new Image();
   img.src=item.url;btn.append(img,document.createTextNode(item.name));btn.onclick=()=>{load(img,item.name);$('labStage').scrollIntoView({block:'nearest'})};
   grid.append(btn);
   if(!code){const del=document.createElement('button');del.textContent='Delete '+item.name;del.onclick=()=>{if(confirm('Delete this saved copy?')&&save(saved.filter(x=>x!==item)))render()};grid.append(del)}
  }
 }
}
$('labFilter').onchange=render;
$('labSave').onclick=()=>{
 const item={name:$('labName').value.trim()||'Cutout',url:png48()};
 if(save([item,...saved])){if(browsing)$('gallery46').click();$('labFilter').value='Saved';render();status('Saved in this browser.')}
};
$('openArtLab').onclick=()=>{
 const sel=$('labTarget'),l=current();sel.replaceChildren();
 if(l)sel.add(new Option('Selected · '+l.name,'layer'));
 if(l?.type==='character'){sel.add(new Option('Jump sprite','jump'));sel.add(new Option('Fall sprite','fall'))}
 for(const [v,n] of Object.entries({wheel:'New wheel',coin:'New collectible',character:'New character',background:'Background'}))sel.add(new Option(n,v));
 if(!base)load(original('#ea5142','Crown',1),'Crown');
 for(const item of layers.filter(l=>!l.trailHidden)){
  const title=item.type==='coin'?item.coinColor+' collectible artwork (shared)':item.name+' #'+item.id;
  sel.add(new Option('Replace '+title,'layer:'+item.id));
  if(item.type==='character')for(const pose of ['jump','fall'])sel.add(new Option(title+' · '+pose,pose+':'+item.id))
 }
 render();lab.showModal();fit48(+$('width48').value,+$('height48').value)
};
$('labApply').onclick=async()=>{
 let [target,id]=$('labTarget').value.split(':');
 if(id)selected=Number(id);
 if(current()?.locked&&!['wheel','character','coin','background'].includes(target))return status('Unlock this layer before replacing it.');
 const resize=customSize&&target==='layer'&&current()?.type!=='coin';
 if(target==='layer'||target==='jump'||target==='fall')rememberLayout();
 if(['wheel','coin','character'].includes(target)){rememberLayout();add(target);target='layer'}
 const sel=$('spriteTarget');sel.replaceChildren(new Option(target,target));
 try{await applySprite(png48());
 if((resize||customSize&&target==='layer')&&current()){
  current().size=+$('width48').value;
  if(current().type==='wheel'){current().thickness=+$('height48').value;if(current().shape==='square'&&current().size!==current().thickness)current().shape='rectangle'}
  sync();draw()
 }
 lab.close()}catch(e){status(e.message)}
};
const tray=$('tray48'),note=t=>$('searchNote').textContent=t;
let lastQuery='';
$('labSearch').onsubmit=e=>{
 e.preventDefault();
 const q=$('labQuery').value.replace(/\b(?:after|before):\S+/gi,'').trim();
 if(!q)return;
 lastQuery=q;
 const url='https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q+' before:2019');
 const w=Math.min(780,Math.round(screen.availWidth*.48));
 window.open(url,'jumpImageSearch','popup=yes,resizable=yes,scrollbars=yes,width='+w+',height='+Math.max(460,screen.availHeight-100)+',left='+(screen.availWidth-w)+',top=40');
 note('Download an image, then tap Browse files → Downloads. Desktop users can also drag or paste.')
};
$('drop48').onclick=()=>$('resultFiles').click();
lab.ondragover=e=>{e.preventDefault();$('drop48').classList.add('over')};
lab.ondragleave=e=>{if(!lab.contains(e.relatedTarget))$('drop48').classList.remove('over')};
lab.addEventListener('drop',()=>$('drop48').classList.remove('over'));
function put48(src,title,select=false){
 if(!/^data:image\/(png|gif|webp|jpeg|jpg|avif);base64,/i.test(src))return;
 if([...tray.querySelectorAll('img')].some(im=>im.src===src)){
  if(select)tray.querySelectorAll('img').forEach(im=>{if(im.src===src)im.parentNode.click()});
  return
 }
 const im=new Image(),btn=document.createElement('button');
 im.alt=title;btn.title=title;btn.append(im);
 btn.onclick=()=>{load(im,title);help50('Choose what to replace below the preview, then tap Apply asset.');note('Choose a destination below the editor, then apply.')};
 im.onload=()=>{
  if(!select&&(im.naturalWidth<36||im.naturalHeight<30))return;
  tray.prepend(btn);if(tray.childElementCount>100)tray.lastElementChild.remove();
  if(select){btn.click();if(innerWidth<780)$('labStage').scrollIntoView({block:'center'})}
 };
 im.src=src
}
async function import48(file){
 if(!file)return;
 try{
  if(file.type==='text/html'||/\.html?$/i.test(file.name)){
   const html=await file.text();
   const hits=html.replaceAll('\\x3d','=').replaceAll('\\u003d','=').replaceAll('\\/','/').match(/data:image\/(?:png|gif|webp|jpeg|jpg|avif);base64,[\w+/=]{600,}/gi)||[];
   const urls=[...new Set(hits)].slice(0,100);
   urls.forEach((u,i)=>put48(u,(lastQuery||'Result')+' '+(i+1)));
   note(urls.length?'Reading embedded thumbnails. Select one to edit.':'No embedded thumbnails found. Paste the image itself or select downloaded image files.');return
  }
  const im=await readImage(file);
  const c=document.createElement('canvas'),s=Math.min(1,2048/Math.max(im.width,im.height));
  c.width=Math.max(1,Math.round(s*im.width));c.height=Math.max(1,Math.round(s*im.height));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  put48(c.toDataURL(),file.name.replace(/\.[^.]*$/,'')||lastQuery||'Image',true)
 }catch{help50('Choose a PNG, JPEG or WebP image.');note('Could not decode the image. Try a PNG, JPEG or WebP.')}
}
$('importResults').onclick=()=>$('resultFiles').click();
$('resultFiles').onchange=e=>{Array.from(e.target.files).slice(0,100).forEach(import48);e.target.value=''};
$('clearTray').onclick=()=>{tray.replaceChildren();note('Image tray cleared.')};
lab.ondrop=async e=>{
 e.preventDefault();const dt=e.dataTransfer;
 if(dt.files.length){Array.from(dt.files).slice(0,100).forEach(import48);return}
 let src=dt.getData('text/html').match(/<img[^>]+\bsrc=["']([^"']+)/i)?.[1]?.replaceAll('&amp;','&')||dt.getData('text/uri-list').split('\n')[0];
 if(src?.startsWith('data:image/'))return put48(src,lastQuery||'Image',true);
 try{
  if(!src?.startsWith('https://'))throw Error();
  const link=new URL(src);
  if(link.hostname.endsWith('.google.com')&&link.searchParams.get('imgurl')?.startsWith('https://'))src=link.searchParams.get('imgurl');
  const r=await fetch(src,{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error();
  await import48(new File([await r.blob()],lastQuery||'Image'))
 }catch{note('This website blocks direct imports. Download the image and tap Browse files.')}
};
const frame=$('resize48');
let resizeState=null,customSize=false;
function fit48(w,h){
 const factor=Math.min(($('labStage').clientWidth-36)/w,(innerHeight*.37)/h,Math.max(1,145/Math.max(w,h)));
 frame.style.width=Math.max(12,w*factor)+'px';frame.style.height=Math.max(12,h*factor)+'px'
}
function reset48(){
 customSize=false;$('width48').value=cv.width;$('height48').value=cv.height;
 if(lab.open)fit48(cv.width,cv.height)
}
function size48(w,h){
 w=Math.min(2048,Math.max(1,Math.round(w)));h=Math.min(2048,Math.max(1,Math.round(h)));
 $('width48').value=w;$('height48').value=h;customSize=true;fit48(w,h)
}
for(const id of ['width48','height48'])$(id).onchange=()=>size48(+$('width48').value,+$('height48').value);
$('reset48').onclick=reset48;
for(const [key,x,y] of [['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]]){
 const handle=document.createElement('span');frame.append(handle);handle.className='grip48';
 handle.style.cssText='left:'+x*100+'%;top:'+y*100+'%;cursor:'+key+'-resize';
 handle.onpointerdown=e=>{
  e.preventDefault();handle.setPointerCapture(e.pointerId);
  resizeState={x:e.clientX,y:e.clientY,w:+$('width48').value,h:+$('height48').value,r:frame.getBoundingClientRect()}
 };
 handle.onpointermove=e=>{
  const t=resizeState;if(!t||!handle.hasPointerCapture(e.pointerId))return;
  let a=(e.clientX-t.x)*(2*x-1)*2/t.r.width,b=(e.clientY-t.y)*(2*y-1)*2/t.r.height;
  if(key.length===2&&!e.shiftKey)a=b=Math.max(-.99,Math.min(Math.abs(a)>Math.abs(b)?a:b,2048/Math.max(t.w,t.h)-1));
  size48(t.w*(1+a),t.h*(1+b))
 };
 handle.onlostpointercapture=()=>resizeState=null
}
function png48(){
 if(!customSize)return cv.toDataURL();
 const out=document.createElement('canvas');out.width=+$('width48').value;out.height=+$('height48').value;
 out.getContext('2d').drawImage(cv,0,0,out.width,out.height);return out.toDataURL()
}
new ResizeObserver(()=>{if(lab.open&&!resizeState)fit48(+$('width48').value||cv.width,+$('height48').value||cv.height)}).observe($('labStage'));
})();