(function () {
  const p = location.pathname;
  const cls =
    (p === '/' || p === '') ? 'yso-home' :
    p.startsWith('/watch')   ? 'yso-watch' :
    p.startsWith('/results') ? 'yso-search' : 'yso-other';
  document.documentElement.classList.add(cls);
})();
