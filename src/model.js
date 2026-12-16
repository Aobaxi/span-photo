const sheets=JSON.parse($('sheets').textContent);
const examples=[
 ['雾过海峡',0,0,4,1,'远处的桥塔快藏进雾里了，近处还能看见一盏盏车灯。留作开场。'],
 ['潮声渐远',1,0,3,0,'船再往右一点，桥墩之间就有了呼吸感。'],
 ['弦与面',2,0,0,0,''],
 ['末班车',2,1,5,1,'桥上和水里，各有一班车。'],
 ['雨夜回程',1,1,3,0,''],
 ['桥下四点半',2,2,4,1,'人走进那道光，桥的尺度才显出来。'],
 ['白线以南',1,2,0,0,''],
 ['山谷来信',2,3,2,0,''],
 ['云上灯火',1,3,0,0,'']
];
const modelKey='span.v1';
let persistent=true,stored={};
try{stored=JSON.parse(localStorage.getItem(modelKey)||'{}')||{}}catch{persistent=false}
const makeItem=(obj)=>Object.assign({rating:0,mark:0,note:''},obj,stored.edits?.[obj.id]);
const demo=examples.map(([title,sheet,part,rating,mark,note],i)=>makeItem({id:'s'+i,title,name:'SPAN_0'+pad(i+1)+'.PNG',sheet,part,rating,mark,note}));
const local=[];
let album='demo',view='single',filter='all',order='index',current=demo.find(x=>x.id===stored.demo)||demo[0],fixed=null,lines='off',channel='rgb',sampling=false,zoom=1,dx=0,dy=0;
let serial=0,db;
const items=()=>album==='demo'?demo:local;
const albumName=()=>album==='demo'?'山海之间':'本地照片';
const filters={all:'全部',pick:'入选',none:'未标记',reject:'淘汰'};
const orders={index:'原始顺序',rating:'星级优先',name:'文件名'};
const channels={rgb:'RGB',lum:'亮度',r:'红色',g:'绿色',b:'蓝色'};
const gridNames={off:'关闭',third:'三分法',center:'中心线',wide:'电影画幅 2.39∶1'};
function list(f=filter){
 const out=items().filter(p=>f==='all'||p.mark===({pick:1,none:0,reject:-1})[f]);
 if(order==='rating')out.sort((a,b)=>b.rating-a.rating);
 if(order==='name')out.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}));
 return out;
}
function persist(){
 const edits={};
 for(const p of [...demo,...local]){
  const {title,note,rating,mark}=p;
  edits[p.id]={title,note,rating,mark};
 }
 if(current)stored[album]=current.id;
 Object.assign(stored,{edits,album});
 try{localStorage.setItem(modelKey,JSON.stringify(stored));persistent=true}catch{persistent=false}
 return persistent;
}
function openStore(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('span-gallery-v1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'});
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{db=req.result;resolve()};
 });
}
function transaction(action){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos','readwrite'),store=tx.objectStore('photos');
  const result=action(store);
  tx.oncomplete=()=>resolve(result?.result);
  tx.onabort=()=>reject(tx.error);
 });
}
function fromFile(row){return makeItem({id:row.id,name:row.name,title:row.name.replace(/\.[^.]+$/,''),src:URL.createObjectURL(row.file),type:row.file.type})}
async function restore(){
 try{
  await openStore();
  const photos=await transaction(s=>s.getAll());
  local.push(...photos.map(fromFile));
  if(stored.album==='local'&&local.length&&serial===0){
   album='local';current=local.find(x=>x.id===stored.local)||local[0];
  }
 }catch{db=null}
}
const decoded=[];
function imageFrom(src){
 const img=new Image();
 img.src=src;
 return img.decode().then(()=>img);
}
const luma=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
// Quantize tones, then cluster in RGB. Use a brightest-percentile seed to keep small highlights.
function analyze(p,img){
 const c=canvas(300,Math.max(1,Math.min(500,Math.round(300*img.height/img.width))));
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(img,0,0,c.width,c.height);
 const pix=ctx.getImageData(0,0,c.width,c.height).data;
 const hist={r:new Float32Array(128),g:new Float32Array(128),b:new Float32Array(128),lum:new Float32Array(128)};
 const bins=new Map();let count=0;
 for(let i=0;i<pix.length;i+=4){
  if(pix[i+3]<32)continue;
  const r=pix[i],g=pix[i+1],b=pix[i+2];
  hist.r[r>>1]++;hist.g[g>>1]++;hist.b[b>>1]++;hist.lum[Math.round(.2126*r+.7152*g+.0722*b)>>1]++;
  const k=(r>>3)*1024+(g>>3)*32+(b>>3);
  const v=bins.get(k)||[0,0,0,0];
  v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;bins.set(k,v);count++;
 }
 const bucket=[...bins.values()].map(([r,g,b,n])=>[r/n,g/n,b/n,n]).sort((a,b)=>luma(a)-luma(b));
 if(!bucket.length)bucket.push([0,0,0,1]);
 let colors=[.03,.23,.46,.69,.88,.997].map(t=>{let n=0;return (bucket.find(a=>(n+=a[3])>=t*count)||bucket.at(-1)).slice(0,3)});
 for(let i=0;i<9;i++){
  const sums=colors.map(()=>[0,0,0,0]);
  for(const [r,g,b,n] of bucket){
   let best=Infinity,j=0;
   colors.forEach(([x,y,z],k)=>{const d=(r-x)**2+(g-y)**2+(b-z)**2;if(d<best){j=k;best=d}});
   const v=sums[j];v[0]+=n*r;v[1]+=n*g;v[2]+=n*b;v[3]+=n;
  }
  colors=sums.map(([r,g,b,n],j)=>n?[r/n,g/n,b/n]:colors[j]);
 }
 p.palette=colors.sort((a,b)=>luma(a)-luma(b)).map(hex);p.hist=hist;
 const t=canvas(392,224),tc=t.getContext('2d'),s=Math.max(392/img.width,224/img.height);
 tc.drawImage(img,(392-img.width*s)/2,(224-img.height*s)/2,img.width*s,img.height*s);
 p.thumb=t.toDataURL('image/jpeg',.9);
}
function prepare(p){
 if(!p)return;
 return p.ready??=(async()=>{
  let img;
  if(p.sheet!==undefined){
   const atlas=await(decoded[p.sheet]??=imageFrom(sheets[p.sheet]));
   if(!p.sheet){p.src=sheets[0];img=atlas}
   else{
    const tile=canvas(832,466);
    tile.getContext('2d').drawImage(atlas,p.part%2*836+2,Math.floor(p.part/2)*470+2,832,466,0,0,832,466);
    p.src=tile.toDataURL('image/png');img=await imageFrom(p.src);
   }
  }else img=await imageFrom(p.src);
  p.w=img.naturalWidth;p.h=img.naturalHeight;
  if(!p.w||!p.h)throw Error('读取失败');
  analyze(p,img);
  return p;
 })();
}
function drawHist(){
 if(!current?.hist||view==='all')return;
 const c=$('hist'),W=c.clientWidth,H=c.clientHeight,dpr=Math.max(1,window.devicePixelRatio||1);
 if(!W||!H)return;
 c.width=W*dpr;c.height=H*dpr;
 const ctx=c.getContext('2d');ctx.scale(dpr,dpr);
 const dark=document.documentElement.dataset.theme==='dark';
 const colors={r:dark?'#ff6d63':'#cc3429',g:dark?'#7fce9d':'#148141',b:dark?'#76a8ff':'#3174c7',lum:dark?'#dadada':'#353539'};
 const keys=channel==='rgb'?['b','g','r']:[channel];
 const data=keys.map(k=>current.hist[k].map((v,i,a)=>Math.sqrt((a[i-1]??v)*.18+v*.64+(a[i+1]??v)*.18)));
 const max=Math.max(1,...data.map(a=>Math.max(...a)));
 ctx.strokeStyle=dark?'#ffffff20':'#00000020';ctx.lineWidth=.7;ctx.setLineDash([2,3]);ctx.beginPath();
 for(let i=1;i<=3;i++){ctx.moveTo(i*W/4,0);ctx.lineTo(i*W/4,H);ctx.moveTo(0,H*i/4);ctx.lineTo(W,H*i/4)}
 ctx.stroke();ctx.setLineDash([]);ctx.globalCompositeOperation=dark?'screen':'multiply';
 data.forEach((a,j)=>{
  ctx.beginPath();ctx.moveTo(0,H);
  for(let i=0;i<a.length;i++)ctx.lineTo(i*W/127,H-(H-3)*a[i]/max);
  ctx.lineTo(W,H);ctx.closePath();
  ctx.fillStyle=colors[keys[j]]+'80';ctx.fill();
  ctx.lineWidth=1.2;ctx.strokeStyle=colors[keys[j]];ctx.stroke();
 });
}
