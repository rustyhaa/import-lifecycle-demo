/* 휴대폰 맛보기 화면. 질문 하나, 그림 하나, 눌러 볼 버튼만 둔다. 자세한 화면은 PC용 본문에 있다.
 * 폭 700px 이하(가로로 눕힌 휴대폰 포함)에서만 보인다(mobile.css). 둘러보기(?tour=)로 들어오면 원래 화면을 쓴다. */
(function () {
  if (/[?&]tour=/.test(location.search)) return;
  var root = document.documentElement, n = function (v) { return Math.round(v).toLocaleString('ko-KR'); };
  root.classList.add('m-on');
  var page = document.createElement('div');
  page.className = 'm-page';
  document.body.insertBefore(page, document.body.firstChild);
  function shell(o) {
    page.innerHTML = '<div class="m-top"><a href="https://rustyhaa.github.io/">← 박성하 홈</a><span>' + o.name + '</span></div>' +
      '<h1 class="m-h1">' + o.q + '</h1><p class="m-lead">' + o.lead + '</p>' +
      '<div class="m-card"><p class="m-say" aria-live="polite"></p><div class="m-pic"></div></div>' +
      '<div class="m-tabs" role="group" aria-label="' + o.pick + '"></div><div class="m-more"></div><p class="m-foot">' + o.foot + '</p>';
    var tabs = page.querySelector('.m-tabs');
    function show(k) {
      Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === k)); });
      var v = o.view(k);
      page.querySelector('.m-say').innerHTML = '<b>' + v.big + '</b><span>' + v.say + '</span>';
      page.querySelector('.m-pic').innerHTML = v.pic;
      page.querySelector('.m-more').innerHTML = v.rows ? '<div class="m-card"><h2 class="m-h2">' + v.title + '</h2>' + v.rows.map(function (r) { return '<div class="m-row"><span>' + r[0] + '</span><b' + (v.date ? ' class="d"' : '') + '>' + r[1] + '</b></div>'; }).join('') + '</div>' : '';
    }
    o.tabs.forEach(function (t, i) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span>' + t[0] + '</span>' + (t[1] != null ? '<b>' + t[1] + '</b>' : ''); b.onclick = function () { show(i); }; tabs.appendChild(b); });
    show(0);
  }
  // 그리지 못하면 원래 화면으로 돌아간다
  function fail() { root.classList.remove('m-on'); page.remove(); window.dispatchEvent(new Event('resize')); }
  function run(f) { document.addEventListener('DOMContentLoaded', function () { try { var p = f(); if (p && p.catch) p.catch(fail); } catch (e) { fail(); } }); }

  run(function () {
    // 도달 주 계산은 본문(index.html)과 같다: 첫 입고부터 합의 수량의 80%가 팔릴 때까지
    var R = window.SR_DATA.items.map(function (r) {
      var W = r.W0, t0 = W.findIndex(function (x) { return x.inn > 0; }), k = W.findIndex(function (x, i) { return i >= t0 && x.q >= .8 * r.agreed; });
      var done = k >= 0, wk = done ? k - t0 : W.length - 1 - t0;
      return { name: r.name, plan: r.expect, wk: wk, done: done, late: wk > r.expect };
    }).sort(function (a, b) { return (b.wk - b.plan) - (a.wk - a.plan); });
    var L = R.filter(function (r) { return r.late; }).length, max = Math.max.apply(null, R.map(function (r) { return Math.max(r.wk, r.plan); }));
    shell({
      name: '품의 추적', q: '계획대로 팔리고 있나', lead: '들여온 상품 ' + R.length + '개가 계획한 기간 안에 팔렸는지 따라갑니다.',
      pick: '묶음 고르기', tabs: [['늦게 팔림', L], ['제때 팔림', R.length - L]],
      foot: '계획 수량의 80%가 팔린 때를 기준으로 셉니다. 모두 가상 데이터이고, 주별 재고와 경보는 PC 화면에서 볼 수 있습니다.',
      view: function (k) {
        return {
          big: (k ? R.length - L : L) + '개', say: k ? '계획한 기간 안에 팔렸습니다' : '계획보다 오래 걸렸습니다',
          pic: R.map(function (r) {
            var w = function (v) { return 'style="width:' + (v / max * 100).toFixed(1) + '%"'; };
            return '<div class="m-bar' + (r.late === !k ? '' : ' off') + '"><div><span>' + r.name + '</span><b>' + r.wk + '주' + (r.done ? '' : '째 판매 중') + '</b></div><p><i ' + w(Math.min(r.wk, r.plan)) + '></i>' + (r.late ? '<i class="x" ' + w(r.wk - r.plan) + '></i>' : '') + '</p></div>';
          }).join('') + '<p class="m-key"><span><i class="g"></i>계획한 기간</span><span><i></i>더 걸린 기간</span></p>'
        };
      }
    });
  });
})();
