// Apply saved prefs for this origin
(function(){
  const origin = location.origin;
  try{
    chrome.storage.sync.get(['prefs','autoApply','globalPrefs'], (res)=>{
      const prefs = res.prefs || {};
      const global = res.globalPrefs || {};
      const shouldAuto = !!res.autoApply || Object.keys(global).length>0;
      if(!shouldAuto) return;
      const p = Object.keys(global).length ? global : (prefs[origin] || {});
      if(!p) return;
      // ensure CSS available
      const id = 'acc-ext-styles';
      if(!document.getElementById(id)){
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = chrome.runtime.getURL('content-scripts/accessibility.css');
        link.id = id;
        document.head.appendChild(link);
      }
      if(p.dyslexic) document.documentElement.classList.add('acc-ext-dyslexic'); else document.documentElement.classList.remove('acc-ext-dyslexic');
      if(p.highContrast) document.documentElement.classList.add('acc-ext-high-contrast'); else document.documentElement.classList.remove('acc-ext-high-contrast');
      if(p.colorblind) document.documentElement.classList.add('acc-ext-colorblind'); else document.documentElement.classList.remove('acc-ext-colorblind');
    });
  }catch(e){}
})();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getContent') {
    sendResponse({ content: document.documentElement.outerHTML });
  }
});
