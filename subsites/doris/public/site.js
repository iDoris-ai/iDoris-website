// 语言切换：英文写在标签里，中文在 data-zh 属性里（可含 <b>、<br>、<a>）。选择记在 localStorage，也认 ?lang=zh。
(function () {
  var nodes = document.querySelectorAll('[data-zh]');
  var en = new Map();
  nodes.forEach(function (el) { en.set(el, el.tagName === 'META' ? el.getAttribute('content') : el.innerHTML); });
  function apply(lang) {
    nodes.forEach(function (el) {
      var value = lang === 'zh' ? el.getAttribute('data-zh') : en.get(el);
      if (el.tagName === 'META') el.setAttribute('content', value); else el.innerHTML = value;
    });
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    try { localStorage.setItem('doris-lang', lang); } catch (e) {}
  }
  var asked = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem('doris-lang'); } catch (e) {}
  var start = asked === 'zh' || asked === 'en' ? asked : saved === 'zh' ? 'zh' : 'en';
  if (start === 'zh') apply('zh');
  document.querySelectorAll('.lang button').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.lang); }); });
})();
