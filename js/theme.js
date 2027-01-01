(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    if (localStorage.getItem('guben-theme') === 'dark') root.dataset.theme = 'dark';
  } catch { /* Browser storage is optional. */ }
})();
