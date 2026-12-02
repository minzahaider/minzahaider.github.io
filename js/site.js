/* Keep the compact menu usable with a keyboard and after resizing. */
(function () {
  var menu = document.getElementById('site-menu');
  var toggle = document.querySelector('.site-menu-toggle');
  if (!menu || !toggle || !window.jQuery) return;
  var desktop = window.matchMedia('(min-width: 1040px)');
  function closeMenu(restoreFocus) {
    if (menu.classList.contains('in')) window.jQuery(menu).collapse('hide');
    if (restoreFocus) toggle.focus();
  }
  menu.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !desktop.matches) {
      closeMenu(true);
    }
  });
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a') && !desktop.matches) closeMenu(false);
  });
  function handleWidthChange() {
    if (desktop.matches) closeMenu(false);
  }
  if (desktop.addEventListener) desktop.addEventListener('change', handleWidthChange);
  else if (desktop.addListener) desktop.addListener(handleWidthChange);
})();
