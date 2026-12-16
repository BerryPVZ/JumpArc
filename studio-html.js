'use strict';
// Store shared artwork only once even when a level has many identical wheels.
function packProject(project){
 const files=[],ids=new Map();
 const encoded=JSON.stringify(project,(key,value)=>{
  if(typeof value!=='string'||!value.startsWith('data:'))return value;
  if(!ids.has(value)){ids.set(value,files.length);files.push(value)}
  return {$asset:ids.get(value)};
 });
 return ('{"version":1,"files":'+JSON.stringify(files)+',"project":'+encoded+'}').replace(/</g,'\\u003c');
}
function unpackProject(text){
 const pack=JSON.parse(text);
 if(pack.version!==1||!Array.isArray(pack.files)||!pack.project?.level||!pack.project.play)throw Error('Invalid Jump Archive project.');
 function read(value){
  if(!value||typeof value!=='object')return value;
  if(Number.isInteger(value.$asset)){
   const data=pack.files[value.$asset];
   if(typeof data!=='string'||!data.startsWith('data:'))throw Error('Missing project image or sound.');
   return data;
  }
  for(const key of Object.keys(value))value[key]=read(value[key]);
  return value;
 }
 return read(pack.project);
}
const projectControls='defaultBg bgFit bgColor hud fontSize hudAlign showHUD controlSize showProgress textX textY textColor strokeColor strokeWidth pause watermark usePlacedCoins coinSize wheelSpacing testZoom testLevel testLayout testLives testSpeed resizeMode previewZoom gridVisible snapGrid'.split(' ');
function editorValues(){
 return Object.fromEntries(projectControls.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]));
}
async function resource(path,binary=false){
 const r=await fetch(path);
 if(!r.ok)throw Error('Could not include '+path+'. Try again when online.');
 if(!binary)return r.text();
 const type={ttf:'font/ttf',mp3:'audio/mpeg',png:'image/png'}[path.split('.').pop()];
 return fileData(new Blob([await r.arrayBuffer()],{type}));
}
async function makeHTML(){
 const play=await makeTestConfig();
 const project={play,level:makeLevel(),selected,settings:editorValues(),resources:{}};
 const [engine,css,template]=await Promise.all([resource('playtest-engine.js?v=42'),resource('playtest.css'),resource('playtest.html?v=42')]);
 const paths=[...new Set(engine.match(/playtest-assets\/[\w.-]+/g))];
 if(!paths.length||!template.includes('id="viewport"'))throw Error('Play test resources unavailable.');
 if(!play.hud.fontData&&['GROBOLD','karlson'].includes(play.hud.font)){
  play.hud.fontData=await resource('maker-assets/'+play.hud.font+'.ttf',true);
 }
 let done=0;const total=paths.length;
 async function loadNext(){
  while(paths.length){
   const path=paths.shift();
   project.resources[path]=await resource(path,true);
   message('Embedding game assets… '+(++done)+' of '+total);
  }
 }
 await Promise.all(Array.from({length:5},loadNext));
 const html=template.replace('<link rel="stylesheet" href="playtest.css">',()=>'<style>'+css+'</style>')
  .replace(/<script defer src="playtest-engine\.js[^"]*"><\/script>/,'')
  .replace('<title>Play Test</title>','<title>Jump Archive · Custom level</title>')
  .replace('</body>',()=>'<script id="jump-archive-project" type="application/json">'+packProject(project)+'</script>\n<script>'+unpackProject.toString()+'\n'+engine+'\n</script></body>');
 if(!html.includes('id="jump-archive-project"')||html.includes('<script defer src='))throw Error('Could not embed the play test.');
 return new Blob([html],{type:'text/html;charset=utf-8'});
}
$('exportHTML').onclick=async()=>{
 const button=$('exportHTML');
 button.disabled=true;button.textContent='Exporting…';
 try{
  const blob=await makeHTML();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=($('levelName').value||'Jump-Archive').replace(/[^a-zA-Z0-9_-]/g,'-')+'.html';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  message('Playable HTML saved. Import it here to continue editing.');
 }catch(e){message(e.message)}finally{button.disabled=false;button.textContent='Export HTML'}
};

async function openStudioProject(project){
 const {play,settings,level}=project;
 if(!settings||!play.hud||!play.audio||!play.extras)throw Error('Missing project settings.');
 const hud=play.hud;
 const builtIn=['Arial','GROBOLD','karlson'].includes(hud.font);
 let font;
 if(!builtIn&&typeof hud.fontData==='string'&&/^data:[\w.+/-]*;base64,[a-z0-9+/=]+$/i.test(hud.fontData)){
  font=new FontFace('UploadedFont'+Date.now(),'url('+hud.fontData+')');
  await font.load();
 }
 await restoreLevel(level);
 for(const id of projectControls){
  if(!Object.hasOwn(settings,id))continue;
  const field=$(id);
  if(field.type==='checkbox')field.checked=!!settings[id];
  else if(field.tagName!=='SELECT'||Array.from(field.options).some(o=>o.value===settings[id]))field.value=settings[id];
 }
 $('gridOverlay').hidden=!$('gridVisible').checked;
 $('customWidth').value=canvas.width;$('customHeight').value=canvas.height;
 for(const k of Object.keys(extras))extras[k]=await dataImage(play.extras[k]);
 pauseArt=extras.pause||defaultPauseArt;
 $('font').value='';
 if(font){
  document.fonts.add(font);fontFamily=font.family;fontData=hud.fontData;$('defaultFont').selectedIndex=-1;
 }else{
  $('defaultFont').value=builtIn?hud.font:'Arial';await originalFont($('defaultFont').value);
 }
 for(const [id,key] of Object.entries(audioControls)){
  $(id).value='';
  const src=play.audio[key];
  importedAudio[id]=typeof src==='string'&&src.startsWith('data:')?src:null;
  $('embedded-'+id)?.remove();
  if(importedAudio[id]){
   const clear=document.createElement('small');clear.id='embedded-'+id;
   const btn=document.createElement('button');btn.textContent='Remove embedded sound';
   btn.onclick=()=>{delete importedAudio[id];clear.remove()};
   clear.append(btn);$(id).parentElement.after(clear);
   $(id).onchange=()=>{if($(id).files.length){delete importedAudio[id];clear.remove()}};
  }
 }
 selected=layers.find(l=>l.id===project.selected)?.id||layers[0].id;
 updateCanvasInfo();sync();draw();
 document.querySelector('[data-tab="art"]').click();
}
let pendingProject;
const dialog=$('htmlDialog');
$('importHTML').onclick=()=>$('htmlFile').click();
$('htmlClose').onclick=()=>dialog.close();
dialog.onclose=()=>{pendingProject=null;$('htmlImages').replaceChildren()};
$('openProject').onclick=async()=>{
 $('openProject').disabled=true;
 try{
  await openStudioProject(pendingProject);dialog.close();message('HTML project opened for editing.');
 }catch(e){$('htmlInfo').textContent=e.message}
 finally{$('openProject').disabled=false}
};
async function applySprite(src){
 const image=await dataImage(src),target=$('spriteTarget').value,l=current();
 if(!image)throw Error('This image could not be decoded.');
 if(target==='background')bg=image;
 else if(target==='jump'||target==='fall'){
  l[target+'Img']=image;l.pose=target;
 }else if(l.type==='wheel'){l.img=image;l.customSurface=true}
 else if(l.type==='coin'){
  coinArtwork[l.coinColor]=image;refreshCoinLayers(l.coinColor);
  const thumb=$('coinPreview-'+l.coinColor);thumb.src=src;thumb.hidden=false;
 }else{
  l.img=image;
  if(l.type==='character'){
   if(l.angle===-90&&l.footX===4&&l.footY===35)l.angle=0;
   l.pose='stand';l.footX=50;l.footY=100;l.standOffset=0;
  }
 }
 sync();draw();dialog.close();message('Imported image applied.');
}
$('htmlFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 try{
  await defaultsReady;
  // Read text only. Never attach the supplied document or run its JavaScript.
  const html=await file.text();
  const data=html.match(/<script id="jump-archive-project" type="application\/json">([\s\S]*?)<\/script>/i);
  pendingProject=data?unpackProject(data[1]):null;
  const images=new Map();
  const collect=(src,title)=>{if(typeof src==='string'&&/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(src)&&!images.has(src))images.set(src,title)};
  if(pendingProject){
   const {level,play}=pendingProject;
   for(const l of level.layers){
    collect(l.img,l.name);collect(l.jumpImg,l.name+' · Jump');collect(l.fallImg,l.name+' · Fall');collect(l.projectileImg,l.name+' · Projectile');
   }
   collect(level.background,'Background');
   for(const [k,v] of Object.entries({...level.coins,...play.extras}))collect(v,k);
  }else{
   for(const m of html.matchAll(/data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/]+={0,2}/gi))collect(m[0],'Image '+(images.size+1));
  }
  $('htmlInfo').textContent=pendingProject?String(pendingProject.level.name)+' · Opening this project replaces the current composition.':images.size?'Found embedded images. Only Jump Archive exports can reopen as editable levels.':'No supported embedded images found. Choose a Jump Archive export or HTML containing base64 PNG, JPEG, GIF or WebP images.';
  $('openProject').hidden=!pendingProject;
  $('spritePick').hidden=!images.size;
  const target=$('spriteTarget'),l=current();
  target.replaceChildren();
  if(l)target.add(new Option(l.type==='character'?'Standing sprite':'Selected layer','layer'));
  if(l?.type==='character'){target.add(new Option('Jump sprite','jump'));target.add(new Option('Fall sprite','fall'))}
  target.add(new Option('Background','background'));
  const grid=$('htmlImages');grid.replaceChildren();
  for(const [src,label] of images){
   const button=document.createElement('button'),im=new Image();
   im.loading='lazy';im.alt='';im.src=src;
   button.append(im,document.createTextNode(label));
   button.onclick=()=>applySprite(src).catch(err=>$('htmlInfo').textContent=err.message);
   grid.append(button);
  }
  dialog.showModal();
 }catch(err){message('Could not import HTML. '+err.message)}
};
