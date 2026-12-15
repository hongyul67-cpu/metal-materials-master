/* ══════════════════════════════════════════════════════════════
   금속재료시험 마스터 — 그림 모음 (그림18 · 2026-09-30)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(배우기)과 lesson.js(수업 슬라이드)가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['슬라이드 제목(h)'…], draw:function(){ … } }
       cards — index.html 의 LEARN[].slides[].h 와 **똑같이**. 그 장의 본문 아래에 그림이 붙는다(누르면 크게).

   자료 — 교재 「금속재료·열처리기능사 필기+실기」 PART 3·5·6(텍스트): 충격값 E = WR(cosβ − cosα),
          초음파 진동 형태(종파·횡파·표면파), 크리프 곡선 1·2·3차, 입도 FGC 비교법·FGI 절단법·FGP 평적법,
          설퍼프린트 기호 SN·SI·SC·SD, 로크웰 HRBW 초경구 1.588mm·100kgf / HRC 원뿔 120°·150kgf, 기준하중 10kgf
          NCS 학습모듈 「불꽃시험」: 뿌리 C·Ni / 중앙 Ni·Cr·Mn·Si / 끝 Mn·Mo·W
          필답 기출 2018-1: 계조계 · 선원 크기·거리로 생기는 흐림(반음영)
   모양만 나타낸 그림(조직·편석·마모)은 캡션에 그렇게 적었다. 자료에 없는 수치는 넣지 않았다.
   four · micro4 · sparkparts 는 열처리 마스터 figs.js 와 같은 그림(복사). 고치면 둘 다 고친다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow, path = F.path, callout = F.callout;
  var BROWN = '#92400e';

  /* 작은 도우미 (열처리 마스터 figs.js 와 같다) */
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="' + (c || C.ink) + '"/>'; }
  function axes(x0, y0, x1, y1, xl, yl, ans) {
    return arrow(x0, y0, x1, y0, { w: 1.6, head: 9 }) + arrow(x0, y0, x0, y1, { w: 1.6, head: 9 }) +
      (xl ? t(x1, y0 + 20, xl, { a: 'e', size: 14, c: C.sub, b: 1, ans: ans }) : '') +
      (yl ? t(x0 + 8, y1 + 2, yl, { size: 14, c: C.sub, b: 1, ans: ans }) : '');
  }
  function star(x, y, r, c, k) {
    var s = '', n = k || 6;
    for (var i = 0; i < n; i++) {
      var a = i * Math.PI * 2 / n + 0.3;
      s += line(x, y, x + r * Math.cos(a), y + r * Math.sin(a), { c: c || C.red, w: 1.4 });
    }
    return s;
  }
  function grinder(cx, cy, r) {
    return F.circle(cx, cy, r, { fill: C.grayM, w: 1.6 }) + F.circle(cx, cy, r * 0.25, { fill: C.sub, c: C.sub }) +
      t(cx, cy + r + 18, '그라인더', { a: 'm', size: 13, c: C.sub });
  }
  function clip(x1, y1, x2, y2, cx, cy, r, hp) {
    var dx = x2 - x1, dy = y2 - y1, fx = x1 - cx, fy = y1 - cy;
    var a = dx * dx + dy * dy, b = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - r * r, D = b * b - 4 * a * c;
    if (D <= 0) return null;
    var sq = Math.sqrt(D), t0 = Math.max(0, (-b - sq) / (2 * a)), t1 = Math.min(1, (-b + sq) / (2 * a));
    if (hp) {
      var p0 = hp[0] * x1 + hp[1] * y1 - hp[2], pd = hp[0] * dx + hp[1] * dy;
      if (Math.abs(pd) < 1e-9) { if (p0 > 0) return null; }
      else { var tc = -p0 / pd; if (pd > 0) t1 = Math.min(t1, tc); else t0 = Math.max(t0, tc); }
    }
    if (t1 <= t0) return null;
    return [x1 + dx * t0, y1 + dy * t0, x1 + dx * t1, y1 + dy * t1];
  }
  function cline(seg, o) { return seg ? line(seg[0], seg[1], seg[2], seg[3], o) : ''; }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  /* 결정립 — 흔들린 격자의 선(가로·세로 이웃). 원 안에만 그린다. edges 를 돌려주어 교점 계산에 쓴다 */
  function grains(cx, cy, r, seed) {
    var g = 25, n = Math.ceil(r / g) + 1, P = {}, rr = rnd(seed), i, j, E = [];
    for (i = -n; i <= n; i++) for (j = -n; j <= n; j++)
      P[i + ',' + j] = [cx + i * g + (rr() - 0.5) * 11 + (j % 2 ? g / 2 : 0), cy + j * g * 0.9 + (rr() - 0.5) * 9];
    for (i = -n; i < n; i++) for (j = -n; j <= n; j++) E.push([P[i + ',' + j], P[(i + 1) + ',' + j]]);
    for (i = -n; i <= n; i++) for (j = -n; j < n; j++) { var q = P[(i + (j % 2 ? 1 : 0)) + ',' + (j + 1)]; if (q) E.push([P[i + ',' + j], q]); }
    var s = '';
    E.forEach(function (e) { s += cline(clip(e[0][0], e[0][1], e[1][0], e[1][1], cx, cy, r - 1), { c: C.sub, w: 1.2 }); });
    return { svg: s, edges: E };
  }
  function segX(a, b, c, d) {   /* 선분 ab 와 cd 의 교점 */
    var r1 = [b[0] - a[0], b[1] - a[1]], r2 = [d[0] - c[0], d[1] - c[1]], den = r1[0] * r2[1] - r1[1] * r2[0];
    if (Math.abs(den) < 1e-9) return null;
    var u = ((c[0] - a[0]) * r2[1] - (c[1] - a[1]) * r2[0]) / den, v = ((c[0] - a[0]) * r1[1] - (c[1] - a[1]) * r1[0]) / den;
    return (u >= 0 && u <= 1 && v >= 0 && v <= 1) ? [a[0] + u * r1[0], a[1] + u * r1[1]] : null;
  }
  function arc(cx, cy, r, a0, a1) {    /* 각도(도, 0=오른쪽, 90=아래) a0→a1 호 */
    var p = function (a) { a = a * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); };
    return 'M' + p(a0) + ' A' + r + ',' + r + ' 0 0,' + (a1 > a0 ? 1 : 0) + ' ' + p(a1);
  }

  return {

  /* ─────────── ① 불꽃시험 ─────────── */
  sparkparts: { cards: ['갈면 튀는 불꽃이 강의 신분증'],
    cap: '불꽃은 유선 하나하나를 뿌리 · 중앙 · 끝으로 나눠 본다 (NCS 학습모듈 「불꽃시험」)',
    draw: function () {
      var s = grinder(46, 118, 30), o = [78, 118], ends = [[430, 96], [440, 118], [430, 140]], i;
      for (i = 0; i < 3; i++) s += line(o[0], o[1], ends[i][0], ends[i][1], { c: C.orange, w: 2 });
      s += line(190, 44, 190, 176, { c: C.sub, w: 1.2, dash: '6 5' }) + line(320, 44, 320, 176, { c: C.sub, w: 1.2, dash: '6 5' });
      [[236, 104], [270, 128], [296, 110]].forEach(function (p) { s += star(p[0], p[1], 10, C.red, 8); });
      [[360, 100], [376, 126], [392, 106], [404, 134], [414, 112]].forEach(function (p) { s += star(p[0], p[1], 5, C.red, 6); s += dot(p[0] + 6, p[1] - 5, 2, C.orange); });
      s += t(134, 48, '뿌리', { a: 'm', b: 1, size: 17 }) + t(255, 48, '중앙', { a: 'm', b: 1, size: 17 }) + t(380, 48, '끝', { a: 'm', b: 1, size: 17 });
      s += callout(150, 116, 150, 158, '유선', { a: 'm', c: C.orange, tc: C.orange, b: 1 });
      s += callout(270, 138, 262, 162, '파열', { a: 'm', c: C.red, tc: C.red, b: 1 });
      s += t(134, 200, 'C · Ni 의 양', { a: 'm', b: 1, size: 15, c: C.blue , ans: 1 });
      s += t(255, 200, 'Ni · Cr · Mn · Si', { a: 'm', b: 1, size: 15, c: C.blue , ans: 1 });
      s += t(380, 200, 'Mn · Mo · W', { a: 'm', b: 1, size: 15, c: C.blue , ans: 1 });
      s += t(240, 226, '↑ 이 부분으로 무엇을 추정하나', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 244, s);
    } },

  /* ─────────── ② 브리넬 · 경도 ─────────── */
  brinell: { cards: ['초경구로 눌러 자국 크기로 경도 판단', '브리넬 경도 HBW'],
    cap: '브리넬 — 지름 D 초경구를 하중 P 로 눌러, 남은 자국의 지름 d 를 잰다. 자국이 작을수록 단단하다',
    draw: function () {
      var s = '';
      /* 누르는 중 (단면) */
      s += t(30, 22, '누르는 중', { b: 1, size: 17 });
      s += path('M30,150 H91.5 A60,60 0 0,0 168.5,150 H230 V214 H30 Z', { fill: C.grayL, w: 2 });
      s += F.circle(130, 104, 60, { fill: C.blueL, c: C.blue, w: 2 });
      s += F.dim(70, 104, 190, 104, 'D', { c: C.blue, size: 16 });
      s += arrow(130, 10, 130, 42, { c: C.red, w: 3, head: 12 });
      s += t(142, 22, 'P', { b: 1, c: C.red, size: 18 });
      s += t(130, 198, '시험편', { a: 'm', size: 14, c: C.sub, halo: false });
      /* 뺀 뒤 (자국) */
      s += t(370, 22, '뺀 뒤 — 자국', { a: 'm', b: 1, size: 17 });
      s += path('M270,120 H319 A70,70 0 0,0 421,120 H470 V214 H270 Z', { fill: C.grayL, w: 2 });
      s += F.dim(319, 120, 421, 120, 'd (압흔 지름)', { off: 30, c: C.red, size: 15 });
      s += line(421, 142, 452, 142, { c: C.sub, w: 1, dash: '4 3' });
      s += F.dim(452, 120, 452, 142, '', { c: C.ink });
      s += t(460, 131, 'h', { b: 1, size: 16 });
      s += t(370, 178, '확대경으로 d 를 잰다', { a: 'm', size: 14, c: C.sub, halo: false });
      s += box(20, 228, 440, 34, { fill: C.yellowL, c: C.orange, w: 1.2 });
      s += t(240, 245, 'd 가 작을수록 → HB 가 크다(단단하다)', { a: 'm', b: 1, size: 15, c: C.orange, halo: false });
      return F.svg(480, 274, s);
    } },

  hard4: { cards: ['경도시험 4형제'],
    cap: '경도시험 4형제 — 무엇으로 누르고(압입자) 무엇을 재는지 짝지어 본다',
    draw: function () {
      var s = '', xs = [60, 180, 300, 420], i;
      for (i = 0; i < 4; i++) {
        s += box(xs[i] - 54, 116, 108, 30, { fill: C.grayL, w: 1.4, r: 3 });
        if (i < 3) s += box(xs[i] - 8, 30, 16, i === 0 ? 34 : 50, { fill: C.grayM, r: 2, w: 1.2 });
      }
      /* 브리넬 — 초경구 */
      s += F.circle(60, 86, 26, { fill: C.blueL, c: C.blue, w: 1.8 });
      /* 비커스 — 사각뿔 136° */
      s += F.poly([[180 - 44, 98], [180 + 44, 98], [180, 116]], { close: 1, fill: C.greenL, c: C.green, w: 1.8 }) +
        line(180, 98, 180, 116, { c: C.green, w: 1 }) + line(180, 80, 180, 98, { c: C.grayM, w: 16 });
      s += t(180, 90, '136°', { a: 'm', size: 13, b: 1, c: C.green });
      /* 로크웰 C — 원뿔 120° */
      s += F.poly([[300 - 22, 104], [300 + 22, 104], [300, 116]], { close: 1, fill: C.redL, c: C.red, w: 1.8 }) +
        line(300, 80, 300, 104, { c: C.grayM, w: 16 });
      s += t(300, 92, '120°', { a: 'm', size: 13, b: 1, c: C.red });
      /* 쇼어 — 해머 낙하 · 반발 */
      s += box(406, 22, 28, 94, { fill: C.paper, c: C.sub, w: 1.2, r: 3 });
      s += box(412, 76, 16, 22, { fill: C.purpleL, c: C.purple, r: 3, w: 1.4 });
      s += arrow(446, 44, 446, 104, { c: C.purple, w: 1.6, head: 8 }) + arrow(456, 104, 456, 60, { c: C.orange, w: 1.6, head: 8 });
      var nm = ['브리넬 HBW', '비커스 HV', '로크웰 HRC', '쇼어 HS'], cl = [C.blue, C.green, C.red, C.purple],
        tool = ['초경구', '다이아 사각뿔', '다이아 원뿔', '해머 낙하'], ms = ['자국 지름', '자국 대각선', '눌린 깊이', '튀어 오른 높이'];
      for (i = 0; i < 4; i++) {
        s += t(xs[i], 168, nm[i], { a: 'm', b: 1, c: cl[i] });
        s += t(xs[i], 192, tool[i], { a: 'm', size: 14 });
        s += t(xs[i], 214, '→ ' + ms[i], { a: 'm', size: 13, c: C.sub, b: 1 });
      }
      s += box(20, 230, 440, 30, { fill: C.grayL, c: C.edge, w: 1 });
      s += t(240, 245, '앞의 셋은 눌러서(압입) · 쇼어는 튀겨서(반발)', { a: 'm', b: 1, size: 14, halo: false });
      return F.svg(480, 272, s);
    } },

  rockwell: { cards: ['경도시험 4형제'],
    cap: '로크웰 — 기준하중으로 기준을 잡고, 시험하중을 걸었다 뺀 뒤 남은 깊이 차 h 로 경도를 읽는다',
    draw: function () {
      var s = '', xs = [80, 240, 400], tip = [118, 142, 130],
        ttl = ['① 기준하중', '② 시험하중', '③ 기준하중으로'], sub = ['10 kgf', '150 kgf (HRC)', '되돌림'];
      for (var i = 0; i < 3; i++) {
        var x = xs[i], tp = tip[i];
        s += box(x - 62, 110, 124, 44, { fill: C.grayL, w: 1.4, r: 3 });
        s += box(x - 10, 40, 20, tp - 16 - 40, { fill: C.grayM, r: 2, w: 1.2 });
        s += F.poly([[x - 12, tp - 16], [x + 12, tp - 16], [x, tp]], { close: 1, fill: C.redL, c: C.red, w: 1.6 });
        s += t(x, 22, ttl[i], { a: 'm', b: 1, size: 15 });
        s += t(x, 170, sub[i], { a: 'm', size: 14, b: 1, c: i === 1 ? C.red : C.ink, ans: i < 2 });
      }
      s += line(318, 118, 470, 118, { c: C.blue, w: 1, dash: '4 3' }) + line(318, 130, 470, 130, { c: C.blue, w: 1, dash: '4 3' });
      s += F.dim(462, 118, 462, 130, '', { c: C.blue });
      s += t(454, 102, 'h', { a: 'e', b: 1, c: C.blue, size: 17 });
      s += box(20, 190, 214, 70, { fill: C.redL, c: C.red, w: 1.2 });
      s += t(127, 208, 'HRC', { a: 'm', b: 1, c: C.red, halo: false });
      s += t(127, 230, '다이아몬드 원뿔 120°', { a: 'm', size: 14, halo: false, ans: 1 });
      s += t(127, 249, '시험하중 150 kgf', { a: 'm', size: 14, halo: false, ans: 1 });
      s += box(246, 190, 214, 70, { fill: C.yellowL, c: C.orange, w: 1.2 });
      s += t(353, 208, 'HRB', { a: 'm', b: 1, c: C.orange, halo: false });
      s += t(353, 230, '초경구 1.588 mm', { a: 'm', size: 14, halo: false, ans: 1 });
      s += t(353, 249, '시험하중 100 kgf', { a: 'm', size: 14, halo: false, ans: 1 });
      return F.svg(480, 272, s);
    } },

  /* ─────────── ③ 충격시험 ─────────── */
  pendulum: { cards: ['추로 때려 부러뜨려 인성 측정', '충격에너지 E 와 충격값'],
    cap: '샤르피 충격시험 — 해머를 α 만큼 들었다 놓아 시험편을 깨고, 반대쪽으로 올라간 각 β 로 흡수 에너지를 구한다',
    draw: function () {
      var s = '', O = [170, 40], R = 150, a = 60 * Math.PI / 180, b = 32 * Math.PI / 180;
      var A = [O[0] - R * Math.sin(a), O[1] + R * Math.cos(a)], B = [O[0] + R * Math.sin(b), O[1] + R * Math.cos(b)];
      s += box(140, 24, 60, 10, { fill: C.grayM, r: 2, w: 1 });
      s += line(O[0], O[1], O[0], O[1] + R + 20, { c: C.sub, w: 1, dash: 'center' });
      /* 흔들린 길 */
      s += path(arc(O[0], O[1], R + 26, 90 + 60, 90 - 32), { c: C.orange, w: 1.6, dash: '6 5' });
      var e = 90 - 32, ex = O[0] + (R + 26) * Math.cos(e * Math.PI / 180), ey = O[1] + (R + 26) * Math.sin(e * Math.PI / 180);
      s += arrow(ex - 8, ey + 9, ex, ey, { c: C.orange, w: 1.6, head: 10 });
      /* 해머 — 처음 / 올라간 뒤 */
      s += line(O[0], O[1], A[0], A[1], { w: 2.4 }) + F.circle(A[0], A[1], 17, { fill: C.blueL, c: C.blue, w: 2 });
      s += line(O[0], O[1], B[0], B[1], { w: 1.6, dash: '6 4', c: C.sub }) + F.circle(B[0], B[1], 17, { fill: C.paper, c: C.sub, w: 1.6, dash: '5 4' });
      s += dot(O[0], O[1], 5);
      /* 각 */
      s += path(arc(O[0], O[1], 44, 90, 150), { c: C.blue, w: 2 }) + t(140, 104, 'α', { a: 'm', b: 1, c: C.blue, size: 18 });
      s += path(arc(O[0], O[1], 56, 90, 58), { c: C.red, w: 2 }) + t(196, 108, 'β', { a: 'm', b: 1, c: C.red, size: 18 });
      s += t(A[0] - 22, A[1] + 1, 'W', { a: 'e', b: 1, c: C.blue, size: 17 });
      s += t((O[0] + A[0]) / 2 - 12, (O[1] + A[1]) / 2 - 4, 'R', { a: 'e', b: 1, size: 17 });
      /* 시험편 */
      s += box(150, O[1] + R - 6, 40, 12, { fill: C.grayM, r: 2, w: 1.4 });
      s += callout(172, O[1] + R + 6, 214, 236, '시험편(노치)', { size: 14 });
      /* 식 */
      s += box(290, 60, 176, 120, { fill: C.grayL, c: C.edge, w: 1 });
      s += t(378, 82, '흡수 에너지', { a: 'm', b: 1, size: 14, c: C.sub, halo: false });
      s += t(378, 108, 'E = W·R(cos β − cos α)', { a: 'm', b: 1, size: 15, halo: false });
      s += t(378, 138, '충격값 = E ÷ A₀', { a: 'm', b: 1, size: 15, halo: false });
      s += t(378, 162, 'A₀ : 노치부 단면적', { a: 'm', size: 13, c: C.sub, halo: false });
      s += t(378, 212, '많이 흡수할수록', { a: 'm', size: 14, c: C.red, b: 1 }) + t(378, 232, 'β 가 작다 → 질기다', { a: 'm', size: 14, c: C.red, b: 1 });
      return F.svg(480, 256, s);
    } },

  transition: { cards: ['천이온도 · 취성'],
    cap: '천이온도 — 온도가 내려가다 어느 지점에서 충격값이 뚝 떨어진다. 그 아래에서는 취성 파괴',
    draw: function () {
      var s = axes(60, 200, 456, 36, '온도 →', '충격값');
      s += path('M74,184 C150,182 190,176 222,150 S266,72 330,62 L440,58', { c: C.blue, w: 3.2 });
      s += line(246, 44, 246, 200, { c: C.red, w: 1.8, dash: '6 4' });
      s += t(246, 30, '천이온도', { a: 'm', b: 1, c: C.red, ans: 1 });
      s += t(140, 150, '저온 —', { a: 'm', b: 1, c: C.red, size: 15 }) + t(140, 170, '취성', { a: 'm', b: 1, c: C.red, ans: 1 });
      s += t(140, 124, '뚝 부러진다', { a: 'm', size: 13, c: C.sub });
      s += t(380, 90, '고온 — 연성', { a: 'm', b: 1, c: C.green }) + t(380, 112, '늘어나며 버틴다', { a: 'm', size: 13, c: C.sub });
      s += box(20, 232, 440, 32, { fill: C.blueL, c: C.blue, w: 1.2 });
      s += t(240, 248, '천이온도가 낮은 재료일수록 추운 곳에서 안전', { a: 'm', b: 1, size: 14, c: C.blue, halo: false });
      return F.svg(480, 276, s);
    } },

  charpyIzod: { cards: ['천이온도 · 취성'],
    cap: '샤르피는 양 끝을 받치고 노치 반대편을 때린다 · 아이조드는 한쪽을 물리고 노치 쪽을 때린다',
    draw: function () {
      var s = '';
      s += t(120, 28, '샤르피 (Charpy)', { a: 'm', b: 1, c: C.blue });
      s += box(40, 60, 160, 22, { fill: C.grayM, r: 2, w: 1.6 });
      s += F.poly([[113, 82], [120, 70], [127, 82]], { close: 1, fill: C.paper, c: C.red, w: 1.6 });
      s += box(34, 82, 18, 26, { fill: C.sub, c: C.sub, r: 2 }) + box(188, 82, 18, 26, { fill: C.sub, c: C.sub, r: 2 });
      s += arrow(120, 24 + 16, 120, 56, { c: C.red, w: 3, head: 12 });
      s += callout(127, 80, 170, 126, '노치', { c: C.red, tc: C.red, b: 1, size: 14 });
      s += t(120, 158, '양 끝을 받친다', { a: 'm', size: 14 }) + t(120, 180, '노치 반대편을 때린다', { a: 'm', size: 14, b: 1, c: C.red });
      s += line(240, 20, 240, 190, { c: C.grayM, w: 1.4, dash: '6 5' });
      s += t(360, 28, '아이조드 (Izod)', { a: 'm', b: 1, c: C.green });
      s += box(340, 50, 22, 100, { fill: C.grayM, r: 2, w: 1.6 });
      s += box(300, 110, 40, 40, { fill: C.sub, c: C.sub, r: 2 }) + box(362, 110, 40, 40, { fill: C.sub, c: C.sub, r: 2 });
      s += F.poly([[362, 104], [352, 110], [362, 116]], { close: 1, fill: C.paper, c: C.red, w: 1.6 });
      s += arrow(420, 70, 366, 70, { c: C.red, w: 3, head: 12 });
      s += callout(356, 110, 420, 100, '노치', { c: C.red, tc: C.red, b: 1, size: 14 });
      s += t(360, 168, '한쪽만 물린다(외팔보)', { a: 'm', size: 14 }) + t(360, 190, '노치 쪽을 때린다', { a: 'm', size: 14, b: 1, c: C.red });
      return F.svg(480, 206, s);
    } },

  /* ─────────── ④ 조직시험 ─────────── */
  prep: { cards: ['갈고 → 부식시키고 → 들여다본다'],
    cap: '조직시험 순서 — 절단 → 마운팅 → 연마 → 폴리싱 → 부식 → 관찰. 시편과 관찰 목적에 따라 준비 단계가 달라진다',
    draw: function () {
      var s = '', cells = [], i;
      for (i = 0; i < 6; i++) cells.push([24 + (i % 3) * 150, 18 + Math.floor(i / 3) * 118]);
      var nm = ['절단', '마운팅', '연마', '폴리싱', '부식', '관찰'];
      var sub = ['보고 싶은 면', '작으면 수지에', '거친 → 고운 사포', '거울면까지', '나이탈', '금속현미경'];
      cells.forEach(function (c, k) {
        s += box(c[0], c[1], 132, 104, { fill: C.paper, c: C.edge, w: 1.4, r: 10 });
        s += F.num(c[0] + 14, c[1] + 14, String(k + 1), { c: C.blue, r: 11, size: 13 });
        s += t(c[0] + 66, c[1] + 72, nm[k], { a: 'm', b: 1, size: 16 });
        s += t(c[0] + 66, c[1] + 92, sub[k], { a: 'm', size: 13, c: C.sub });
        if (k % 3 < 2) s += arrow(c[0] + 134, c[1] + 44, c[0] + 148, c[1] + 44, { w: 1.8, head: 8 });
      });
      var x, y;
      /* 1 절단 — 봉 + 톱날 선 */
      x = cells[0][0] + 66; y = cells[0][1] + 38;
      s += box(x - 44, y - 8, 88, 18, { fill: C.grayM, r: 3, w: 1.2 }) + line(x + 8, y - 20, x + 8, y + 22, { c: C.red, w: 2, dash: '4 3' });
      /* 2 마운팅 — 수지 원기둥 안의 시편 */
      x = cells[1][0] + 66; y = cells[1][1] + 38;
      s += box(x - 26, y - 20, 52, 38, { fill: C.orangeL, c: C.orange, r: 8, w: 1.4 }) + box(x - 9, y + 2, 18, 14, { fill: C.grayM, r: 2, w: 1.2 });
      /* 3 연마 — 사포 + 90° 돌리기 */
      x = cells[2][0] + 66; y = cells[2][1] + 38;
      s += box(x - 42, y + 6, 84, 12, { fill: C.yellowL, c: C.orange, r: 2, w: 1.2 });
      for (i = 0; i < 6; i++) s += dot(x - 34 + i * 13, y + 12, 1.6, C.orange);
      s += box(x - 10, y - 14, 20, 20, { fill: C.grayM, r: 2, w: 1.2 }) + path(arc(x, y - 4, 20, 200, 290), { c: C.blue, w: 1.6 });
      s += t(x + 30, y - 20, '90°', { size: 13, b: 1, c: C.blue });
      /* 4 폴리싱 — 회전 원판 */
      x = cells[3][0] + 66; y = cells[3][1] + 40;
      s += '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="46" ry="12" fill="' + C.blueL + '" stroke="' + C.blue + '" stroke-width="1.4"/>';
      s += box(x - 8, y - 16, 16, 18, { fill: C.grayM, r: 2, w: 1.2 }) + arrow(x + 22, y + 14, x - 6, y + 14, { c: C.blue, w: 1.4, head: 7 });
      /* 5 부식 — 스포이트 + 방울 */
      x = cells[4][0] + 66; y = cells[4][1] + 34;
      s += box(x - 5, y - 22, 10, 26, { fill: C.grayL, r: 3, w: 1.2 }) + F.circle(x, y - 26, 7, { fill: C.grayM, w: 1.2 });
      s += path('M' + x + ',' + (y + 8) + ' q-5,8 0,10 q5,-2 0,-10 z', { fill: C.orange, c: C.orange, w: 1 });
      s += box(x - 30, y + 20, 60, 8, { fill: C.grayM, r: 2, w: 1.2 });
      /* 6 관찰 — 현미경 */
      x = cells[5][0] + 66; y = cells[5][1] + 36;
      s += box(x - 6, y - 26, 12, 20, { fill: C.blueL, c: C.blue, r: 2, w: 1.2 }) + box(x - 5, y - 6, 10, 18, { fill: C.grayM, r: 2, w: 1.2 }) +
        box(x - 28, y + 16, 56, 6, { fill: C.grayM, r: 2, w: 1.2 }) + line(x + 22, y - 20, x + 22, y + 16, { w: 2 });
      return F.svg(480, 258, s);
    } },

  scope: { cards: ['갈고 → 부식시키고 → 들여다본다'],
    cap: '금속현미경 — 빛이 통하지 않는 금속은 위에서 빛을 비춰 반사된 빛으로 본다. 총배율 = 대물 × 접안',
    draw: function () {
      var s = '';
      s += box(96, 30, 44, 30, { fill: C.blueL, c: C.blue, r: 4 });
      s += box(104, 60, 28, 88, { fill: C.grayL, w: 1.4, r: 2 });
      s += box(100, 148, 36, 24, { fill: C.redL, c: C.red, r: 4 });
      s += box(60, 196, 116, 12, { fill: C.grayM, r: 2, w: 1.2 });
      s += box(96, 188, 44, 8, { fill: C.orangeL, c: C.orange, r: 1, w: 1 });
      /* 빛 — 옆에서 들어와 아래로, 반사되어 위로 */
      s += arrow(30, 100, 110, 100, { c: C.orange, w: 1.8, head: 9 }) + line(110, 100, 118, 100, { c: C.orange, w: 1.8 });
      s += arrow(114, 104, 114, 184, { c: C.orange, w: 1.6, head: 8 }) + arrow(124, 184, 124, 64, { c: C.orange, w: 1.6, head: 8, dash: '5 4' });
      s += t(26, 88, '빛', { b: 1, c: C.orange });
      s += callout(140, 44, 180, 44, '접안렌즈 — 눈 쪽', { c: C.blue, tc: C.blue, b: 1, ans: 1 });
      s += callout(136, 160, 180, 160, '대물렌즈 — 시편 쪽', { c: C.red, tc: C.red, b: 1, ans: 1 });
      s += callout(140, 192, 180, 200, '시편 (거울면)', { size: 14 });
      s += callout(124, 120, 180, 110, '반사된 빛', { c: C.orange, tc: C.orange, size: 14 });
      s += box(20, 222, 440, 36, { fill: C.greenL, c: C.green, w: 1.2 });
      s += t(240, 240, '총배율 = 대물 배율 × 접안 배율  (40 × 10 = 400배)', { a: 'm', b: 1, size: 15, c: C.green, halo: false, ans: 1 });
      return F.svg(480, 270, s);
    } },

  /* ─────────── 필답 ① ─────────── */
  sulfur: { cards: ['황(S)의 분포 = 편석'],
    cap: '설퍼프린트 — 인화지에 황(S)이 갈색 점으로 찍힌다. 몰린 자리로 편석을 가린다 (모양만 나타낸 그림)',
    draw: function () {
      var s = '', xs = [62, 180, 298, 416], R = 50, cy = 86, rr = rnd(11), i, k;
      /* 밀도 함수 — 반지름 비율 q(0 중심 ~ 1 바깥) 에서 점이 찍힐 확률 */
      var dens = [function (q) { return 0.9 - 0.75 * q; }, function (q) { return 0.12 + 0.8 * q * q; },
        function (q) { return q < 0.28 ? 1 : 0.06; }, null];
      for (i = 0; i < 4; i++) {
        s += F.circle(xs[i], cy, R, { fill: '#fffbeb', c: C.ink, w: 1.8 });
        if (dens[i]) {
          for (k = 0; k < 420; k++) {
            var a = rr() * Math.PI * 2, q = Math.sqrt(rr()), x = xs[i] + (R - 4) * q * Math.cos(a), y = cy + (R - 4) * q * Math.sin(a);
            if (rr() < dens[i](q)) s += dot(x.toFixed(1), y.toFixed(1), 1.4, BROWN);
          }
        } else {
          [[-22, -18], [16, -26], [24, 12], [-10, 20], [-28, 10], [4, -2], [10, 30]].forEach(function (p) {
            for (k = 0; k < 9; k++) s += dot((xs[3] + p[0] + (rr() - 0.5) * 9).toFixed(1), (cy + p[1] + (rr() - 0.5) * 9).toFixed(1), 1.6, BROWN);
          });
        }
      }
      var nm = ['정편석', '역편석', '중심부편석', '점상편석'], sym = ['SN', 'SI', 'SC', 'SD'],
        sub = ['중심으로\n갈수록 많다', '바깥쪽이\n많다', '중심에\n짙게 몰림', '점 모양으로\n흩어짐'];
      for (i = 0; i < 4; i++) {
        s += t(xs[i], 160, nm[i], { a: 'm', b: 1, ans: 1 }) + t(xs[i], 182, sym[i], { a: 'm', b: 1, size: 15, c: BROWN, ans: 1 }) +
          t(xs[i], 212, sub[i], { a: 'm', size: 13, c: C.sub });
      }
      return F.svg(480, 238, s);
    } },

  grainfg: { cards: ['FGC · FGI · FGP'],
    cap: '페라이트 결정입도 — FGC 비교법(표준 그림과 비교) · FGI 절단법(직선이 자르는 수) · FGP 평적법(원 안의 수)',
    draw: function () {
      var s = '', xs = [82, 240, 398], cy = 96, R = 60, i;
      var G = [grains(xs[0], cy, R, 5), grains(xs[1], cy, R, 5), grains(xs[2], cy, R, 5)];
      for (i = 0; i < 3; i++) s += F.circle(xs[i], cy, R, { fill: C.paper, c: C.ink, w: 2 }) + G[i].svg;
      /* FGC — 표준 그림 */
      s += box(xs[0] + 34, cy - 70, 38, 38, { fill: C.blueL, c: C.blue, r: 3, w: 1.4 });
      s += line(xs[0] + 34, cy - 51, xs[0] + 72, cy - 51, { c: C.blue, w: 1 }) + line(xs[0] + 53, cy - 70, xs[0] + 53, cy - 32, { c: C.blue, w: 1 });
      s += t(xs[0] + 53, cy - 80, '표준 그림', { a: 'm', size: 13, b: 1, c: C.blue });
      /* FGI — 직선 */
      var a = [xs[1] - R, cy + 14], b = [xs[1] + R, cy - 14];
      s += line(a[0], a[1], b[0], b[1], { c: C.red, w: 2.4 });
      G[1].edges.forEach(function (e) {
        var p = segX(a, b, e[0], e[1]);
        if (p && Math.hypot(p[0] - xs[1], p[1] - cy) < R - 2) s += dot(p[0].toFixed(1), p[1].toFixed(1), 3.4, C.red);
      });
      /* FGP — 원 */
      var r2 = 36;
      s += F.circle(xs[2], cy, r2, { fill: 'none', c: C.green, w: 2.4 });
      G[2].edges.forEach(function (e) {
        var sg = clip(e[0][0], e[0][1], e[1][0], e[1][1], xs[2], cy, r2);
        if (!sg) return;
        [[sg[0], sg[1]], [sg[2], sg[3]]].forEach(function (p) {
          if (Math.abs(Math.hypot(p[0] - xs[2], p[1] - cy) - r2) < 0.6) s += dot(p[0].toFixed(1), p[1].toFixed(1), 3, C.green);
        });
      });
      var nm = ['FGC', 'FGI', 'FGP'], kr = ['비교법', '절단법', '평적법'], sub = ['표준 그림과\n견준다', '직선이 자른\n결정립 수', '원 안 + 원주 위\n결정립 수'],
        cl = [C.blue, C.red, C.green];
      for (i = 0; i < 3; i++) {
        s += t(xs[i], 180, nm[i] + ' ' + kr[i], { a: 'm', b: 1, c: cl[i], ans: 1 });
        s += t(xs[i], 210, sub[i], { a: 'm', size: 13, c: C.sub });
      }
      return F.svg(480, 236, s);
    } },

  wear3: { cards: ['세 가지 마모'],
    cap: '마모의 세 종류 — 단단한 알갱이가 긁는다(연삭) · 붙었다 떨어진다(응착) · 녹이 벗겨진다(부식) (모양만 나타낸 그림)',
    draw: function () {
      var s = '', xs = [20, 175, 330], i;
      for (i = 0; i < 3; i++) {
        var x = xs[i];
        s += box(x, 96, 130, 54, { fill: C.grayL, w: 1.6, r: 3 });
        s += box(x + 14, 40, 102, 30, { fill: C.blueL, c: C.blue, w: 1.6, r: 3 });
        s += arrow(x + 40, 32, x + 100, 32, { c: C.blue, w: 1.8, head: 9 });
      }
      /* 연삭 — 단단한 알갱이가 긁어 홈 */
      s += F.poly([[xs[0] + 58, 70], [xs[0] + 74, 70], [xs[0] + 66, 100]], { close: 1, fill: C.ink, c: C.ink, w: 1 });
      s += path('M' + (xs[0] + 20) + ',96 L' + (xs[0] + 30) + ',104 L' + (xs[0] + 56) + ',104 L' + (xs[0] + 62) + ',96', { c: C.red, w: 1.6, fill: C.paper });
      s += F.poly([[xs[0] + 80, 90], [xs[0] + 88, 86], [xs[0] + 86, 94]], { close: 1, fill: C.red, c: C.red, w: 1 });
      /* 응착 — 돌기가 붙었다가 떨어져 옮겨감 */
      s += box(xs[1] + 50, 70, 16, 26, { fill: C.orangeL, c: C.orange, w: 1.4, r: 2 });
      s += box(xs[1] + 84, 70, 14, 10, { fill: C.grayM, c: C.ink, w: 1.2, r: 2 });
      s += path('M' + (xs[1] + 80) + ',96 q7,8 14,0', { c: C.red, w: 1.6, fill: C.paper });
      s += callout(xs[1] + 58, 84, xs[1] + 20, 84, '붙음', { c: C.orange, tc: C.orange, size: 13, b: 1 });
      /* 부식 — 산화막이 벗겨진다 */
      s += box(xs[2], 96, 130, 8, { fill: '#fed7aa', c: C.orange, w: 1, r: 1 });
      s += box(xs[2] + 60, 96, 30, 8, { fill: C.grayL, c: C.grayL, w: 0, r: 0 });
      [[xs[2] + 94, 84], [xs[2] + 104, 88], [xs[2] + 98, 76]].forEach(function (p) { s += box(p[0], p[1], 8, 4, { fill: '#fed7aa', c: C.orange, w: 1, r: 1 }); });
      s += callout(xs[2] + 20, 100, xs[2] + 14, 126, '녹(부식 생성물)', { c: C.orange, tc: C.orange, size: 13, a: 's' });
      var nm = ['연삭 마모', '응착 마모', '부식 마모'], sub = ['단단한 입자·돌기가\n표면을 긁어낸다', '달라붙었다 떨어지며\n떨어져 나간다', '녹이 상대 운동으로\n벗겨져 나간다'];
      for (i = 0; i < 3; i++) {
        s += t(xs[i] + 65, 176, nm[i], { a: 'm', b: 1, ans: 1 });
        s += t(xs[i] + 65, 208, sub[i], { a: 'm', size: 13, c: C.sub });
      }
      return F.svg(480, 234, s);
    } },

  /* ─────────── 필답 ② ─────────── */
  waves: { cards: ['파의 종류 3가지'],
    cap: '초음파의 세 가지 — 진동 방향이 진행 방향과 같으면 종파, 수직이면 횡파, 표면을 따라가면 표면파',
    draw: function () {
      var s = '', i, x;
      /* 종파 — 촘촘·성김 */
      for (i = 0; i < 22; i++) { x = 30 + i * 13 + 8 * Math.sin(i * 0.6); s += line(x, 30, x, 64, { c: C.blue, w: 1.6 }); }
      s += arrow(320, 47, 356, 47, { w: 2, head: 9 }) + t(338, 32, '진행', { a: 'm', size: 13, c: C.sub });
      s += arrow(378, 47, 408, 47, { c: C.red, w: 2, head: 8, both: 1 }) + t(393, 32, '진동', { a: 'm', size: 13, c: C.red });
      s += t(30, 84, '종파 (L파) — 진동 ∥ 진행 · 가장 빠르다', { b: 1, size: 15, c: C.blue });
      /* 횡파 — 사인 */
      var p = [];
      for (i = 0; i <= 60; i++) p.push([30 + i * 4.7, 128 + 16 * Math.sin(i * 0.36)]);
      s += F.poly(p, { c: C.green, w: 2 });
      for (i = 0; i <= 60; i += 5) s += dot(p[i][0].toFixed(1), p[i][1].toFixed(1), 3, C.green);
      s += arrow(320, 128, 356, 128, { w: 2, head: 9 });
      s += arrow(393, 112, 393, 144, { c: C.red, w: 2, head: 8, both: 1 });
      s += t(30, 166, '횡파 (S파 · 전단파) — 진동 ⊥ 진행', { b: 1, size: 15, c: C.green });
      /* 표면파 — 표면 가까이 타원 운동 */
      s += box(24, 196, 290, 50, { fill: C.grayL, w: 1.4, r: 2 });
      for (i = 0; i < 7; i++) {
        x = 48 + i * 40;
        s += '<ellipse cx="' + x + '" cy="206" rx="7" ry="10" fill="none" stroke="' + C.purple + '" stroke-width="1.6"/>';
        s += '<ellipse cx="' + x + '" cy="228" rx="3.5" ry="5" fill="none" stroke="' + C.purple + '" stroke-width="1.2"/>';
      }
      s += arrow(320, 200, 356, 200, { w: 2, head: 9 });
      s += t(330, 222, '표면을 따라', { size: 13, c: C.sub });
      s += t(30, 266, '표면파 (레일리파) — 표면 얇은 층에 에너지가 모인다', { b: 1, size: 15, c: C.purple });
      return F.svg(480, 282, s);
    } },

  penumbra: { cards: ['계조계 · 반음영'],
    cap: '반음영 — 선원이 점이 아니라 크기가 있어 모서리 그림자가 흐려진다. 선원이 클수록 · 시험체–필름이 멀수록 흐리다',
    draw: function () {
      var s = '', S1 = [206, 40], S2 = [266, 40], E = [250, 150], fy = 230;
      var xa = S1[0] + (E[0] - S1[0]) * (fy - S1[1]) / (E[1] - S1[1]), xb = S2[0] + (E[0] - S2[0]) * (fy - S2[1]) / (E[1] - S2[1]);
      s += box(S1[0], S1[1] - 8, S2[0] - S1[0], 12, { fill: C.orange, c: C.orange, r: 3 });
      s += t(236, 20, '선원 (크기)', { a: 'm', b: 1, c: C.orange, size: 15 });
      s += box(90, 150, 160, 24, { fill: C.grayM, w: 1.6, r: 2 });
      s += t(170, 162, '시험체', { a: 'm', b: 1, size: 15, halo: false });
      /* 광선 */
      s += line(S1[0], S1[1], xa, fy, { c: C.orange, w: 1.2, dash: '5 4' }) + line(S2[0], S2[1], xb, fy, { c: C.orange, w: 1.2, dash: '5 4' });
      s += line(S2[0], S2[1], 420, fy, { c: C.orange, w: 1, dash: '2 5' }) + line(S1[0], S1[1], 400, fy, { c: C.orange, w: 1, dash: '2 5' });
      /* 필름 — 그림자 · 반음영 · 밝은 곳 */
      s += box(40, fy, 400, 16, { fill: C.paper, c: C.ink, w: 1.4, r: 1 });
      s += box(40, fy, xb - 40, 16, { fill: '#9ca3af', c: C.ink, w: 1.4, r: 1 });
      for (var k = 0; k < 8; k++) s += box(xb + k * (xa - xb) / 8, fy + 1, (xa - xb) / 8 + 0.5, 14, { fill: C.ink, c: 'none', w: 0, r: 0 }).replace('fill="' + C.ink + '"', 'fill="#9ca3af" fill-opacity="' + (1 - k / 8).toFixed(2) + '"');
      s += t(40, fy + 30, '필름', { size: 14, b: 1, c: C.sub });
      s += F.dim(xb, fy + 16, xa, fy + 16, '', { off: 14, side: -1, c: C.red });
      s += t((xa + xb) / 2, fy + 44, '반음영 (흐림)', { a: 'm', b: 1, c: C.red, ans: 1 });
      /* 거리 */
      s += F.dim(456, 40, 456, 150, '', { c: C.sub }) + t(446, 96, '선원–시험체', { a: 'e', size: 13, c: C.sub });
      s += F.dim(456, 150, 456, fy, '', { c: C.blue }) + t(446, 190, '시험체–필름', { a: 'e', size: 13, c: C.blue, b: 1 });
      return F.svg(480, 290, s);
    } },

  creep: { cards: ['고온에서 천천히 늘어남'],
    cap: '크리프 곡선 — 일정한 하중에서도 시간이 지나며 늘어난다. 온도·응력이 높으면 더 빨리 끊어진다',
    draw: function () {
      var s = axes(56, 204, 460, 34, '시간 →', '변형');
      s += line(56, 204, 56, 178, { c: C.blue, w: 3 });
      s += path('M56,178 C80,150 110,142 150,136 L300,118 C360,110 390,90 412,52', { c: C.blue, w: 3.2 });
      s += t(420, 50, '파단', { b: 1, c: C.red, size: 15 }) + star(412, 52, 7, C.red, 6);
      s += path('M56,160 C72,134 92,124 120,118 L190,100 C220,92 236,74 248,48', { c: C.orange, w: 2, dash: '7 5' });
      s += t(254, 42, '온도·응력 ↑', { b: 1, c: C.orange, size: 14 });
      s += line(150, 60, 150, 204, { c: C.sub, w: 1, dash: '4 4' }) + line(300, 60, 300, 204, { c: C.sub, w: 1, dash: '4 4' });
      s += t(103, 224, '1차 (천이)', { a: 'm', size: 14, b: 1 }) + t(225, 224, '2차 (정상)', { a: 'm', size: 14, b: 1 }) + t(356, 224, '3차 (가속)', { a: 'm', size: 14, b: 1 });
      s += callout(56, 190, 76, 196, '초기 변형', { size: 13 });
      s += box(20, 240, 440, 32, { fill: C.orangeL, c: C.orange, w: 1.2 });
      s += t(240, 256, '크리프 3대 인자 — 온도 · 응력 · 시간', { a: 'm', b: 1, size: 15, c: C.orange, halo: false, ans: 1 });
      return F.svg(480, 284, s);
    } },

  four: { cards: ['4대 기본 열처리'],
    cap: '같은 온도로 데워도 식히는 속도에 따라 네 갈래 — 담금질한 것은 A1 아래로 다시 데워 뜨임한다',
    draw: function () {
      var s = axes(40, 236, 312, 36, '시간', '온도');
      s += line(40, 122, 305, 122, { c: C.sub, w: 1, dash: '5 4' }) + t(300, 110, 'A1', { a: 'e', size: 14, c: C.sub, b: 1 });
      s += line(40, 236, 100, 70, { c: C.ink, w: 3 }) + line(100, 70, 150, 70, { c: C.ink, w: 3 });
      s += t(127, 52, '가열 · 유지', { a: 'm', b: 1, size: 15 });
      s += path('M150,70 Q158,190 172,234', { c: C.red, w: 3 });
      s += path('M150,70 Q176,180 208,234', { c: C.orange, w: 3 });
      s += path('M150,70 Q206,160 256,234', { c: C.blue, w: 3 });
      s += path('M150,70 Q250,100 302,230', { c: C.green, w: 3 });
      /* 범례 — 냉각 → 이름 */
      var lg = [['수냉', '담금질', C.red], ['유냉', '담금질', C.orange], ['공냉', '불림', C.blue], ['노냉', '풀림', C.green]];
      for (var i = 0; i < 4; i++) {
        var y = 52 + i * 27;
        s += line(330, y, 352, y, { c: lg[i][2], w: 3.4 }) + t(360, y, lg[i][0], { b: 1, c: lg[i][2], size: 15 }) +
          t(396, y, '→ ' + lg[i][1], { size: 15, b: 1, ans: 1 });
      }
      s += t(330, 162, '빠를수록 단단하다', { size: 13, c: C.sub });
      /* 뜨임 — 작은 선도 */
      s += box(322, 176, 150, 90, { fill: C.purpleL, c: C.purple, w: 1.2, r: 8 });
      s += t(397, 192, '뜨임 (담금질 뒤)', { a: 'm', b: 1, size: 14, c: C.purple, halo: false });
      s += line(330, 222, 464, 222, { c: C.sub, w: 1, dash: '4 3' }) + t(462, 212, 'A1', { a: 'e', size: 13, c: C.sub });
      s += line(334, 204, 350, 256, { c: C.red, w: 2.6 }) +
        line(350, 256, 378, 234, { c: C.purple, w: 2.6 }) + line(378, 234, 424, 234, { c: C.purple, w: 2.6 }) +
        line(424, 234, 446, 256, { c: C.purple, w: 2.6 });
      s += line(330, 258, 464, 258, { c: C.sub, w: 1 });
      return F.svg(480, 282, s);
    } },

  micro4: { cards: ['4대 기본 열처리'],
    cap: '빨리 식힐수록 단단한 조직 — 마르텐사이트 > 트루스타이트 > 소르바이트 > 펄라이트 (마-트-소-펄)',
    draw: function () {
      var s = '', nm = ['마르텐사이트', '트루스타이트', '소르바이트', '펄라이트'], cl = ['수냉', '유냉', '공냉', '노냉'],
        h = [150, 112, 76, 44], fc = [C.redL, C.orangeL, C.blueL, C.greenL], sc = [C.red, C.orange, C.blue, C.green];
      s += arrow(24, 196, 24, 30, { w: 1.6, head: 9, c: C.sub }) + t(34, 34, '경도', { size: 14, b: 1, c: C.sub });
      for (var i = 0; i < 4; i++) {
        var x = 44 + i * 108;
        s += box(x, 196 - h[i], 100, h[i], { fill: fc[i], c: sc[i], r: 4 });
        s += t(x + 50, 196 - h[i] + 18, nm[i], { a: 'm', b: 1, size: 14, c: sc[i], halo: false, ans: 1 });
        s += t(x + 50, 214, cl[i], { a: 'm', b: 1, size: 15 });
      }
      s += line(30, 196, 470, 196, { w: 1.6 });
      s += arrow(60, 240, 440, 240, { c: C.sub, w: 1.6, head: 9 });
      s += t(60, 256, '빨리 식힘', { size: 13, c: C.sub }) + t(440, 256, '천천히 식힘', { a: 'e', size: 13, c: C.sub });
      return F.svg(480, 270, s);
    } },

  };
})();
