'use strict';
const menuButton = document.querySelector('.menu');
const mainNav = document.querySelector('#nav');
function toggleNavigation(open) {
  mainNav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
}
menuButton.addEventListener('click', () => toggleNavigation(!mainNav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.mast') || event.target.closest('nav a')) toggleNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mainNav.classList.contains('open')) {
    toggleNavigation(false);
    menuButton.focus();
  }
});
