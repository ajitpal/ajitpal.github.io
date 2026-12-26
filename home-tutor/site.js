'use strict';
// 1. The opening page can be written on, with a mouse or a pen. Fingers scroll as usual.
(function () {
  var page = document.getElementById('page'), canvas = document.getElementById('ink'), wipe = document.getElementById('wipe'), g = canvas.getContext('2d');
  var lines = [], line = null;
  function draw() {
    var r = page.getBoundingClientRect(), k = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(r.width * k) || canvas.height !== Math.round(r.height * k)) { canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, r.width, r.height);
    g.strokeStyle = getComputedStyle(page).getPropertyValue('--ink'); g.lineWidth = 3.5; g.lineCap = g.lineJoin = 'round';
    lines.forEach(function (l) {
      g.beginPath(); g.moveTo(l[0][0], l[0][1]);
      for (var i = 1; i < l.length; i++) g.quadraticCurveTo(l[i - 1][0], l[i - 1][1], (l[i - 1][0] + l[i][0]) / 2, (l[i - 1][1] + l[i][1]) / 2);
      g.lineTo(l[l.length - 1][0], l[l.length - 1][1]); g.stroke();
    });
    wipe.hidden = !lines.length;
  }
  function at(e) { var r = page.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  // Words stay selectable and links work: writing starts on the paper, not on text
  function paper(t) { return !t.closest('a, button, h1, p, nav'); }
  page.addEventListener('mousedown', function (e) { if (paper(e.target)) e.preventDefault(); });
  page.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0 || !paper(e.target)) return;
    line = [at(e)]; lines.push(line); page.setPointerCapture(e.pointerId); draw();
  });
  page.addEventListener('pointermove', function (e) { if (line) { line.push(at(e)); draw(); } });
  ['pointerup', 'pointercancel'].forEach(function (n) { page.addEventListener(n, function () { line = null; }); });
  wipe.addEventListener('click', function () { lines = []; draw(); });
  window.addEventListener('resize', function () { if (lines.length) draw(); });
})();

// 2. The maths shorthand, by the same rules as the app's board
(function () {
  var up = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ' };
  function maths(s) {
    return s.replace(/\^([0-9n]+)/g, function (_, d) { return d.split('').map(function (c) { return up[c] || c; }).join(''); })
      .replace(/\bsqrt\b/gi, '√').replace(/\bpi\b/gi, 'π').replace(/\btheta\b/gi, 'θ').replace(/\balpha\b/gi, 'α').replace(/\bbeta\b/gi, 'β')
      .replace(/\bangle[ \t]*/gi, '∠').replace(/\btriangle[ \t]*/gi, 'Δ').replace(/(?:(\d)[ \t]*|\b)deg\b/gi, '$1°')
      .replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠').replace(/=>/g, '⇒').replace(/\bcong\b/gi, '≅').replace(/\*/g, '×');
  }
  var typed = document.getElementById('typed'), shown = document.getElementById('shown');
  function show() { shown.textContent = maths(typed.value); }
  typed.addEventListener('input', show); show();
})();

// 3. The visitor count. Home Tutor's own server keeps only a number for each day: no address, no name, nothing about the
// device. Each browser adds one a day. If the server doesn't answer, the line stays hidden.
(function () {
  var today = new Date().toISOString().slice(0, 10), counted = null;
  try { counted = localStorage.getItem('home-tutor-counted'); } catch (e) { counted = today; }
  fetch('https://ajit.somee.com/tutor/api/count/website', { method: counted === today ? 'GET' : 'POST', credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
    .then(function (c) {
      if (!(c.visits > 0)) return;
      try { localStorage.setItem('home-tutor-counted', today); } catch (e) { /* storage is off */ }
      var p = document.getElementById('count');
      p.textContent = c.visits.toLocaleString() + (c.visits === 1 ? ' visit' : ' visits') + ' since ' + new Date(c.since + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
      p.hidden = false;
    })
    .catch(function () { /* the page works without it */ });
})();
