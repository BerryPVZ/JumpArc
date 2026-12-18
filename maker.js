'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
let previewLeft=0;let serial=0,selected=0,bg=null,fontFamily='Arial',fontData=null,drag=null,pauseArt=null,defaultPauseArt=null;const extras={rocket:null,exit:null,pause:null};
const originalImages=new Map();
function originalImage(name){if(!originalImages.has(name))originalImages.set(name,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Could not load original artwork.'));i.src='maker-assets/'+name+'.png'}));return originalImages.get(name)}
async function originalFont(name){fontData=null;if(name==='Arial'){fontFamily=name;draw();return}const f=new FontFace(name,'url(maker-assets/'+name+'.ttf)');await f.load();document.fonts.add(f);fontFamily=name;draw()}
const layers=[];const objectTypes=['spiral','mine','spikeBeam','swingBeam',...Object.keys({"relic":"Relic","pulseBomb":"Blast pickup","cacheBox":"Coin cache","vault":"Coin vault","shield": "Shield \u00b7 1 hit", "magnet": "Coin magnet \u00b7 8s", "hourglass": "Time bonus \u00b7 10s", "gem": "Gem \u00b7 500 points", "double": "Double coins \u00b7 8s", "freeze": "Freeze wheels \u00b7 5s", "trampoline": "Trampoline", "mushroom": "High mushroom", "jelly": "Soft jelly", "cloud": "Floating cloud", "bumper": "Dash bumper", "drum": "Combo drum", "balloon": "Pop balloon", "skipPad": "Skip pad", "fastZone": "Fast zone", "slowZone": "Slow zone", "key": "Key", "gate": "Locked gate", "star": "Star \u00b7 invincible 6s", "bank": "Jump refill", "clockStop": "Stop timer \u00b7 5s"}),'enemy','cannon','emitter','spikes','heart','spring'];const objectLabels={spiral:'Spiral portal',mine:'Spiked mine',spikeBeam:'Spiked beam',swingBeam:'Swinging beam',...{"relic":"Relic","pulseBomb":"Blast pickup","cacheBox":"Coin cache","vault":"Coin vault","shield": "Shield \u00b7 1 hit", "magnet": "Coin magnet \u00b7 8s", "hourglass": "Time bonus \u00b7 10s", "gem": "Gem \u00b7 500 points", "double": "Double coins \u00b7 8s", "freeze": "Freeze wheels \u00b7 5s", "trampoline": "Trampoline", "mushroom": "High mushroom", "jelly": "Soft jelly", "cloud": "Floating cloud", "bumper": "Dash bumper", "drum": "Combo drum", "balloon": "Pop balloon", "skipPad": "Skip pad", "fastZone": "Fast zone", "slowZone": "Slow zone", "key": "Key", "gate": "Locked gate", "star": "Star \u00b7 invincible 6s", "bank": "Jump refill", "clockStop": "Stop timer \u00b7 5s"},enemy:'Enemy',cannon:'Cannon',emitter:'Launcher',spikes:'Spikes',heart:'Extra life',spring:'Jump boost'};let routeLength=3840;
let wheelArtwork=null;const coinArtwork={gold:null,red:null,blue:null};const defaultCoins={};
// A linked design contains visual properties only. Each wheel keeps its own physics.
let linkedLook=null;
const linkedWheels=new WeakSet();
const lookKeys=['img','shape','tint','edgeStyle','edgeWeight','flip','opacity'];
function wheelLook(w){
 const look=Object.fromEntries(lookKeys.map(k=>[k,w[k]]));
 // Bake procedural finishes so other platform types can display them too.
 if(!w.customSurface&&['ice','wagon'].includes(w.kind)){
  const tile=document.createElement('canvas');
  tile.width=tile.height=tile.naturalWidth=tile.naturalHeight=512;
  const brush=tile.getContext('2d');brush.translate(256,256);
  wheelFinish(brush,w.kind,512,512);look.img=tile;
 }
 look.customSurface=true;
 return look;
}
function applyLook(w,look){
 Object.assign(w,look);
 linkedWheels.add(w);
}
function syncLinkedWheels(){
 if(!linkedLook)return;
 // New instances inherit the design. Changes from any artwork picker propagate.
 let changed=null;
 for(const w of layers){
  if(w.type!=='wheel'||w.locked)continue;
  if(linkedWheels.has(w)&&(!w.customSurface||lookKeys.some(k=>w[k]!==linkedLook[k]))){
   changed=w;break;
  }
 }
 if(changed)linkedLook=wheelLook(changed);
 for(const w of layers)if(w.type==='wheel'&&!w.locked&&(changed||!linkedWheels.has(w)))applyLook(w,linkedLook);
}
function setWheelLink(look){
 linkedLook=look;
 for(const id of ['linkArt','linkLevel'])$(id).checked=!!look;
 if(look)for(const w of layers)if(w.type==='wheel'&&!w.locked)applyLook(w,look);
}
function toggleWheelLink(e){
 const enable=e.target.checked;
 const source=current()?.type==='wheel'?current():routeWheels().find(w=>!w.locked);
 if(enable&&!source){e.target.checked=false;message('Add or select a wheel first.');return}
 rememberLayout();
 setWheelLink(enable?wheelLook(source):null);
 sync();draw();
 message(enable?'Linked unlocked wheels to '+source.name+'.':'Wheel designs can now be edited separately.');
}
$('linkArt').onchange=$('linkLevel').onchange=toggleWheelLink;
function setWheelArtwork(im){wheelArtwork=im;for(const w of layers.filter(l=>l.type==='wheel'))w.img=im;}
function add(type){const n=layers.filter(l=>l.type===type).length+1;const l={id:++serial,type,opacity:100,locked:false,name:(type==='wheel'?'Wheel ':type==='coin'?'Coin ':'Character ')+n,x:type==='wheel'?(n===1?160:800):type==='coin'?canvas.width*.55:170,y:type==='wheel'?490:type==='coin'?canvas.height*.35:300,size:type==='wheel'?290:type==='coin'?Number($('coinSize').value)||60:100,coinColor:'gold',angle:0,flip:false,img:type==='wheel'?wheelArtwork:type==='coin'?(coinArtwork.gold||defaultCoins.gold||null):null,footX:50,footY:100,standOffset:0};layers.push(l);selected=l.id;sync();draw()}
function current(){return layers.find(l=>l.id===selected)}

function airImage(l){
 if(l.type!=='character')return null;
 return l.pose==='jump'?l.jumpImg:l.pose==='fall'?l.fallImg:null;
}
function previewImage(l){return airImage(l)||l.img}
function uprightAir(l){return l.uprightAir??(l.angle===-90&&l.footX===4&&l.footY===35)}
function uprightPreview(l){return airImage(l)&&uprightAir(l)}
function syncSprites(l){
 const panel=$('characterSprites');
 panel.hidden=l?.type!=='character';
 if(panel.hidden)return;
 $('heroHint').textContent=layers.find(p=>p.type==='character')===l?'This character plays in Play Test.':'Play Test uses the first character in the layer list.';
 $('spritePose').value=l.pose||'stand';
 $('uprightAir').checked=uprightAir(l);
 for(const pose of ['jump','fall']){
  const im=l[pose+'Img'],thumb=$(pose+'Thumb');
  $(pose+'Clear').hidden=thumb.hidden=!im;
  $('spritePose').querySelector('[value='+pose+']').disabled=!im;
  if(thumb.sourceImage!==im){
   thumb.sourceImage=im;
   if(im)thumb.src=imageData(im);
   else thumb.removeAttribute('src');
  }
 }
}
$('spritePose').onchange=e=>{const l=current();if(l?.type==='character'){l.pose=e.target.value;draw()}};
$('uprightAir').onchange=e=>{const l=current();if(l?.type==='character'){l.uprightAir=e.target.checked;draw()}};
for(const pose of ['jump','fall']){
 const picker=$(pose+'Sprite');
 picker.onchange=async()=>{
  const l=current();
  if(l?.type!=='character')return;
  try{
   const im=await readImage(picker.files[0]);
   if(!im||!layers.includes(l))return;
   l[pose+'Img']=im;
   l.pose=pose;
   sync();draw();message(l.name+' · '+pose+' sprite loaded.');
  }catch(e){message(e.message)}
  finally{picker.value=''}
 };
 $(pose+'Clear').onclick=()=>{
  const l=current();if(l?.type!=='character')return;
  l[pose+'Img']=null;
  if(l.pose===pose)l.pose='stand';
  sync();draw();message('Cleared '+pose+' sprite.');
 };
}
function parentWheel(l){return ['character','enemy','cannon'].includes(l.type)&&layers.find(p=>p.id===l.wheelId&&p.type==='wheel')}
function captureAttachment(l){const w=parentWheel(l);if(!w)return;l.orbitAngle=Math.atan2(l.y-w.y,l.x-w.x)-w.angle*Math.PI/180}
function effectiveAngle(l){const w=parentWheel(l),tilt=uprightPreview(l)?0:l.angle;return w?(l.orbitAngle+w.angle*Math.PI/180)*180/Math.PI+90+tilt:tilt}
function footVector(l){if(uprightPreview(l))return{x:0,y:height(l)/2};return{x:((l.footX??50)/100-.5)*l.size*(l.flip?-1:1),y:((l.footY??100)/100-.5)*height(l)}}
function updateAttachments(){for(const l of layers){const w=parentWheel(l);if(!w)continue;const a=l.orbitAngle+w.angle*Math.PI/180,rotation=effectiveAngle(l)*Math.PI/180,radius=edgeDistance(w.shape,w.size/2,height(w)/2,l.orbitAngle)+(l.standOffset||0),foot=footVector(l);const contactX=w.x+Math.cos(a)*radius,contactY=w.y+Math.sin(a)*radius;l.x=contactX-(foot.x*Math.cos(rotation)-foot.y*Math.sin(rotation));l.y=contactY-(foot.x*Math.sin(rotation)+foot.y*Math.cos(rotation))}}
function sync(){syncLinkedWheels();updateAttachments();const l=current();syncSprites(l);$('coinLayerColor').disabled=l?.type!=='coin';if(l?.type==='coin')$('coinLayerColor').value=l.coinColor;for(const id of ['layerName','opacity','locked'])$(id).disabled=!l;if(l){$('layerName').value=l.name;$('opacity').value=l.opacity??100;$('opacityValue').textContent=(l.opacity??100)+'%';$('locked').checked=!!l.locked;}for(const k of ['footX','footY','standOffset']){$(k).disabled=!l||!['character','enemy','cannon'].includes(l.type);$(k).value=l?.[k]??(k==='footX'?50:k==='footY'?100:0);$(k+'Value').textContent=$(k).value+(k==='standOffset'?' px':'%')}$('attach').innerHTML='<option value="">Free position</option>';for(const w of layers.filter(p=>p.type==='wheel')){const o=document.createElement('option');o.value=w.id;o.textContent=w.name;$('attach').appendChild(o)}$('attach').disabled=!l||!['character','enemy','cannon'].includes(l.type);$('attach').value=l?.wheelId||'';$('layer').innerHTML='';for(const p of layers){if(p.trailHidden)continue;const o=document.createElement('option');o.value=p.id;o.textContent=p.name;$('layer').appendChild(o)}$('layer').value=selected;for(const id of ['x','y','size','angle','flip','art','duplicate','remove','backward','forward'])$(id).disabled=!l;if(l){for(const k of ['x','y','size','angle'])$(k).value=l[k];$('flip').checked=l.flip;$('sizeValue').textContent=Math.round(l.size)+' px';$('angleValue').textContent=l.angle+'°'}if(document.getElementById('routeMap')?.dataset.ready==='1')syncRoute()}
function imageRatio(im){return im?im.naturalHeight/im.naturalWidth:1}
// Normalized outlines shared by the editor, route preview and play test.
function vertices(shape){
 return ({square:[[-1,-1],[1,-1],[1,1],[-1,1]],inverted:[[-1,-1],[1,-1],[0,1]],rightTriangle:[[-1,-1],[1,0],[-1,1]],rectangle:[[-1,-1],[1,-1],[1,1],[-1,1]],triangle:[[0,-1],[1,1],[-1,1]],diamond:[[0,-1],[1,0],[0,1],[-1,0]],hexagon:[[-.5,-1],[.5,-1],[1,0],[.5,1],[-.5,1],[-1,0]],octagon:[[-.42,-1],[.42,-1],[1,-.42],[1,.42],[.42,1],[-.42,1],[-1,.42],[-1,-.42]],trapezoid:[[-.68,-1],[.68,-1],[1,1],[-1,1]]})[shape]
}
function edgeDistance(shape,rx,ry,theta){
 const v=vertices(shape),x=Math.cos(theta)/rx,y=Math.sin(theta)/ry;
 if(!v)return 1/Math.hypot(x,y);
 let best=Infinity;
 for(let i=0;i<v.length;i++){
  const [a,b]=v[i],[c,d]=v[(i+1)%v.length],den=x*(d-b)-y*(c-a);
  if(den>0)best=Math.min(best,(a*d-b*c)/den)
 }
 return best
}
function paintPlatform(c,im,art,width,h){
 c.save();
 const v=vertices(art?.shape);
 if(v||art?.shape==='ellipse'){
  c.scale(width/2,h/2);c.beginPath();
  if(v){v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
  else c.arc(0,0,1,0,2*Math.PI);
  c.clip();c.fillStyle=art.tint||'#376297';c.fill();c.scale(2/width,2/h)
 }
 if((art.kind==='ice'||art.kind==='wagon')&&!art.customSurface)wheelFinish(c,art.kind,width,h);
 else if(im)c.drawImage(im,-width/2,-h/2,width,h);
 if(v||art?.shape==='ellipse'){
  const weight=Math.max(.25,Math.min(width,h)*(art.edgeWeight||3)/100);
  c.lineWidth=2*weight;c.strokeStyle=art.tint||'#376297';
  if(art.edgeStyle==='dashed')c.setLineDash([weight*4,weight*2]);
  if(art.edgeStyle==='dotted'){c.lineCap='round';c.setLineDash([.01,weight*3])}
  if(art.edgeStyle!=='none')c.stroke();
  if(art.edgeStyle==='double'){c.lineWidth=weight*1.3;c.strokeStyle='#fff';c.stroke();c.lineWidth=weight*.65;c.strokeStyle=art.tint||'#376297';c.stroke()}
 }
 c.restore()
}
function height(l){if(l.type.endsWith('Beam')&&!l.img)return l.size*.26;return l.type==='wheel'&&l.shape==='square'?l.size:l.type==='wheel'&&l.thickness?l.thickness:l.size*imageRatio(previewImage(l))}
function draw(){syncLinkedWheels();updateAttachments();if($('routePane').hidden)previewLeft=0;
 else previewLeft=Math.min(previewLeft,Math.max(routeLength,canvas.width,...layers.map(l=>l.x+l.size/2+40))-canvas.width);const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle=$('bgColor').value;ctx.fillRect(0,0,w,h);if(bg){const fit=$('bgFit').value;const scale=fit==='Cover'?Math.max(w/bg.width,h/bg.height):Math.min(w/bg.width,h/bg.height);const bw=fit==='Stretch'?w:bg.width*scale,bh=fit==='Stretch'?h:bg.height*scale;ctx.drawImage(bg,(w-bw)/2,(h-bh)/2,bw,bh)}for(const l of layers){if(l.trailHidden)continue;ctx.save();ctx.globalAlpha=(l.opacity??100)/100;ctx.translate(l.x-previewLeft,l.y);ctx.rotate(effectiveAngle(l)*Math.PI/180);ctx.scale(l.flip?-1:1,1);const artwork=previewImage(l);if(l.type==='wheel'&&(artwork||l.shape))paintPlatform(ctx,artwork,l,l.size,height(l));else if(artwork)ctx.drawImage(artwork,-l.size/2,-height(l)/2,l.size,height(l));else if(objectTypes.includes(l.type)){drawObjectIcon(ctx,l.type,l.size)}else if(l.type==='coin'){ctx.fillStyle=({gold:'#f5cc55',red:'#e45b59',blue:'#56c4ee'})[l.coinColor];ctx.beginPath();ctx.arc(0,0,l.size/2,0,Math.PI*2);ctx.fill()}else{ctx.fillStyle=l.type==='wheel'?'#eccb84':'#fff7ec';ctx.strokeStyle='#43314b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,l.size/2,0,Math.PI*2);ctx.fill();ctx.stroke();if(l.type==='wheel'){ctx.beginPath();ctx.arc(0,0,l.size/6,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-l.size/2);ctx.lineTo(0,-l.size/6);ctx.stroke()}else{ctx.fillStyle='#29213f';for(const x of [-.17,.17]){ctx.beginPath();ctx.arc(l.size*x,-l.size*.06,l.size*.06,0,Math.PI*2);ctx.fill()}ctx.beginPath();ctx.arc(0,l.size*.08,l.size*.18,0,Math.PI);ctx.stroke()}}ctx.restore()}const size=Number($('fontSize').value);ctx.font='bold '+size+'px "'+fontFamily+'"';ctx.textBaseline='top';ctx.textAlign=$('hudAlign').value;ctx.lineJoin='round';ctx.fillStyle=$('textColor').value;ctx.strokeStyle=$('strokeColor').value;ctx.lineWidth=Number($('strokeWidth').value);if($('showHUD').checked)$('hud').value.replace(/\{(score|combos|lives|wheel|total|time|coins|goal|remaining|items|shields|deaths)\}/g,(_,key)=>({score:450,items:12,coins:12,goal:20,remaining:30,shields:1,deaths:0,combos:15,lives:3,wheel:2,total:10,time:'00:12'})[key]).split('\n').forEach((line,i)=>{const x=Number($('textX').value),y=Number($('textY').value)+i*size*1.22;if(ctx.lineWidth>0&&Number($('strokeWidth').value)>0)ctx.strokeText(line,x,y);ctx.fillText(line,x,y)});ctx.textAlign='left';const ps=Number($('controlSize').value)||64;if($('pause').checked&&pauseArt){ctx.drawImage(pauseArt,w-ps-14,14,ps,ps)}else if($('pause').checked){ctx.fillStyle='#653f86';ctx.strokeStyle='#221631';ctx.lineWidth=4;ctx.beginPath();ctx.arc(w-46,46,30,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.fillRect(w-57,31,8,29);ctx.fillRect(w-43,31,8,29)}if($('watermark').checked){ctx.font='14px Arial';ctx.textBaseline='bottom';ctx.fillStyle='#ffffff';ctx.strokeStyle='#222';ctx.lineWidth=3;ctx.strokeText('FAN MOCKUP',12,h-10);ctx.fillText('FAN MOCKUP',12,h-10)}if(document.getElementById('routeMap')?.dataset.ready==='1')renderRoute()}
async function readImage(file){if(!file)return null;const url=URL.createObjectURL(file);try{return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not read that image. Try PNG, JPEG or WebP.'));img.src=url})}finally{URL.revokeObjectURL(url)}}
function message(s){$('status').textContent=s}
$('background').onchange=async e=>{try{const img=await readImage(e.target.files[0]);if(img){bg=img;draw();message('Background loaded.')}}catch(err){message(err.message)}e.target.value=''};
$('art').onchange=async e=>{const l=current();try{const img=await readImage(e.target.files[0]);if(img&&layers.includes(l)){if(l.type==='wheel'){if(linkedLook)rememberLayout();l.img=img;l.customSurface=true}else if(l.type==='coin'){coinArtwork[l.coinColor]=img;refreshCoinLayers(l.coinColor);const preview=$('coinPreview-'+l.coinColor);preview.src=imageData(img);preview.hidden=false}else l.img=img;if(l.type==='character'){l.pose='stand';if(l.angle===-90&&l.footX===4&&l.footY===35)l.angle=0;l.footX=50;l.footY=100;l.standOffset=0;sync()}draw();message(l.name+' image loaded.')}}catch(err){message(err.message)}e.target.value=''};
$('font').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const name='UploadedFont'+Date.now();const buffer=await f.arrayBuffer();const font=new FontFace(name,buffer);await font.load();document.fonts.add(font);fontFamily=name;fontData=await fileData(f);draw();message('Font loaded: '+f.name)}catch{message('Could not load that font. Try TTF, OTF, WOFF or WOFF2.')}e.target.value=''};
$('layer').onchange=e=>{selected=Number(e.target.value);sync()};
for(const key of ['x','y','size','angle'])$(key).oninput=()=>{const l=current();if(l){l[key]=Number($(key).value);if(key==='x'||key==='y')captureAttachment(l);sync();draw()}};
$('flip').onchange=()=>{const l=current();if(l){l.flip=$('flip').checked;draw()}};
$('addWheel').onclick=()=>add('wheel');$('addCharacter').onclick=()=>add('character');$('addCoin').onclick=()=>add('coin');$('coinLayerColor').onchange=()=>{let l=current();if(l?.type==='coin'){l.coinColor=$('coinLayerColor').value;l.img=coinArtwork[l.coinColor]||defaultCoins[l.coinColor]||null;draw()}};
$('duplicate').onclick=()=>{const l=current();if(l){const p={...l,id:++serial,name:l.name+' copy',x:l.x+40,y:l.y+20};layers.push(p);if(!parentWheel(p))captureAttachment(p);selected=p.id;sync();draw()}};
$('remove').onclick=()=>{const i=layers.findIndex(l=>l.id===selected);if(i>=0){layers.forEach(l=>{if(l.wheelId===selected){l.angle=effectiveAngle(l);delete l.wheelId}});layers.splice(i,1);selected=layers.at(-1)?.id||0;sync();draw()}};
function reorder(step){const i=layers.findIndex(l=>l.id===selected),j=i+step;if(i>=0&&j>=0&&j<layers.length){[layers[i],layers[j]]=[layers[j],layers[i]];sync();draw()}}
$('backward').onclick=()=>reorder(-1);$('forward').onclick=()=>reorder(1);
for(const id of ['bgFit','bgColor','hud','fontSize','textX','textY','textColor','strokeColor','strokeWidth','pause','watermark','hudAlign','showHUD','controlSize','showProgress'])$(id).oninput=draw;
function resizeCanvas(w,h){w=Math.max(240,Math.min(4096,Math.round(w)||960));h=Math.max(240,Math.min(4096,Math.round(h)||720));const sx=w/canvas.width,sy=h/canvas.height;if($('resizeMode').value==='scale'){layers.forEach(l=>{l.x*=sx;l.y*=sy;l.size*=sy;if(l.thickness)l.thickness*=sy;l.standOffset=(l.standOffset||0)*sy});for(const [id,scale] of [['fontSize',sy],['strokeWidth',sy],['textX',sx],['textY',sy],['controlSize',sy],['coinSize',sy]])$(id).value=Math.round(Number($(id).value)*scale)}canvas.width=w;canvas.height=h;$('x').max=w+200;$('y').max=h+200;$('size').max=Math.max(w,h)*1.5;$('customWidth').value=w;$('customHeight').value=h;sync();updateCanvasInfo();draw()}
$('resolution').onchange=()=>{const custom=$('resolution').value==='custom';$('customResolution').hidden=!custom;if(!custom)resizeCanvas(...$('resolution').value.split(',').map(Number))};
$('applyResolution').onclick=()=>resizeCanvas(Number($('customWidth').value),Number($('customHeight').value));
function updateCanvasInfo(){const w=canvas.width,h=canvas.height;$('canvasInfo').textContent=w+' × '+h+' px';$('testSizeInfo').textContent='Play test canvas: '+w+' × '+h+' pixels';const z=$('previewZoom').value;const wrap=$('canvasWrap');wrap.classList.toggle('fitRoute',z==='fit');wrap.style.setProperty('--sceneRatio',w/h);wrap.style.width=z==='fit'?'100%':w*Number(z)+'px';wrap.style.maxWidth=z==='fit'?'100%':'none';wrap.style.aspectRatio=w+'/'+h;$('gridOverlay').style.backgroundSize=(20/w*100)+'% '+(20/h*100)+'%'}
$('previewZoom').onchange=updateCanvasInfo;$('gridVisible').onchange=()=>{$('gridOverlay').hidden=!$('gridVisible').checked};
$('layerName').onchange=()=>{let l=current();if(l){l.name=$('layerName').value.trim()||l.name;sync()}};
$('opacity').oninput=()=>{let l=current();if(l){l.opacity=Number($('opacity').value);$('opacityValue').textContent=l.opacity+'%';draw()}};
$('locked').onchange=()=>{let l=current();if(l){
 l.locked=$('locked').checked;
 if(l.type==='wheel'&&linkedLook){linkedWheels.delete(l);sync();draw()}
}};
for(const btn of document.querySelectorAll('[data-tab]'))btn.onclick=()=>{for(const peer of document.querySelectorAll('[data-tab]'))peer.classList.toggle('active',peer===btn);$('routePane').hidden=btn.dataset.tab!=='level';if($('routeMap').dataset.ready==='1')draw();for(const section of document.querySelectorAll('[data-panel]'))section.hidden=section.dataset.panel!==btn.dataset.tab};
document.querySelector('[data-tab="canvas"]').click();updateCanvasInfo();
function point(e){const r=canvas.getBoundingClientRect();return{x:previewLeft+(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
canvas.onpointerdown=e=>{const p=point(e);for(const l of [...layers].reverse()){if(l.trailHidden)continue;const a=-effectiveAngle(l)*Math.PI/180,dx=p.x-l.x,dy=p.y-l.y,x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);if(Math.abs(x)<=l.size/2&&Math.abs(y)<=height(l)/2){selected=l.id;if(l.locked){sync();break}drag={id:e.pointerId,dx:dx,dy:dy};canvas.setPointerCapture(e.pointerId);canvas.focus();sync();break}}};
canvas.onpointermove=e=>{if(drag&&e.pointerId===drag.id){const p=point(e),l=current();if(l){const snap=$('snapGrid').checked?20:1;l.x=Math.round((p.x-drag.dx)/snap)*snap;l.y=Math.round((p.y-drag.dy)/snap)*snap;captureAttachment(l);sync();draw()}}};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onkeydown=e=>{const l=current(),delta=e.shiftKey?10:1;if(!l||l.locked||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')l.x-=delta;if(e.key==='ArrowRight')l.x+=delta;if(e.key==='ArrowUp')l.y-=delta;if(e.key==='ArrowDown')l.y+=delta;captureAttachment(l);sync();draw()};
$('download').onclick=()=>{draw();canvas.toBlob(blob=>{if(!blob){message('PNG export failed.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jump-gameplay-mockup.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);message('PNG exported at '+canvas.width+' × '+canvas.height+'.')},'image/png')};
$('attach').onchange=e=>{const l=current();if(!l||!['character','enemy','cannon'].includes(l.type))return;if(e.target.value){l.wheelId=Number(e.target.value);captureAttachment(l)}else{l.angle=effectiveAngle(l);delete l.wheelId}sync();draw()};
add('wheel');add('character');layers[1].wheelId=layers[0].id;captureAttachment(layers[1]);sync();

$('defaultBg').onchange=async e=>{try{if(e.target.value){bg=await originalImage('background-'+e.target.value);draw()}}catch(err){message(err.message)}};
$('defaultArt').onchange=async e=>{const l=current();try{if(l&&l.type!=='coin'&&e.target.value){const im=await originalImage(e.target.value);if(l.type==='wheel'){if(linkedLook)rememberLayout();l.img=im;l.customSurface=true}else l.img=im;if(l.type==='character'){l.pose='stand';sync()}if(l.type==='character'&&e.target.value==='prince'){l.angle=-90;l.footX=4;l.footY=35;l.standOffset=0;sync()}draw()}}catch(err){message(err.message)}e.target.value=''};
$('defaultFont').onchange=e=>originalFont(e.target.value).catch(()=>message('Could not load font.'));
async function loadDefaults(){try{const assets=await Promise.all([originalImage('background-1'),originalImage('wood-1'),originalImage('prince'),originalImage('pause')]);bg=assets[0];setWheelArtwork(assets[1]);const hero=layers.find(l=>l.type==='character');if(hero){hero.img=assets[2];hero.angle=-90;hero.footX=4;hero.footY=35;hero.standOffset=0;}sync();pauseArt=defaultPauseArt=assets[3];$('defaultBg').value='1';await originalFont('GROBOLD');draw();message('Kingdom Prince defaults loaded. Upload images to replace any layer.')}catch(err){message(err.message)}}
const defaultsReady=loadDefaults();

for(const k of ['footX','footY','standOffset'])$(k).oninput=()=>{const l=current();if(l&&['character','enemy','cannon'].includes(l.type)){l[k]=Number($(k).value);sync();draw()}};

// Play test uses the original engine in a separate frame; editor state stays intact.
const spriteData=new WeakMap();
function imageData(im){if(!im)return null;if(spriteData.has(im))return spriteData.get(im);const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;c.getContext('2d').drawImage(im,0,0);const data=c.toDataURL('image/png');spriteData.set(im,data);return data}
function fileData(f){if(!f)return Promise.resolve(null);return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})}
function refreshCoinLayers(color){for(const l of layers.filter(l=>l.type==='coin'&&l.coinColor===color))l.img=coinArtwork[color]||defaultCoins[color]||null;draw()}
for(const [color,path] of Object.entries({gold:'019.png',red:'022.png',blue:'017.png'})){const im=new Image();im.onload=()=>{defaultCoins[color]=im;refreshCoinLayers(color)};im.src='playtest-assets/'+path}
const audioControls={testMusic:'music',testJump:'jump',testDeath:'death',testWin:'win',testLand:'land'};
const importedAudio={};
const coinKeys=['coin','gold','red','blue'];
let coinSfx={},coinPreview=null;
function stopPreview(){
 if(coinPreview)coinPreview.pause();
 coinPreview=null;
 $('coinListen').textContent='Preview';
}
function syncCoinSound(){
 const k=$('coinSoundType').value;
 const info=coinSfx[k];
 $('coinSoundStatus').textContent=info?info.name:k!=='coin'&&coinSfx.coin?'All coins · '+coinSfx.coin.name:'Original coin sound';
 $('coinReset').disabled=!info;
 $('coinSettings').textContent=coinSfx.coin?'Edit coin sounds · '+coinSfx.coin.name:'Preview and edit coin sounds in Items';
 $('coinVolumeValue').textContent=$('coinVolume').value+'%';
}
function restoreCoinSounds(sounds,volume){
 stopPreview();coinSfx={};
 for(const k of coinKeys){
  const s=sounds?.[k];
  if(typeof s?.src==='string'&&/^data:audio\//i.test(s.src))coinSfx[k]={src:s.src,name:String(s.name||'Imported sound')};
 }
 $('coinVolume').value=volume??42;
 $('testCoin').value='';$('coinSoundFile').value='';syncCoinSound();
}
async function uploadSound(input,k){
 const file=input.files[0];if(!file)return;
 try{
  const src=await fileData(file);
  if(!src.startsWith('data:audio/'))throw Error('Choose an audio file such as MP3 or WAV.');
  const audio=new Audio();
  await new Promise((resolve,reject)=>{
   audio.oncanplay=resolve;audio.onerror=()=>reject(Error('Cannot play this sound. Try MP3 or WAV.'));
   audio.src=src;audio.load();
  });
  stopPreview();coinSfx[k]={name:file.name,src};
  $('coinSoundType').value=k;
  syncCoinSound();message('Coin sound loaded: '+file.name);
 }catch(e){message(e.message);$('coinSoundStatus').textContent=e.message}
 finally{input.value=''}
}
$('testCoin').onchange=e=>uploadSound(e.target,'coin');
$('coinSoundFile').onchange=e=>uploadSound(e.target,$('coinSoundType').value);
$('coinSoundType').onchange=()=>{stopPreview();syncCoinSound()};
$('coinSettings').onclick=()=>{document.querySelector('[data-tab="coins"]').click();$('coinSounds').scrollIntoView({block:'center'})};
$('coinReset').onclick=()=>{stopPreview();delete coinSfx[$('coinSoundType').value];syncCoinSound()};
$('coinVolume').oninput=()=>{if(coinPreview)coinPreview.volume=+$('coinVolume').value/100;syncCoinSound()};
$('coinListen').onclick=()=>{
 if(coinPreview){stopPreview();return}
 const selected=coinSfx[$('coinSoundType').value]||coinSfx.coin;
 const audio=coinPreview=new Audio(selected?.src||'playtest-assets/008.mp3');
 audio.volume=+$('coinVolume').value/100;
 $('coinListen').textContent='Stop';
 audio.onended=()=>{if(coinPreview===audio)stopPreview()};
 audio.play().catch(()=>{if(coinPreview===audio){stopPreview();message('Unable to play this sound.')}});
};
syncCoinSound();

function audioData(id){return $(id).files[0]?fileData($(id).files[0]):importedAudio[id]||null}
for(const key of ['rocket','exit','pause'])$(key+'Texture').onchange=async e=>{try{const im=await readImage(e.target.files[0]);if(im){extras[key]=im;if(key==='pause')pauseArt=im;draw();message(key+' artwork loaded.')}}catch(err){message(err.message)}e.target.value=''};
$('resetExtras').onclick=()=>{for(const key in extras)extras[key]=null;pauseArt=defaultPauseArt;draw();message('Extra artwork restored.')};
for(let i=1;i<25;i++){const o=document.createElement('option');o.value=i;o.textContent='Level '+(i+1);$('testLevel').append(o)}
for(const color of ['gold','red','blue']){const file=$('coinTexture-'+color),preview=$('coinPreview-'+color);file.onchange=async()=>{try{const im=await readImage(file.files[0]);if(im){coinArtwork[color]=im;refreshCoinLayers(color);preview.src=imageData(im);preview.hidden=false;message(color+' coin texture loaded.')}}catch(e){message(e.message)}file.value=''};$('coinReset-'+color).onclick=()=>{coinArtwork[color]=null;refreshCoinLayers(color);preview.hidden=true;preview.removeAttribute('src');message(color+' coin restored to default.')}} 
let testConfig=null;
async function makeTestConfig(draft=false){await defaultsReady;const hero=layers.find(l=>l.type==='character'),wheels=layers.filter(l=>l.type==='wheel');const audio={};for(const [id,key] of Object.entries(audioControls))audio[key]=await audioData(id);stopPreview();for(const k of coinKeys)audio[k]=coinSfx[k]?.src||null;const config={rules:readRules(),coinVolume:+$('coinVolume').value/100,width:canvas.width,height:canvas.height,zoom:Number($('testZoom').value)||1,coinSize:Number($('coinSize').value)||60,placedCoins:$('usePlacedCoins').checked?layers.filter(l=>l.type==='coin'&&!l.trailHidden).map(l=>({x:l.x,y:l.y,type:{gold:4,red:5,blue:6}[l.coinColor],size:l.size,opacity:l.opacity??100})):null,extras:Object.fromEntries(Object.entries(extras).map(([k,v])=>[k,imageData(v)])),hud:{template:$('hud').value,font:fontFamily,fontData,size:Number($('fontSize').value),x:Number($('textX').value),y:Number($('textY').value),color:$('textColor').value,stroke:$('strokeColor').value,outline:Number($('strokeWidth').value),align:$('hudAlign').value,visible:$('showHUD').checked,pause:$('pause').checked,pauseImage:imageData(pauseArt),controls:Number($('controlSize').value),progress:$('showProgress').checked},level:+$('testLevel').value,lives:Math.max(1,Math.min(20,+$('testLives').value||3)),speed:Math.max(.25,Math.min(3,+$('testSpeed').value||1)),layout:$('testLayout').value,background:imageData(bg),bgColor:$('bgColor').value,bgFit:$('bgFit').value,hero:hero?{image:imageData(hero.img),jump:imageData(hero.jumpImg),fall:imageData(hero.fallImg),uprightAir:uprightAir(hero),size:hero.size,ratio:imageRatio(hero.img),footX:hero.footX,footY:hero.footY,offset:hero.standOffset,angle:hero.angle,flip:hero.flip,opacity:hero.opacity??100}:null,coins:Object.fromEntries(Object.entries(coinArtwork).map(([k,v])=>[k,imageData(v)])),objects:layers.filter(l=>objectTypes.includes(l.type)).map(l=>({type:l.type,zoneRate:l.zoneRate,bounceRate:l.bounceRate,x:l.x,y:l.y,size:l.size,angle:effectiveAngle(l),localAngle:l.angle,wheelId:l.wheelId||null,orbitAngle:l.orbitAngle||0,offset:l.standOffset||0,footX:l.footX,footY:l.footY,ratio:height(l)/l.size,opacity:l.opacity??100,flip:l.flip,image:imageData(l.img),projectile:imageData(l.projectileImg),speed:l.speed||320,interval:l.interval||1.5,direction:l.direction??180})),wheels:wheels.map(w=>({id:w.id,customSurface:w.customSurface,shape:w.shape,tint:w.tint,edgeWeight:w.edgeWeight,edgeStyle:w.edgeStyle,thickness:w.shape==='square'?w.size:w.thickness,kind:w.kind,delayTime:w.delayTime,spin:w.spin??1,pace:w.pace,musicAction:w.musicAction,track:w.musicAction==='track'?w.track:null,image:imageData(w.img||wheelArtwork),x:w.x,y:w.y,size:w.size,angle:w.angle,opacity:w.opacity??100,flip:w.flip})),audio};if(!draft&&config.layout==='maker'&&wheels.length<2)throw Error('Place at least two wheels for a custom route.');return config}
$('playTest').onclick=async()=>{const b=$('playTest');b.disabled=true;try{testConfig=await makeTestConfig();testConfig.startId=startWheelId;$('testTitle').textContent='Play Test · '+canvas.width+' × '+canvas.height;$('testDialog').showModal();$('testFrame').src='playtest.html?v=51';message('Play test opened.')}catch(e){message(e.message)}finally{startWheelId=null;b.disabled=false}};
window.addEventListener('message',e=>{if(e.source!==$('testFrame').contentWindow)return;if(e.data?.type==='test-ready'&&testConfig)e.source.postMessage({type:'test-config',config:testConfig},'*');if(e.data?.type==='test-close')$('testDialog').close()});
$('closeTest').onclick=()=>$('testDialog').close();$('testDialog').addEventListener('close',()=>{$('testFrame').src='about:blank';testConfig=null});

const tokens={relic:['R','#8f46cb'],pulseBomb:['✹','#107799'],cacheBox:['+5','#bb7421'],vault:['V','#29446c'],shield:['S','#438ef0'],magnet:['U','#ce4057'],hourglass:['+10','#008f80'],gem:['◆','#aa58d4'],double:['×2','#cb8100'],freeze:['❄','#2785bf'],fastZone:['»','#009261'],slowZone:['«','#d15c25'],key:['K','#ca921b'],gate:['▥','#665681'],star:['★','#dd7711'],bank:['+3','#398055'],clockStop:['Ⅱ','#00878b']};
const pads={trampoline:[85,1,'#327ddb'],mushroom:[136,1,'#df4547'],jelly:[48,1.14,'#d752ad'],cloud:[70,1.65,'#6599ca'],bumper:[52,.56,'#ed922a'],drum:[90,.86,'#7251c4'],balloon:[110,1.2,'#ee5b70'],skipPad:[115,1.1,'#17a988']};
function gardenIcon(c,type,r){
 if(!['spiral','mine','spikeBeam','swingBeam'].includes(type))return false;
 c.save();c.scale(r,r);c.lineWidth=.045;c.strokeStyle='#352745';c.lineJoin='round';
 function polygon(pts,color){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.stroke()
 }
 function disk(x,y,size,color){c.beginPath();c.arc(x,y,size,0,2*Math.PI);c.fillStyle=color;c.fill();c.stroke()}
 if(type==='spiral'){
  disk(0,0,.96,'#117baabf');c.strokeStyle='#b9fcff';c.lineWidth=.08;c.beginPath();
  for(let i=0;i<=200;i++){const a=i*.12;c.lineTo(.0044*i*Math.cos(a),.0044*i*Math.sin(a))}c.stroke()
 }else if(type==='mine'){
  for(let j=0;j<10;j++){c.rotate(Math.PI/5);polygon([[-.2,-.61],[0,-1],[.2,-.61]],'#c0c4ce')}
  disk(0,0,.69,'#525677');disk(.05,-.13,.28,'#f75664');disk(-.37,-.2,.08,'#fff')
 }else{
  c.lineWidth=.014;
  for(let x of [-.8,-.4,0,.4,.8])for(let d of [-1,1])polygon([[x-.1,d*.08],[x,d*.26],[x+.1,d*.08]],'#f3f6ff');
  polygon([[-1,-.1],[1,-.1],[1,.1],[-1,.1]],'#995439');
  c.fillStyle='#ffac64';c.fillRect(-.985,-.085,1.97,.05);disk(0,0,.09,type==='swingBeam'?'#ffcb37':'#8998ab')
 }
 c.restore();return true
}
function wheelFinish(c,type,width,h){
 if(type!=='wagon'&&type!=='ice')return;
 c.save();c.scale(width/2,h/2);
 const ring=(r,color,l)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=l;c.stroke()};
 if(type==='wagon'){
  for(let i=0;i<10;i++){
   c.rotate(Math.PI/5);c.fillStyle='#60331c';c.fillRect(-.061,0,.122,.9);c.fillStyle='#df9142';c.fillRect(-.036,0,.07,.89)
  }
  ring(.89,'#4a2b24',.22);ring(.89,'#c57b3d',.15);ring(.94,'#ffd28c',.035);ring(.14,'#51404c',.28);ring(.12,'#e3b058',.13)
 }else{
  const g=c.createLinearGradient(-.6,-1,.5,1);g.addColorStop(0,'#edffff');g.addColorStop(.5,'#6edaff');g.addColorStop(1,'#427fe8');
  c.fillStyle=g;c.beginPath();c.arc(0,0,.99,0,Math.PI*2);c.fill();ring(.94,'#dbffff',.09);
  c.strokeStyle='#fff9';c.lineWidth=.05;
  for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,.76);c.moveTo(-.22,.64);c.lineTo(0,.44);c.lineTo(.22,.64);c.stroke()}
 }
 c.restore()
}

function drawToken(c,type,r){if(gardenIcon(c,type,r))return true;
 const pad=pads[type],token=tokens[type];if(!pad&&!token)return false;
 c.save();c.scale(r,r);c.strokeStyle='#172340';c.lineWidth=.08;c.lineJoin='round';
 const color=(pad||token)[pad?2:1],g=c.createLinearGradient(0,-1,0,1);g.addColorStop(0,'#fff');g.addColorStop(.36,color);g.addColorStop(1,'#162341');
 c.fillStyle=g;c.beginPath();
 if(pad&&type!=='balloon'){
  c.roundRect(-.68,-.08,1.36,.86,.21);c.fill();c.stroke();c.beginPath();
  c.ellipse(0,-.17,.95,type==='mushroom'?.65:.43,0,0,2*Math.PI);
 }else if(type.endsWith('Zone')||type==='gate'){c.roundRect(-.96,-.95,1.92,1.9,.18)}
 else c.arc(0,0,.94,0,Math.PI*2);
 c.fill();c.stroke();c.font='900 .79px sans-serif';c.textAlign='center';c.textBaseline='middle';
 const glyph=pad?({skipPad:'↗',bumper:'»',drum:'♫',cloud:'☁',jelly:'~',balloon:'!',mushroom:'↑↑'}[type]||'↑'):token[0];
 c.fillStyle='#fff';c.strokeText(glyph,0,0);c.fillText(glyph,0,0);c.restore();return true
}
function drawObjectIcon(c,type,size){let r=size/2;if(drawToken(c,type,r))return;c.save();c.lineWidth=Math.max(2,size*.045);c.strokeStyle='#37252e';if(type==='enemy'){c.fillStyle='#ce4c55';c.beginPath();c.arc(0,0,r*.82,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#fff';for(const x of [-r*.3,r*.3]){c.beginPath();c.arc(x,-r*.15,r*.2,0,Math.PI*2);c.fill()}c.fillStyle='#30242a';for(const x of [-r*.26,r*.34]){c.beginPath();c.arc(x,-r*.13,r*.09,0,Math.PI*2);c.fill()}}else if(type==='cannon'||type==='emitter'){c.fillStyle=type==='cannon'?'#8496a5':'#bc6b43';c.fillRect(-r*.7,-r*.37,r*1.6,r*.74);c.strokeRect(-r*.7,-r*.37,r*1.6,r*.74);c.fillStyle='#38414c';c.fillRect(r*.65,-r*.48,r*.3,r*.96);c.beginPath();c.arc(-r*.35,r*.22,r*.32,0,Math.PI*2);c.fill()}else if(type==='spikes'){c.fillStyle='#c0cbd6';for(let i=0;i<3;i++){let x=-r+i*size/3;c.beginPath();c.moveTo(x,r*.45);c.lineTo(x+size/6,-r*.72);c.lineTo(x+size/3,r*.45);c.closePath();c.fill();c.stroke()}}else if(type==='heart'){c.fillStyle='#e95b74';c.beginPath();c.moveTo(0,r*.75);c.bezierCurveTo(-r*1.4,-r*.1,-r*.7,-r,0,-r*.25);c.bezierCurveTo(r*.7,-r,r*1.4,-r*.1,0,r*.75);c.fill();c.stroke()}else if(type==='spring'){c.fillStyle='#6acfae';c.fillRect(-r*.68,r*.2,r*1.36,r*.35);c.strokeStyle='#325d53';c.beginPath();for(let i=0;i<7;i++){let x=(i%2?1:-1)*r*.47,y=r*.2-i*r*.16;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.fillRect(-r*.78,-r*.85,r*1.56,r*.25)}c.restore()}
function addGameObject(type){let prior=current(),w=prior?.type==='wheel'?prior:layers.filter(l=>l.type==='wheel').at(-1);let l={id:++serial,type,name:objectLabels[type],x:w?w.x+150:canvas.width*.55,y:w?w.y-w.size*.5:canvas.height*.4,size:type.endsWith('Beam')?300:type.endsWith('Zone')?380:type==='cannon'?110:80,angle:0,flip:false,img:null,opacity:100,footX:50,footY:90,standOffset:0,orbitAngle:-Math.PI/2,speed:320,interval:1.5,direction:180};if(w&&['enemy','cannon'].includes(type)){l.wheelId=w.id;l.orbitAngle=-Math.PI/2-w.angle*Math.PI/180;l.x=w.x;l.y=w.y-w.size/2-l.size*.4}layers.push(l);selected=l.id;sync();draw();refreshObjectPanel();return l}
function refreshObjectPanel(){const sel=$('objectSelection');sel.innerHTML='';for(const l of layers.filter(l=>objectTypes.includes(l.type))){let o=document.createElement('option');o.value=l.id;o.textContent=l.name;sel.append(o)}const l=current();sel.value=l?.id||'';if(l&&objectTypes.includes(l.type)){for(const [id,v] of Object.entries({objectSize:l.size,projectileSpeed:l.speed||320,projectileInterval:l.interval||1.5,projectileDirection:l.direction??180}))$(id).value=v}}
$('addObject').onclick=()=>{addGameObject($('objectType').value);$('testLayout').value='maker'};$('objectSelection').onchange=()=>{selected=Number($('objectSelection').value);sync();draw();refreshObjectPanel()};
for(const [id,k] of Object.entries({objectSize:'size',projectileSpeed:'speed',projectileInterval:'interval',projectileDirection:'direction'}))$(id).onchange=()=>{let l=current();if(l&&objectTypes.includes(l.type)){l[k]=Number($(id).value)||0;sync();draw()}};
$('objectArt').onchange=async e=>{let l=current();if(!l||!objectTypes.includes(l.type))return;try{l.img=await readImage(e.target.files[0]);sync();draw()}catch(err){message(err.message)}e.target.value=''};
$('projectileArt').onchange=async e=>{let l=current();if(l?.type!=='emitter'){message('Select a projectile launcher first.');return}try{l.projectileImg=await readImage(e.target.files[0]);message('Projectile artwork loaded.')}catch(err){message(err.message)}e.target.value=''};
$('objectEdit').onclick=()=>document.querySelector('[data-tab="art"]').click();
const map=$('routeMap'),mc=map.getContext('2d');map.dataset.ready='1';let routeDrag=null;
function renderRoute(){if(!map||!mc)return;const scale=Math.min(.45,260/canvas.height),worldWidth=Math.max(routeLength,canvas.width,...layers.map(l=>l.x+l.size/2+40));map.width=Math.ceil(worldWidth*scale);map.height=Math.ceil(canvas.height*scale);mc.fillStyle='#162237';mc.fillRect(0,0,map.width,map.height);mc.save();mc.scale(scale,scale);mc.strokeStyle='#304359';mc.lineWidth=2/scale;for(let x=0;x<worldWidth;x+=canvas.width){mc.beginPath();mc.moveTo(x,0);mc.lineTo(x,canvas.height);mc.stroke()}let wheels=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x);mc.strokeStyle='#61c7b6';mc.setLineDash([12,9]);mc.beginPath();wheels.forEach((w,i)=>{if(!i){mc.moveTo(w.x,rimY(w));return}let a=wheels[i-1];mc.quadraticCurveTo((a.x+w.x)/2,(rimY(a)+rimY(w))/2-2*trailHeight(a,w),w.x,rimY(w))});mc.stroke();mc.setLineDash([]);for(const l of layers){if(l.trailHidden)continue;mc.save();mc.translate(l.x,l.y);mc.rotate(effectiveAngle(l)*Math.PI/180);mc.scale(l.flip?-1:1,1);const artwork=previewImage(l);if(l.type==='wheel'&&(artwork||l.shape))paintPlatform(mc,artwork,l,l.size,height(l));else if(artwork)mc.drawImage(artwork,-l.size/2,-height(l)/2,l.size,height(l));else if(objectTypes.includes(l.type))drawObjectIcon(mc,l.type,l.size);else{mc.fillStyle=l.type==='wheel'?'#8396ad':'#f7d75c';mc.beginPath();mc.arc(0,0,l.size/2,0,Math.PI*2);mc.fill()}if(l.id===selected){mc.strokeStyle='#70f6de';mc.lineWidth=3/scale;mc.strokeRect(-l.size/2,-height(l)/2,l.size,height(l))}mc.restore();if(l.musicAction||l.pace){mc.fillStyle='#fff';mc.font='bold '+(12/scale)+'px system-ui';mc.textAlign='center';mc.fillText([l.musicAction?'♫':'',l.pace?l.pace+'×':''].join(' '),l.x,l.y+height(l)/2+16/scale)}}mc.restore();updateRouteBar(worldWidth,scale);
const trailCount=layers.filter(l=>l.autoTrail&&!l.trailHidden).length;
$('trailStatus').textContent=trailCount+' trail items on current route';
$('routeSummary').textContent=wheels.length+' wheels · '+trailCount+' trail items · '+layers.filter(l=>objectTypes.includes(l.type)).length+' interactive objects · '+Math.round(worldWidth)+' px route';}
function syncRoute(){const sel=$('routeSelection');sel.innerHTML='';for(const l of layers){if(l.trailHidden)continue;let o=document.createElement('option');o.value=l.id;o.textContent=l.name;sel.append(o)}sel.value=selected;let l=current();wheelPanel(l);if(l){$('routeX').value=Math.round(l.x);$('routeY').value=Math.round(l.y)}$('x').max=Math.max(canvas.width+200,routeLength);refreshObjectPanel()}
function addRouteWheel(){$('testLayout').value='maker';let last=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x).at(-1);add('wheel');let w=current();w.x=last?last.x+Math.max(100,Number($('wheelSpacing').value)||560):160;w.y=last?.y??canvas.height*.68;w.size=last?.size??canvas.height*.4;routeLength=Math.max(routeLength,w.x+w.size);$('levelLength').value=routeLength;sync();draw()}
$('routeAddWheel').onclick=addRouteWheel;$('routeGenerate').onclick=()=>{let count=Math.min(40,Math.max(2,Math.floor(routeLength/Math.max(100,Number($('wheelSpacing').value)||560))));let wheel=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x)[0];for(let i=layers.length-1;i>=0;i--)if(layers[i].type==='wheel'&&layers[i]!==wheel)layers.splice(i,1);for(let i=layers.length-1;i>=0;i--)if(objectTypes.includes(layers[i].type))layers.splice(i,1);previewLeft=0;clearTrail();if(!wheel)add('wheel');$('testLayout').value='maker';for(let i=1;i<count;i++)addRouteWheel();sync();draw();if(trailCheck.checked)$('trailBuild').onclick();else $('usePlacedCoins').checked=true;message('Generated '+count+' wheel route.')};
$('routeClear').onclick=()=>{if(!confirm('Clear all wheels, coins and gameplay objects?'))return;for(let i=layers.length-1;i>=0;i--)if(layers[i].type!=='character')layers.splice(i,1);for(const l of layers)delete l.wheelId;selected=layers[0]?.id||0;sync();draw()};
$('levelLength').onchange=()=>{routeLength=Math.max(canvas.width,Math.min(40000,Number($('levelLength').value)||3840));sync();draw()};
$('routeSelection').onchange=()=>{selected=Number($('routeSelection').value);sync();draw()};
for(const id of ['routeX','routeY'])$(id).onchange=()=>{let l=current();if(l&&!l.locked){l[id==='routeX'?'x':'y']=Number($(id).value)||0;captureAttachment(l);sync();draw()}};
$('routeDelete').onclick=()=>$('remove').click();$('playRoute').onclick=()=>{$('testLayout').value='maker';$('playTest').click()};
function mapPoint(e){let rect=map.getBoundingClientRect(),scale=map.height/canvas.height;return{x:(e.clientX-rect.left)*map.width/rect.width/scale,y:(e.clientY-rect.top)*map.height/rect.height/scale}}
map.onpointerdown=e=>{let q=mapPoint(e),l=[...layers].reverse().find(l=>!l.trailHidden&&Math.abs(q.x-l.x)<l.size/2+10&&Math.abs(q.y-l.y)<height(l)/2+10);if(l){selected=l.id;if(!l.locked){routeDrag={x:q.x-l.x,y:q.y-l.y};map.setPointerCapture(e.pointerId)}sync();draw()}};
map.onpointermove=e=>{if(!routeDrag)return;if(!routeDrag.moved){rememberLayout();routeDrag.moved=true}let l=current(),q=mapPoint(e);if(l){l.x=Math.max(0,q.x-routeDrag.x);l.y=q.y-routeDrag.y;captureAttachment(l);sync();draw()}};map.onpointerup=map.onpointercancel=()=>routeDrag=null;
function makeLevel(){return {version:1,linkWheels:!!linkedLook,storedLook:linkedLook&&!layers.some(w=>w.type==="wheel"&&!w.locked)?{...linkedLook,img:imageData(linkedLook.img)}:null,generator:randomSettings(),rules:readRules(),placed:$('usePlacedCoins').checked,defaultWheel:imageData(wheelArtwork),coinSfx,coinVolume:+$('coinVolume').value,name:$('levelName').value,width:canvas.width,height:canvas.height,routeLength,layers:layers.map(l=>({...l,img:imageData(l.img),...(l.type==='character'?{jumpImg:imageData(l.jumpImg),fallImg:imageData(l.fallImg)}:{}),projectileImg:imageData(l.projectileImg)})),background:imageData(bg),coins:Object.fromEntries(Object.entries(coinArtwork).map(([k,v])=>[k,imageData(v)]))}}
$('saveLevel').onclick=()=>{const data=makeLevel();const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.href=url;a.download=($('levelName').value||'level').replace(/[^a-z0-9_-]/gi,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function dataImage(src){return new Promise(resolve=>{if(typeof src!=='string'||!src.startsWith('data:image/'))return resolve(null);let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src})}
$('loadLevel').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>60*1024*1024)throw Error('Level file is too large');await restoreLevel(JSON.parse(await file.text()));message('Level imported.')}catch(err){message(err.message)}e.target.value=''};
async function restoreLevel(cfg){await defaultsReady;if(cfg.version!==1||!Array.isArray(cfg.layers)||cfg.layers.length>300)throw Error('Invalid level file');let next=[];for(const l of cfg.layers){if(!['wheel','character','coin',...objectTypes].includes(l.type))continue;const layer={...l,img:await dataImage(l.img),projectileImg:await dataImage(l.projectileImg)};
 if(l.type==='character'){
  layer.jumpImg=await dataImage(l.jumpImg);
  layer.fallImg=await dataImage(l.fallImg);
  if(!((l.pose==='jump'&&layer.jumpImg)||(l.pose==='fall'&&layer.fallImg)))layer.pose='stand';
 }
 next.push(layer)}if(!next.length)throw Error('Empty level');
 let shared=cfg.linkWheels&&next.find(w=>w.type==='wheel'&&!w.locked);
 if(cfg.linkWheels&&!shared&&cfg.storedLook)shared={...cfg.storedLook,img:await dataImage(cfg.storedLook.img)};
 setWheelLink(null);
 $('resizeMode').value='pixels';$('resolution').value='custom';$('customResolution').hidden=false;resizeCanvas(cfg.width,cfg.height);previewLeft=0;layers.splice(0,layers.length,...next);if(shared)setWheelLink(wheelLook(shared));serial=Math.max(0,...layers.map(l=>Number(l.id)||0));selected=layers[0].id;wheelArtwork=await dataImage(cfg.defaultWheel)||layers.find(l=>l.type==='wheel')?.img||null;bg=await dataImage(cfg.background);for(const k in coinArtwork)coinArtwork[k]=await dataImage(cfg.coins?.[k]);routeLength=Math.max(canvas.width,Math.min(40000,Number(cfg.routeLength)||3840));$('levelLength').value=routeLength;$('levelName').value=String(cfg.name||'Imported level').slice(0,80);restoreRules(cfg.rules);restoreGenerator(cfg.generator);$('usePlacedCoins').checked=!!cfg.placed;past.length=future.length=0;historyButtons();restoreCoinSounds(cfg.coinSfx,cfg.coinVolume);$('testLayout').value='maker';for(const color of Object.keys(coinArtwork)){
 const preview=$('coinPreview-'+color);
 preview.hidden=!coinArtwork[color];
 if(coinArtwork[color])preview.src=imageData(coinArtwork[color]);
 else preview.removeAttribute('src');
}
sync();draw()}
sync();draw();

const past=[],future=[];
function limitInput(id){
 const el=$(id);
 return Math.max(+el.min,Math.min(+el.max,el.value===''?+el.defaultValue:+el.value))
}
function readRules(){
 return Object.fromEntries([...document.querySelectorAll('[data-panel="rules"] input')].map(e=>[e.id,e.type==='checkbox'?e.checked:e.type==='text'?e.value.trim().slice(0,24)||'coins':limitInput(e.id)]))
}
function restoreRules(data={}){
 for(const e of document.querySelectorAll('[data-panel="rules"] input')){
  if(e.type==='checkbox')e.checked=!!data?.[e.id];
  else{e.value=data?.[e.id]??e.defaultValue;if(e.type!=='text')e.value=limitInput(e.id)}
 }
 renderRoute()
}
$('arcScale').oninput=renderRoute;
$('resetRules').onclick=()=>restoreRules();
$('tryRules').onclick=()=>$('playTest').click();
function snapshot(){
 return {linkedLook,generator:randomSettings(),items:layers.map(l=>({...l})),selected,routeLength,layout:$('testLayout').value,placed:$('usePlacedCoins').checked,wheelArtwork}
}
function historyButtons(){
 $('undoLayout').disabled=!past.length;$('redoLayout').disabled=!future.length
}
function rememberLayout(){
 past.push(snapshot());if(past.length>35)past.shift();future.length=0;historyButtons()
}
function rewind(from,to){
 if(!from.length)return;to.push(snapshot());const state=from.pop();restoreGenerator(state.generator);
 layers.splice(0,layers.length,...state.items);selected=state.selected;
 $('levelLength').value=routeLength=state.routeLength;wheelArtwork=state.wheelArtwork;setWheelLink(state.linkedLook);
 $('testLayout').value=state.layout;$('usePlacedCoins').checked=state.placed;
 sync();draw();historyButtons()
}
$('undoLayout').onclick=()=>rewind(past,future);
$('redoLayout').onclick=()=>rewind(future,past);
for(const id of 'routeAddWheel routeGenerate routeClear remove addObject addWheel addCoin duplicate reshape alternate normalSpin trailBuild trailClear resetArt shareArt natural roundSize'.split(' '))$(id).addEventListener('click',rememberLayout,true);
for(const id of 'routeX routeY levelLength spinRate pace wheelWidth zoneRate bounceRate musicAction platformKind delayTime thickness shape tint edgeWeight edgeStyle'.split(' '))$(id).addEventListener('change',rememberLayout,true);
function routeWheels(){return layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x)}
function refreshLevel(){
 $('testLayout').value='maker';sync();draw()
}
function wheelPanel(l){
 const wheel=l?.type==='wheel';
 $('wheelOptions').hidden=!wheel;
 $('wheelInfo').textContent=wheel?l.name+' · '+(routeWheels().indexOf(l)+1)+' of '+routeWheels().length:'Select a wheel on the map or in Route object to edit its shape, dimensions and sound.';
 $('spinRate').disabled=!wheel||l.locked;
 $('zoneBox').hidden=!l?.type.endsWith('Zone');$('bounceBox').hidden=!pads[l?.type];
 $('zoneRate').value=l?.zoneRate??(l?.type==='slowZone'?.5:1.6);
 $('bounceRate').value=l?.bounceRate??100;
 if(!wheel)return;
 for(const e of $('wheelOptions').querySelectorAll('input,select,button'))e.disabled=l.locked&&e.id!=='startHere';
 $('spinRate').value=l.spin??1;$('wheelWidth').value=Math.round(l.size);$('pace').value=l.pace??'';
 $('shape').value=l.shape||'';$('tint').value=l.tint||'#376297';$('edgeStyle').value=l.edgeStyle||'solid';$('edgeWeight').value=l.edgeWeight||3;
 $('thickness').disabled=l.locked||l.shape==='square';$('thickness').value=l.shape==='square'?l.size:l.thickness??'';$('thickness').placeholder='Auto · '+Math.round(height(l));
 $('platformKind').value=l.kind||'wheel';$('delayTime').value=l.delayTime??1.5;
 $('musicAction').value=l.musicAction||'';$('trackBox').hidden=l.musicAction!=='track';
 $('trackName').textContent=l.trackName||'Choose a track to activate this cue.'
}
for(const [id,key] of Object.entries({edgeWeight:'edgeWeight',edgeStyle:'edgeStyle',thickness:'thickness',shape:'shape',tint:'tint',spinRate:'spin',pace:'pace',wheelWidth:'size',zoneRate:'zoneRate',bounceRate:'bounceRate',delayTime:'delayTime',musicAction:'musicAction'})){
 $(id).onchange=()=>{let l=current();if(!l||l.locked)return;
 l[key]=['musicAction','shape','tint','edgeStyle'].includes(id)?$(id).value:['pace','thickness'].includes(id)&&!$(id).value?null:limitInput(id);refreshLevel()}
}
$('singleArt').onchange=async e=>{
 const l=current(),f=e.target.files[0];e.target.value='';
 if(!f||l?.type!=='wheel'||l.locked)return;
 try{const im=await readImage(f);rememberLayout();l.img=im;l.customSurface=true;refreshLevel()}catch(err){message(err.message)}
};
$('trackFile').onchange=async e=>{
 const l=current(),f=e.target.files[0];e.target.value='';
 if(!f||l?.type!=='wheel'||l.locked)return;
 try{
  if(f.size>12000000||!f.type.startsWith('audio/'))throw Error('Choose audio under 12 MB.');
  const data=await fileData(f);rememberLayout();l.track=data;l.trackName=f.name;l.musicAction='track';refreshLevel()
 }catch(err){message(err.message)}
};
$('resetArt').onclick=()=>{current().img=wheelArtwork;current().customSurface=false;refreshLevel()};
$('shareArt').onclick=()=>{
 const look=wheelLook(current());wheelArtwork=look.img;
 for(const w of routeWheels())if(!w.locked)applyLook(w,look);
 refreshLevel();message('Copied design to all unlocked wheels.')
};
$('alternate').onclick=()=>{routeWheels().forEach((w,i)=>{if(!w.locked)w.spin=(i%2?-1:1)*(Math.abs(w.spin)||1)});refreshLevel()};
$('normalSpin').onclick=()=>{for(const w of routeWheels())if(!w.locked)w.spin=1;refreshLevel()};
$('reshape').onclick=()=>{
 const ws=routeWheels(),h=canvas.height;
 ws.forEach((w,i)=>{
  if(w.locked)return;let t=i/Math.max(1,ws.length-1);
  const y={Wave:Math.sin(i*1.25),Flat:0,Stairs:1-2*t,Zigzag:i%2?-1:1,Valley:1-2*Math.abs(2*t-1)}[$('profile').value];
  w.y=Math.max(height(w)/2,Math.min(h-height(w)/2,h*(.60+y*limitInput('relief')/100)))
 });refreshLevel()
};
function rimY(w){
 const hero=layers.find(l=>l.type==='character'),z=2.2*canvas.height/768;
 return w.y-edgeDistance(w.shape,w.size/2,height(w)/2,-Math.PI/2-w.angle*Math.PI/180)-(hero?.img?hero.standOffset||0:32.2*z)
}
function trailHeight(a,b){
 const z=2.2*canvas.height/768,dy=Math.abs(rimY(b)-rimY(a));
 return Math.max(((42+Math.min(38,Math.abs(b.x-a.x)*.09/z))*z+dy*.26)*limitInput('arcScale')/100,dy/4+40*z)
}
function clearTrail(){
 for(let i=layers.length-1;i>=0;i--)if(layers[i].autoTrail&&!layers[i].locked)layers.splice(i,1);
 if(!current())selected=layers[0]?.id||0
}
$('trailClear').onclick=()=>{clearTrail();trailCheck.checked=false;randomSummary();$('usePlacedCoins').checked=true;refreshLevel()};
$('trailBuild').onclick=()=>{
 const ws=routeWheels(),n=Math.floor(limitInput('trailCount')),style=$('trailStyle').value;
 if(ws.length<2)return message('Add two wheels first.');
 if(layers.filter(l=>!l.autoTrail||l.locked).length+n*(ws.length-1)>300)return message('Use fewer coins to stay within 300 layers.');
 clearTrail();
 for(let i=1;i<ws.length;i++){
  const a=ws[i-1],b=ws[i],h=trailHeight(a,b);
  for(let j=1;j<=n;j++){
   const u=j/(n+1),x=a.x+(b.x-a.x)*u,y=rimY(a)*(1-u)+rimY(b)*u-4*h*u*(1-u);
   
   const color=style==='Rainbow'?['gold','red','blue'][(j-1)%3]:style==='Blue center'?(j===Math.ceil(n/2)?'blue':'gold'):style.toLowerCase();
   layers.push({id:++serial,type:'coin',name:'Trail '+i+' · '+j,x,y,size:+$('coinSize').value||60,coinColor:color,angle:0,flip:false,img:coinArtwork[color]||defaultCoins[color]||null,footX:50,footY:100,standOffset:0,opacity:100,locked:false,autoTrail:true})
  }
 }
 trailCheck.checked=true;randomSummary();$('usePlacedCoins').checked=true;refreshLevel();message('Added '+n*(ws.length-1)+' editable collectibles.')
};
let startWheelId=null;
$('startHere').onclick=()=>{startWheelId=current().id;$('playRoute').click()};
$('platformKind').onchange=()=>{
 const w=current();w.angle=0;w.kind=$('platformKind').value;
 if(linkedLook){refreshLevel();return}
 w.customSurface=false;if(['wheel','ice','wagon'].includes(w.kind)){w.img=wheelArtwork;refreshLevel();return}
 const cv=document.createElement('canvas');cv.width=384;cv.height=['flat','auto','crumble','springboard'].includes(w.kind)?100:384;
 const c=cv.getContext('2d'),h=cv.height;
 const [color,label]={flat:['#47868c','—'],auto:['#249a6d','➜'],crumble:['#bc6432','!'],springboard:['#ca457d','↑'],reverse:['#764cbd','↺'],prize:['#e79312','+'],pulse:['#177ebd','~']}[w.kind];
 c.lineWidth=10;c.strokeStyle='#172338';
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(.24,color);g.addColorStop(1,'#172338');c.fillStyle=g;
 c.beginPath();c.roundRect(5,5,374,h-10,h/2);c.fill();c.stroke();
 if(h>100){c.strokeStyle='#ffffff66';c.beginPath();c.arc(192,192,146,0,Math.PI*2);c.stroke()}
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+(h>100?160:68)+'px sans-serif';c.fillStyle='#fff';c.fillText(label,192,h*.51);
 const im=new Image();im.onload=()=>{if(!linkedLook)w.img=im;refreshLevel()};im.src=cv.toDataURL()
};
sync();

$('natural').onclick=()=>{current().thickness=null;refreshLevel()};
$('roundSize').onclick=()=>{current().thickness=current().size;refreshLevel()};

$('allItems').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const im=await readImage(file);
  for(const color of Object.keys(coinArtwork)){
   coinArtwork[color]=im;refreshCoinLayers(color);
   const preview=$('coinPreview-'+color);preview.src=imageData(im);preview.hidden=false
  }
  message('Updated all three collectible images.')
 }catch(err){message(err.message)}
};


// Random route builder. All variation comes from the seed, never the layer IDs.
const randomGroups={
 'Platform variety':{shapes:'Mixed shapes',reverseSpin:'Reverse spin',flat:'Flat ledges',wagon:'Wagon wheels',ice:'Ice wheels',pulse:'Pulsing wheels',reverse:'Reversing wheels',crumble:'Crumble ledges',prize:'Prize wheels',springboard:'Springboards',auto:'Auto launch'},
 'Collectibles & boosts':{coins:'Collectible trails',shield:'Shields',heart:'Extra lives',gem:'Gems',magnet:'Magnets',double:'Double pickups',star:'Invincibility'},
 'Movement':{trampoline:'Trampolines',mushroom:'Mushrooms',cloud:'Clouds',jelly:'Jelly pads',bumper:'Dash bumpers',drum:'Combo drums',balloon:'Balloons',spiral:'Portal pairs',fastZone:'Fast zones',slowZone:'Slow zones'},
 'Obstacles':{enemy:'Enemies',mine:'Mines',spikeBeam:'Spiked beams',swingBeam:'Swinging beams',spikes:'Spikes',emitter:'Launchers'}
};
const randomDifficulties=[
 {name:'Easy',gap:.58,rise:.075,size:.37,spin:.6,density:.18,delay:3},
 {name:'Normal',gap:.70,rise:.13,size:.32,spin:1,density:.32,delay:2},
 {name:'Hard',gap:.81,rise:.18,size:.265,spin:1.35,density:.5,delay:1.35},
 {name:'Expert',gap:.92,rise:.22,size:.22,spin:1.75,density:.7,delay:.95}
];
const randomDefault=['coins','shapes','reverseSpin','flat','wagon','shield','trampoline','mine'];
const featureChecks=[];
for(const [group,options] of Object.entries(randomGroups)){
 const section=document.createElement('div'),heading=document.createElement('strong');
 section.className='featureChoices';heading.textContent=group;section.append(heading);
 for(const [key,name] of Object.entries(options)){
  const label=document.createElement('label'),input=document.createElement('input');
  label.className='check';input.type='checkbox';input.value=key;input.checked=randomDefault.includes(key);
  input.onchange=randomSummary;featureChecks.push(input);label.append(input,document.createTextNode(name));section.append(label)
 }
 $('randomOptions').append(section)
}
function randomSettings(){
 return {seed:$('routeSeed').value.trim(),count:Math.floor(limitInput('randomCount')),difficulty:$('difficulty').selectedIndex,features:featureChecks.filter(e=>e.checked).map(e=>e.value)}
}
function restoreGenerator(s){
 $('randomResult').textContent='';
 $('routeSeed').value=String(s?.seed??'').slice(0,40);
 $('difficulty').selectedIndex=randomDifficulties[s?.difficulty]?s.difficulty:1;
 $('randomCount').value=s?.count||12;
 for(const e of featureChecks)e.checked=(Array.isArray(s?.features)?s.features:randomDefault).includes(e.value);
 randomSummary()
}
function randomPlan(){
 const s=randomSettings(),d=randomDifficulties[s.difficulty],has=k=>s.features.includes(k);
 const kinds=s.features.filter(k=>Object.hasOwn(randomGroups['Platform variety'],k)&&!['shapes','reverseSpin'].includes(k));
 const events=s.features.filter(k=>!Object.hasOwn(randomGroups['Platform variety'],k)&&k!=='coins');
 // Reserve an empty gap after every automatic launch.
 const auto=kinds.filter(k=>k==='auto'||k==='springboard').length;
 const count=Math.max(s.count,kinds.length+3,events.length+auto+1);
 return {s,d,has,kinds,events,count}
}
function randomSummary(){
 const {s,d,count}=randomPlan();
 $('randomSummary').textContent=count+' platforms · '+s.features.length+' features · '+d.spin+'× base spin.'+(count>s.count?' Expanded to fit your choices.':'')+' '+['Wide platforms and gentle slopes.','Moderate gaps and spin.','Smaller targets and steeper climbs.','Long gaps, rapid spin and short delays.'][s.difficulty]
}
function seededRandom(seed){
 let state=2166136261;
 for(const c of seed)state=Math.imul(state^c.codePointAt(0),16777619);
 return ()=>{state=(state+0x6D2B79F5)|0;let v=Math.imul(state^(state>>>15),1|state);v^=v+Math.imul(v^(v>>>7),61|v);return ((v^(v>>>14))>>>0)/4294967296}
}
function generateRandomRoute(fresh){
 const {s,d,has,kinds,events,count}=randomPlan();
 const seed=fresh||!s.seed?crypto.getRandomValues(new Uint32Array(1))[0].toString(36):s.seed;
 const rand=seededRandom(seed),pick=a=>a[Math.floor(rand()*a.length)];
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const heroes=layers.filter(l=>l.type==='character').map(l=>({...l}));
 const h=canvas.height,unit=Math.min(h,37000/(count*d.gap*1.15)),ws=[],extras=[];
 const base=routeWheels()[0],art=wheelArtwork||base?.img||null;
 const slots=shuffle(Array.from({length:count-3},(_,i)=>i+2));
 const assigned=new Map(kinds.map((kind,i)=>[slots[i],kind]));
 const repeats=kinds.filter(k=>!['auto','springboard'].includes(k));
 const shapes=shuffle(['hexagon','diamond','octagon','ellipse','square','triangle','rectangle']);
 let id=serial,x=Math.round(unit*.25),lastY=h*.66;
 function layer(type,name,x,y,size){
  return {id:++id,type,name,x:Math.round(x),y:Math.round(y),size:Math.round(size),angle:0,opacity:100,locked:false,flip:false,footX:50,footY:100,standOffset:0,img:null}
 }
 for(let i=0;i<count;i++){
  if(i)x+=unit*d.gap*(.9+rand()*.2);
  const kind=assigned.get(i)||(i>1&&i<count-1&&repeats.length&&rand()<.42?pick(repeats):'wheel');
  const flat=['flat','auto','springboard','crumble'].includes(kind);
  const size=unit*d.size*(.9+rand()*.2);
  const y=i?Math.max(h*.49,Math.min(h*.77,lastY+(rand()*2-1)*d.rise*unit)):lastY;
  const w=layer('wheel','Platform '+(i+1)+' · '+kind,x,y,size);
  w.kind=kind;w.img=art;w.thickness=flat?Math.round(size*.29):w.size;
  w.spin=+(d.spin*(.89+.22*rand())*(has('reverseSpin')&&(i===1||i>1&&rand()<.4)?-1:1)).toFixed(2);
  w.delayTime=d.delay;w.shape=flat?'rectangle':has('shapes')&&kind==='wheel'?shapes[i%shapes.length]:'';
  w.tint=pick(['#347984','#834e9f','#ae643b','#2e7981']);ws.push(w);lastY=y
 }
 const accessible=shuffle(ws.slice(0,-1).map((w,i)=>i).filter(i=>!['auto','springboard'].includes(ws[i].kind)));
 const eventAt=new Map(shuffle(events).map((key,i)=>[accessible[i],key]));
 for(const i of accessible)if(!eventAt.has(i)&&events.length&&rand()<d.density)eventAt.set(i,pick(events));
 let worth=0;
 for(let i=0;i<count-1;i++){
  const a=ws[i],b=ws[i+1],gap=b.x-a.x,key=eventAt.get(i);
  const arc=t=>rimY(a)*(1-t)+rimY(b)*t-4*trailHeight(a,b)*t*(1-t);
  function object(type,t,dy,size){
   const o=layer(type,objectLabels[type],a.x+t*gap,arc(t)+dy*unit,size*unit);
   extras.push(o);return o
  }
  if(key==='spiral'){object(key,.26,0,.112);object(key,.73,0,.112)}
  else if(key==='enemy'){
   Object.assign(object(key,1,0,.085),{wheelId:b.id,orbitAngle:-Math.PI/2,footY:90})
  }else if(key==='emitter'){
   Object.assign(object(key,.64,.25,.095),{direction:270,speed:unit*(.31+s.difficulty*.08),interval:d.delay})
  }else if(key==='fastZone'||key==='slowZone'){
   Object.assign(object(key,.5,.18,.31),{zoneRate:key==='fastZone'?1.35:.65})
  }else if(key){
   const beam=key.endsWith('Beam'),hazard=beam||key==='mine'||key==='spikes';
   object(key,.5,hazard?.135-.035*s.difficulty:0,beam?.21:pads[key]?.116:.083)
  }
  if(has('coins')){
   for(const t of [.2,.4,.6,.8]){
    if(key==='spiral'&&(t===.2||t===.8))continue;
    const color=pick(['gold','gold','red','blue']);
    const coin=layer('coin','Trail '+(i+1)+' · '+color,a.x+gap*t,arc(t),Math.max(12,Math.min(unit*.076,+$('coinSize').value||60)));
    Object.assign(coin,{autoTrail:true,coinColor:color,img:coinArtwork[color]||defaultCoins[color]||null});
    worth+=color==='blue'?3:1;extras.push(coin)
   }
  }
 }
 if(ws.length+heroes.length+extras.length>300)return message('Too many layers. Try fewer platforms.');
 rememberLayout();
 for(const hero of heroes){hero.wheelId=ws[0].id;hero.orbitAngle=-Math.PI/2}
 layers.splice(0,layers.length,...ws,...extras,...heroes);serial=id;selected=ws[0].id;
 routeLength=Math.max(canvas.width,Math.ceil(ws.at(-1).x+unit*.3));$('levelLength').value=routeLength;
 $('routeSeed').value=seed;$('randomCount').value=count;$('usePlacedCoins').checked=true;
 previewLeft=0;$('routeMap').parentElement.scrollLeft=0;refreshLevel();randomSummary();
 const goal=limitInput('goal');
 $('randomResult').textContent=d.name+' · '+count+' platforms · Seed '+seed+(goal>worth?' · Check your collectible goal under Rules. Trail value is '+worth+'.':'');
 message('Random route ready. Use Undo layout to go back.')
}
$('randomCount').oninput=$('difficulty').onchange=randomSummary;
for(const id of ['randomAll','randomNone','randomDefaults'])$(id).onclick=()=>{
 rememberLayout();for(const e of featureChecks)e.checked=id==='randomAll'||id==='randomDefaults'&&randomDefault.includes(e.value);
 toggleTrails(trailCheck.checked)
};
$('randomBuild').onclick=()=>generateRandomRoute(false);
$('randomReroll').onclick=()=>generateRandomRoute(true);
$('randomTest').onclick=()=>$('playRoute').click();
randomSummary();



// Apply the trail preference to the route already on screen.
const trailCheck=featureChecks.find(e=>e.value==='coins');
trailCheck.id='collectibleTrails';
$('trailToggle').prepend(trailCheck.parentElement);
function toggleTrails(enabled){
 trailCheck.checked=enabled;
 randomSummary();
 if(routeWheels().length<2)return;
 const generated=layers.filter(l=>l.autoTrail&&!l.locked);
 if(enabled&&!generated.length){
  $('trailBuild').onclick();
  return
 }
 for(const l of generated)l.trailHidden=!enabled;
 if(current()?.trailHidden)selected=routeWheels()[0].id;
 // A deliberate empty list prevents the engine from substituting default coins.
 $('usePlacedCoins').checked=true;
 refreshLevel()
}
trailCheck.onchange=()=>{const enabled=trailCheck.checked;trailCheck.checked=!enabled;rememberLayout();toggleTrails(enabled)};
$('usePlacedCoins').addEventListener('change',()=>{
 if($('usePlacedCoins').checked&&routeWheels().length>1){
  if(!layers.some(l=>l.type==='coin'&&!l.trailHidden))toggleTrails(true);
  else refreshLevel()
 }
});
function updateRouteBar(width,scale){
 const range=$('routePan'),max=Math.max(0,Math.ceil(width-canvas.width));
 range.max=max;
 previewLeft=Math.min(previewLeft,max);range.value=previewLeft;
 range.disabled=!max;
 $('panStart').disabled=$('panLeft').disabled=previewLeft<=0;
 $('panEnd').disabled=$('panRight').disabled=previewLeft>=max;
 $('routePosition').textContent=previewLeft+' / '+max+' px';
 if(!$('routePane').hidden){
  mc.save();mc.strokeStyle='#9bfff1';mc.lineWidth=2;
  mc.strokeRect(previewLeft*scale+1,1,canvas.width*scale-2,map.height-2);mc.restore()
 }
}
function movePreview(x){
 const range=$('routePan');
 previewLeft=Math.round(Math.max(0,Math.min(+range.max,x)));
 draw();
 const scroller=map.parentElement,scale=map.height/canvas.height;
 scroller.scrollLeft=previewLeft===0?0:previewLeft===+range.max?scroller.scrollWidth:
  (previewLeft+canvas.width/2)*scale-scroller.clientWidth/2+12
}
$('routePan').oninput=e=>movePreview(+e.target.value);
$('panStart').onclick=()=>movePreview(0);
$('panEnd').onclick=()=>movePreview(+$('routePan').max);
for(const [id,sign] of [['panLeft',-1],['panRight',1]]){
 const button=$(id);
 let delay,repeat;
 const nudge=()=>movePreview(previewLeft+sign*Math.max(1,Math.round(canvas.width/24)));
 function stop(){clearTimeout(delay);clearInterval(repeat)}
 button.onpointerdown=e=>{
  if(e.button!==0)return;
  stop();button.setPointerCapture(e.pointerId);nudge();
  delay=setTimeout(()=>{repeat=setInterval(()=>{if(button.disabled)stop();else nudge()},65)},330)
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=stop;
 button.onclick=e=>{if(e.detail===0)nudge()};
 window.addEventListener('blur',stop)
}
draw();
