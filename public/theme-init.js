// Runs before first paint so the saved theme never flashes. Kept external so the CSP needs no 'unsafe-inline'.
;(function () {
  try {
    var t = localStorage.getItem('theme')
    if (t !== 'light' && t !== 'dark') t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    document.documentElement.dataset.theme = t
  } catch (e) { document.documentElement.dataset.theme = 'dark' }
  document.documentElement.classList.add('js')
})()
