// Cookie consent banner. The visitor choice is saved in localStorage.
// Note: GTM consent mode defaults are managed in Google Tag Manager.
(function () {
  if (localStorage.getItem('arc-cookie-choice')) return;
  var bar = document.createElement('div');
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Cookie consent');
  bar.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:1200;background:#111;color:#fff;padding:14px 16px;border-radius:12px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;font-size:14px';
  bar.innerHTML = '<span>We use cookies for analytics and, if ads run, advertising. See our <a style="color:#fff;text-decoration:underline" href="/privacy-policy.html">Privacy Policy</a>.</span>' +
    '<span><button id="arc-cookie-accept" type="button">Accept</button> <button id="arc-cookie-decline" type="button">Decline</button></span>';
  document.body.appendChild(bar);
  function choose(v) { localStorage.setItem('arc-cookie-choice', v); bar.remove(); }
  bar.querySelector('#arc-cookie-accept').addEventListener('click', function () { choose('accepted'); });
  bar.querySelector('#arc-cookie-decline').addEventListener('click', function () { choose('declined'); });
})();
