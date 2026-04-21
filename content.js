(function () {
  const LOGO_SVG  = `<svg width="36" height="25" viewBox="0 0 40 28" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="28" rx="7" fill="#FF0000"/><polygon points="16,8 28,14 16,20" fill="#FFFFFF"/></svg>`;
  const CLOCK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

  const root = document.documentElement;
  let uiTimer = null;

  function isDark() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function pageType() {
    const p = location.pathname;
    if (p === '/' || p === '') return 'home';
    if (p.startsWith('/watch'))   return 'watch';
    if (p.startsWith('/results')) return 'search';
    return 'other';
  }

  function setClass(type) {
    root.classList.remove('yso-home', 'yso-watch', 'yso-search', 'yso-other');
    root.classList.add('yso-' + type);
  }

  /* Apply all inline overrides that YouTube sets via JS (inline beats CSS !important) */
  function fixHomeLayout() {
    const bg = isDark() ? '#0a0a0a' : '#f0f0f0';

    // html — covers top gap before any child renders
    root.style.setProperty('background', bg, 'important');
    root.style.setProperty('background-color', bg, 'important');

    // YouTube sets padding-top on #content via JS; also give it correct bg
    const content = document.querySelector('ytd-app > #content');
    if (content) {
      content.style.setProperty('padding-top', '0', 'important');
      content.style.setProperty('background', bg, 'important');
      content.style.setProperty('background-color', bg, 'important');
    }

    [
      document.querySelector('#masthead-container'),
      document.querySelector('#masthead'),
      document.querySelector('ytd-masthead'),
    ].forEach(el => {
      if (!el) return;
      el.style.setProperty('background', bg, 'important');
      el.style.setProperty('background-color', bg, 'important');
      el.style.setProperty('box-shadow', 'none', 'important');
    });
  }

  function clearHomeLayout() {
    ['background', 'background-color'].forEach(p => root.style.removeProperty(p));
    [
      document.querySelector('ytd-app > #content'),
      document.querySelector('#masthead-container'),
      document.querySelector('#masthead'),
      document.querySelector('ytd-masthead'),
    ].forEach(el => {
      if (!el) return;
      ['background', 'background-color', 'box-shadow', 'padding-top'].forEach(p =>
        el.style.removeProperty(p)
      );
    });
  }

  /* Inject logo + history and keep fixing layout until masthead ready */
  function injectHomeUI() {
    // Fix layout immediately (html bg applies before elements exist)
    fixHomeLayout();

    if (document.getElementById('yso-logo')) return;
    clearInterval(uiTimer);

    uiTimer = setInterval(() => {
      // Re-apply every tick until masthead is ready (YouTube may reset inline styles)
      fixHomeLayout();

      const masthead  = document.querySelector('#masthead, ytd-masthead');
      const container = masthead && masthead.querySelector('#container');
      const center    = masthead && masthead.querySelector('#center');
      if (!container || !center || document.getElementById('yso-logo')) return;
      clearInterval(uiTimer);

      const dark    = isDark();
      const text    = dark ? '#e8e8e8' : '#111111';
      const muted   = dark ? '#888888' : '#666666';
      const hoverBg = dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';

      const logo = document.createElement('div');
      logo.id = 'yso-logo';
      logo.innerHTML = `${LOGO_SVG}<span>YouTube</span>`;
      Object.assign(logo.style, {
        display: 'flex', alignItems: 'center', gap: '8px',
        fontSize: '22px', fontWeight: '500', fontFamily: "'Roboto',sans-serif",
        color: text, marginBottom: '20px', userSelect: 'none',
      });
      container.insertBefore(logo, center);

      const hist = document.createElement('a');
      hist.id   = 'yso-history';
      hist.href = '/feed/history';
      hist.innerHTML = `${CLOCK_SVG}<span>История</span>`;
      Object.assign(hist.style, {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        textDecoration: 'none', color: muted, fontSize: '13px',
        padding: '6px 10px', borderRadius: '8px',
        fontFamily: "'Roboto',sans-serif", marginTop: '16px',
        transition: 'color .18s, background .18s',
      });
      hist.onmouseenter = () => { hist.style.color = text;  hist.style.background = hoverBg; };
      hist.onmouseleave = () => { hist.style.color = muted; hist.style.background = 'transparent'; };
      container.appendChild(hist);
    }, 100);
  }

  function removeHomeUI() {
    clearInterval(uiTimer);
    document.getElementById('yso-logo')?.remove();
    document.getElementById('yso-history')?.remove();
    clearHomeLayout();
  }

  function blurSearch() {
    // Dismiss autocomplete suggestions after SPA navigation to results
    const input = document.querySelector('input#search, input[name="search_query"]');
    if (input) input.blur();
  }

  function update() {
    const type = pageType();
    setClass(type);
    if (type === 'home') {
      injectHomeUI();
    } else {
      removeHomeUI();
      if (type === 'search') blurSearch();
    }
  }

  document.addEventListener('yt-navigate-finish', update);
  update();
})();
