// Runs before the page is drawn, so the saved theme and folded lists do not flash.
document.documentElement.classList.add('js');
try {
  const theme = localStorage.getItem('engate-theme');
  if (theme) document.documentElement.dataset.theme = theme;
} catch { /* storage is blocked */ }
