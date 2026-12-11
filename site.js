// The only script of the site. It adds behaviour to pages that already work
// without it. It stores nothing and loads nothing from another server,
// except the Macaulay Library's player after a tap on "Hear it".
(function () {
  'use strict';
  var DAY = 86400000;
  var main = document.getElementById('page');
  var next = document.getElementById('next');

  // "Alive today": the file says "Yes, when last checked on" and the day.
  // Show a plain "Yes" only while the last check is 10 days old or less.
  var alive = document.getElementById('alive');
  if (alive) {
    var checked = Date.parse(alive.getAttribute('data-checked') + 'T00:00:00Z');
    var limit = Number(alive.getAttribute('data-limit')) || 10;
    var days = Math.floor((Date.now() - checked) / DAY);
    if (days >= 0 && days <= limit) alive.textContent = 'Yes';
  }

  // "Age": worked out from the day of birth, so it is right on any day.
  var age = document.getElementById('age');
  if (age) {
    var b = age.getAttribute('data-born').split('-').map(Number);
    var now = new Date();
    var years = now.getUTCFullYear() - b[0];
    if (now.getUTCMonth() + 1 < b[1] || (now.getUTCMonth() + 1 === b[1] && now.getUTCDate() < b[2])) years -= 1;
    if (years >= 0) age.textContent = String(years);
  }

  function go() {
    if (next) window.location.href = next.getAttribute('href');
  }

  // The right arrow key goes to the next animal.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'IFRAME')) return;
    go();
  });

  // A swipe to the left goes to the next animal.
  var startX = null;
  var startY = null;
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { startX = null; return; }
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - startX;
    var dy = t.clientY - startY;
    startX = null;
    if (dx < -60 && Math.abs(dy) < 50) go();
  }, { passive: true });

  // Load the next page and its photograph in the background, after this page
  // is ready, so the arrow feels instant.
  window.addEventListener('load', function () {
    if (!main) return;
    var conn = navigator.connection;
    if (conn && conn.saveData) return;
    var href = main.getAttribute('data-next');
    if (href) {
      var l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = href;
      document.head.appendChild(l);
    }
    var srcset = main.getAttribute('data-next-srcset');
    if (srcset) {
      var p = document.createElement('link');
      p.rel = 'preload';
      p.as = 'image';
      p.type = 'image/avif';
      p.setAttribute('imagesrcset', srcset);
      p.setAttribute('imagesizes', '(min-width: 720px) 720px, 100vw');
      document.head.appendChild(p);
    }
  });

  // The song page. The page is silent and loads nothing from the library
  // until the visitor taps "Hear it". Then the library's own player appears,
  // and the visitor presses play in that player.
  var hear = document.getElementById('hear');
  if (hear) {
    hear.hidden = false;
    hear.addEventListener('click', function () {
      var box = document.getElementById('player');
      var frame = document.getElementById('player-frame');
      if (!frame.firstChild) {
        var f = document.createElement('iframe');
        f.src = hear.getAttribute('data-embed');
        f.title = hear.getAttribute('data-title');
        f.setAttribute('loading', 'eager');
        f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        frame.appendChild(f);
      }
      box.hidden = false;
      hear.hidden = true;
      box.setAttribute('tabindex', '-1');
      box.focus({ preventScroll: false });
    });
  }
})();
