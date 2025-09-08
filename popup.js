const dyslexicEl = document.getElementById('dyslexic');
const contrastEl = document.getElementById('contrast');
const colorblindEl = document.getElementById('colorblind');
const colorblindType = document.getElementById('colorblindType');
const readerBtn = document.getElementById('reader');
const ttsBtn = document.getElementById('tts');
const stopTtsBtn = document.getElementById('stopTts');
const ttsRate = document.getElementById('ttsRate');
const zoomSlider = document.getElementById('zoomSlider');
const zoomIn = document.getElementById('zoomIn');
const zoomOut = document.getElementById('zoomOut');
const applyAllEl = document.getElementById('applyAll');

async function applyToggle(action, fileList=[]){
  await chrome.runtime.sendMessage({ action });
}

// initialize button states from storage for current origin
async function initState(){
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.url) return;
  const origin = new URL(tab.url).origin;
  // load prefs and global feature
  chrome.storage.sync.get(['prefs','globalPrefs'], (res)=>{
    const p = res.prefs && res.prefs[origin] ? res.prefs[origin] : {};
    const g = res.globalPrefs || {};
    // if applyAll (global) exists, prefer it
    const effective = Object.keys(g).length ? g : p;
    dyslexicEl.classList.toggle('active', !!effective.dyslexic);
    contrastEl.classList.toggle('active', !!effective.highContrast);
    colorblindEl.classList.toggle('active', !!effective.colorblind);
    applyAllEl.classList.toggle('active', !!Object.keys(g).length);

    // Load colorblind type preference
    chrome.storage.sync.get(['colorblindType'], (res) => {
      colorblindType.value = res.colorblindType || 'enhance';
    });

    // Get current zoom level and set slider
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        return parseFloat(document.documentElement.style.getPropertyValue('--acc-ext-zoom') || 1);
      }
    }).then(results => {
      if (results && results[0] && results[0].result !== undefined) {
        zoomSlider.value = results[0].result;
      }
    }).catch(() => {
      zoomSlider.value = 1;
    });

    // Apply preferences to the current tab
    applyPrefsToTab(tab.id, effective);
  });
}

// toggle handlers
dyslexicEl.addEventListener('click', () => {
  dyslexicEl.classList.toggle('active');
  onToggleChange('dyslexic');
});
contrastEl.addEventListener('click', () => {
  contrastEl.classList.toggle('active');
  onToggleChange('highContrast');
});
colorblindEl.addEventListener('click', async () => {
  colorblindEl.classList.toggle('active');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (val, type) => {
      // Remove all colorblind classes first
      document.documentElement.classList.remove('acc-ext-colorblind', 'acc-ext-colorblind-protanopia', 'acc-ext-colorblind-deuteranopia', 'acc-ext-colorblind-tritanopia');
      
      if(val) {
        // Add the appropriate colorblind class based on type
        const baseClass = 'acc-ext-colorblind';
        if(type === 'protanopia') {
          document.documentElement.classList.add('acc-ext-colorblind-protanopia');
        } else if(type === 'deuteranopia') {
          document.documentElement.classList.add('acc-ext-colorblind-deuteranopia');
        } else if(type === 'tritanopia') {
          document.documentElement.classList.add('acc-ext-colorblind-tritanopia');
        } else {
          // Default to general enhancement
          document.documentElement.classList.add(baseClass);
        }
      }
    },
    args: [colorblindEl.classList.contains('active'), colorblindType.value]
  });
  // persist
  await persistPrefKey('colorblind', colorblindEl.classList.contains('active'));
  await persistPrefKey('colorblindType', colorblindType.value);
});

colorblindType.addEventListener('change', async () => {
  if(!colorblindEl.classList.contains('active')) return; // Only apply if colorblind is active
  
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;
  
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (type) => {
      // Remove all colorblind classes first
      document.documentElement.classList.remove('acc-ext-colorblind', 'acc-ext-colorblind-protanopia', 'acc-ext-colorblind-deuteranopia', 'acc-ext-colorblind-tritanopia');
      
      // Add the appropriate colorblind class based on type
      if(type === 'protanopia') {
        document.documentElement.classList.add('acc-ext-colorblind-protanopia');
      } else if(type === 'deuteranopia') {
        document.documentElement.classList.add('acc-ext-colorblind-deuteranopia');
      } else if(type === 'tritanopia') {
        document.documentElement.classList.add('acc-ext-colorblind-tritanopia');
      } else {
        // Default to general enhancement
        document.documentElement.classList.add('acc-ext-colorblind');
      }
    },
    args: [colorblindType.value]
  });
  
  // persist the type change
  await persistPrefKey('colorblindType', colorblindType.value);
});

readerBtn.addEventListener('click', async ()=>{
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;

  // Ensure content script is injected
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/applyPrefs.js'] }).catch(()=>{});

  const response = await chrome.tabs.sendMessage(tab.id, { action: 'getContent' });
  
  // Store content in local storage instead of blob URL
  const contentId = 'reader_content_' + Date.now();
  await chrome.storage.local.set({ [contentId]: response.content });
  
  chrome.tabs.create({ url: chrome.runtime.getURL('reader.html') + `?contentId=${contentId}` });
});

applyAllEl.addEventListener('click', ()=>{
  applyAllEl.classList.toggle('active');
  // toggle applying global prefs
  // when active, save current UI as globalPrefs; when inactive, remove globalPrefs
  (async ()=>{
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if(!tab || !tab.url) return;
    const origin = new URL(tab.url).origin;
    const curPrefs = {};
    curPrefs.dyslexic = dyslexicEl.classList.contains('active');
    curPrefs.highContrast = contrastEl.classList.contains('active');
    curPrefs.colorblind = colorblindEl.classList.contains('active');
    if(applyAllEl.classList.contains('active')){
      chrome.storage.sync.set({ globalPrefs: curPrefs });
    }else{
      chrome.storage.sync.remove(['globalPrefs']);
    }
    // apply to current tab
    await applyPrefsToTab(tab.id, curPrefs);
  })();
});

async function onToggleChange(key){
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;
  const origin = new URL(tab.url).origin;
  const prefs = {};
  prefs.dyslexic = dyslexicEl.classList.contains('active');
  prefs.highContrast = contrastEl.classList.contains('active');
  prefs.colorblind = colorblindEl.classList.contains('active');

  // persist per-origin or global
  const g = await new Promise(r=>chrome.storage.sync.get(['globalPrefs'], r));
  if(g && g.globalPrefs){
    // global takes precedence, update global
    chrome.storage.sync.set({ globalPrefs: prefs });
  }else{
    chrome.storage.sync.get(['prefs'], (res)=>{
      const all = res.prefs || {};
      all[origin] = prefs;
      chrome.storage.sync.set({ prefs: all });
    });
  }

  // apply immediately
  await applyPrefsToTab(tab.id, prefs);
}

function persistPrefKey(key, value){
  return new Promise((res)=>{
    chrome.storage.sync.get(['prefs','globalPrefs'], (r)=>{
      if(r.globalPrefs){
        const g = r.globalPrefs; g[key] = value; chrome.storage.sync.set({ globalPrefs: g }, res);
      }else{
        const origin = new URL(window.location.href).origin; // fallback
        chrome.tabs.query({ active: true, currentWindow: true }).then(tabs=>{
          const tab = tabs[0];
          const origin = tab && tab.url ? new URL(tab.url).origin : 'global';
          const all = r.prefs || {};
          all[origin] = all[origin] || {};
          all[origin][key] = value;
          chrome.storage.sync.set({ prefs: all }, res);
        });
      }
    });
  });
}

async function applyPrefsToTab(tabId, prefs){
  try{
    // ensure styles and filters present
    await chrome.scripting.insertCSS({ target: { tabId }, files: ['content-scripts/accessibility.css'] });
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content-scripts/injectStyles.js'] });
    // apply classes
    await chrome.scripting.executeScript({ target: { tabId }, func: (p, colorblindType)=>{
      if(p.dyslexic) document.documentElement.classList.add('acc-ext-dyslexic'); else document.documentElement.classList.remove('acc-ext-dyslexic');
      if(p.highContrast) document.documentElement.classList.add('acc-ext-high-contrast'); else document.documentElement.classList.remove('acc-ext-high-contrast');
      
      // Handle colorblind with type
      document.documentElement.classList.remove('acc-ext-colorblind', 'acc-ext-colorblind-protanopia', 'acc-ext-colorblind-deuteranopia', 'acc-ext-colorblind-tritanopia');
      if(p.colorblind) {
        if(colorblindType === 'protanopia') {
          document.documentElement.classList.add('acc-ext-colorblind-protanopia');
        } else if(colorblindType === 'deuteranopia') {
          document.documentElement.classList.add('acc-ext-colorblind-deuteranopia');
        } else if(colorblindType === 'tritanopia') {
          document.documentElement.classList.add('acc-ext-colorblind-tritanopia');
        } else {
          document.documentElement.classList.add('acc-ext-colorblind');
        }
      }
    }, args: [prefs, colorblindType.value] });
  }catch(e){}
}

readerBtn.addEventListener('click', async ()=>{
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;

  const response = await chrome.tabs.sendMessage(tab.id, { action: 'getContent' });
  const blob = new Blob([response.content], { type: 'text/html' });
  const url = URL.createObjectURL(blob);

  chrome.tabs.create({ url: chrome.runtime.getURL('reader.html') + `?content=${encodeURIComponent(url)}` });
});

ttsBtn.addEventListener('click', async ()=>{
  const rate = parseFloat(ttsRate.value) || 1.0;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(!tab || !tab.id) return;
  await chrome.scripting.executeScript({ target:{ tabId: tab.id }, files: ['content-scripts/tts.js'] });
  chrome.tabs.sendMessage(tab.id, { action: 'speakSelection', rate });
});

stopTtsBtn.addEventListener('click', ()=>{
  chrome.tabs.query({ active: true, currentWindow: true }).then(tabs=>{
    const tab = tabs[0];
    if(!tab) return;
    chrome.scripting.executeScript({ target:{tabId:tab.id}, func:()=>speechSynthesis.cancel() }).catch(()=>{});
  });
});

zoomSlider.addEventListener('input', ()=>{
  const zoomValue = parseFloat(zoomSlider.value);
  chrome.tabs.query({ active: true, currentWindow: true }).then(tabs=>{
    const tab = tabs[0];
    if(!tab) return;
    chrome.scripting.executeScript({ target:{tabId:tab.id}, func:(zoom)=>{
      document.documentElement.style.setProperty('--acc-ext-zoom', zoom);
      document.documentElement.style.transform = `scale(${zoom})`;
      document.documentElement.style.transformOrigin = '0 0';
    }, args: [zoomValue] }).catch(()=>{});
  });
});

zoomIn.addEventListener('click', ()=>{
  const currentValue = parseFloat(zoomSlider.value);
  const newValue = Math.min(2, currentValue + 0.1);
  zoomSlider.value = newValue;
  zoomSlider.dispatchEvent(new Event('input'));
});

zoomOut.addEventListener('click', ()=>{
  const currentValue = parseFloat(zoomSlider.value);
  const newValue = Math.max(0.6, currentValue - 0.1);
  zoomSlider.value = newValue;
  zoomSlider.dispatchEvent(new Event('input'));
});

// ensure applyPrefs runs when popup opens
(async ()=>{
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if(tab && tab.id){
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/applyPrefs.js','content-scripts/injectStyles.js','content-scripts/selectionSaver.js'] }).catch(()=>{});
  }
  initState();
})();
