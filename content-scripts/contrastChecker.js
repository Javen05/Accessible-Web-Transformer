// Simple contrast checker: finds text nodes and logs pairs with low contrast
(function(){
  function luminance(r,g,b){
    const a=[r,g,b].map(v=>{
      v=v/255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4);
    });
    return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];
  }
  function hexToRgb(hex){
    const m = hex.replace('#','');
    const bigint = parseInt(m,16);
    if(m.length===6) return [(bigint>>16)&255, (bigint>>8)&255, bigint&255];
    return [0,0,0];
  }
  const els = Array.from(document.querySelectorAll('body *')).filter(e=>{
    const s = window.getComputedStyle(e); return s && s.color && s.fontSize && parseFloat(s.fontSize)>10;
  }).slice(0,200);
  const problems = [];
  els.forEach(el=>{
    const s = window.getComputedStyle(el);
    const fg = s.color.match(/rgba?\(([^)]+)\)/);
    const bg = s.backgroundColor.match(/rgba?\(([^)]+)\)/);
    if(!fg) return;
    const fgParts = fg[1].split(',').map(x=>parseInt(x));
    const bgParts = bg ? bg[1].split(',').map(x=>parseInt(x)) : [255,255,255];
    const L1 = luminance(fgParts[0],fgParts[1],fgParts[2]);
    const L2 = luminance(bgParts[0],bgParts[1],bgParts[2]);
    const contrast = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    if(contrast<4.5){ problems.push({el,contrast}); }
  });
  if(problems.length===0) alert('No obvious low contrast areas found (sampled).');
  else alert('Found '+problems.length+' elements with low contrast (check console).');
  console.log('Contrast issues (sample):', problems);
})();
