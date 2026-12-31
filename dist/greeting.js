(() => {
  const button = document.querySelector('#aoa');
  const meaning = document.querySelector('#meaning');
  let pinned = false;
  let timer;
  function show() {
    clearTimeout(timer);
    meaning.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    // Keep the explanation below a sticky masthead on short or scrolled pages.
    const mast = document.querySelector('.mast').getBoundingClientRect();
    const { top, bottom } = button.getBoundingClientRect();
    const origin = button.closest('.hello').getBoundingClientRect().top;
    meaning.style.setProperty('--aoa-bottom', (bottom - origin) + 'px');
    meaning.classList.toggle('above', top > Math.max(mast.bottom, 0) + meaning.offsetHeight + 20);
  }
  function hide() {
    clearTimeout(timer);
    pinned = false;
    meaning.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }
  for (const element of [button, meaning]) {
    element.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !pinned) show();
    });
    element.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !pinned && !button.matches(':focus-visible')) {
        timer = setTimeout(hide, 150);
      }
    });
  }
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) show();
  });
  button.addEventListener('click', () => {
    if (pinned) return hide();
    pinned = true;
    show();
  });
  button.addEventListener('blur', hide);
  document.addEventListener('pointerdown', event => {
    if (!button.contains(event.target) && !meaning.contains(event.target)) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('resize', () => { if (!meaning.hidden) show(); });
})();
