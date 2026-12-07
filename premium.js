// TOQUE CONSCIENTE · cenas guiadas pela rolagem
(function () {
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // manifesto: uma marcação por palavra, para acender conforme a rolagem
  var mani = document.getElementById('mani');
  if (mani) {
    var palavras = mani.textContent.trim().split(/\s+/);
    mani.textContent = '';
    palavras.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w;
      s.style.setProperty('--i', i);
      mani.appendChild(s);
      mani.appendChild(document.createTextNode(' '));
    });
    mani.style.setProperty('--n', palavras.length);
  }

  // progresso de cada cena (0 a 1) entregue ao CSS em --p
  var cenas = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  var topo = document.querySelector('.top');
  var videos = Array.prototype.slice.call(document.querySelectorAll('.s-tai video'));
  var marcado = false;

  function medir() {
    marcado = false;
    var vh = window.innerHeight;
    cenas.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      var total = el.offsetHeight - vh;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      el.style.setProperty('--p', p.toFixed(4));
    });
    if (topo) topo.classList.toggle('solid', window.scrollY > vh * 0.9);
  }
  function pedir() { if (!marcado) { marcado = true; requestAnimationFrame(medir); } }

  if (!reduz) {
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    medir();
  }

  // vídeos da Tailândia só tocam quando a cena está na tela
  var tai = document.querySelector('.s-tai');
  if (tai && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        videos.forEach(function (v) {
          if (e.isIntersecting && !reduz) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
          else v.pause();
        });
      });
    }, { threshold: 0.05 }).observe(tai);
  }

  // entrada e som ambiente
  var gate = document.getElementById('gate');
  var entrar = document.getElementById('enter');
  var som = document.getElementById('som');
  var trilha = document.getElementById('trilha');
  var ALVO = 0.32, rampa = null;

  function volumeAte(alvo, feito) {
    clearInterval(rampa);
    rampa = setInterval(function () {
      var d = alvo - trilha.volume;
      if (Math.abs(d) < 0.02) { trilha.volume = alvo; clearInterval(rampa); if (feito) feito(); return; }
      trilha.volume = Math.min(1, Math.max(0, trilha.volume + (d > 0 ? 0.02 : -0.03)));
    }, 90);
  }
  function ligar() {
    trilha.volume = 0;
    var q = trilha.play();
    if (q && q.catch) q.catch(function () { som.setAttribute('aria-pressed', 'false'); });
    volumeAte(ALVO);
    som.setAttribute('aria-pressed', 'true');
  }
  function desligar() {
    volumeAte(0, function () { trilha.pause(); });
    som.setAttribute('aria-pressed', 'false');
  }
  function abrir(comSom) {
    gate.classList.add('out');
    document.body.classList.remove('locked');
    try { sessionStorage.setItem('tc-entrou', '1'); } catch (e) {}
    if (comSom) ligar();
    pedir();
  }

  var jaEntrou = false;
  try { jaEntrou = sessionStorage.getItem('tc-entrou') === '1'; } catch (e) {}
  if (jaEntrou) abrir(false);

  entrar.addEventListener('click', function () { abrir(true); });
  som.addEventListener('click', function () {
    if (som.getAttribute('aria-pressed') === 'true') desligar(); else ligar();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && !trilha.paused) trilha.pause();
    else if (!document.hidden && som.getAttribute('aria-pressed') === 'true') trilha.play().catch(function () {});
  });
})();
