(function () {
  var nav = document.getElementById('toc');
  var list = document.getElementById('toc-list');
  var content = document.querySelector('.post-content');
  if (!nav || !list || !content) return;

  var nodes = content.querySelectorAll('h2, h3');
  if (nodes.length < 2) return;
  nav.hidden = false;

  var used = {};
  function slug(text) {
    var s = text.trim().toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
      .replace(/\s+/g, '-');
    if (!s) s = 'section';
    if (used[s]) { used[s]++; s = s + '-' + used[s]; } else { used[s] = 1; }
    return s;
  }

  var rootOl = document.createElement('ol');
  rootOl.className = 'toc-list';
  var currentLi = null;
  var links = [];

  for (var i = 0; i < nodes.length; i++) {
    var h = nodes[i];
    if (!h.id) h.id = slug(h.textContent || '');
    var a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var target = document.getElementById(this.getAttribute('href').slice(1));
      if (!target) return;
      var top = target.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({ top: top, behavior: 'smooth' });
      history.replaceState(null, '', this.getAttribute('href'));
    });
    links.push(a);

    var li = document.createElement('li');
    li.appendChild(a);
    if (h.tagName === 'H2') {
      rootOl.appendChild(li);
      currentLi = li;
    } else {
      var sub = currentLi && currentLi.querySelector(':scope > ol');
      if (!currentLi) { rootOl.appendChild(li); currentLi = li; continue; }
      if (!sub) { sub = document.createElement('ol'); sub.className = 'toc-sub'; currentLi.appendChild(sub); }
      sub.appendChild(li);
    }
  }
  list.replaceWith(rootOl);

  var targets = Array.prototype.map.call(links, function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  });

  function setActive() {
    var idx = 0;
    for (var j = 0; j < targets.length; j++) {
      if (targets[j] && targets[j].getBoundingClientRect().top <= 90) idx = j;
    }
    links.forEach(function (a, k) { a.classList.toggle('active', k === idx); });
  }
  setActive();
  window.addEventListener('scroll', setActive, { passive: true });
})();
