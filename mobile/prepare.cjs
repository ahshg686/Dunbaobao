const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
fs.mkdirSync('www',{recursive:true});
for(const f of ['catalog.js','wordmeta.js','style.css','icon-192.png','icon-512.png']){
  fs.copyFileSync(path.join('..',f),path.join('www',f));
}
const html=fs.readFileSync('../practice.html','utf8')
  .replace(/<link rel="manifest"[^>]+>/,'')
  .replace('href="index.html"','href="#hub"')
  .replace('<script src="practice.js">','<script src="start.js"></script><script src="practice.js">');
fs.writeFileSync('www/index.html',html);
fs.writeFileSync('www/start.js',"window.bundledStudy=true;if(!location.hash)history.replaceState(null,'','#hub');");
fs.writeFileSync('www/practice.js',fs.readFileSync('../practice.js','utf8')
  .replaceAll('index.html#today','#hub').replaceAll('index.html#growth','#journal'));
