// Runs before the page is drawn, so that nobody sees the colours change.
var c = location.pathname.split('/')[1];
document.documentElement.dataset.cloud = c === 'aws' || c === 'azure' ? c : 'both';
try {
  var t = localStorage.getItem('theme');
  document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
} catch (e) {
  document.documentElement.dataset.theme = 'light';
}
