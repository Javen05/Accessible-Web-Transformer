// background service worker: listens for popup commands and routes to active tab
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.action) return;
  (async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return sendResponse({ error: 'no-active-tab' });
  // avoid injecting into chrome://, about:, or extension pages
  if (!tab.url || !(tab.url.startsWith('http:') || tab.url.startsWith('https:'))) return sendResponse({ error: 'not-webpage' });

    switch (msg.action) {
      case 'toggleDyslexic':
    // ensure styles are available then toggle
    await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content-scripts/accessibility.css'] });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/injectStyles.js', 'content-scripts/toggleDyslexic.js'] });
        return sendResponse({ ok: true });

      case 'toggleHighContrast':
    await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content-scripts/accessibility.css'] });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/injectStyles.js', 'content-scripts/toggleHighContrast.js', 'content-scripts/applyPrefs.js'] });
        return sendResponse({ ok: true });

      case 'speakSelection':
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content-scripts/tts.js']
        });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            if (window.__accExtSpeakSelection) window.__accExtSpeakSelection();
          }
        });
        return sendResponse({ ok: true });

      default:
        return sendResponse({ error: 'unknown-action' });
    }
  })();
  // keep sendResponse alive
  return true;
});

// Auto-inject applyPrefs on navigation/tab update
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if(changeInfo.status === 'complete'){
    if(tab && tab.url && (tab.url.startsWith('http:') || tab.url.startsWith('https:'))){
      chrome.scripting.executeScript({ target: { tabId }, files: ['content-scripts/applyPrefs.js'] }).catch(()=>{});
    }
  }
});

// handle keyboard commands
chrome.commands.onCommand.addListener((command) => {
  if(command === 'open-accessible-popup'){
    chrome.action.openPopup().catch(()=>{});
  }
});
