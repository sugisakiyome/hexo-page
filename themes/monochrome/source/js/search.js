(function () {
  var page = document.getElementById('search-page');
  if (!page) return;
  var input = document.getElementById('search-input');
  var box = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var indexUrl = page.getAttribute('data-index');
  var cache = null;

  function load() {
    if (cache) return Promise.resolve(cache);
    return fetch(indexUrl).then(function (r) { return r.text(); }).then(function (txt) {
      var doc = new DOMParser().parseFromString(txt, 'text/xml');
      var entries = doc.getElementsByTagName('entry');
      cache = [];
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var pick = function (tag) {
          var n = e.getElementsByTagName(tag)[0];
          return n ? n.textContent : '';
        };
        cache.push({ title: pick('title'), url: pick('url'), content: pick('content'), date: pick('updated') });
      }
      return cache;
    });
  }

  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    var text = (d.textContent || '').replace(/\s+/g, ' ').trim();
    return text;
  }

  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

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
    if (!q) { box.innerHTML = ''; status.textContent = ''; return; }
    load().then(function (posts) {
      var lq = q.toLowerCase();
      var hits = posts.filter(function (p) {
        return (p.title + ' ' + plain(p.content)).toLowerCase().indexOf(lq) >= 0;
      });
      status.textContent = hits.length ? '找到 ' + hits.length + ' 篇' : '没找到……换个词试试？';
      box.innerHTML = hits.map(function (p) {
        var body = snippetHtml(plain(p.content), q);
        return '<article class="post-card"><div class="card-body">' +
          '<h2 class="card-title"><a href="' + p.url + '">' + esc(p.title) + '</a></h2>' +
          '<p class="card-excerpt">' + body + '</p>' +
          '</div></article>';
      }).join('');
    }).catch(function () { status.textContent = '索引加载失败'; });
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
