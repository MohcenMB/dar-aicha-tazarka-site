(function () {
  var root = document.querySelector('[data-dispo]');
  if (!root) return;
  var box = root.querySelector('[data-dispo-months]');
  var busy = {}, offset = 0, loaded = false;
  var M = {
    fr: ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  };
  var D = { fr: ['L','M','M','J','V','S','D'], en: ['M','T','W','T','F','S','S'] };
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'fr'; }
  function iso(y, m, d) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  var now = new Date(), todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());

  function month(y, m) {
    var L = lang(), h = '<div class="dispo__month"><h3>' + M[L][m] + ' ' + y + '</h3><div class="dispo__grid">';
    D[L].forEach(function (d) { h += '<span class="dispo__dow">' + d + '</span>'; });
    var first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var k = iso(y, m, d), c = 'dispo__day';
      if (k < todayIso) c += ' is-past';
      else if (busy[k]) c += ' is-busy';
      else if (loaded) c += ' is-free';
      h += '<span class="' + c + '">' + d + '</span>';
    }
    return h + '</div></div>';
  }
  function render() {
    var y = now.getFullYear(), m = now.getMonth() + offset, h = '';
    for (var i = 0; i < 2; i++) { var dt = new Date(y, m + i, 1); h += month(dt.getFullYear(), dt.getMonth()); }
    box.innerHTML = h;
    root.querySelector('[data-dispo-prev]').disabled = offset <= 0;
    root.querySelector('[data-dispo-next]').disabled = offset >= 16;
  }
  root.querySelector('[data-dispo-prev]').addEventListener('click', function () { if (offset > 0) { offset--; render(); } });
  root.querySelector('[data-dispo-next]').addEventListener('click', function () { if (offset < 16) { offset++; render(); } });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
  fetch('data/disponibilites.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      (j.occupe || []).forEach(function (p) {
        var a = new Date(p[0] + 'T12:00:00'), b = new Date(p[1] + 'T12:00:00');
        for (; a < b; a.setDate(a.getDate() + 1)) busy[iso(a.getFullYear(), a.getMonth(), a.getDate())] = 1;
      });
      loaded = true; render();
    }).catch(function () {});
})();
