
if(window.Capacitor?.getPlatform?.()==='android'&&window.Capacitor.Plugins?.StudyVoice){
  const plugin=window.Capacitor.Plugins.StudyVoice;
  const speech={
    cancel(){plugin.stop().catch(()=>{});},
    speak(u){plugin.speak({text:u.text,rate:u.rate}).then(()=>u.onend?.(),()=>u.onerror?.({error:'unavailable'}));}
  };
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{constructor(text){this.text=text;}}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:speech});
}
