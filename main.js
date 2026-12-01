(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var topbar = document.querySelector('.topbar');

  if (topbar) {
    var syncBar = function () {
      if (window.scrollY > 16) topbar.classList.add('is-scrolled');
      else topbar.classList.remove('is-scrolled');
    };
    window.addEventListener('scroll', syncBar, { passive: true });
    syncBar();
  }

  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });

    nav.addEventListener('click', function (event) {
      if (event.target.tagName === 'A' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- числа ---------- */

  function groupInt(value) {
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  }

  function formatValue(value, decimals) {
    return decimals ? value.toFixed(decimals) : groupInt(value);
  }

  function finalText(el) {
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    return formatValue(parseFloat(el.getAttribute('data-count')), decimals) + suffix;
  }

  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1250;
    var startedAt = window.performance && window.performance.now ? window.performance.now() : Date.now();
    var done = false;

    el.textContent = formatValue(0, decimals) + suffix;

    function finish() {
      if (done) return;
      done = true;
      window.clearInterval(timer);
      el.textContent = finalText(el);
    }

    function tick() {
      if (done) return;
      var now = window.performance && window.performance.now ? window.performance.now() : Date.now();
      var progress = Math.min((now - startedAt) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatValue(target * eased, decimals) + suffix;
      if (progress >= 1) finish();
    }

    var timer = window.setInterval(tick, 16);
    window.setTimeout(finish, duration + 400);
    tick();
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  if (reduce) {
    counters.forEach(function (el) { el.textContent = finalText(el); });
    return;
  }

  counters.forEach(function (el) {
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    el.textContent = formatValue(0, decimals) + (el.getAttribute('data-suffix') || '');
  });

  /* ---------- появление блоков ---------- */

  function group(selector, step, baseDelay) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
    nodes.forEach(function (el, index) {
      el.classList.add('reveal');
      el.style.setProperty('--d', ((baseDelay || 0) + index * step) + 'ms');
    });
    return nodes;
  }

  var targets = []
    .concat(group('.hero__copy > *', 90))
    .concat(group('.hero__shot', 0, 160))
    .concat(group('.band__in > *', 70))
    .concat(group('.section__head', 0))
    .concat(group('.jobgroup', 90))
    .concat(group('.price__row', 70))
    .concat(group('.step', 90))
    .concat(group('.review', 80))
    .concat(group('.place__copy, .place__list', 90))
    .concat(group('.place__shots .shot', 130))
    .concat(group('.contact__main > *', 80))
    .concat(group('.contact__card', 0, 120))
    .concat(group('.footer__in > *', 60));

  var pendingReveal = targets.slice();
  var pendingCounters = counters.slice();
  var queued = false;

  function inView(node, ratio) {
    var rect = node.getBoundingClientRect();
    var limit = window.innerHeight * ratio;
    return rect.top < limit && rect.bottom > 0;
  }

  function paint() {
    queued = false;

    for (var i = pendingReveal.length - 1; i >= 0; i--) {
      var el = pendingReveal[i];
      if (inView(el, 0.94)) {
        el.classList.add('is-in');
        pendingReveal.splice(i, 1);
      }
    }

    for (var j = pendingCounters.length - 1; j >= 0; j--) {
      var node = pendingCounters[j];
      if (inView(node, 0.98)) {
        pendingCounters.splice(j, 1);
        (function (target) {
          window.setTimeout(function () { runCounter(target); }, 180);
        })(node);
      }
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    window.setTimeout(paint, 50);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('visibilitychange', schedule);

  paint();
  window.setTimeout(paint, 260);
  window.setTimeout(paint, 900);
})();
