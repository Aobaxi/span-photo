const stage=$('surface'),image=$('over').firstElementChild,back=$('under').firstElementChild;
let compareLayout='auto';
let oldView='',toastTimer,tipTimer,menuOwner,lastAlbum='',lastTile='',noteTimer;
function notify(message){
 clearTimeout(toastTimer);$('toast').textContent=message;show('toast',true);
 toastTimer=setTimeout(()=>show('toast',false),2350);
}
function hideTip(){clearTimeout(tipTimer);show('tip',false)}
function tipAt(el,text){
 if(!text||!$('popup').hidden||$('dialog').open)return;
 const t=$('tip'),r=el.getBoundingClientRect();t.textContent=text;t.hidden=false;
 t.style.top=(r.top>48?r.top-t.offsetHeight-8:r.bottom+8)+'px';
 t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.x+r.width/2-t.offsetWidth/2))+'px';
}
document.addEventListener('pointerover',e=>{
 const b=e.target.closest('button[aria-label],button[data-tip]');
 if(!b||e.pointerType==='touch'||b.contains(e.relatedTarget))return;
 hideTip();tipTimer=setTimeout(()=>tipAt(b,b.dataset.tip||b.getAttribute('aria-label')),b.dataset.tip?100:540);
});
document.addEventListener('pointerout',e=>{if(!e.target.closest('button')?.contains(e.relatedTarget))hideTip()});
document.addEventListener('pointerdown',hideTip);
function closeMenu(){
 if(menuOwner)menuOwner.setAttribute('aria-expanded','false');
 show('popup',false);menuOwner=null;hideTip();
}
function menu(id,options,active,choose,end=true){
 const b=$(id),pop=$('popup');
 if(menuOwner===b){closeMenu();return}
 closeMenu();hideTip();menuOwner=b;b.setAttribute('aria-expanded','true');
 pop.replaceChildren();
 options.forEach(([v,label,symbol,danger])=>{
  const btn=document.createElement('button');
  btn.innerHTML=(symbol?icon(symbol):'')+esc(label)+'<span class="check">'+(v===active?icon('check'):'')+'</span>';
  btn.className=danger?'danger':v===active?'active':'';
  btn.onclick=()=>{closeMenu();b.focus({preventScroll:true});choose(v)};
  pop.append(btn);
 });
 const r=b.getBoundingClientRect();pop.hidden=false;
 const h=pop.offsetHeight,w=pop.offsetWidth;
 pop.style.top=Math.max(6,r.bottom+h+12<innerHeight?r.bottom+6:r.top-h-6)+'px';
 pop.style.left=Math.max(6,Math.min(innerWidth-w-6,end?r.right-w:r.left))+'px';
 pop.querySelector('.active,button')?.focus({preventScroll:true});
}
document.addEventListener('pointerdown',e=>{if(menuOwner&&!menuOwner.contains(e.target)&&!$('popup').contains(e.target))closeMenu()});
window.addEventListener('resize',()=>{closeMenu();hideTip()});
document.addEventListener('scroll',e=>{if(e.target!==$('popup')){closeMenu();hideTip()}},true);
function modal(title,content){
 closeMenu();hideTip();$('dialogTitle').textContent=title;$('body').innerHTML=content;$('dialog').showModal();
}
click('close',()=>$('dialog').close());
$('dialog').onclick=e=>{if(e.target===$('dialog')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
const media=matchMedia('(prefers-color-scheme:dark)');
let theme=document.documentElement.dataset.theme||'auto';
function applyTheme(){
 const resolved=theme==='auto'?(media.matches?'dark':'light'):theme;
 document.documentElement.dataset.theme=resolved;$('theme').innerHTML=icon(resolved==='light'?'light':'moon');drawHist();
}
media.onchange=applyTheme;applyTheme();
click('theme',()=>menu('theme',[['auto','跟随系统','auto'],['light','浅色','light'],['dark','深色','moon']],theme,v=>{
 theme=v;applyTheme();try{localStorage.setItem('span.theme',theme)}catch{notify('本次会话使用该外观')}
}));
function displayStars(count){
 const stars=$('stars').children;
 for(let i=0;i<5;i++){
  stars[i].classList.toggle('filled',i<count);
  stars[i].setAttribute('aria-pressed',i<current?.rating);
  stars[i].style.background='none';
 }
}
for(let i=1;i<=5;i++){
 const b=document.createElement('button');b.className='icon';b.innerHTML=icon('star');
 b.setAttribute('aria-label',i+' 星 ('+i+')');b.onpointerenter=e=>{if(e.pointerType!=='touch')displayStars(i)};
 b.onclick=()=>rate(current?.rating===i?0:i);$('stars').append(b);
}
$('stars').onpointerleave=()=>displayStars(current?.rating||0);
function rate(n){
 if(!current)return;
 current.rating=n;persist();displayStars(n);renderFilm();counter();
}
function mark(n){
 if(!current)return;
 const index=list().indexOf(current);current.mark=current.mark===n?0:n;
 const next=list();
 if(!next.includes(current))current=next[Math.min(index,next.length-1)]||null;
 persist();render();
}
click('pick',()=>mark(1));click('reject',()=>mark(-1));
function counter(){
 const all=list(),i=all.indexOf(current);
 $('count').innerHTML='<b>'+pad(i+1)+'</b><span>/</span>'+pad(all.length);
 for(const k of ['prev','next'])$(k).disabled=all.length<2;
}
function renderFilm(){
 const strip=$('strip'),all=list();
 $('filters').replaceChildren();
 for(const [k,name] of Object.entries(filters)){
  const b=document.createElement('button');b.className=k===filter?'picked':'';
  b.setAttribute('aria-current',k===filter);
  b.innerHTML=(k==='pick'?icon('flag'):k==='reject'?icon('x'):'')+name+'<span>'+list(k).length+'</span>';
  b.onclick=()=>{filter=k;const out=list();if(!out.includes(current))current=out[0]||null;render()};
  $('filters').append(b);
 }
 $('sort').innerHTML=icon('sort')+'<span>'+orders[order]+'</span>'+icon('down');
 const scroll=lastAlbum===album&&oldView===view?strip.scrollLeft:0,top=strip.scrollTop;
 if(strip.contains($('empty')))$('viewport').append($('empty'));
 const changed=lastTile!==current?.id||lastAlbum!==album||oldView!==view;
 strip.replaceChildren();
 if(!all.length&&view==='all')strip.append($('empty'));
 for(const p of all){
  const btn=document.createElement('button'),n=items().indexOf(p)+1;
  btn.className='tile'+(p===current?' chosen':'')+(p.mark===-1?' omit':'');
  btn.setAttribute('aria-label',p.title+'，'+p.rating+' 星'+(p.mark===1?'，入选':p.mark===-1?'，淘汰':''));
  btn.setAttribute('aria-current',current===p);
  const markIcon=p.mark===1?'flag':'x';
  btn.innerHTML='<img alt="" draggable="false">'+(p.mark?'<span class="marker '+(p.mark===1?'filled':'')+'">'+icon(markIcon)+'</span>':'')+
   '<span class="num">'+(view==='all'?esc(p.title):pad(n))+'</span>'+(p.rating?'<span class="score filled">'+icon('star')+p.rating+'</span>':'');
  const thumb=btn.firstElementChild;
  if(p.thumb)thumb.src=view==='all'&&album==='demo'?p.src:p.thumb;
  else prepare(p).then(()=>thumb.src=view==='all'&&album==='demo'?p.src:p.thumb).catch(()=>{thumb.alt='读取失败'});
  btn.onclick=()=>{if(view==='all')view='single';select(p)};
  strip.append(btn);
 }
 strip.scrollLeft=scroll;strip.scrollTop=top;
 if(view!=='all'&&(changed||order!=='index'))revealTile();
 lastAlbum=album;oldView=view;lastTile=current?.id;
}
function revealTile(){
 const strip=$('strip'),el=strip.querySelector('.chosen');if(!el)return;
 const box=el.getBoundingClientRect(),parent=strip.getBoundingClientRect();
 if(box.x<parent.x||box.right>parent.right)strip.scrollLeft+=box.x-parent.x-(parent.width-box.width)/2;
}
function select(p){
 if(view==='compare'&&p===fixed)fixed=current;
 current=p;resetZoom();persist();render();
}
function step(d){
 const all=list();if(!all.length)return;
 select(all[(all.indexOf(current)+d+all.length)%all.length]);
}
function changeView(v){
 if(v==='compare'&&list().length<2){notify('对比需要至少两张照片');return}
 if(v===view)return;
 if(v==='compare'){const all=list();fixed=all[(all.indexOf(current)+1)%all.length];$('wipe').value=50}
 else fixed=null;
 view=v;setSampling(false);resetZoom();render();
}
$$('nav button').forEach(b=>b.onclick=()=>changeView(b.dataset.view));
function switchAlbum(to){
 filter='all';album=to;order='index';fixed=null;view='single';
 current=items().find(p=>p.id===stored[album])||items()[0]||null;
 resetZoom();setSampling(false);persist();render();
}
function updatePanel(p){
 clearTimeout(noteTimer);$('save').textContent='';
 $('title').textContent=p?.title||'暂无照片';
 $('file').textContent='';$('memo').value=p?.note||'';
 press('pick',p?.mark===1);press('reject',p?.mark===-1);
 displayStars(p?.rating||0);
 for(const b of $$('#info button,#info textarea,.tools button'))b.disabled=!p;
 if(!p){
  $('swatches').replaceChildren();$('hist').width=$('hist').width;
 }else{
  $('file').innerHTML='<span>'+esc(p.name)+'</span><i></i>'+(p.w?p.w+' × '+p.h:'读取中');
  if(p.palette){
   drawHist();$('swatches').replaceChildren();
   for(const c of p.palette){
    const b=document.createElement('button');b.style.background=c;b.dataset.tip=c;b.setAttribute('aria-label','复制 '+c);
    b.onclick=()=>copyText(c,'已复制 '+c);$('swatches').append(b);
   }
  }
 }
}
function geometry(){
 if(!current?.w||view==='all'||!$('viewport').clientWidth)return;
 const el=$('viewport');
 const both=view==='compare'&&fixed?.w;
 const split=both&&(compareLayout==='side'||(compareLayout==='auto'&&Math.abs(Math.log(current.w/current.h*fixed.h/fixed.w))>.14));
 stage.classList.toggle('side',!!split);
 for(const id of ['wipe','divider'])show(id,both&&!split);
 show('layout',!!both);show('grid',!split);
 $('guides').hidden=!!split;
 $('layout').innerHTML=icon(split?'compare':'tiles');
 const ratio=split?el.clientWidth/Math.max(1,el.clientHeight):both?Math.max(current.w/current.h,fixed.w/fixed.h):current.w/current.h;
 const w=Math.min(el.clientWidth,el.clientHeight*ratio),h=w/ratio;
 stage.style.width=w+'px';stage.style.height=h+'px';
 stage.style.setProperty('--matte',Math.max(0,(h-w/2.39)/2)+'px');
 moveImage();
}
function moveImage(){
 const mx=stage.clientWidth*(zoom-1)/2,my=stage.clientHeight*(zoom-1)/2;
 dx=Math.max(-mx,Math.min(mx,dx));dy=Math.max(-my,Math.min(my,dy));
 stage.style.setProperty('--move','translate('+dx+'px,'+dy+'px) scale('+zoom+')');
 stage.classList.toggle('zoom',zoom>1);
 $('fit').textContent=zoom===1?'适应':Math.round(zoom*100)+'%';
 $('zoomOut').disabled=!current||zoom<=1;$('zoomIn').disabled=!current||zoom>=6;
}
function resetZoom(){zoom=1;dx=dy=0;moveImage()}
function scaleBy(factor,x=0,y=0){
 if(!current)return;
 const before=zoom;zoom=Math.min(6,Math.max(1,zoom*factor));if(zoom<1.01)zoom=1;
 dx=x-(x-dx)*zoom/before;dy=y-(y-dy)*zoom/before;moveImage();
}
function updateWipe(){stage.style.setProperty('--cut',$('wipe').value+'%')}
$('wipe').oninput=updateWipe;
function setGrid(v){lines=v;$('guides').dataset.lines=v;press('grid',v!=='off')}
function setSampling(v){sampling=v;stage.classList.toggle('sampling',v);show('loupe',false);press('dropper',v)}
function immersive(on){
 if(on&&(!current||view==='all'))return;
 document.body.classList.toggle('immersive',on);show('leave',on);geometry();
}
function focusToggle(){immersive(!document.body.classList.contains('immersive'))}
function emptyView(){
 const has=!!items().length,el=$('empty');
 el.querySelector('strong').textContent=has?'这里还没有照片':'导入第一组照片';
 el.querySelector('p').textContent=has?'换个筛选条件，或回到全部照片。':'拖放照片到这里，或从设备中选择。';
 el.querySelector('button').textContent=has?'查看全部':'选择照片';
 el.querySelector('button').onclick=()=>has?switchAlbum(album):$('picker').click();
 if(view!=='all')$('viewport').append(el);
}
async function render(){
 const seq=++serial,p=current;
 if(view==='compare'&&list().length<2)view='single';
 const comparing=view==='compare';
 if(comparing&&(fixed===p||!list().includes(fixed)))fixed=list().find(x=>x!==p);
 if(!comparing)fixed=null;
 if(comparing||!p)setSampling(false);
 if(!p)immersive(false);
 document.body.classList.toggle('overview',view==='all');
 for(const b of $$('nav button'))b.setAttribute('aria-current',b.dataset.view===view);
 $('album').innerHTML=albumName()+icon('down');
 $('album').setAttribute('aria-label',albumName()+(album==='demo'?' · AI 示例影像':' · 仅保存在此浏览器'));
 document.title=albumName()+' · SPAN';
 show('empty',!p);show('surface',!!p);if(!p)emptyView();
 show('over',!!p);for(const id of ['under','divider','wipe','swap','tagA','tagB'])show(id,comparing);
 show('dropper',!comparing);stage.classList.toggle('compare',comparing);updateWipe();
 $('channel').innerHTML=channels[channel]+icon('down');
 $('export').disabled=!items().length;
 renderFilm();counter();
 if(view==='all')return;
 if(!p){show('layout',false);show('grid',true);updatePanel(null);return}
 if(!p.hist)stage.classList.add('loading');
 try{
  await Promise.all([prepare(p),prepare(fixed)]);
  if(seq!==serial)return;
  if(comparing){
   back.src=fixed.src;back.alt=fixed.title;
   $('tagA').textContent='A · '+p.title;$('tagB').textContent='B · '+fixed.title;
  }else back.removeAttribute('src');
  if(image.getAttribute('src')!==p.src)image.src=p.src;
  image.alt=p.title;
  geometry();updatePanel(p);counter();moveImage();
  await image.decode();
  if(seq===serial)stage.classList.remove('loading');
 }catch(err){if(seq===serial){console.error(err);notify('无法显示这张照片')}}
}
new ResizeObserver(geometry).observe($('viewport'));
new ResizeObserver(drawHist).observe($('hist'));
