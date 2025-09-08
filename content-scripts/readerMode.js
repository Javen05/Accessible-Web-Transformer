// Reader mode using Mozilla Readability (bundled minimal)
// We will dynamically load Readability from CDN if not available
(async function(){
  try{
    const params = new URLSearchParams(window.location.search);
    const contentId = params.get('contentId');

    if(contentId){
      // Get content from storage
      const result = await new Promise(resolve => chrome.storage.local.get([contentId], resolve));
      const htmlContent = result[contentId];
      
      if(htmlContent){
        const doc = new DOMParser().parseFromString(htmlContent, 'text/html');

        if(!window.Readability){
          // load bundled Readability only (avoid CDN due to CSP)
          await new Promise((res, rej)=>{
            const s = document.createElement('script');
            s.src = chrome.runtime.getURL('content-scripts/readability.bundle.js');
            s.onload = res; s.onerror = rej;
            document.documentElement.appendChild(s);
          });
        }

        const article = new Readability(doc).parse();
        const readerContent = document.getElementById('reader-content');

        if(article && article.content){
          readerContent.innerHTML = `<h1>${article.title || 'Reader Mode'}</h1>${article.content}`;
        }else{
          readerContent.innerHTML = '<p>Failed to load readable content.</p>';
        }
        
        // Clean up storage
        chrome.storage.local.remove([contentId]);
      }else{
        const readerContent = document.getElementById('reader-content');
        readerContent.innerHTML = '<p>No content found.</p>';
      }
    }else{
      const readerContent = document.getElementById('reader-content');
      readerContent.innerHTML = '<p>No content provided.</p>';
    }
  }catch(e){
    const readerContent = document.getElementById('reader-content');
    readerContent.innerHTML = '<p>Failed to load readable content.</p>';
  }
})();
