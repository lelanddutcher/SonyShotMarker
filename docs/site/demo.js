// The hero demo: press C1 while the cat's tongue is out, "import", then apply the marks.
(function () {
  var rig = document.getElementById('rig');
  if (!rig) return;
  var $ = function (id) { return document.getElementById(id); };
  var go = $('go'), c1 = $('c1'), say = $('say'), tc = $('tc'), rec = $('rec');
  var track = $('track'), head = $('head'), flash = $('flash'), screen = $('screen');
  var LEN = 12000, FPS = 24;
  var state = 'idle', t0 = 0, marks = [], tongues = [], flashTimer = 0;

  function clear() { track.querySelectorAll('.nose').forEach(function (n) { n.remove(); }); }
  function nose(at, i) {
    var n = $('nose-shape').content.firstElementChild.cloneNode(true);
    n.style.left = (at / LEN * 100) + '%';
    n.classList.add('drop');
    n.style.animationDelay = (i * 120) + 'ms';
    track.appendChild(n);
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function code(ms) {
    var f = Math.floor(ms / 1000 * FPS);
    return '00:00:' + two(Math.floor(f / FPS)) + ':' + two(f % FPS);
  }
  function out(ms) { return tongues.some(function (s) { return ms >= s && ms <= s + 850; }); }

  function roll() {
    clear(); marks = []; tongues = [];
    for (var i = 0; i < 5; i++) tongues.push(900 + i * 2150 + Math.random() * 1100);
    state = 'roll'; t0 = performance.now();
    rig.classList.add('rolling'); rec.textContent = 'REC';
    c1.disabled = false; go.hidden = true;
    say.textContent = 'Rolling. Press C1 each time the tongue comes out.';
    c1.focus({ preventScroll: true });
    requestAnimationFrame(tick);
  }
  function tick() {
    var ms = performance.now() - t0;
    if (ms >= LEN) return cut();
    tc.textContent = code(ms);
    head.style.left = (ms / LEN * 100) + '%';
    screen.classList.toggle('out', out(ms));
    requestAnimationFrame(tick);
  }
  function press() {
    if (state !== 'roll') return;
    var ms = performance.now() - t0;
    if (marks.length && ms - marks[marks.length - 1] < 120) return;
    marks.push(ms);
    flash.classList.add('on');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { flash.classList.remove('on'); }, 450);
  }
  function cut() {
    rig.classList.remove('rolling'); screen.classList.remove('out'); flash.classList.remove('on');
    rec.textContent = 'STBY'; c1.disabled = true; go.hidden = false;
    if (!marks.length) {
      state = 'idle'; go.textContent = 'Roll again';
      say.textContent = 'No Shot Marks found. The button only counts while the camera is rolling.';
    } else {
      state = 'cut'; go.textContent = 'Apply Shot Marks';
      say.textContent = 'Clip imported. Your ' + marks.length + (marks.length === 1 ? ' mark is' : ' marks are') + ' in the file, but the timeline shows nothing.';
    }
    go.focus({ preventScroll: true });
  }
  function apply() {
    marks.forEach(nose);
    var hit = tongues.filter(function (s) { return marks.some(function (m) { return m >= s && m <= s + 850; }); }).length;
    say.textContent = marks.length + (marks.length === 1 ? ' marker' : ' markers') + ' on the frames you pressed. You caught ' + hit + ' of 5 tongues.';
    screen.classList.add('out');
    state = 'idle'; go.textContent = 'Roll again';
  }

  go.hidden = false;
  go.addEventListener('click', function () { if (state === 'cut') apply(); else if (state === 'idle') roll(); });
  c1.addEventListener('pointerdown', press);
  c1.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(); });
  document.addEventListener('keydown', function (e) {
    if (state === 'roll' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'c') {
      press(); c1.classList.add('down'); setTimeout(function () { c1.classList.remove('down'); }, 120);
    }
  });
})();
