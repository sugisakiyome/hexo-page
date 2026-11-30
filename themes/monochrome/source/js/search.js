(function () {
  var page = document.getElementById('search-page');
  if (!page) return;
  var input = document.getElementById('search-input');
  var box = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var indexUrl = page.getAttribute('data-index');
  var cache = null;
  var pending = null;
  var seq = 0;

  // 纯文本化只做一次：每按一个键就把全文 innerHTML 重解析一遍是 O(文章数 × 全文长度)，
  // 文章攒到几十篇以后输入会明显发涩。
  function toPlain(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (pending) return pending;
    pending = fetch(indexUrl).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      var doc = new DOMParser().parseFromString(txt, 'text/xml');
      var entries = doc.getElementsByTagName('entry');
      cache = [];
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var pick = function (tag) {
          var n = e.getElementsByTagName(tag)[0];
          return n ? n.textContent : '';
        };
        var plain = toPlain(pick('content'));
        cache.push({
          title: pick('title'),
          url: pick('url'),
          text: plain,
          haystack: (pick('title') + ' ' + plain).toLowerCase()
        });
      }
      return cache;
    });
    return pending;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function snippetHtml(text, q) {
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    var start = i < 0 ? 0 : Math.max(0, i - 60);
    var chunk = text.slice(start, start + 200);
    var head = start > 0 ? '…' : '';
    var tail = text.length > start + 200 ? '…' : '';
    if (i < 0) return esc(head + chunk + tail);
    var rel = i - start;
    return esc(head + chunk.slice(0, rel)) + '<em>' + esc(chunk.slice(rel, rel + q.length)) + '</em>' +
      esc(chunk.slice(rel + q.length) + tail);
  }

  function render(q) {
    q = q.trim();
    var myTurn = ++seq;
    if (!q) { box.innerHTML = ''; status.textContent = ''; return; }
    if (!cache) status.textContent = '正在加载索引…';
    load().then(function (posts) {
      if (myTurn !== seq) return;            // 输入太快时丢弃过期渲染，避免结果回跳
      var lq = q.toLowerCase();
      var hits = posts.filter(function (p) { return p.haystack.indexOf(lq) >= 0; });
      status.textContent = hits.length ? '找到 ' + hits.length + ' 篇' : '没找到……换个词试试？';
      box.innerHTML = hits.map(function (p) {
        return '<article class="post-card"><div class="card-body">' +
          '<h2 class="card-title"><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></h2>' +
          '<p class="card-excerpt">' + snippetHtml(p.text, q) + '</p>' +
          '</div></article>';
      }).join('');
    }).catch(function () {
      if (myTurn !== seq) return;
      status.textContent = '索引加载失败';
    });
  }

  var params = new URLSearchParams(location.search);
  if (params.get('q')) { input.value = params.get('q'); render(input.value); }
  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { render(input.value); }, 200);
  });
  input.focus();
})();
