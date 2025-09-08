/* Minimal bundled Readability (extracted core) - copyright Mozilla. This is a tiny shim that exposes Readability.
   For full functionality, include the official Readability. This minimal version attempts to find main article content by selecting <article> or large <main> or the biggest <p> container.
*/
(function(global){
  function simpleParse(doc){
    // try article
    let node = doc.querySelector('article');
    if(!node){
      node = doc.querySelector('main');
    }
    if(!node){
      // find the element with the most text content
      const candidates = Array.from(doc.body.querySelectorAll('div, section, article, main')).filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && el.textContent.length > 100;
      });
      let best = null; let bestScore = 0;
      candidates.forEach(el=>{
        const textLength = el.textContent.length;
        const linkDensity = (el.querySelectorAll('a').length * 100) / textLength;
        const pCount = el.querySelectorAll('p').length;
        const score = textLength + (pCount * 10) - (linkDensity * 5);
        if(score > bestScore){ bestScore = score; best = el; }
      });
      node = best || doc.body;
    }
    const title = (doc.querySelector('title')||{textContent:''}).textContent || 
                  (doc.querySelector('h1')||{textContent:''}).textContent || 'Reader Mode';
    return { title: title, content: node.innerHTML };
  }
  global.Readability = function(doc){
    this.parse = function(){ return simpleParse(doc); };
  };
})(window);
