
(function () {
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var mouse  = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (reduce || !mouse) return;

  var EASE  = 0.03;
  var WHEEL = 1.70;

  var root = document.documentElement;
  var target  = window.scrollY;
  var current = target;
  var running = false;

  var maxY  = function () { return Math.max(0, root.scrollHeight - window.innerHeight); };
  var clamp = function (y) { return Math.max(0, Math.min(maxY(), y)); };

  root.style.scrollBehavior = 'auto';
  if (document.body) document.body.style.scrollBehavior = 'auto';

  function frame() {
    current += (target - current) * EASE;
    if (Math.abs(target - current) < 0.4) { current = target; running = false; }
    window.scrollTo(0, current);
    if (running) requestAnimationFrame(frame);
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    e.preventDefault();
    target = clamp(target + e.deltaY * WHEEL);
    kick();
  }, { passive: false });

  addEventListener('scroll', function () {
    if (!running) { target = current = window.scrollY; }
  }, { passive: true });

  addEventListener('resize', function () { target = clamp(target); }, { passive: true });

  function to(dest) {
    var y;
    if (typeof dest === 'number') { y = dest; }
    else if (dest && dest.getBoundingClientRect) {
      var sm = parseFloat(getComputedStyle(dest).scrollMarginTop) || 0;
      y = dest.getBoundingClientRect().top + window.scrollY - sm;
    } else { return; }
    target = clamp(y);
    kick();
  }
  window.__smooth = { to: to };

  addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    to(el);
  }, true);
})();
