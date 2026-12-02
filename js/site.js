/* The main menu works without jQuery or Bootstrap, including during CDN delays. */
(function () {
  var menu = document.getElementById('site-menu');
  var toggle = document.querySelector('.site-menu-toggle');
  var header = document.querySelector('.site-header');
  if (!menu || !toggle || !header) return;
  var desktop = window.matchMedia('(min-width: 1040px)');
  function setOpen(open, restoreFocus) {
    open = Boolean(open);
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (restoreFocus) toggle.focus();
  }
  header.setAttribute('data-menu-ready', 'true');
  toggle.hidden = false;
  setOpen(false);
  toggle.addEventListener('click', function () {
    setOpen(!menu.classList.contains('is-open'));
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false, true);
  });
  document.addEventListener('click', function (event) {
    if (!header.contains(event.target)) setOpen(false);
  });
  menu.addEventListener('click', function (event) {
    // Let the anchor's normal navigation occur before dismissing the menu.
    if (event.target.closest('a[href]')) window.setTimeout(function () { setOpen(false); }, 0);
  });
  function handleWidthChange(event) {
    if (event.matches) setOpen(false);
    else if (!menu.classList.contains('is-open') && menu.contains(document.activeElement)) toggle.focus();
  }
  if (desktop.addEventListener) desktop.addEventListener('change', handleWidthChange);
  else if (desktop.addListener) desktop.addListener(handleWidthChange);
})();
