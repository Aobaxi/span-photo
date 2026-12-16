function download(blob,name){
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function csv(rows){
 const cell=x=>{const s=String(x);return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'};
 const data=[['文件名','标题','星级','标记','宽','高','六色色板','笔记','来源'],...rows.map(p=>[p.name,p.title,p.rating,({1:'入选',0:'未标记','-1':'淘汰'})[p.mark],p.w,p.h,p.palette.join(' '),p.note,album==='demo'?'AI 示例':'本地照片'])];
 return new Blob(['\uFEFF',data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
}
async function printSheet(rows){
 const cols=rows.length===1?1:rows.length===2||rows.length===4?2:3;
 const w=2100,pad=84,gap=32,tw=Math.floor((w-2*pad-(cols-1)*gap)/cols),th=Math.round(tw*9/16),lh=th+121;
 const c=canvas(w,218+Math.ceil(rows.length/cols)*lh+60);
 const ctx=c.getContext('2d');ctx.fillStyle='#151619';ctx.fillRect(0,0,w,c.height);
 ctx.fillStyle='#ffab73';ctx.font='bold 54px Arial';ctx.fillText('SPAN',pad,115);
 ctx.fillStyle='#fafafa';ctx.font='500 40px Microsoft YaHei, sans-serif';ctx.fillText(albumName(),pad+211,113);
 ctx.fillStyle='#c0c0c0';ctx.textAlign='right';ctx.font='27px Consolas, monospace';
 ctx.fillText((album==='demo'?'AI STUDIES':'CONTACT SHEET')+'    /    '+String(rows.length).padStart(2,'0'),w-pad,112);
 ctx.textAlign='left';ctx.fillStyle='#454545';ctx.fillRect(pad,157,w-2*pad,2);
 for(const [i,p] of rows.entries()){
  const img=await imageFrom(p.src),x=pad+(i%cols)*(tw+gap),y=204+Math.floor(i/cols)*lh;
  const scale=Math.min(tw/img.width,th/img.height),dw=img.width*scale,dh=img.height*scale;
  ctx.fillStyle='#0d0e10';ctx.fillRect(x,y,tw,th);
  ctx.drawImage(img,x+(tw-dw)/2,y+(th-dh)/2,dw,dh);
  ctx.fillStyle='#f5f5f4';ctx.font='500 27px Microsoft YaHei, sans-serif';ctx.fillText(p.title,x,y+th+42,tw-179);
  ctx.font='22px Consolas, monospace';ctx.fillStyle='#a8a9ad';ctx.fillText(p.name,x,y+th+78,tw-175);
  ctx.fillStyle='#ffac71';ctx.textAlign='right';ctx.font='24px Arial';ctx.fillText('★'.repeat(p.rating),x+tw,y+th+41);ctx.textAlign='left';
  p.palette.forEach((color,k)=>{ctx.fillStyle=color;ctx.fillRect(x+tw-144+24*k,y+th+61,24,18)});
 }
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('导出失败')),'image/jpeg',.95));
}
click('export',()=>{
 const ranges=[['pick','已入选',list('pick')],['filter','当前筛选',list()],['all','全部照片',list('all')],['one','当前照片',current?[current]:[]]].filter(x=>x[2].length);
 modal('导出选片','<label>范围<select id="range">'+ranges.map(([k,label,set])=>'<option value="'+k+'">'+label+' · '+set.length+' 张</option>').join('')+'</select></label><label>格式<select id="format"><option value="jpg">选片小样 · JPG</option><option value="csv">评分和笔记 · CSV</option></select></label><p id="explain"></p><button id="saveFile" class="primary">导出</button>');
 const photos=()=>ranges.find(x=>x[0]===$('range').value)[2];
 function hint(){
  const jpeg=$('format').value==='jpg',over=photos().length>60&&jpeg;
  $('explain').textContent=jpeg?(over?'单张小样最多排 60 张，请缩小范围或导出 CSV。':'按当前排序排成一张图片，保留完整构图、标题、星级和色板。'):'包含原文件名、星级、入选状态、尺寸、色值与选片笔记。';
  $('saveFile').disabled=over;
 }
 $('range').onchange=$('format').onchange=hint;hint();
 click('saveFile',async()=>{
  const btn=$('saveFile'),set=photos(),ext=$('format').value;
  try{
   btn.disabled=true;btn.textContent='正在生成…';
   await Promise.all(set.map(prepare));const blob=ext==='jpg'?await printSheet(set):csv(set);
   download(blob,'SPAN-'+albumName()+'-'+set.length+'.'+ext);$('dialog').close();notify('已生成 '+set.length+' 张照片的选片结果');
  }catch{btn.disabled=false;btn.textContent='重新导出';$('explain').textContent='无法生成文件，请尝试减小数量。'}
 });
});
(async()=>{await restore();await render()})();
