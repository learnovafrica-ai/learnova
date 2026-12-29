/* Side menu, Feed and Friends. Loads after the other scripts so it can rearrange the account menu. */
(function () {
  var menu = $('pop'), nav = $('nav');
  function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  var ICON = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    courses: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6"/>',
    practice: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>',
    daily: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    comm: '<path d="M4 4h16v12H9l-5 4z"/>',
    feed: '<path d="M5 19h.01M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
    friends: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>'
  };

  /* ---------- the drawer: the old account menu, regrouped ---------- */
  function item(go_, label) { var b = document.createElement('button'); b.setAttribute('role', 'menuitem'); b.dataset.go = go_; b.innerHTML = svg(ICON[go_]) + label; return b; }
  function old(sel) { return menu.querySelector(sel); }
  function group(title, list) {
    var head = document.createElement('button'), box = document.createElement('div');
    head.className = 'dr-head'; head.setAttribute('aria-expanded', 'true'); head.innerHTML = '<span>' + title + '</span>' + svg('<path d="M6 9l6 6 6-6"/>');
    head.onclick = function (e) { e.stopPropagation(); box.hidden = !box.hidden; head.setAttribute('aria-expanded', String(!box.hidden)); };
    list.forEach(function (n) { if (n) box.appendChild(n); });
    return [head, box];
  }
  function sep() { var s = document.createElement('div'); s.className = 'dr-sep'; return s; }

  var top = document.createElement('div'); top.className = 'dr-top';
  top.innerHTML = '<button type="button" aria-label="Close menu">' + svg('<path d="M6 6l12 12M18 6L6 18"/>') + '</button>';
  top.querySelector('button').onclick = function () { pop(false); };

  var parts = [top]
    .concat(group('Wallet', [old('#walbtn'), old('[data-go="mine"]'), old('[data-go="refer"]'), old('[data-go="mapply"]')]))
    .concat(group('Social', [item('feed', 'Feed'), item('friends', 'Friends'), item('comm', 'Chat'), old('[data-go="mentor"]')]))
    .concat(group('Learn', [item('practice', 'Practice'), item('daily', 'Daily practice'), old('[data-go="build"]'), old('[data-go="certs"]')]))
    .concat([sep(), old('[data-go="settings"]'), old('[data-bot-chat]'), old('[data-go="about"]'), sep(), old('[data-so]')]);
  var frag = document.createDocumentFragment();
  parts.forEach(function (n) { if (n) frag.appendChild(n); });
  menu.insertBefore(frag, menu.firstChild);
  /* your profile stands alone as the first thing in the menu, next to the close button */
  var prof = old('[data-go="profile"]');
  prof.className = 'dr-me'; top.insertBefore(prof, top.firstChild);
  function paintMe() {
    var name = (typeof CN === 'string' && CN.trim()) || 'Your name';
    prof.innerHTML = (window.avh ? avh(window.MYAV + (window.MYV ? '|v' : ''), name, { size: 48 }) : '') + '<span><b>' + esc2(name) + '</b><small>View profile</small></span>';
  }
  menu.classList.add('drawer');
  menu.setAttribute('aria-label', 'Menu');

  /* ---------- bottom bar: Community moves into the menu ---------- */
  var commBtn = nav.querySelector('button[data-go="comm"]');
  commBtn.classList.add('dsk');              /* stays in the desktop sidebar only */
  [['feed', 'Feed'], ['friends', 'Friends']].forEach(function (x) { var b = item(x[0], ''); b.removeAttribute('role'); b.className = 'dsk'; b.innerHTML = '<i>' + svg(ICON[x[0]]) + '</i>' + x[1]; commBtn.parentNode.insertBefore(b, commBtn); });

  var basePop = window.pop;
  window.pop = function (o) {
    basePop(o);
    document.body.classList.toggle('menu-open', o);
    if (o) {
      paintMe();
      var cur = (document.querySelector('.view.on') || {}).id;
      menu.querySelectorAll('[data-go]').forEach(function (b) { b.classList.toggle('on', b.dataset.go === cur); });
      menu.scrollTop = 0;
    }
  };
  /* close before the screen changes, so the phone Back button history stays in order */
  menu.addEventListener('click', function (e) { var b = e.target.closest('button[data-go],button[data-so],button[data-bot-chat]'); if (b) pop(false); }, true);

  /* ---------- shared helpers ---------- */
  function fail(e) { toast(e.message); }
  function face(p, size) { return window.avh ? avh(p.av, p.name, { size: size || 42 }) : '<div class="av">' + esc2(p.name.charAt(0)) + '</div>'; }

  /* ---------- Feed ---------- */
  var posts = [], opened = {}, picked = [], imgs = {};
  $('feed').innerHTML = '<div class="sc-head"><h2>Feed</h2><small>PUBLIC</small></div>' +
    '<div class="sc-card"><textarea id="fdtext" class="fld" rows="2" maxlength="1000" placeholder="Share something with the community..." aria-label="Write a post"></textarea>' +
    '<div id="fdprev" class="sc-prev"></div><div class="sc-bar" style="margin-top:10px;justify-content:space-between"><button class="chip" data-fpick="1">Add pictures</button><button class="mini" data-fpost="1">Post</button></div>' +
    '<input type="file" id="fdfile" accept="image/*" multiple hidden></div><div id="fdlist" aria-live="polite"></div>';

  function fileLink(f) {
    return /^image\//.test(f.mime)
      ? '<img class="sc-img" data-fimg="' + at2(f.id) + '" alt="' + at2(f.name || 'Picture') + '">'
      : '<button class="chip" data-fdl="' + at2(f.id) + '" data-nm="' + at2(f.name) + '">Download ' + esc2(f.name) + '</button>';
  }
  function card(p) {
    var cm = opened[p.id] ? p.comments.map(function (c) { return '<div class="sc-cm"' + (c.parent ? ' style="margin-left:18px"' : '') + '><b>' + esc2(c.name) + '</b> ' + esc2(c.text) + '</div>'; }).join('') : '';
    return '<article class="sc-card" data-post="' + p.id + '"><div class="sc-who">' + face(p) + '<div><b>' + esc2(p.name) + '</b><span>' + new Date(p.at).toLocaleDateString() + '</span></div>' +
      (p.me ? '' : '<button class="chip" data-ffol="' + at2(p.uid) + '">' + (p.following ? 'Following' : 'Follow') + '</button>') + '</div>' +
      (p.text ? '<div class="sc-text">' + esc2(p.text) + '</div>' : '') + (p.files.length > 1 ? '<div class="sc-grid">' + p.files.map(fileLink).join('') + '</div>' : p.files.map(fileLink).join('')) +
      '<div class="sc-bar"><button class="chip" data-flike="' + p.id + '" aria-pressed="' + p.liked + '">' + (p.liked ? '♥' : '♡') + ' ' + p.likes + '</button>' +
      (p.comments.length ? '<button class="chip" data-fcm="' + p.id + '" aria-expanded="' + !!opened[p.id] + '">' + (opened[p.id] ? 'Hide' : 'View') + ' comments (' + p.comments.length + ')</button>' : '') +
      '<button class="chip" data-fshare="' + p.id + '">Share</button>' +
      (p.mine ? '<button class="chip" data-fdel="' + p.id + '">Delete</button>' : '<button class="chip" data-frep="' + p.id + '">Report</button>') + '</div>' + cm +
      '<div class="sc-form"><input type="text" class="fld" maxlength="300" placeholder="Add a comment..." aria-label="Add a comment"><button class="mini" data-fsend="' + p.id + '">Post</button></div></article>';
  }
  function blob(id) {
    return fetch('/api/feed/file', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (localStorage.getItem('ln_token') || '') }, body: JSON.stringify({ id: id }) })
      .then(function (r) { if (!r.ok) throw new Error('File removed'); return r.blob(); });
  }
  function paintFeed() {
    var box = $('fdlist'), drafts = {};
    box.querySelectorAll('[data-post]').forEach(function (a) { var v = a.querySelector('.sc-form input').value; if (v) drafts[a.dataset.post] = v; });
    box.innerHTML = posts.length ? posts.map(card).join('') : '<div class="row"><span>No posts yet. Be the first to share something.</span></div>';
    box.querySelectorAll('[data-post]').forEach(function (a) { if (drafts[a.dataset.post]) a.querySelector('.sc-form input').value = drafts[a.dataset.post]; });
    box.querySelectorAll('[data-fimg]').forEach(function (img) {
      var id = img.dataset.fimg;
      (imgs[id] = imgs[id] || blob(id).then(function (b) { return URL.createObjectURL(b); })).then(function (u) { img.src = u; }).catch(function () { delete imgs[id]; img.remove(); });
    });
  }
  function loadFeed() { return wapi('/api/feed/list').then(function (d) { posts = d.posts; paintFeed(); }); }
  window.drawFeed = function () {
    if (!posts.length) $('fdlist').innerHTML = '<div class="mute">Loading...</div>';
    loadFeed().catch(function (e) { $('fdlist').innerHTML = '<div class="row"><span>' + esc2(e.message) + '</span></div>'; });
  };

  /* pictures are made smaller on the phone before they are sent */
  function shrink(file) {
    return new Promise(function (done, no) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        done({ name: 'picture.jpg', data: c.toDataURL('image/jpeg', .82).split(',')[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('That picture could not be read')); };
      img.src = url;
    });
  }
  var MAX = 5, adding = false;
  function paintPicked() {
    $('fdprev').innerHTML = picked.map(function (p, i) {
      return '<span><img src="data:image/jpeg;base64,' + p.data + '" alt="Picture ' + (i + 1) + '"><button type="button" data-fx="' + i + '" aria-label="Remove picture ' + (i + 1) + '">×</button></span>';
    }).join('');
    var b = $('feed').querySelector('[data-fpick]');
    b.textContent = picked.length ? 'Add pictures (' + picked.length + '/' + MAX + ')' : 'Add pictures';
    b.disabled = adding || picked.length >= MAX;
  }
  $('fdfile').onchange = function () {
    var all = Array.prototype.slice.call(this.files), list = all.slice(0, MAX - picked.length); this.value = '';
    if (all.length > list.length) toast('A post can have up to ' + MAX + ' pictures');
    if (!list.length) return;
    adding = true; paintPicked();
    var post = $('feed').querySelector('[data-fpost]'); post.disabled = true;
    Promise.all(list.map(shrink)).then(function (got) { picked = picked.concat(got); }).catch(fail).then(function () { adding = false; post.disabled = false; paintPicked(); });
  };

  $('feed').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset;
    function send(path, body, after) { t.disabled = true; wapi(path, body).then(function () { if (after) after(); return loadFeed(); }).catch(fail).then(function () { t.disabled = false; }); }
    if (d.fpick) { $('fdfile').click(); return; }
    if (d.fx) { picked.splice(+d.fx, 1); paintPicked(); return; }
    if (d.fpost) {
      var text = $('fdtext').value.trim(); if (!text && !picked.length) { toast('Write something or add a picture'); return; }
      send('/api/feed/post', { text: text, files: picked }, function () { $('fdtext').value = ''; picked = []; paintPicked(); toast('Posted'); });
      return;
    }
    if (d.flike) { send('/api/feed/like', { id: d.flike }); return; }
    if (d.ffol) { send('/api/feed/follow', { uid: d.ffol }); return; }
    if (d.fcm) { opened[d.fcm] = !opened[d.fcm]; paintFeed(); return; }
    if (d.fsend) {
      var input = t.parentNode.querySelector('input'), v = input.value.trim(); if (!v) return;
      send('/api/feed/comment', { id: d.fsend, text: v }, function () { input.value = ''; opened[d.fsend] = true; });
      return;
    }
    if (d.fshare) {
      var p = posts.filter(function (x) { return x.id === d.fshare; })[0]; if (!p) return;
      var msg = p.name + ' on learnOVA: ' + (p.text || 'shared a picture') + '\n' + location.origin;
      if (navigator.share) navigator.share({ text: msg }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { toast('Copied'); }, function () { toast('Could not copy'); });
      else toast('Sharing is not available on this browser');
      return;
    }
    if (d.fdel) { if (confirm('Delete this post?')) send('/api/feed/del', { id: d.fdel }); return; }
    if (d.frep) { wapi('/api/c/report', { type: 'post', id: 'fd:' + d.frep }).then(function () { toast('Reported. The team will review it.'); }).catch(fail); return; }
    if (d.fdl) blob(d.fdl).then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = d.nm; document.body.appendChild(a); a.click(); a.remove(); }).catch(fail);
  });
  $('feed').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.closest('.sc-form')) e.target.parentNode.querySelector('button').click(); });

  /* ---------- Friends (follow people) ---------- */
  var FT = 'find', FQ = '', seq = 0;
  function person(p) {
    var sub = p.goal || (p.followers != null ? p.followers + (p.followers === 1 ? ' follower' : ' followers') : '');
    return '<div class="sc-card"><div class="sc-who">' + face(p) + '<div><b>' + esc2(p.name) + '</b>' + (sub ? '<span>' + esc2(sub) + '</span>' : '') + '</div>' +
      (p.following ? '<button class="mini" data-umsg="' + at2(p.uid) + '" data-nm="' + at2(p.name) + '">Message</button>' : '') +
      '<button class="' + (p.following ? 'chip' : 'mini') + '" data-ufol="' + at2(p.uid) + '" aria-pressed="' + !!p.following + '">' + (p.following ? 'Following' : 'Follow') + '</button></div></div>';
  }
  function loadFriends() {
    var mySeq = ++seq, box = $('frlist'); if (!box) return Promise.resolve();
    var req = FT === 'find' ? wapi('/api/feed/search', { q: FQ }) : wapi('/api/feed/me');
    return req.then(function (d) {
      if (mySeq !== seq) return;
      var list = FT === 'find' ? d.people : d[FT];
      if (FT === 'find') list = list.slice().sort(function (a, b) { return a.following - b.following; });
      var none = { following: 'You are not following anyone yet. Tap Find to see people.', followers: 'No followers yet. Share a post in the Feed so people can find you.', find: FQ ? 'Nobody found with that name.' : 'No other students yet.' }[FT];
      box.innerHTML = (FT === 'find' && !FQ && list.length ? '<p class="mute">Suggested people</p>' : '') + (list.length ? list.map(person).join('') : '<div class="row"><span>' + none + '</span></div>');
    }).catch(function (e) { if (mySeq === seq) box.innerHTML = '<div class="row"><span>' + esc2(e.message) + '</span></div>'; });
  }
  window.findPeople = function () { FT = 'find'; go('friends'); };
  window.drawFriends = function () {
    $('friends').innerHTML = '<div class="sc-head"><h2>Friends</h2></div><div class="seg">' +
      [['following', 'Following'], ['followers', 'Followers'], ['find', 'Find']].map(function (x) { return '<button data-ftab="' + x[0] + '" class="' + (FT === x[0] ? 'on' : '') + '" aria-pressed="' + (FT === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (FT === 'find' ? '<div class="sc-form" style="margin-bottom:12px"><input type="search" id="frq" class="fld" maxlength="40" placeholder="Search people by name..." aria-label="Search people by name" value="' + at2(FQ) + '"><button class="mini" data-fsearch="1">Search</button></div>' : '<div style="height:12px"></div>') +
      '<div id="frlist" aria-live="polite"><div class="mute">Loading...</div></div>';
    loadFriends();
  };
  $('friends').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset;
    if (d.ftab) { FT = d.ftab; drawFriends(); return; }
    if (d.umsg) { CT = 'people'; CM = { id: d.umsg, nm: d.nm, type: '', draft: '', from: 'friends' }; go('comm'); return; }
    if (d.fsearch) { FQ = $('frq').value.trim(); loadFriends(); return; }
    if (d.ufol) { t.disabled = true; wapi('/api/feed/follow', { uid: d.ufol }).then(loadFriends).catch(function (x) { t.disabled = false; fail(x); }); }
  });
  $('friends').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'frq') { FQ = e.target.value.trim(); loadFriends(); } });

})();
