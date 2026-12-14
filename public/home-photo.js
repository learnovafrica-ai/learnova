/* Home card: one picture per day (rotates through 10), greeting on top of it. */
(function () {
  var N = 10;
  // where the face sits in each picture, so the crop keeps it in view
  var POS = ['center 38%', 'center 40%', 'center 40%', 'center 40%', 'center 40%', 'center 40%', 'center 52%', 'center 40%', 'center 40%', 'center 38%'];
  function dayIndex() { var d = new Date(), t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor(t / 86400000) % N; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function paintPic() {
    var img = document.getElementById('hpimg'), pic = document.getElementById('hpic'); if (!img || !pic) return;
    var i = dayIndex(), src = 'img/hero/h' + (i + 1) + '.jpg';
    if (img.getAttribute('data-i') !== String(i)) {
      img.setAttribute('data-i', i); img.classList.remove('ld'); pic.style.setProperty('--hp', POS[i]);
      img.onload = function () { img.classList.add('ld'); }; img.onerror = function () { img.classList.add('ld'); };
      img.src = src; if (img.complete && img.naturalWidth) img.classList.add('ld');
    }
  }
  function paintGreet() {
    var h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening',
      n = (typeof CN !== 'undefined' ? CN || '' : '').trim().split(' ')[0], el = document.getElementById('hgreet'); if (!el) return;
    var emoji = h < 12 ? '☀️' : h < 18 ? '👋' : '🌙';
    el.innerHTML = "<span class='hg-w'>" + g + (n ? ',' : '') + " <i aria-hidden='true'>" + emoji + "</i></span>" + (n ? "<span class='hg-n'>" + esc(n) + "</span>" : '');
    var d = document.getElementById('hdate');
    if (d) { try { d.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (x) { d.textContent = ''; } }
  }
  var _dh = window.drawHome;
  if (typeof _dh === 'function') window.drawHome = function () { _dh.apply(this, arguments); paintPic(); paintGreet(); };
  paintPic(); paintGreet();
  // a new day starts while the app is open
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { paintPic(); paintGreet(); } });
})();
