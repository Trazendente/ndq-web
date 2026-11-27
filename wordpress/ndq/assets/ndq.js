/* Shared interaction layer for Elementor Free and both local previews. */
(() => {
  'use strict';
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const tabIds = ['evaluaciones', 'intervenciones', 'experiencia'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let partnersPaused = false;
  let resizeFrame = 0;
  const observed = new Set();
  const face = (card, name) => Array.from(card.children).find(child => child.classList.contains(name));

  function measureCard(card) {
    const active = face(card, card.classList.contains('is-open') ? 'puzzle-back' : 'puzzle-front');
    if (!active || !card.isConnected) return;
    const style = getComputedStyle(card);
    const spacing = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, key) => sum + (parseFloat(style[key]) || 0), 0);
    const minimum = card.classList.contains('profile') ? 390 : card.classList.contains('value-card') ? 250 : 450;
    const maximum = parseFloat(getComputedStyle(active).maxHeight) || Infinity;
    const height = Math.ceil(Math.max(minimum, Math.min(active.scrollHeight, maximum) + spacing));
    if (card.style.height !== height + 'px') card.style.height = height + 'px';
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    entries.forEach(entry => {const card = entry.target.closest('.ndq-disclosure'); if (card) measureCard(card);});
  }) : null;

  function syncFaces(card) {
    const open = card.classList.contains('is-open');
    for (const [name, hidden] of [['puzzle-front', open], ['puzzle-back', !open]]) {
      const panel = face(card, name);
      if (panel) {panel.setAttribute('aria-hidden', String(hidden)); panel.inert = hidden;}
    }
    all('.disclosure-trigger a', card).forEach(a => a.setAttribute('aria-expanded', String(open)));
    measureCard(card);
  }
  function setDisclosure(card, open, focus = false) {
    if (open && !card.classList.contains('profile')) {
      all('.ndq-disclosure.is-open', card.parentElement).filter(other => other !== card).forEach(other => setDisclosure(other, false));
    }
    card.classList.toggle('is-open', open);
    syncFaces(card);
    if (focus) card.querySelector(open ? '.disclosure-close a' : '.disclosure-trigger a')?.focus({preventScroll: true});
  }
  function closeMenu(header, restoreFocus = false) {
    const toggle = header.querySelector('.menu-toggle');
    header.querySelector('.nav-links')?.classList.remove('menu-open');
    toggle?.setAttribute('aria-expanded', 'false');
    if (toggle) toggle.textContent = 'Menú';
    if (restoreFocus) toggle?.focus();
  }
  function tabFromLocation() {
    const route = location.hash.startsWith('#/') ? location.hash.slice(2).split('/')[1] : location.hash.slice(1);
    return tabIds.includes(route) ? route : tabIds.includes(document.body.dataset.section) ? document.body.dataset.section : 'evaluaciones';
  }
  function selectTab(id, move = false) {
    const tabs = document.querySelector('.tabs');
    if (!tabs) return;
    if (!tabIds.includes(id)) id = 'evaluaciones';
    all('.tab-panel').forEach(panel => {
      const active = panel.id === id;
      panel.hidden = !active; panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
      panel.classList.toggle('tab-active', active);
    });
    all('a', tabs).forEach(a => {
      const active = a.hash === '#' + id;
      a.setAttribute('aria-selected', String(active)); a.tabIndex = active ? 0 : -1;
    });
    if (move) tabs.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block: 'start'});
  }
  function updatePartners(section) {
    const track = section.querySelector('.partner-track');
    const button = section.querySelector('.partners-toggle a');
    section.classList.toggle('paused', partnersPaused);
    section.classList.toggle('reduced-motion', reduced.matches);
    if (button) {
      button.setAttribute('aria-pressed', String(partnersPaused));
      button.setAttribute('aria-disabled', String(reduced.matches));
      button.textContent = reduced.matches ? 'Movimiento reducido' : partnersPaused ? 'Reanudar movimiento de partners' : 'Pausar movimiento de partners';
    }
    if (track) {
      const originals = Array.from(track.children).filter(child => !child.classList.contains('partner-clone'));
      const distance = originals.reduce((width, child) => width + child.getBoundingClientRect().width, 0);
      if (distance) track.style.setProperty('--partner-distance', '-' + distance + 'px');
    }
  }
  function refreshLayout() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      all('.ndq-disclosure').forEach(measureCard);
      all('.partners').forEach(updatePartners);
      if (window.innerWidth > 700) all('.site-header').forEach(header => closeMenu(header));
    });
  }
  function init() {
    if (document.body.classList.contains('elementor-editor-active')) return;
    for (const panel of observed) if (!panel.isConnected) {observer?.unobserve(panel); observed.delete(panel);}
    all('.site-header').forEach(header => {
      if (header.dataset.ready) return;
      header.dataset.ready = '1';
      const nav = header.querySelector('.nav-links');
      if (!nav) return;
      nav.id = 'ndq-navigation'; nav.setAttribute('aria-label', 'Navegación principal');
      const toggle = document.createElement('button');
      toggle.type = 'button'; toggle.className = 'menu-toggle'; toggle.textContent = 'Menú';
      toggle.setAttribute('aria-controls', nav.id); toggle.setAttribute('aria-expanded', 'false');
      nav.before(toggle);
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('menu-open');
        toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'Cerrar menú' : 'Menú';
      });
      const normalize = path => path.replace(/\/$/, '').replace(/\/index\.html$/, '').replace(/\.html$/, '');
      all('a', nav).forEach(a => {
        const route = a.getAttribute('href');
        const active = route?.startsWith('#/') ? route.split('/')[1] === document.body.dataset.page : a.getAttribute('aria-current') === 'page' || normalize(new URL(a.href).pathname) === normalize(location.pathname);
        if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    });
    all('.puzzle-card,.value-card,.profile').forEach(card => {
      const front = face(card, 'puzzle-front'), back = face(card, 'puzzle-back');
      if (!front || !back) return;
      if (!card.classList.contains('ndq-disclosure')) {
        card.classList.add('ndq-disclosure'); back.id = card.id + '-details';
        all('.disclosure-trigger a', card).forEach(a => {
          a.setAttribute('role', 'button'); a.setAttribute('aria-controls', back.id);
        });
        all('.disclosure-close a', card).forEach(a => a.setAttribute('role', 'button'));
        for (const panel of [front, back]) if (observer && !observed.has(panel)) {observer.observe(panel); observed.add(panel);}
      }
      syncFaces(card);
    });
    const tabs = document.querySelector('.tabs');
    if (tabs && !tabs.dataset.ready) {
      tabs.dataset.ready = '1'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Servicios');
      all('a', tabs).forEach(a => {
        a.setAttribute('role', 'tab'); a.id = 'tab-' + a.hash.slice(1); a.setAttribute('aria-controls', a.hash.slice(1));
      });
      all('.tab-panel').forEach(panel => {
        panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', 'tab-' + panel.id);
      });
      selectTab(tabFromLocation());
    }
    all('.partners').forEach(section => {
      const track = section.querySelector('.partner-track');
      if (track && !track.dataset.ready) {
        track.dataset.ready = '1';
        Array.from(track.children).forEach(child => {
          const clone = child.cloneNode(true);
          clone.classList.add('partner-clone'); clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
          clone.removeAttribute('id'); all('[id]', clone).forEach(el => el.removeAttribute('id'));
          all('a', clone).forEach(a => a.tabIndex = -1);
          track.appendChild(clone);
        });
      }
      section.querySelector('.partners-toggle a')?.setAttribute('role', 'button'); updatePartners(section);
    });
    refreshLayout();
  }
  document.addEventListener('click', event => {
    const a = event.target.closest('a'), piece = event.target.closest('.ndq-disclosure');
    if (a?.closest('.disclosure-trigger,.disclosure-close')) {
      if (!piece) return;
      event.preventDefault(); setDisclosure(piece, !a.closest('.disclosure-close') && !piece.classList.contains('is-open'), true);
    } else if (piece && !piece.classList.contains('profile') && event.target.closest('.puzzle-front') && !event.target.closest('a,button')) {
      setDisclosure(piece, true);
    } else if (a?.closest('.tab-trigger') && document.querySelector('.tabs')) {
      event.preventDefault();
      if (window.NDQNavigateTab) window.NDQNavigateTab(a.hash); else history.replaceState(null, '', a.hash);
      selectTab(a.hash.slice(1), true);
    } else if (a?.closest('.partners-toggle')) {
      event.preventDefault(); if (reduced.matches) return;
      partnersPaused = !partnersPaused; all('.partners').forEach(updatePartners);
    }
    if (a?.closest('.nav-links')) closeMenu(a.closest('.site-header'));
    else if (!event.target.closest('.site-header')) all('.site-header').forEach(header => closeMenu(header));
  });
  document.addEventListener('keydown', event => {
    const a = event.target.closest('a[role="button"]');
    if (a && event.key === ' ') {event.preventDefault(); a.click();}
    const tab = event.target.closest('.tabs a');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault(); const list = all('.tabs a');
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : (list.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      list[index].click(); list[index].focus({preventScroll: true});
    }
    if (event.key === 'Escape') {
      const card = event.target.closest('.ndq-disclosure.is-open');
      if (card) setDisclosure(card, false, true);
      all('.site-header').filter(header => header.querySelector('.menu-open')).forEach(header => closeMenu(header, true));
    }
  });
  document.addEventListener('load', event => {if (event.target.tagName === 'IMG') refreshLayout();}, true);
  window.addEventListener('resize', refreshLayout);
  window.addEventListener('hashchange', () => selectTab(tabFromLocation()));
  reduced.addEventListener?.('change', refreshLayout);
  window.NDQ = {init};
  if (window.jQuery) window.jQuery(window).on('elementor/frontend/init', () => {
    window.elementorFrontend?.hooks.addAction('frontend/element_ready/global', init);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
