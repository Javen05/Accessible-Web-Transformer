/* Enhanced Readability - copyright Mozilla. This version attempts to extract comprehensive readable content from web pages.
   Improved algorithm that captures more text content while filtering out navigation and ads.
*/
(function(global){
  function enhancedParse(doc){
    // First, try to find the main content area
    let mainContent = findMainContent(doc);

    // Extract title from multiple sources
    const title = extractTitle(doc);

    // Clean and enhance the content
    const cleanedContent = cleanContent(mainContent, doc);

    return {
      title: title,
      content: cleanedContent,
      textContent: mainContent.textContent,
      length: mainContent.textContent.length
    };
  }

  function findMainContent(doc) {
    // Strategy 1: Look for semantic content markers
    let candidates = [];

    // Add semantic elements
    const semanticElements = doc.querySelectorAll('article, main, [role="main"], .content, .post, .entry');
    candidates.push(...Array.from(semanticElements));

    // Strategy 2: Look for common content containers
    const contentSelectors = [
      '.article-content', '.post-content', '.entry-content', '.content-body',
      '.article-body', '.story-body', '.text-content', '#content', '#main',
      '.main-content', '.primary-content', '.article-text'
    ];

    contentSelectors.forEach(selector => {
      const elements = doc.querySelectorAll(selector);
      candidates.push(...Array.from(elements));
    });

    // Strategy 3: Find elements with substantial text content
    const allElements = Array.from(doc.body.querySelectorAll('div, section, article, main, aside')).filter(el => {
      const rect = el.getBoundingClientRect();
      const textLength = el.textContent.trim().length;
      const hasParagraphs = el.querySelectorAll('p').length > 0;

      // Filter criteria
      return rect.width > 200 && rect.height > 100 && // Minimum size
             textLength > 200 && // Substantial text content
             hasParagraphs && // Contains paragraphs
             !isNavigationElement(el) && // Not navigation
             !isSidebarElement(el) && // Not sidebar
             !isFooterElement(el); // Not footer
    });

    candidates.push(...allElements);

    // Remove duplicates
    candidates = [...new Set(candidates)];

    // Score and rank candidates
    const scoredCandidates = candidates.map(el => ({
      element: el,
      score: calculateContentScore(el)
    })).sort((a, b) => b.score - a.score);

    // Return the highest scoring element, or body as fallback
    return scoredCandidates.length > 0 ? scoredCandidates[0].element : doc.body;
  }

  function calculateContentScore(element) {
    let score = 0;

    // Text content score
    const textLength = element.textContent.trim().length;
    score += Math.min(textLength / 100, 100); // Cap at 100 points

    // Paragraph density score
    const paragraphCount = element.querySelectorAll('p').length;
    score += paragraphCount * 5;

    // Heading structure score
    const headingCount = element.querySelectorAll('h1, h2, h3, h4, h5, h6').length;
    score += headingCount * 10;

    // Link density penalty (too many links = probably navigation/ads)
    const linkCount = element.querySelectorAll('a').length;
    const linkDensity = linkCount / (textLength / 100);
    score -= linkDensity * 2;

    // Positive indicators
    if (element.tagName === 'ARTICLE') score += 50;
    if (element.tagName === 'MAIN') score += 40;
    if (element.hasAttribute('role') && element.getAttribute('role') === 'main') score += 45;

    // Class name bonuses
    const classNames = element.className.toLowerCase();
    if (classNames.includes('content') || classNames.includes('article') || classNames.includes('post')) {
      score += 30;
    }

    return Math.max(0, score);
  }

  function isNavigationElement(element) {
    const classNames = element.className.toLowerCase();
    const id = element.id.toLowerCase();
    const tagName = element.tagName.toLowerCase();

    return tagName === 'nav' ||
           tagName === 'header' ||
           classNames.includes('nav') ||
           classNames.includes('navigation') ||
           classNames.includes('menu') ||
           id.includes('nav') ||
           id.includes('menu') ||
           id.includes('header');
  }

  function isSidebarElement(element) {
    const classNames = element.className.toLowerCase();
    const id = element.id.toLowerCase();

    return classNames.includes('sidebar') ||
           classNames.includes('side') ||
           id.includes('sidebar') ||
           id.includes('side');
  }

  function isFooterElement(element) {
    const tagName = element.tagName.toLowerCase();
    const classNames = element.className.toLowerCase();
    const id = element.id.toLowerCase();

    return tagName === 'footer' ||
           classNames.includes('footer') ||
           id.includes('footer');
  }

  function extractTitle(doc) {
    // Try multiple sources for the title
    const titleSources = [
      () => doc.querySelector('title')?.textContent,
      () => doc.querySelector('h1')?.textContent,
      () => doc.querySelector('h2')?.textContent,
      () => doc.querySelector('[property="og:title"]')?.content,
      () => doc.querySelector('meta[name="title"]')?.content,
      () => doc.querySelector('.article-title, .post-title, .entry-title')?.textContent
    ];

    for (const getTitle of titleSources) {
      const title = getTitle();
      if (title && title.trim().length > 0) {
        return title.trim();
      }
    }

    return 'Reader Mode';
  }

  function cleanContent(element, doc) {
    // Clone the element to avoid modifying the original
    const clonedElement = element.cloneNode(true);

    // Remove unwanted elements
    const selectorsToRemove = [
      'nav', 'header', 'footer', 'aside',
      '.advertisement', '.ads', '.ad', '.sidebar',
      '.navigation', '.menu', '.comments', '.social-share',
      '.related-posts', '.newsletter', '.popup', '.modal',
      'script', 'style', 'noscript'
    ];

    selectorsToRemove.forEach(selector => {
      clonedElement.querySelectorAll(selector).forEach(el => el.remove());
    });

    // Clean up links that are just navigation
    clonedElement.querySelectorAll('a').forEach(link => {
      if (link.textContent.trim().length < 3) {
        link.remove();
      }
    });

    // Ensure images have proper styling
    clonedElement.querySelectorAll('img').forEach(img => {
      if (!img.hasAttribute('alt')) {
        img.setAttribute('alt', 'Image');
      }
      img.style.maxWidth = '100%';
      img.style.height = 'auto';
    });

    return clonedElement.innerHTML;
  }

  global.Readability = function(doc){
    this.parse = function(){
      return enhancedParse(doc);
    };
  };
})(window);
