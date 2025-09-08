// Toggle OpenDyslexic font and improved spacing
(function () {
  const cls = 'acc-ext-dyslexic';
  const root = document.documentElement || document.body;
  if (root.classList.contains(cls)) {
    root.classList.remove(cls);
  } else {
    root.classList.add(cls);
  }
  // persistence handled by popup/options UI
})();
