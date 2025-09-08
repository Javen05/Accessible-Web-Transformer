// Inject accessibility CSS into the page if not present
(function () {
  const id = 'acc-ext-styles';
  if (!document.getElementById(id)) {
    fetch(chrome.runtime.getURL('content-scripts/accessibility.css')).then(r => r.text()).then(css => {
      const style = document.createElement('style');
      style.id = id;
      style.textContent = css;
      document.head.appendChild(style);
    }).catch(() => {});
  }

  // inject SVG filters for colorblind ASSISTANCE (not simulation) if not present
  if (!document.getElementById('acc-ext-svg-filters')) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('id', 'acc-ext-svg-filters');
    svg.setAttribute('style', 'position:absolute;width:0;height:0;pointer-events:none');
    svg.innerHTML = `
      <defs>
        <!-- Color Blind ASSISTANCE filters - enhance contrast for better accessibility -->
        <filter id="acc-ext-daltonize-protanopia">
          <feColorMatrix type="matrix" values="0.817 0.183 0 0 0 0.333 0.667 0 0 0 0 0.125 0.875 0 0 0 0 0 1 0"/>
        </filter>
        <filter id="acc-ext-daltonize-deuteranopia">
          <feColorMatrix type="matrix" values="0.8 0.2 0 0 0 0.258 0.742 0 0 0 0 0.142 0.858 0 0 0 0 0 1 0"/>
        </filter>
        <filter id="acc-ext-daltonize-tritanopia">
          <feColorMatrix type="matrix" values="0.967 0.033 0 0 0 0 0.733 0.267 0 0 0 0.183 0.817 0 0 0 0 0 1 0"/>
        </filter>
        <!-- Enhanced contrast filter for general color blind assistance -->
        <filter id="acc-ext-colorblind-enhance">
          <feColorMatrix type="saturate" values="1.5"/>
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.2" exponent="0.8"/>
            <feFuncG type="gamma" amplitude="1.2" exponent="0.8"/>
            <feFuncB type="gamma" amplitude="1.2" exponent="0.8"/>
          </feComponentTransfer>
        </filter>
      </defs>
    `;
    document.documentElement.appendChild(svg);
  }
})();
