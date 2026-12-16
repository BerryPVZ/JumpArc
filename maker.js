'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
let serial=0,selected=0,bg=null,fontFamily='Arial',fontData=null,drag=null,pauseArt=null,defaultPauseArt=null;const extras={rocket:null,exit:null,pause:null};
const originalImages=new Map();
function originalImage(name){if(!originalImages.has(name))originalImages.set(name,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Could not load original artwork.'));i.src='maker-assets/'+name+'.png'}));return originalImages.get(name)}
async function originalFont(name){fontData=null;if(name==='Arial'){fontFamily=name;draw();return}const f=new FontFace(name,'url(maker-assets/'+name+'.ttf)');await f.load();document.fonts.add(f);fontFamily=name;draw()}
const layers=[];const objectTypes=['enemy','cannon','emitter','spikes','heart','spring'];const objectLabels={enemy:'Enemy',cannon:'Cannon',emitter:'Launcher',spikes:'Spikes',heart:'Extra life',spring:'Jump boost'};let routeLength=3840;
let wheelArtwork=null;const coinArtwork={gold:null,red:null,blue:null};const defaultCoins={};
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
function updateAttachments(){for(const l of layers){const w=parentWheel(l);if(!w)continue;const a=l.orbitAngle+w.angle*Math.PI/180,rotation=effectiveAngle(l)*Math.PI/180,radius=1/Math.hypot(Math.cos(l.orbitAngle)/(w.size/2),Math.sin(l.orbitAngle)/(height(w)/2))+(l.standOffset||0),foot=footVector(l);const contactX=w.x+Math.cos(a)*radius,contactY=w.y+Math.sin(a)*radius;l.x=contactX-(foot.x*Math.cos(rotation)-foot.y*Math.sin(rotation));l.y=contactY-(foot.x*Math.sin(rotation)+foot.y*Math.cos(rotation))}}
function sync(){updateAttachments();const l=current();syncSprites(l);$('coinLayerColor').disabled=l?.type!=='coin';if(l?.type==='coin')$('coinLayerColor').value=l.coinColor;for(const id of ['layerName','opacity','locked'])$(id).disabled=!l;if(l){$('layerName').value=l.name;$('opacity').value=l.opacity??100;$('opacityValue').textContent=(l.opacity??100)+'%';$('locked').checked=!!l.locked;}for(const k of ['footX','footY','standOffset']){$(k).disabled=!l||!['character','enemy','cannon'].includes(l.type);$(k).value=l?.[k]??(k==='footX'?50:k==='footY'?100:0);$(k+'Value').textContent=$(k).value+(k==='standOffset'?' px':'%')}$('attach').innerHTML='<option value="">Free position</option>';for(const w of layers.filter(p=>p.type==='wheel')){const o=document.createElement('option');o.value=w.id;o.textContent=w.name;$('attach').appendChild(o)}$('attach').disabled=!l||!['character','enemy','cannon'].includes(l.type);$('attach').value=l?.wheelId||'';$('layer').innerHTML='';for(const p of layers){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;$('layer').appendChild(o)}$('layer').value=selected;for(const id of ['x','y','size','angle','flip','art','duplicate','remove','backward','forward'])$(id).disabled=!l;if(l){for(const k of ['x','y','size','angle'])$(k).value=l[k];$('flip').checked=l.flip;$('sizeValue').textContent=Math.round(l.size)+' px';$('angleValue').textContent=l.angle+'°'}if(document.getElementById('routeMap')?.dataset.ready==='1')syncRoute()}
function imageRatio(im){return im?im.naturalHeight/im.naturalWidth:1}
function height(l){return l.size*imageRatio(previewImage(l))}
function draw(){updateAttachments();const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle=$('bgColor').value;ctx.fillRect(0,0,w,h);if(bg){const fit=$('bgFit').value;const scale=fit==='Cover'?Math.max(w/bg.width,h/bg.height):Math.min(w/bg.width,h/bg.height);const bw=fit==='Stretch'?w:bg.width*scale,bh=fit==='Stretch'?h:bg.height*scale;ctx.drawImage(bg,(w-bw)/2,(h-bh)/2,bw,bh)}for(const l of layers){ctx.save();ctx.globalAlpha=(l.opacity??100)/100;ctx.translate(l.x,l.y);ctx.rotate(effectiveAngle(l)*Math.PI/180);ctx.scale(l.flip?-1:1,1);const artwork=previewImage(l);if(artwork)ctx.drawImage(artwork,-l.size/2,-height(l)/2,l.size,height(l));else if(objectTypes.includes(l.type)){drawObjectIcon(ctx,l.type,l.size)}else if(l.type==='coin'){ctx.fillStyle=({gold:'#f5cc55',red:'#e45b59',blue:'#56c4ee'})[l.coinColor];ctx.beginPath();ctx.arc(0,0,l.size/2,0,Math.PI*2);ctx.fill()}else{ctx.fillStyle=l.type==='wheel'?'#eccb84':'#fff7ec';ctx.strokeStyle='#43314b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,l.size/2,0,Math.PI*2);ctx.fill();ctx.stroke();if(l.type==='wheel'){ctx.beginPath();ctx.arc(0,0,l.size/6,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-l.size/2);ctx.lineTo(0,-l.size/6);ctx.stroke()}else{ctx.fillStyle='#29213f';for(const x of [-.17,.17]){ctx.beginPath();ctx.arc(l.size*x,-l.size*.06,l.size*.06,0,Math.PI*2);ctx.fill()}ctx.beginPath();ctx.arc(0,l.size*.08,l.size*.18,0,Math.PI);ctx.stroke()}}ctx.restore()}const size=Number($('fontSize').value);ctx.font='bold '+size+'px "'+fontFamily+'"';ctx.textBaseline='top';ctx.textAlign=$('hudAlign').value;ctx.lineJoin='round';ctx.fillStyle=$('textColor').value;ctx.strokeStyle=$('strokeColor').value;ctx.lineWidth=Number($('strokeWidth').value);if($('showHUD').checked)$('hud').value.replace(/\{(score|combos|lives|wheel|total|time)\}/g,(_,key)=>({score:450,combos:15,lives:3,wheel:2,total:10,time:'00:12'})[key]).split('\n').forEach((line,i)=>{const x=Number($('textX').value),y=Number($('textY').value)+i*size*1.22;if(ctx.lineWidth>0&&Number($('strokeWidth').value)>0)ctx.strokeText(line,x,y);ctx.fillText(line,x,y)});ctx.textAlign='left';const ps=Number($('controlSize').value)||64;if($('pause').checked&&pauseArt){ctx.drawImage(pauseArt,w-ps-14,14,ps,ps)}else if($('pause').checked){ctx.fillStyle='#653f86';ctx.strokeStyle='#221631';ctx.lineWidth=4;ctx.beginPath();ctx.arc(w-46,46,30,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.fillRect(w-57,31,8,29);ctx.fillRect(w-43,31,8,29)}if($('watermark').checked){ctx.font='14px Arial';ctx.textBaseline='bottom';ctx.fillStyle='#ffffff';ctx.strokeStyle='#222';ctx.lineWidth=3;ctx.strokeText('FAN MOCKUP',12,h-10);ctx.fillText('FAN MOCKUP',12,h-10)}if(document.getElementById('routeMap')?.dataset.ready==='1')renderRoute()}
async function readImage(file){if(!file)return null;const url=URL.createObjectURL(file);try{return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not read that image. Try PNG, JPEG or WebP.'));img.src=url})}finally{URL.revokeObjectURL(url)}}
function message(s){$('status').textContent=s}
$('background').onchange=async e=>{try{const img=await readImage(e.target.files[0]);if(img){bg=img;draw();message('Background loaded.')}}catch(err){message(err.message)}e.target.value=''};
$('art').onchange=async e=>{const l=current();try{const img=await readImage(e.target.files[0]);if(img&&layers.includes(l)){if(l.type==='wheel')setWheelArtwork(img);else if(l.type==='coin'){coinArtwork[l.coinColor]=img;refreshCoinLayers(l.coinColor);const preview=$('coinPreview-'+l.coinColor);preview.src=imageData(img);preview.hidden=false}else l.img=img;if(l.type==='character'){l.pose='stand';if(l.angle===-90&&l.footX===4&&l.footY===35)l.angle=0;l.footX=50;l.footY=100;l.standOffset=0;sync()}draw();message(l.name+' image loaded.')}}catch(err){message(err.message)}e.target.value=''};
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
function resizeCanvas(w,h){w=Math.max(240,Math.min(4096,Math.round(w)||960));h=Math.max(240,Math.min(4096,Math.round(h)||720));const sx=w/canvas.width,sy=h/canvas.height;if($('resizeMode').value==='scale'){layers.forEach(l=>{l.x*=sx;l.y*=sy;l.size*=sy;l.standOffset=(l.standOffset||0)*sy});for(const [id,scale] of [['fontSize',sy],['strokeWidth',sy],['textX',sx],['textY',sy],['controlSize',sy],['coinSize',sy]])$(id).value=Math.round(Number($(id).value)*scale)}canvas.width=w;canvas.height=h;$('x').max=w+200;$('y').max=h+200;$('size').max=Math.max(w,h)*1.5;$('customWidth').value=w;$('customHeight').value=h;sync();updateCanvasInfo();draw()}
$('resolution').onchange=()=>{const custom=$('resolution').value==='custom';$('customResolution').hidden=!custom;if(!custom)resizeCanvas(...$('resolution').value.split(',').map(Number))};
$('applyResolution').onclick=()=>resizeCanvas(Number($('customWidth').value),Number($('customHeight').value));
function updateCanvasInfo(){const w=canvas.width,h=canvas.height;$('canvasInfo').textContent=w+' × '+h+' px';$('testSizeInfo').textContent='Play test canvas: '+w+' × '+h+' pixels';const z=$('previewZoom').value;const wrap=$('canvasWrap');wrap.style.width=z==='fit'?'100%':w*Number(z)+'px';wrap.style.maxWidth=z==='fit'?'100%':'none';wrap.style.aspectRatio=w+'/'+h;$('gridOverlay').style.backgroundSize=(20/w*100)+'% '+(20/h*100)+'%'}
$('previewZoom').onchange=updateCanvasInfo;$('gridVisible').onchange=()=>{$('gridOverlay').hidden=!$('gridVisible').checked};
$('layerName').onchange=()=>{let l=current();if(l){l.name=$('layerName').value.trim()||l.name;sync()}};
$('opacity').oninput=()=>{let l=current();if(l){l.opacity=Number($('opacity').value);$('opacityValue').textContent=l.opacity+'%';draw()}};
$('locked').onchange=()=>{let l=current();if(l)l.locked=$('locked').checked};
for(const btn of document.querySelectorAll('[data-tab]'))btn.onclick=()=>{for(const peer of document.querySelectorAll('[data-tab]'))peer.classList.toggle('active',peer===btn);$('routePane').hidden=btn.dataset.tab!=='level';for(const section of document.querySelectorAll('[data-panel]'))section.hidden=section.dataset.panel!==btn.dataset.tab};
document.querySelector('[data-tab="canvas"]').click();updateCanvasInfo();
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
canvas.onpointerdown=e=>{const p=point(e);for(const l of [...layers].reverse()){const a=-effectiveAngle(l)*Math.PI/180,dx=p.x-l.x,dy=p.y-l.y,x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);if(Math.abs(x)<=l.size/2&&Math.abs(y)<=height(l)/2){selected=l.id;if(l.locked){sync();break}drag={id:e.pointerId,dx:dx,dy:dy};canvas.setPointerCapture(e.pointerId);canvas.focus();sync();break}}};
canvas.onpointermove=e=>{if(drag&&e.pointerId===drag.id){const p=point(e),l=current();if(l){const snap=$('snapGrid').checked?20:1;l.x=Math.round((p.x-drag.dx)/snap)*snap;l.y=Math.round((p.y-drag.dy)/snap)*snap;captureAttachment(l);sync();draw()}}};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onkeydown=e=>{const l=current(),delta=e.shiftKey?10:1;if(!l||l.locked||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')l.x-=delta;if(e.key==='ArrowRight')l.x+=delta;if(e.key==='ArrowUp')l.y-=delta;if(e.key==='ArrowDown')l.y+=delta;captureAttachment(l);sync();draw()};
$('download').onclick=()=>{draw();canvas.toBlob(blob=>{if(!blob){message('PNG export failed.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jump-gameplay-mockup.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);message('PNG exported at '+canvas.width+' × '+canvas.height+'.')},'image/png')};
$('attach').onchange=e=>{const l=current();if(!l||!['character','enemy','cannon'].includes(l.type))return;if(e.target.value){l.wheelId=Number(e.target.value);captureAttachment(l)}else{l.angle=effectiveAngle(l);delete l.wheelId}sync();draw()};
add('wheel');add('character');layers[1].wheelId=layers[0].id;captureAttachment(layers[1]);sync();

$('defaultBg').onchange=async e=>{try{if(e.target.value){bg=await originalImage('background-'+e.target.value);draw()}}catch(err){message(err.message)}};
$('defaultArt').onchange=async e=>{const l=current();try{if(l&&l.type!=='coin'&&e.target.value){const im=await originalImage(e.target.value);if(l.type==='wheel')setWheelArtwork(im);else l.img=im;if(l.type==='character'){l.pose='stand';sync()}if(l.type==='character'&&e.target.value==='prince'){l.angle=-90;l.footX=4;l.footY=35;l.standOffset=0;sync()}draw()}}catch(err){message(err.message)}e.target.value=''};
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
async function makeTestConfig(){await defaultsReady;const hero=layers.find(l=>l.type==='character'),wheels=layers.filter(l=>l.type==='wheel');const audio={};for(const [id,key] of Object.entries(audioControls))audio[key]=await audioData(id);stopPreview();for(const k of coinKeys)audio[k]=coinSfx[k]?.src||null;const config={coinVolume:+$('coinVolume').value/100,width:canvas.width,height:canvas.height,zoom:Number($('testZoom').value)||1,coinSize:Number($('coinSize').value)||60,placedCoins:$('usePlacedCoins').checked?layers.filter(l=>l.type==='coin').map(l=>({x:l.x,y:l.y,type:{gold:4,red:5,blue:6}[l.coinColor],size:l.size,opacity:l.opacity??100})):null,extras:Object.fromEntries(Object.entries(extras).map(([k,v])=>[k,imageData(v)])),hud:{template:$('hud').value,font:fontFamily,fontData,size:Number($('fontSize').value),x:Number($('textX').value),y:Number($('textY').value),color:$('textColor').value,stroke:$('strokeColor').value,outline:Number($('strokeWidth').value),align:$('hudAlign').value,visible:$('showHUD').checked,pause:$('pause').checked,pauseImage:imageData(pauseArt),controls:Number($('controlSize').value),progress:$('showProgress').checked},level:+$('testLevel').value,lives:Math.max(1,Math.min(20,+$('testLives').value||3)),speed:Math.max(.25,Math.min(3,+$('testSpeed').value||1)),layout:$('testLayout').value,background:imageData(bg),bgColor:$('bgColor').value,bgFit:$('bgFit').value,hero:hero?{image:imageData(hero.img),jump:imageData(hero.jumpImg),fall:imageData(hero.fallImg),uprightAir:uprightAir(hero),size:hero.size,ratio:imageRatio(hero.img),footX:hero.footX,footY:hero.footY,offset:hero.standOffset,angle:hero.angle,flip:hero.flip,opacity:hero.opacity??100}:null,coins:Object.fromEntries(Object.entries(coinArtwork).map(([k,v])=>[k,imageData(v)])),objects:layers.filter(l=>objectTypes.includes(l.type)).map(l=>({type:l.type,x:l.x,y:l.y,size:l.size,angle:effectiveAngle(l),localAngle:l.angle,wheelId:l.wheelId||null,orbitAngle:l.orbitAngle||0,offset:l.standOffset||0,footX:l.footX,footY:l.footY,ratio:height(l)/l.size,opacity:l.opacity??100,flip:l.flip,image:imageData(l.img),projectile:imageData(l.projectileImg),speed:l.speed||320,interval:l.interval||1.5,direction:l.direction??180})),wheels:wheels.map(w=>({id:w.id,image:imageData(wheelArtwork||w.img),x:w.x,y:w.y,size:w.size,angle:w.angle,opacity:w.opacity??100,flip:w.flip})),audio};if(config.layout==='maker'&&wheels.length<2)throw Error('Place at least two wheels for a custom route.');return config}
$('playTest').onclick=async()=>{const b=$('playTest');b.disabled=true;try{testConfig=await makeTestConfig();$('testTitle').textContent='Play Test · '+canvas.width+' × '+canvas.height;$('testDialog').showModal();$('testFrame').src='playtest.html?v=39';message('Play test opened.')}catch(e){message(e.message)}finally{b.disabled=false}};
window.addEventListener('message',e=>{if(e.source!==$('testFrame').contentWindow)return;if(e.data?.type==='test-ready'&&testConfig)e.source.postMessage({type:'test-config',config:testConfig},'*');if(e.data?.type==='test-close')$('testDialog').close()});
$('closeTest').onclick=()=>$('testDialog').close();$('testDialog').addEventListener('close',()=>{$('testFrame').src='about:blank';testConfig=null});

function drawObjectIcon(c,type,size){let r=size/2;c.save();c.lineWidth=Math.max(2,size*.045);c.strokeStyle='#37252e';if(type==='enemy'){c.fillStyle='#ce4c55';c.beginPath();c.arc(0,0,r*.82,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#fff';for(const x of [-r*.3,r*.3]){c.beginPath();c.arc(x,-r*.15,r*.2,0,Math.PI*2);c.fill()}c.fillStyle='#30242a';for(const x of [-r*.26,r*.34]){c.beginPath();c.arc(x,-r*.13,r*.09,0,Math.PI*2);c.fill()}}else if(type==='cannon'||type==='emitter'){c.fillStyle=type==='cannon'?'#8496a5':'#bc6b43';c.fillRect(-r*.7,-r*.37,r*1.6,r*.74);c.strokeRect(-r*.7,-r*.37,r*1.6,r*.74);c.fillStyle='#38414c';c.fillRect(r*.65,-r*.48,r*.3,r*.96);c.beginPath();c.arc(-r*.35,r*.22,r*.32,0,Math.PI*2);c.fill()}else if(type==='spikes'){c.fillStyle='#c0cbd6';for(let i=0;i<3;i++){let x=-r+i*size/3;c.beginPath();c.moveTo(x,r*.45);c.lineTo(x+size/6,-r*.72);c.lineTo(x+size/3,r*.45);c.closePath();c.fill();c.stroke()}}else if(type==='heart'){c.fillStyle='#e95b74';c.beginPath();c.moveTo(0,r*.75);c.bezierCurveTo(-r*1.4,-r*.1,-r*.7,-r,0,-r*.25);c.bezierCurveTo(r*.7,-r,r*1.4,-r*.1,0,r*.75);c.fill();c.stroke()}else if(type==='spring'){c.fillStyle='#6acfae';c.fillRect(-r*.68,r*.2,r*1.36,r*.35);c.strokeStyle='#325d53';c.beginPath();for(let i=0;i<7;i++){let x=(i%2?1:-1)*r*.47,y=r*.2-i*r*.16;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.fillRect(-r*.78,-r*.85,r*1.56,r*.25)}c.restore()}
function addGameObject(type){let prior=current(),w=prior?.type==='wheel'?prior:layers.filter(l=>l.type==='wheel').at(-1);let l={id:++serial,type,name:objectLabels[type],x:w?w.x+150:canvas.width*.55,y:w?w.y-w.size*.5:canvas.height*.4,size:type==='cannon'?110:80,angle:0,flip:false,img:null,opacity:100,footX:50,footY:90,standOffset:0,orbitAngle:-Math.PI/2,speed:320,interval:1.5,direction:180};if(w&&['enemy','cannon'].includes(type)){l.wheelId=w.id;l.orbitAngle=-Math.PI/2-w.angle*Math.PI/180;l.x=w.x;l.y=w.y-w.size/2-l.size*.4}layers.push(l);selected=l.id;sync();draw();refreshObjectPanel();return l}
function refreshObjectPanel(){const sel=$('objectSelection');sel.innerHTML='';for(const l of layers.filter(l=>objectTypes.includes(l.type))){let o=document.createElement('option');o.value=l.id;o.textContent=l.name;sel.append(o)}const l=current();sel.value=l?.id||'';if(l&&objectTypes.includes(l.type)){for(const [id,v] of Object.entries({objectSize:l.size,projectileSpeed:l.speed||320,projectileInterval:l.interval||1.5,projectileDirection:l.direction??180}))$(id).value=v}}
$('addObject').onclick=()=>addGameObject($('objectType').value);$('objectSelection').onchange=()=>{selected=Number($('objectSelection').value);sync();draw();refreshObjectPanel()};
for(const [id,k] of Object.entries({objectSize:'size',projectileSpeed:'speed',projectileInterval:'interval',projectileDirection:'direction'}))$(id).onchange=()=>{let l=current();if(l&&objectTypes.includes(l.type)){l[k]=Number($(id).value)||0;sync();draw()}};
$('objectArt').onchange=async e=>{let l=current();if(!l||!objectTypes.includes(l.type))return;try{l.img=await readImage(e.target.files[0]);sync();draw()}catch(err){message(err.message)}e.target.value=''};
$('projectileArt').onchange=async e=>{let l=current();if(l?.type!=='emitter'){message('Select a projectile launcher first.');return}try{l.projectileImg=await readImage(e.target.files[0]);message('Projectile artwork loaded.')}catch(err){message(err.message)}e.target.value=''};
$('objectEdit').onclick=()=>document.querySelector('[data-tab="art"]').click();
const map=$('routeMap'),mc=map.getContext('2d');map.dataset.ready='1';let routeDrag=null;
function renderRoute(){if(!map||!mc)return;const scale=Math.min(.45,260/canvas.height),worldWidth=Math.max(routeLength,canvas.width,...layers.map(l=>l.x+l.size/2+40));map.width=Math.ceil(worldWidth*scale);map.height=Math.ceil(canvas.height*scale);mc.fillStyle='#162237';mc.fillRect(0,0,map.width,map.height);mc.save();mc.scale(scale,scale);mc.strokeStyle='#304359';mc.lineWidth=2/scale;for(let x=0;x<worldWidth;x+=canvas.width){mc.beginPath();mc.moveTo(x,0);mc.lineTo(x,canvas.height);mc.stroke()}let wheels=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x);mc.strokeStyle='#61c7b6';mc.setLineDash([12,9]);mc.beginPath();wheels.forEach((w,i)=>i?mc.lineTo(w.x,w.y-w.size/2):mc.moveTo(w.x,w.y-w.size/2));mc.stroke();mc.setLineDash([]);for(const l of layers){mc.save();mc.translate(l.x,l.y);mc.rotate(effectiveAngle(l)*Math.PI/180);mc.scale(l.flip?-1:1,1);const artwork=previewImage(l);if(artwork)mc.drawImage(artwork,-l.size/2,-height(l)/2,l.size,height(l));else if(objectTypes.includes(l.type))drawObjectIcon(mc,l.type,l.size);else{mc.fillStyle=l.type==='wheel'?'#8396ad':'#f7d75c';mc.beginPath();mc.arc(0,0,l.size/2,0,Math.PI*2);mc.fill()}if(l.id===selected){mc.strokeStyle='#70f6de';mc.lineWidth=3/scale;mc.strokeRect(-l.size/2,-height(l)/2,l.size,height(l))}mc.restore()}mc.restore();$('routeSummary').textContent=wheels.length+' wheels · '+layers.filter(l=>objectTypes.includes(l.type)).length+' interactive objects · '+Math.round(worldWidth)+' px route';}
function syncRoute(){const sel=$('routeSelection');sel.innerHTML='';for(const l of layers){let o=document.createElement('option');o.value=l.id;o.textContent=l.name;sel.append(o)}sel.value=selected;let l=current();if(l){$('routeX').value=Math.round(l.x);$('routeY').value=Math.round(l.y)}$('x').max=Math.max(canvas.width+200,routeLength);refreshObjectPanel()}
function addRouteWheel(){let last=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x).at(-1);add('wheel');let w=current();w.x=last?last.x+Math.max(100,Number($('wheelSpacing').value)||560):160;w.y=last?.y??canvas.height*.68;w.size=last?.size??canvas.height*.4;routeLength=Math.max(routeLength,w.x+w.size);$('levelLength').value=routeLength;sync();draw()}
$('routeAddWheel').onclick=addRouteWheel;$('routeGenerate').onclick=()=>{let count=Math.min(40,Math.max(2,Math.floor(routeLength/Math.max(100,Number($('wheelSpacing').value)||560))));let wheel=layers.filter(l=>l.type==='wheel').sort((a,b)=>a.x-b.x)[0];for(let i=layers.length-1;i>=0;i--)if(layers[i].type==='wheel'&&layers[i]!==wheel)layers.splice(i,1);for(let i=layers.length-1;i>=0;i--)if(objectTypes.includes(layers[i].type))layers.splice(i,1);if(!wheel)add('wheel');for(let i=1;i<count;i++)addRouteWheel();sync();draw();message('Generated '+count+' wheel route.')};
$('routeClear').onclick=()=>{if(!confirm('Clear all wheels, coins and gameplay objects?'))return;for(let i=layers.length-1;i>=0;i--)if(layers[i].type!=='character')layers.splice(i,1);for(const l of layers)delete l.wheelId;selected=layers[0]?.id||0;sync();draw()};
$('levelLength').onchange=()=>{routeLength=Math.max(canvas.width,Math.min(40000,Number($('levelLength').value)||3840));sync();draw()};
$('routeSelection').onchange=()=>{selected=Number($('routeSelection').value);sync();draw()};
for(const id of ['routeX','routeY'])$(id).onchange=()=>{let l=current();if(l&&!l.locked){l[id==='routeX'?'x':'y']=Number($(id).value)||0;captureAttachment(l);sync();draw()}};
$('routeDelete').onclick=()=>$('remove').click();$('playRoute').onclick=()=>{$('testLayout').value='maker';$('playTest').click()};
function mapPoint(e){let rect=map.getBoundingClientRect(),scale=map.height/canvas.height;return{x:(e.clientX-rect.left)*map.width/rect.width/scale,y:(e.clientY-rect.top)*map.height/rect.height/scale}}
map.onpointerdown=e=>{let q=mapPoint(e),l=[...layers].reverse().find(l=>Math.abs(q.x-l.x)<l.size/2+10&&Math.abs(q.y-l.y)<height(l)/2+10);if(l){selected=l.id;if(!l.locked){routeDrag={x:q.x-l.x,y:q.y-l.y};map.setPointerCapture(e.pointerId)}sync();draw()}};
map.onpointermove=e=>{if(!routeDrag)return;let l=current(),q=mapPoint(e);if(l){l.x=Math.max(0,q.x-routeDrag.x);l.y=q.y-routeDrag.y;captureAttachment(l);sync();draw()}};map.onpointerup=map.onpointercancel=()=>routeDrag=null;
function makeLevel(){return {version:1,coinSfx,coinVolume:+$('coinVolume').value,name:$('levelName').value,width:canvas.width,height:canvas.height,routeLength,layers:layers.map(l=>({...l,img:imageData(l.img),...(l.type==='character'?{jumpImg:imageData(l.jumpImg),fallImg:imageData(l.fallImg)}:{}),projectileImg:imageData(l.projectileImg)})),background:imageData(bg),coins:Object.fromEntries(Object.entries(coinArtwork).map(([k,v])=>[k,imageData(v)]))}}
$('saveLevel').onclick=()=>{const data=makeLevel();const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.href=url;a.download=($('levelName').value||'level').replace(/[^a-z0-9_-]/gi,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function dataImage(src){return new Promise(resolve=>{if(typeof src!=='string'||!src.startsWith('data:image/'))return resolve(null);let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src})}
$('loadLevel').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>60*1024*1024)throw Error('Level file is too large');await restoreLevel(JSON.parse(await file.text()));message('Level imported.')}catch(err){message(err.message)}e.target.value=''};
async function restoreLevel(cfg){await defaultsReady;if(cfg.version!==1||!Array.isArray(cfg.layers)||cfg.layers.length>300)throw Error('Invalid level file');let next=[];for(const l of cfg.layers){if(!['wheel','character','coin',...objectTypes].includes(l.type))continue;const layer={...l,img:await dataImage(l.img),projectileImg:await dataImage(l.projectileImg)};
 if(l.type==='character'){
  layer.jumpImg=await dataImage(l.jumpImg);
  layer.fallImg=await dataImage(l.fallImg);
  if(!((l.pose==='jump'&&layer.jumpImg)||(l.pose==='fall'&&layer.fallImg)))layer.pose='stand';
 }
 next.push(layer)}if(!next.length)throw Error('Empty level');$('resizeMode').value='pixels';$('resolution').value='custom';$('customResolution').hidden=false;resizeCanvas(cfg.width,cfg.height);layers.splice(0,layers.length,...next);serial=Math.max(0,...layers.map(l=>Number(l.id)||0));selected=layers[0].id;wheelArtwork=layers.find(l=>l.type==='wheel')?.img||null;bg=await dataImage(cfg.background);for(const k in coinArtwork)coinArtwork[k]=await dataImage(cfg.coins?.[k]);routeLength=Math.max(canvas.width,Math.min(40000,Number(cfg.routeLength)||3840));$('levelLength').value=routeLength;$('levelName').value=String(cfg.name||'Imported level').slice(0,80);restoreCoinSounds(cfg.coinSfx,cfg.coinVolume);$('testLayout').value='maker';for(const color of Object.keys(coinArtwork)){
 const preview=$('coinPreview-'+color);
 preview.hidden=!coinArtwork[color];
 if(coinArtwork[color])preview.src=imageData(coinArtwork[color]);
 else preview.removeAttribute('src');
}
sync();draw()}
sync();draw();
