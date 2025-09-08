// Manage per-site presets and auto-apply toggle
const autoEl = document.getElementById('autoApply');
const siteOriginEl = document.getElementById('siteOrigin');
const presetSelect = document.getElementById('presetSelect');
const saveBtn = document.getElementById('savePreset');
const savedList = document.getElementById('savedList');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
const featureOCR = document.getElementById('featureOCR');
const featureSumm = document.getElementById('featureSumm');

function renderList(prefs){
  savedList.innerHTML = '';
  for(const [origin, p] of Object.entries(prefs||{})){
    const li = document.createElement('li');
    li.textContent = origin + ' → ' + JSON.stringify(p);
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', ()=>{
      chrome.storage.sync.get(['prefs'], (res)=>{
        const prefs = res.prefs || {};
        delete prefs[origin];
        chrome.storage.sync.set({ prefs }, ()=>renderList(prefs));
      });
    });
    li.appendChild(del);
    savedList.appendChild(li);
  }
}

// init
chrome.storage.sync.get(['prefs','autoApply'], (res)=>{
  autoEl.checked = !!res.autoApply;
  renderList(res.prefs || {});
  chrome.storage.sync.get(['features'], (r)=>{
    const f = r.features || {};
    featureOCR.checked = !!f.ocr;
    featureSumm.checked = !!f.summarize;
  });
});

autoEl.addEventListener('change', ()=>{
  chrome.storage.sync.set({ autoApply: autoEl.checked });
});

saveBtn.addEventListener('click', ()=>{
  const origin = siteOriginEl.value.trim();
  if(!origin) return alert('Enter origin e.g. https://example.com');
  const preset = presetSelect.value;
  const obj = {};
  if(preset.includes('dyslexic')) obj.dyslexic = true;
  if(preset.includes('highContrast')) obj.highContrast = true;
  chrome.storage.sync.get(['prefs'], (res)=>{
    const prefs = res.prefs || {};
    prefs[origin] = obj;
    chrome.storage.sync.set({ prefs }, ()=>{
      renderList(prefs);
      siteOriginEl.value='';
    });
  });
});

featureOCR.addEventListener('change', ()=>{
  chrome.storage.sync.get(['features'], (r)=>{
    const f = r.features || {};
    f.ocr = featureOCR.checked;
    chrome.storage.sync.set({ features: f });
  });
});

featureSumm.addEventListener('change', ()=>{
  chrome.storage.sync.get(['features'], (r)=>{
    const f = r.features || {};
    f.summarize = featureSumm.checked;
    chrome.storage.sync.set({ features: f });
  });
});

exportBtn.addEventListener('click', ()=>{
  chrome.storage.sync.get(['prefs','autoApply'], (res)=>{
    const data = { prefs: res.prefs || {}, autoApply: !!res.autoApply };
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'accessible-web-prefs.json';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  });
});

importBtn.addEventListener('click', ()=>importFile.click());
importFile.addEventListener('change', (e)=>{
  const f = e.target.files && e.target.files[0];
  if(!f) return;
  const r = new FileReader();
  r.onload = ()=>{
    try{
      const data = JSON.parse(r.result);
      if(!data) throw new Error('invalid');
      const incoming = data.prefs || {};
      chrome.storage.sync.get(['prefs','autoApply'], (res)=>{
        const existing = res.prefs || {};
        // merge shallowly: incoming keys overwrite existing keys
        const merged = Object.assign({}, existing, incoming);
        const auto = (typeof data.autoApply === 'boolean') ? data.autoApply : !!res.autoApply;
        chrome.storage.sync.set({ prefs: merged, autoApply: !!auto }, ()=>{
          renderList(merged);
          autoEl.checked = !!auto;
        });
      });
    }catch(err){
      alert('Failed to import: ' + err.message);
    }
  };
  r.readAsText(f);
});
