const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const inline=['mist','blue','light'].map(name=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets',name+'.png')).toString('base64'));
const css=['theme','adapt'].map(name=>read('src/'+name+'.css')).join('\n');
const app=['icons','model','view','actions','output'].map(name=>read('src/'+name+'.js')).join('\n');
new Function(app);
const html=read('src/page.html').replace('/*STYLE*/',()=>css).replace('/*DATA*/',()=>JSON.stringify(inline)).replace('/*APP*/',()=>app);
const out=path.join(__dirname,'index.html');
if(fs.existsSync(out)){
 const folder=path.join(process.env.TEMP||__dirname,'span-backups');
 fs.mkdirSync(folder,{recursive:true});
 fs.copyFileSync(out,path.join(folder,'index-'+Date.now()+'.html'),fs.constants.COPYFILE_EXCL);
}
fs.writeFileSync(out,html,'utf8');
if(read('index.html')!==html||html.includes('/*APP*/'))throw Error('输出校验失败');
console.log('SPAN',fs.statSync(out).size,'bytes');
