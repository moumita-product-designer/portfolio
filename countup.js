/* Count the road map stat tiles up from their start value when they scroll into view. */
(function () {
  var tiles = [].slice.call(document.querySelectorAll('.stat-tiles .count'));
  if (!tiles.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  tiles.forEach(function (b, i) {
    b.setAttribute('role', 'img');
    [].slice.call(b.querySelectorAll('span[data-to]')).forEach(function (s) {
      s.style.minWidth = s.getBoundingClientRect().width + 'px'; // lock final width so nothing jumps
      if (s.hasAttribute('data-from')) s.textContent = s.getAttribute('data-from');
    });
    b.classList.add('is-armed');
    b.dataset.delay = i * 140;
  });

  function run(b) {
    b.classList.add('is-counting');
    var nums = [].slice.call(b.querySelectorAll('span[data-from]'));
    var dur = 1400, start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur), k = ease(t);
      nums.forEach(function (s) {
        var from = +s.getAttribute('data-from'), to = +s.getAttribute('data-to');
        s.textContent = Math.round(from + (to - from) * k);
      });
      if (t < 1) requestAnimationFrame(frame);
    }
    setTimeout(function () { requestAnimationFrame(frame); }, 250);
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      setTimeout(function () { run(e.target); }, +e.target.dataset.delay);
    });
  }, { threshold: 0.6 });
  tiles.forEach(function (b) { io.observe(b); });
})();
