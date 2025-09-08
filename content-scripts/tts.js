// Simple TTS content script exposing speakSelection
(function () {
  async function speakSelection(opts={rate:1.0}) {
    // prefer explicit selection
    let selection = window.getSelection().toString().trim();
    // otherwise try persisted selection
    if(!selection){
      try{
        const key = 'accExt_selection_' + location.origin;
        const res = await new Promise(r=>chrome.storage.local.get([key], r));
        selection = res && res[key] ? res[key] : '';
      }catch(e){}
    }
    // otherwise try reader content
    if(!selection){
      const reader = document.getElementById('acc-ext-reader-overlay');
      if(reader) selection = reader.innerText;
    }
    // final fallback: try main or article
    if(!selection){
      selection = document.querySelector('article')?.innerText || document.querySelector('main')?.innerText || document.body.innerText;
    }
    if(!selection) return;
    const text = selection.slice(0, 20000);
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = opts.rate || 1.0;
    utter.pitch = 1.0;
    utter.lang = document.documentElement.lang || 'en-US';
    speechSynthesis.cancel();
    speechSynthesis.speak(utter);
  }
  window.__accExtSpeakSelection = speakSelection;
  // listen for runtime messages to control TTS
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse)=>{
    if(msg && msg.action === 'speakSelection'){
      speakSelection({ rate: msg.rate || 1.0 });
      sendResponse({ok:true});
    }
  });
})();
