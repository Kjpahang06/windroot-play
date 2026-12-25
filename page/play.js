(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('game'), wait = $('wait'), fill = $('fill'), word = $('word'), tip = $('tip'), B = window.BUILD;
  var phone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var framed = window.top !== window.self, done = false;

  // the painting: 480 x 270 at heart, laid out like the title screen of the game
  function lay() {
    var W = innerWidth, H = innerHeight, k = Math.max(W / 745, H / 355, Math.min(W / 480, H / 270)), w = W / k, h = H / k;
    var x = Math.min(Math.max(350 - w / 2, -60), 706 - w), y = 300 - h; if (y < -60) y = -60;
    $('world').style.transform = 'scale(' + k + ') translate(' + -x + 'px,' + -y + 'px)';
    $('fringe').style.top = (y + h - 13) + 'px'; $('walker').style.top = Math.min(196, y + h - 72) + 'px';
    step(shown);
  }
  // one of the heroes walks to the tree while the game loads
  var shown = 0;
  function step(p) { shown = p; $('walker').style.left = (318 - 150 * (1 - p)) + 'px'; }

  var leaves = $('leaves'), g = leaves.getContext('2d'), all = [], last = 0;
  function blow(t) {
    if (done) return; requestAnimationFrame(blow); if (t - last < 32) return;
    var dt = Math.min(.1, (t - last) / 1000), w = leaves.width, h = leaves.height; last = t; g.clearRect(0, 0, w, h);
    for (var i = 0; i < all.length; i++) { var l = all[i]; l.p += dt * 2.4; l.x += 36 * l.v * dt * (1 + .4 * Math.sin(t * .0006)); l.y += (8 + Math.sin(l.p) * 10) * dt; if (l.x > w + 5) { l.x = -5; l.y = Math.random() * h; } if (l.y > h + 5) l.y = -5; g.fillStyle = l.c[0]; g.fillRect((l.x | 0) + 1, l.y | 0, 3, 1); g.fillRect(l.x | 0, (l.y | 0) + 1, 4, 1); g.fillStyle = l.c[1]; g.fillRect(l.x | 0, (l.y | 0) + 2, 3, 1); }
  }
  function size() { leaves.width = Math.ceil(innerWidth / 3); leaves.height = Math.ceil(innerHeight / 3); lay(); }
  var hues = [['#7fb446', '#4c7d33'], ['#f0a53a', '#b5651f'], ['#c5d25a', '#8a963a']];
  for (var i = 0; i < (phone ? 12 : 24); i++) all.push({ x: Math.random() * 480, y: Math.random() * 300, v: .6 + Math.random() * .8, p: Math.random() * 9, c: hues[i % 3] });
  addEventListener('resize', size); size();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(blow);

  function stop(text) { done = false; wait.hidden = false; wait.style.opacity = 1; $('start').hidden = true; $('load').hidden = false; $('bar').hidden = true; word.textContent = text; tip.textContent = ''; }
  var tips = ['With the wind behind you, you run faster and dash farther.', 'Nothing can hurt you during a dash.', 'A mark on the ground always warns you before an attack.', 'When Gale is full, you choose where the wind blows.', 'Burning, poisoned enemies explode.', 'Your run is saved at every gate. Stop whenever you like.', 'If you fall, your Rootlight stays.'];

  function start() {
    document.body.classList.add('on'); $('start').hidden = true; $('load').hidden = false;
    var n = Math.floor(Math.random() * tips.length); tip.textContent = tips[n]; var turn = setInterval(function () { n = (n + 1) % tips.length; tip.textContent = tips[n]; }, 6000);
    var s = document.createElement('script'); s.src = B.loader;
    s.onload = function () {
      window.createUnityInstance(canvas, {
        arguments: [], dataUrl: B.data, frameworkUrl: B.framework, codeUrl: B.code, streamingAssetsUrl: 'StreamingAssets', companyName: 'Windroot', productName: 'Windroot', productVersion: B.version, autoSyncPersistentDataPath: true,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2),       // very fine screens would cost a lot and show little more
        showBanner: function (msg, type) { if (type === 'error') stop(msg); else console.warn(msg); }
      }, function (p) { var q = Math.round(p * 100); fill.style.width = q + '%'; $('bar').setAttribute('aria-valuenow', q); step(p); if (p > .9) word.textContent = 'Almost there'; })
        .then(function (u) { window.unity = u; clearInterval(turn); wait.style.opacity = 0; setTimeout(function () { wait.hidden = true; done = true; }, 700); canvas.focus(); })
        .catch(function (m) { clearInterval(turn); stop('The game could not start: ' + m); });
    };
    s.onerror = function () { clearInterval(turn); stop('The game could not be loaded. Check the connection and reload the page.'); };
    document.body.appendChild(s);
  }

  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('pointerdown', function () { canvas.focus(); window.focus(); });
  // the page around the game must not take the keys
  addEventListener('keydown', function (e) { if ($('start').hidden && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab', 'Backspace'].indexOf(e.key) >= 0) e.preventDefault(); });

  if (!document.createElement('canvas').getContext('webgl2')) stop('This browser cannot show the game. Try a newer Chrome, Edge, Firefox or Safari.');
  else if (framed) start();
  else $('go').addEventListener('click', function () {
    if (phone && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(function () { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(function () {});
    start();
  });
})();

// Inside the frame on the official website the link would only lead back to it; the frame on itch.io asks for it in its build line.
if (window.top !== window && !window.BUILD.link) document.getElementById('site').hidden = true;
