// Persist the user's current selection to chrome.storage.local for the session+persisted across restarts
(function(){
  let timeout = null;
  function save(){
    const sel = window.getSelection().toString();
    const key = 'accExt_selection_' + location.origin;
    try{
      chrome.storage.local.set({ [key]: sel });
    }catch(e){}
  }
  document.addEventListener('selectionchange', ()=>{
    clearTimeout(timeout);
    timeout = setTimeout(save, 500);
  });
})();
