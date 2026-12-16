click('prev',()=>step(-1));click('next',()=>step(1));
click('swap',()=>select(fixed));
click('layout',()=>menu('layout',[['auto','按画幅自动选择'],['side','并排查看'],['wipe','滑动对比']],compareLayout,v=>{compareLayout=v;resetZoom();geometry()}));
click('focus',focusToggle);click('leave',focusToggle);
click('fit',resetZoom);click('zoomIn',()=>scaleBy(1.5));click('zoomOut',()=>scaleBy(1/1.5));
click('grid',()=>menu('grid',Object.entries(gridNames),lines,setGrid));
click('channel',()=>menu('channel',Object.entries(channels),channel,v=>{
 channel=v;$('channel').innerHTML=channels[v]+icon('down');drawHist();
}));
click('sort',()=>menu('sort',Object.entries(orders),order,v=>{order=v;renderFilm();counter()}));
click('dropper',()=>{setSampling(!sampling);if(sampling)notify('在照片上点一下，复制该处色值')});
click('copy',()=>copyText(current.palette.join('  '),'已复制 6 个色值'));
click('album',()=>menu('album',[['demo','山海之间 · AI 样片','frame'],['local','本地照片 · '+local.length,'folder'],...(local.length?[['clear','清除导入记录','x',true]]:[])],album,v=>v==='clear'?clearPhotos():switchAlbum(v),false));
click('edit',()=>{
 const p=current;
 modal('修改标题','<form id="rename"><label>照片标题<input id="renameInput" required maxlength="70" autocomplete="off"></label><button class="primary">保存</button></form>');
 const input=$('renameInput');input.value=p.title;input.select();
 $('rename').onsubmit=e=>{
  e.preventDefault();if(!input.value.trim()){input.focus();return}
  p.title=input.value.trim();persist();$('dialog').close();render();
 };
});
$('memo').oninput=e=>{
 if(!current)return;
 current.note=e.target.value;clearTimeout(noteTimer);
 $('save').textContent=persist()?'已保存':'仅本次有效';
 noteTimer=setTimeout(()=>$('save').textContent='',2000);
};
$('size').oninput=e=>{
 document.documentElement.style.setProperty('--factor',(.65+Number(e.target.value)*.01).toFixed(2));revealTile();
};
$('strip').onwheel=e=>{
 if(view==='all'||Math.abs(e.deltaX)>Math.abs(e.deltaY)||$('strip').scrollWidth<=$('strip').clientWidth)return;
 e.preventDefault();$('strip').scrollLeft+=e.deltaY;
};
async function copyText(text,message){
 try{await navigator.clipboard.writeText(text)}
 catch{
  const input=document.createElement('textarea');input.value=text;input.style.position='fixed';document.body.append(input);input.select();
  const ok=document.execCommand('copy');input.remove();
  if(!ok){modal('复制色值','<p>'+esc(text)+'</p>');return}
 }
 notify(message);
}
let pointer=null;
function sample(e){
 const box=image.getBoundingClientRect(),v=$('viewport').getBoundingClientRect();
 const x=Math.min(current.w-1,Math.max(0,Math.floor((e.clientX-box.left)/box.width*current.w)));
 const y=Math.min(current.h-1,Math.max(0,Math.floor((e.clientY-box.top)/box.height*current.h)));
 const ctx=canvas(1,1).getContext('2d');ctx.drawImage(image,x,y,1,1,0,0,1,1);
 const color=hex(ctx.getImageData(0,0,1,1).data);
 const lens=$('loupe');lens.hidden=false;lens.firstElementChild.style.background=color;lens.lastElementChild.textContent=color;
 lens.style.left=Math.min(v.width-125,e.clientX-v.x+14)+'px';lens.style.top=Math.max(0,e.clientY-v.y-58)+'px';
 return color;
}
stage.onwheel=e=>{
 if(!current||e.ctrlKey||view==='compare')return;
 e.preventDefault();
 const r=stage.getBoundingClientRect();scaleBy(e.deltaY<0?1.12:1/1.12,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
};
stage.onpointerdown=e=>{
 if(e.button!==0||(view==='compare'&&zoom===1))return;
 if(view==='compare'&&!$('wipe').hidden){
  const r=stage.getBoundingClientRect();if(Math.abs(e.clientX-r.left-r.width*Number($('wipe').value)/100)<26)return;
  e.preventDefault();
 }
 if(sampling){const color=sample(e);copyText(color,'已复制 '+color);setSampling(false);return}
 stage.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,dx,dy};
};
stage.onpointermove=e=>{
 if(sampling){sample(e);return}
 if(pointer&&zoom>1){dx=pointer.dx+e.clientX-pointer.x;dy=pointer.dy+e.clientY-pointer.y;moveImage()}
};
stage.onpointerup=e=>{
 if(pointer&&zoom===1&&Math.abs(e.clientX-pointer.x)>55&&Math.abs(e.clientY-pointer.y)<60)step(e.clientX<pointer.x?1:-1);
 pointer=null;
};
stage.onpointercancel=()=>pointer=null;
stage.onpointerleave=()=>show('loupe',false);
stage.ondblclick=()=>{if(view==='single')zoom===1?scaleBy(2):resetZoom()};
const shortcuts=[['切换照片','← →'],['星级 / 清空','1 – 5 / 0'],['入选 / 淘汰','P / X'],['专注看图 / 退出','F / Esc'],['构图线 / 取色','G / I'],['对比 / 总览','C / V'],['放大 / 缩小 / 适应','+ / − / 9']];
click('keys',()=>modal('快捷键',shortcuts.map(([name,key])=>'<div class="row shortcut">'+name+'<kbd>'+key+'</kbd></div>').join('')+'<p>再次标记可取消。滚轮缩放，双击查看两倍细节。对比时，切换照片会替换左侧的 A 图。</p>'));
$('fit').setAttribute('aria-label','适应窗口 (9)');
$('import').setAttribute('aria-label','导入照片');$('export').setAttribute('aria-label','导出选片');
document.addEventListener('keydown',e=>{
 if($('dialog').open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(menuOwner){
  if(e.key==='Escape'){menuOwner.focus({preventScroll:true});closeMenu()}
  if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const a=$$('#popup button'),i=a.indexOf(document.activeElement);a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus()}
  if(e.key==='Tab')closeMenu();return;
 }
 if(e.key==='Escape'){
  if(sampling)setSampling(false);
  else if(document.activeElement===$('memo'))$('memo').blur();
  else if(document.body.classList.contains('immersive'))immersive(false);
  else if(view!=='single')changeView('single');
  else resetZoom();
  return;
 }
 if(e.target.matches('textarea,select,input:not([type=range]),[contenteditable]'))return;
 if(e.target.matches('input[type=range]')&&e.key.startsWith('Arrow'))return;
 const k=e.key.toLowerCase();
 if(k==='?'){$('keys').click();return}
 if(k==='v'||k==='c'){
  immersive(false);let v=k==='v'?'all':'compare';changeView(view===v?'single':v);return;
 }
 if(!current||view==='all')return;
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();step(k==='arrowleft'?-1:1)}
 if(/^[0-5]$/.test(k))rate(+k);
 if(!e.repeat&&(k==='p'||k==='x'))mark(k==='p'?1:-1);
 if(k==='f')focusToggle();
 if(k==='g'&&!stage.classList.contains('side')){const keys=Object.keys(gridNames);setGrid(keys[(keys.indexOf(lines)+1)%keys.length])}
 if(k==='i'&&view==='single')$('dropper').click();
 if(k==='+'||k==='=')scaleBy(1.5);if(k==='-')scaleBy(1/1.5);if(k==='9')resetZoom();
});
async function importFiles(files){
 if(!files.length||$('import').disabled)return;
 $('import').disabled=true;
 const valid=[],rows=[];let skipped=0;
 try{
  notify('正在读取 '+files.length+' 个文件…');
  for(const file of files){
   if(!/^image\/(png|jpeg|webp|avif|gif|bmp)$/.test(file.type)){skipped++;continue}
   const row={name:file.name,file,id:Date.now()+'-'+pad(valid.length)+'-'+Math.random().toString(36).slice(2)};
   const p=fromFile(row);
   try{await prepare(p);rows.push(row);valid.push(p)}
   catch{URL.revokeObjectURL(p.src);skipped++}
  }
  if(!valid.length){notify('请选择可读取的 JPG、PNG 或 WebP 照片');return}
  let saved=false;
  if(db){try{await transaction(s=>{for(const row of rows)s.add(row)});saved=true}catch{}}
  local.push(...valid);stored.local=valid[0].id;immersive(false);switchAlbum('local');
  notify('已导入 '+valid.length+' 张'+(skipped?'，跳过 '+skipped+' 个文件':'')+(!saved?' · 仅本次有效':''));
 }finally{$('import').disabled=false}
}
function clearPhotos(){
 modal('清除本地记录','<p>将从当前浏览器移除 '+local.length+' 张导入照片的副本、评分和笔记。电脑上的原文件不受影响。</p><button class="primary" id="confirmClear">确认清除</button>');
 click('confirmClear',async()=>{
  if(db){try{await transaction(s=>s.clear())}catch{notify('清除失败');return}}
  local.forEach(p=>URL.revokeObjectURL(p.src));local.length=0;
  $('dialog').close();switchAlbum('demo');notify('已清除本地记录');
 });
}
click('import',()=>$('picker').click());
$('picker').onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files)};
window.addEventListener('dragover',e=>{e.preventDefault();if(!$('dialog').open&&e.dataTransfer.types.includes('Files'))show('drag',true)});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)show('drag',false)});
window.addEventListener('drop',e=>{e.preventDefault();show('drag',false);if(!$('dialog').open)importFiles([...e.dataTransfer.files])});
