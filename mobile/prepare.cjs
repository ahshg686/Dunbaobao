const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
fs.mkdirSync('www',{recursive:true});
for(const f of ['catalog.js','wordmeta.js','style.css','icon-192.png','icon-512.png']){
  fs.copyFileSync(path.join('..',f),path.join('www',f));
}
const html=fs.readFileSync('../practice.html','utf8')
  .replace(/<link rel="manifest"[^>]+>/,'')
  .replace('href="index.html"','href="#after"')
  .replace('<script src="practice.js">','<script src="start.js"></script><script src="practice.js">');
fs.writeFileSync('www/index.html',html);
fs.writeFileSync('www/start.js',"window.bundledStudy=true;if(!location.hash)history.replaceState(null,'','#after');");
fs.writeFileSync('www/practice.js',fs.readFileSync('../practice.js','utf8')
  .replaceAll('index.html#today','#after').replaceAll('index.html#growth','#journal'));

// Apply only to the generated Android project after cap add.
const main='android/app/src/main';
if(fs.existsSync(main)){
  const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
  const pkg=main+'/java/com/dunbaobao/study/';
  fs.copyFileSync('StudyVoice.java',pkg+'StudyVoice.java');
  edit(pkg+'MainActivity.java',s=>s.includes('registerPlugin(StudyVoice.class)')?s:
    s.replace('super.onCreate(savedInstanceState);','registerPlugin(StudyVoice.class);\n        super.onCreate(savedInstanceState);'));
  fs.copyFileSync('StudyExport.java',pkg+'StudyExport.java');
  edit(pkg+'MainActivity.java',s=>s.includes('registerPlugin(StudyExport.class)')?s:
    s.replace('super.onCreate(savedInstanceState);','registerPlugin(StudyExport.class);\n        super.onCreate(savedInstanceState);'));
  fs.mkdirSync(main+'/res/drawable-nodpi',{recursive:true});
  fs.copyFileSync('www/icon-192.png',main+'/res/drawable-nodpi/study_icon.png');
  edit(main+'/AndroidManifest.xml',s=>{
    s=s.replace('android:allowBackup="true"','android:allowBackup="false"')
      .replace(/@mipmap\/ic_launcher(_round)?/g,'@drawable/study_icon');
    return s.includes('android.intent.action.TTS_SERVICE')?s:
      s.replace('<application','<queries><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>\n    <application');
  });
  edit(main+'/res/values/styles.xml',s=>s.replace('@drawable/splash','@drawable/study_icon'));
}
fs.appendFileSync('www/start.js',fs.readFileSync('voice.js','utf8'));

if(fs.existsSync('android/app/build.gradle')){
  const file='android/app/build.gradle';
  fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/versionCode (?:1|2|3|4|5)\b/,'versionCode 5').replace(/versionName "1\.[0123]"/,'versionName "1.3.1"'));
}

const iosIcons='ios/App/App/Assets.xcassets/AppIcon.appiconset';
if(fs.existsSync(iosIcons)){
  fs.copyFileSync('icon-1024.png',iosIcons+'/AppIcon-512@2x.png');
}
