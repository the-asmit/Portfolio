// Runs before first paint so the saved theme never flashes. Kept external so the CSP needs no 'unsafe-inline'.
;(function () {
  try {
    var t = localStorage.getItem('theme')
    if (t !== 'light' && t !== 'dark') t = 'dark'
    document.documentElement.dataset.theme = t
  } catch (e) { document.documentElement.dataset.theme = 'dark' }
  var r = document.documentElement
  r.classList.add('js')
  // Returning visitors skip the intro; a failsafe lifts it if scripts never run.
  try { if (sessionStorage.getItem('intro')) r.classList.add('no-preload', 'loaded') } catch (e) {}
  setTimeout(function () { r.classList.add('loaded') }, 3500)
})()
