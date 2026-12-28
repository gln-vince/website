'use strict';
(() => {
  function prepare(root) {
    const anchors = [...(root.matches?.('a[href]') ? [root] : []), ...root.querySelectorAll('a[href]')];
    anchors.forEach(link => {
      if (link.closest('.nav, .mobile-menu') || link.hasAttribute('data-native-link')) return;
      link.dataset.destination = link.getAttribute('href');
      link.removeAttribute('href');
      link.setAttribute('role', link.dataset.destination === '#' ? 'button' : 'link');
      if (!link.hasAttribute('tabindex')) link.tabIndex = 0;
    });
  }
  function navigate(event) {
    if (event.defaultPrevented) return;
    const link = event.target.closest('a[data-destination]');
    if (!link || link.closest('.nav, .mobile-menu')) return;
    const destination = link.dataset.destination;
    if (!destination || destination === '#') return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    event.preventDefault();
    if (destination.startsWith('#')) {
      document.getElementById(destination.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1 || link.target === '_blank') {
      window.open(destination, '_blank', 'noopener,noreferrer');
    } else {
      window.location.assign(destination);
    }
  }
  prepare(document);
  document.addEventListener('click', navigate);
  document.addEventListener('auxclick', navigate);
  document.addEventListener('keydown', event => {
    const link = event.target.closest('a[data-destination]');
    if (!link || !['Enter', ' '].includes(event.key)) return;
    if (event.key === ' ' && link.getAttribute('role') !== 'button') return;
    event.preventDefault();
    link.click();
  });
})();
