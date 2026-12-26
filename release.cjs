// Generate all three public artifacts from exactly one revision.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compactFile,compactHtml}=require('./compact.cjs');
const types=['index.html','practice.html','style.css','app.js','practice.js','catalog.js','wordmeta.js','manifest.webmanifest','sw.js','icon-192.png','icon-512.png'];
function build(sha,get){
  const files={},bank={};
  for(const name of types){
    const body=get(name);
    assert(body.trim()&&!body.includes('\0')&&!/-----BEGIN .*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30}|github_pat_|AKIA[A-Z0-9]{16}/.test(body));
    const group=['catalog.js','wordmeta.js'].includes(name)?bank:files;
    group[name]=compactFile(name,body);
  }
  const raw=require('./pages.cjs')(get('catalog.js')),pages={};
  for(const [key,value] of Object.entries(raw))pages[key]=compactHtml(value);
  const parts={'bundle.json':{sha,format:2,files},'bank.json':{sha,files:bank},'lessons.json':{sha,pages}};
  for(const [key,part] of Object.entries(parts)){
    const text=JSON.stringify(part),bytes=Buffer.byteLength(text);
    assert(text.length<800000&&bytes<1000000,key+' too large');
    process.stderr.write(key+' '+bytes+' bytes\n');
  }
  return parts;
}
if(require.main===module){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4*1024*1024});
  const sha=git('rev-parse','HEAD').trim();
  const parts=build(sha,name=>{
    assert.match(git('ls-tree',sha,'--',name),/^100644 blob /);
    const bytes=execFileSync('git',['show',sha+':'+name],{maxBuffer:4*1024*1024});
    return bytes.toString(name.endsWith('.png')?'base64':'utf8');
  });
  if(process.argv[2]==='--split'){
    const dir=process.argv[3]||'dist';
    fs.mkdirSync(dir,{recursive:true});
    for(const [name,payload] of Object.entries(parts))fs.writeFileSync(path.join(dir,name),JSON.stringify(payload));
  }else process.stdout.write(JSON.stringify(parts['bundle.json']));
}
module.exports={build,types};
