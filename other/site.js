/* assignment5 · 交互引擎（原生 JS，零外部依赖）
   签名交互参考 mimo.xiaomi.com：双层水印 + 6 轨迹点动态 clip-path 遮罩，
   鼠标静止为圆、快速移动拉伸为胶囊，停下回弹成圆。
   其余为 Awwwards 常见手法：自定义光标、hover 浮动预览、磁吸按钮、逐字浮现、
   速度感应跑马灯、滚动退场、页面转场遮幕、折叠面板、坐标 HUD。
   所有动效都有 reduced-motion / 触屏 / 无 WebGL 降级，内容不依赖 JS 才能读。 */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = !(window.matchMedia && window.matchMedia('(hover: none)').matches);
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ================= 全局状态：由单一 rAF 主循环驱动，避免多个动画源打架 ================= */
  var mouse = { x: window.innerWidth / 2, y: window.innerHeight * .42, cx: 0, cy: 0 };
  var scrollY = window.pageYOffset || 0, lastScrollY = scrollY, scrollVel = 0;
  var hero = document.getElementById('top');
  var heroCanvas = document.getElementById('heroCanvas');
  var revealLayer = document.querySelector('.hero-reveal');
  var curtain = document.querySelector('.curtain');
  var dot = document.querySelector('.cursor-dot');
  var ring = document.querySelector('.cursor-ring');
  var ringText = ring ? ring.querySelector('span') : null;
  var peek = document.querySelector('.peek');
  var peekImg = peek ? peek.querySelector('img') : null;
  var progressBar = document.querySelector('.progress i');
  var coord = document.getElementById('coord');
  var clock = document.getElementById('clock');

  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    // 保险：无论事件被哪一层元素截获，只要指针在 hero 内就把遮罩交给鼠标驱动
    var r = hero && hero.getBoundingClientRect();
    if (r && r.bottom > 0 && r.top < window.innerHeight &&
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      setMaskTarget(e.clientX, e.clientY);
      mask.on = true; mask.leaving = 0; mask.userDriven = true;
    }
  }, { passive: true });
  window.addEventListener('scroll', function () {
    scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  }, { passive: true });
  window.addEventListener('resize', function () { buildWatermarks(); sizeAccordion(); }, { passive: true });

  /* ================= 1. 双层水印矩阵 ================= */
  function buildWatermarks() {
    if (!heroCanvas) return;
    var w = heroCanvas.clientWidth, h = heroCanvas.clientHeight;
    if (!w || !h) return;
    [['.wm-back', 52], ['.wm-front', 32]].forEach(function (cfg) {
      var el = document.querySelector(cfg[0]);
      if (!el) return;
      var fs = cfg[1];
      var unit = fs * 7.25;                 // 估算一组 "MINGRUI" 的占位宽
      var rows = Math.ceil(h / (fs * 1.6)) + 3;
      var cols = Math.ceil(w / unit) + 3;
      var line = '', html = '';
      for (var c = 0; c < cols; c++) line += '<span>MINGRUI</span>';
      for (var r = 0; r < rows; r++) html += '<div class="wm-line">' + line + '</div>';
      el.innerHTML = html;
    });
  }
  buildWatermarks();

  /* ================= 2. 签名遮罩：6 轨迹点 + 动态 clip-path ================= */
  var mask = {
    on: false, leaving: 0, userDriven: false,
    target: { x: 0, y: 0 },
    pts: [], R: 190,
    auto: 0
  };
  for (var i = 0; i < 6; i++) mask.pts.push({ x: 0, y: 0 });

  function maskRect() {
    // 用 hero（未 transform）的 rect 定位，避免 hero-canvas 滚动退场 transform 干扰坐标系
    return hero ? hero.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  }
  function setMaskTarget(clientX, clientY) {
    var r = maskRect();
    mask.target.x = clientX - r.left;
    mask.target.y = clientY - r.top;
  }
  function initPts(x, y) {
    for (var i = 0; i < 6; i++) { mask.pts[i].x = x; mask.pts[i].y = y; }
    mask.target.x = x; mask.target.y = y;
  }
  function maskRadius() {
    var r = maskRect();
    return clamp(Math.min(r.width, r.height) * .23, 110, 200);
  }
  function maskClip() {
    if (!mask.on) return 'circle(0px at -400px -400px)';
    var head = mask.pts[0], tail = mask.pts[5];
    var dx = head.x - tail.x, dy = head.y - tail.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var R = mask.R;
    if (dist < 10) return 'circle(' + R + 'px at ' + head.x + 'px ' + head.y + 'px)';
    var a = Math.atan2(dy, dx), pts = [], i, th;
    for (i = 0; i <= 30; i++) {
      th = a - Math.PI / 2 + Math.PI * i / 30;
      pts.push((head.x + R * Math.cos(th)).toFixed(1) + 'px ' + (head.y + R * Math.sin(th)).toFixed(1) + 'px');
    }
    for (i = 0; i <= 30; i++) {
      th = a + Math.PI / 2 + Math.PI * i / 30;
      pts.push((tail.x + R * Math.cos(th)).toFixed(1) + 'px ' + (tail.y + R * Math.sin(th)).toFixed(1) + 'px');
    }
    return 'polygon(' + pts.join(',') + ')';
  }
  function tickMask() {
    if (!revealLayer) return;
    // 已交互过且已退场：保持隐藏，不再重建首屏待机圆
    if (!mask.on && mask.userDriven) return;
    mask.R = maskRadius();
    // 尚无鼠标活动（触屏 / 首屏待机）：圆自己缓慢漂移，reduced 时静态居中。
    // 一旦指针进入就永远交给鼠标驱动：reduced-motion 只取消惯性与拉伸，
    // 不该把「跟随鼠标」这个交互反馈本身关掉。
    if (!mask.userDriven) {
      var r = maskRect(), ax, ay;
      // 窄屏把待机圆下移并收窄漂移幅度，避免压住中文主标题、也别把圆内英文标题裁掉
      var narrow = r.width < 720;
      var cy = narrow ? .66 : .46;
      if (reduced) { ax = r.width * .5; ay = r.height * cy; }
      else {
        mask.auto += .006;
        ax = r.width * (.5 + Math.sin(mask.auto) * (narrow ? .06 : .22));
        ay = r.height * (cy + Math.cos(mask.auto * .73) * (narrow ? .03 : .16));
      }
      lerpTrail(ax, ay, reduced ? .5 : .06);
      mask.on = true;
    } else if (reduced) {
      // 圆形直接跟手，无递减阻尼 / 胶囊拉伸 / 回弹
      for (var q = 0; q < 6; q++) { mask.pts[q].x = mask.target.x; mask.pts[q].y = mask.target.y; }
    } else {
      lerpTrail(mask.target.x, mask.target.y);
    }
    if (mask.on) revealLayer.style.clipPath = maskClip();
  }
  function lerpTrail(tx, ty, dampScale) {
    var s = dampScale == null ? 1 : dampScale;
    for (var t = 0; t < 6; t++) {
      var px = t === 0 ? tx : mask.pts[t - 1].x;
      var py = t === 0 ? ty : mask.pts[t - 1].y;
      var d = (.7 - .04 * t) * s;
      mask.pts[t].x += (px - mask.pts[t].x) * d;
      mask.pts[t].y += (py - mask.pts[t].y) * d;
    }
  }
  if (heroCanvas && revealLayer) {
    var r0 = maskRect();
    initPts(r0.width * .5, r0.height * .46);
    heroCanvas.addEventListener('mouseenter', function (e) {
      var hr = maskRect();
      initPts(e.clientX - hr.left, e.clientY - hr.top);
      mask.on = true; mask.leaving = 0; mask.userDriven = true;
    });
    heroCanvas.addEventListener('mousemove', function (e) {
      setMaskTarget(e.clientX, e.clientY);
      mask.on = true; mask.leaving = 0; mask.userDriven = true;
    }, { passive: true });
    heroCanvas.addEventListener('mouseleave', function (e) {
      var hr = maskRect();
      var x = e.clientX - hr.left, y = e.clientY - hr.top;
      mask.target.x = x <= 0 ? -420 : x >= hr.width ? hr.width + 420 : x;
      mask.target.y = y <= 0 ? -420 : y >= hr.height ? hr.height + 420 : y;
      if (reduced) {
        // 无动画：直接收成 0 半径隐藏，且保留 userDriven，不能退回待机居中圆
        mask.on = false; mask.leaving = 0;
        revealLayer.style.clipPath = 'circle(0px at -400px -400px)';
      } else {
        mask.leaving = performance.now() + 900;   // 圆顺着离开方向飞出去再消失
      }
    });
    // 触屏 / 无头环境没有 mouseenter，用 pointermove 唤醒轨迹驱动
    heroCanvas.addEventListener('pointermove', function (e) {
      setMaskTarget(e.clientX, e.clientY);
      mask.on = true; mask.leaving = 0; mask.userDriven = true;
    }, { passive: true });
  }

  /* ================= 3. 自定义光标：点 + 延迟环（difference 混合） ================= */
  var cursorOn = canHover && !reduced;
  var ringX = mouse.x, ringY = mouse.y, ringScale = 1;
  if (cursorOn && dot && ring) { dot.style.opacity = '1'; ring.style.opacity = '1'; }
  document.addEventListener('mouseover', function (e) {
    if (!cursorOn || !ring) return;
    var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
    var label = t ? t.getAttribute('data-cursor') : '';
    if (label) { ring.classList.add('on-text'); ringText.textContent = label; }
    else { ring.classList.remove('on-text'); }
  });
  document.addEventListener('mouseout', function (e) {
    if (!cursorOn || !ring) return;
    if (!e.relatedTarget) { ring.classList.remove('on-text'); }
  });
  function tickCursor() {
    if (!cursorOn || !dot || !ring) return;
    dot.style.transform = 'translate3d(' + mouse.x + 'px,' + mouse.y + 'px,0)';
    ringX = lerp(ringX, mouse.x, .16);
    ringY = lerp(ringY, mouse.y, .16);
    ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0)';
  }

  /* ================= 4. 滚动：进度条 / Hero 退场 / 导航高亮 ================= */
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55%' });
    document.querySelectorAll('section[id], footer[id]').forEach(function (s) { so.observe(s); });
  }
  function tickScroll() {
    scrollVel = lerp(scrollVel, scrollY - lastScrollY, .35);
    lastScrollY = scrollY;
    if (progressBar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (h > 0 ? clamp(scrollY / h * 100, 0, 100) : 0) + '%';
    }
    if (heroCanvas && !reduced) {
      var hh = hero ? hero.offsetHeight : window.innerHeight;
      var k = clamp(scrollY / (hh * .85), 0, 1);
      heroCanvas.style.opacity = String(1 - k * .96);
      heroCanvas.style.transform = 'translate3d(0,' + (-scrollY * .16) + 'px,0)';
    }
  }
  var clockTick = 0;
  function tickClock() {
    clockTick++;
    if (clockTick % 20 !== 0) return;   // 约 3 次/秒，避免每帧写 DOM
    if (clock) {
      var d = new Date();
      clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (n) { return ('0' + n).slice(-2); }).join(':');
    }
    if (coord) {
      coord.innerHTML = 'X ' + ('0000' + Math.round(mouse.x)).slice(-4) + '&nbsp;&nbsp;Y ' + ('0000' + Math.round(mouse.y)).slice(-4);
    }
  }
  if (clock) { var d0 = new Date(); clock.textContent = [d0.getHours(), d0.getMinutes(), d0.getSeconds()].map(function (n) { return ('0' + n).slice(-2); }).join(':'); }

  /* ================= 5. 逐字浮现 / reveal / 数字计数 ================= */
  function splitChars(el) {
    if (el.getAttribute('data-split-done')) return;
    el.setAttribute('data-split-done', '1');
    var nodes = Array.prototype.slice.call(el.childNodes), frag = document.createDocumentFragment(), idx = 0;
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        var txt = n.nodeValue;
        for (var i = 0; i < txt.length; i++) {
          var ch = txt.charAt(i);
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch === ' ' ? '\u00a0' : ch;
          s.style.transitionDelay = (idx * .032) + 's';
          idx++;
          frag.appendChild(s);
        }
      } else frag.appendChild(n.cloneNode(true));
    });
    el.innerHTML = '';
    el.appendChild(frag);
  }
  document.querySelectorAll('[data-split]').forEach(splitChars);

  // 自动给成组元素加 reveal，并做轻微 stagger
  ['.stat', '.work-row', '.skill-col', '.info-card', '.accordion', '.stage', '.about-cols', '.marquee', '.contact-p', '.contact-actions', '.sec-head', '.work-extra'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.classList.add('reveal');
      if (!reduced) el.style.transitionDelay = (i % 4) * .07 + 's';
    });
  });
  var revealEls = document.querySelectorAll('.reveal,[data-split]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .1, rootMargin: '0px 0px -40px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(function (el) { el.classList.add('in'); });
  // 兜底：无头/打印不留白，但只处理视口内的，别把远处区块的滚动展开动画提前放完
  setTimeout(function () {
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add('in');
    });
  }, 3000);

  function countUp(el) {
    var target = +el.getAttribute('data-count'), dur = 1000, t0 = null;
    function tick(ts) {
      if (!t0) t0 = ts;
      var k = clamp((ts - t0) / dur, 0, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduced) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: .6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ================= 6. 作品列表：hover 浮动预览 + 点击遮幕转场 ================= */
  var peekX = mouse.x, peekY = mouse.y, peekActive = false;
  if (peek && canHover && !reduced) {
    document.querySelectorAll('.work-row').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var src = row.getAttribute('data-shot');
        if (src && peekImg && peekImg.getAttribute('src') !== src) peekImg.setAttribute('src', src);
        peekX = mouse.x; peekY = mouse.y;
        peekActive = true; peek.classList.add('on');
      });
      row.addEventListener('mouseleave', function () { peekActive = false; peek.classList.remove('on'); });
      row.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !curtain) return;
        e.preventDefault();
        var x = e.clientX, y = e.clientY, w = window.innerWidth, h = window.innerHeight;
        var R = Math.sqrt(Math.pow(Math.max(x, w - x), 2) + Math.pow(Math.max(y, h - y), 2)) + 60;
        curtain.style.transition = 'none';
        curtain.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)';
        requestAnimationFrame(function () {
          curtain.style.transition = 'clip-path .7s cubic-bezier(.7,0,.3,1)';
          curtain.style.clipPath = 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)';
        });
        setTimeout(function () { window.location.href = row.getAttribute('href'); }, 640);
      });
    });
  }
  function tickPeek() {
    if (!peek || !peekActive) return;
    peekX = lerp(peekX, mouse.x, .11);
    peekY = lerp(peekY, mouse.y, .11);
    peek.style.left = peekX + 'px';
    peek.style.top = peekY + 'px';
  }

  /* ================= 7. 磁吸按钮（仅 1 处主 CTA） ================= */
  var magnet = document.querySelector('.btn-magnet');
  var magInner = magnet ? magnet.querySelector('span') : null;
  var magX = 0, magY = 0, magTX = 0, magTY = 0;
  if (magnet && canHover && !reduced) {
    magnet.addEventListener('mousemove', function (e) {
      var r = magnet.getBoundingClientRect();
      magTX = (e.clientX - (r.left + r.width / 2)) * .3;
      magTY = (e.clientY - (r.top + r.height / 2)) * .38;
    }, { passive: true });
    magnet.addEventListener('mouseleave', function () { magTX = 0; magTY = 0; });
  }
  function tickMagnet() {
    if (!magnet) return;
    magX = lerp(magX, magTX, .14); magY = lerp(magY, magTY, .14);
    magnet.style.transform = 'translate3d(' + magX.toFixed(2) + 'px,' + magY.toFixed(2) + 'px,0)';
    if (magInner) magInner.style.transform = 'translate3d(' + (magX * .35).toFixed(2) + 'px,' + (magY * .35).toFixed(2) + 'px,0)';
  }

  /* ================= 8. 折叠面板 ================= */
  function sizeAccordion() {
    document.querySelectorAll('.acc-item').forEach(function (item) {
      var body = item.querySelector('.acc-body');
      var inner = item.querySelector('.acc-inner');
      if (!body || !inner) return;
      body.style.height = item.classList.contains('open') ? inner.scrollHeight + 'px' : '0px';
    });
  }
  document.querySelectorAll('.acc-head').forEach(function (head) {
    head.addEventListener('click', function () {
      var item = head.parentElement;
      var open = item.classList.contains('open');
      item.classList.toggle('open', !open);
      head.setAttribute('aria-expanded', String(!open));
      var sign = head.querySelector('.acc-sign');
      if (sign) sign.textContent = open ? '+' : '−';
      sizeAccordion();
    });
  });
  window.addEventListener('load', sizeAccordion);
  setTimeout(sizeAccordion, 120);

  /* ================= 9. 速度感应跑马灯 ================= */
  var track = document.getElementById('marqueeTrack');
  var marqueeOffset = 0, halfWidth = 0;
  if (track) {
    var words = ['ABOUT ME', 'EXPERIENCE', 'WORKS', 'CONTACT', '交互设计', 'three.js'];
    var group = words.map(function (w) { return '<span>' + w + '</span><i>✳</i>'; }).join('');
    track.innerHTML = group + group;
    halfWidth = track.scrollWidth / 2;
  }
  function tickMarquee() {
    if (!track || reduced || !halfWidth) return;
    // 基础速度 + 滚动速度调制，回滚时反向
    var speed = .55 + clamp(Math.abs(scrollVel) * .035, 0, 9);
    marqueeOffset += scrollVel < -1 ? -speed : speed;
    if (marqueeOffset >= halfWidth) marqueeOffset -= halfWidth;
    if (marqueeOffset < 0) marqueeOffset += halfWidth;
    track.style.transform = 'translate3d(' + (-marqueeOffset).toFixed(2) + 'px,0,0)';
  }

  /* ================= 10. 导航汉堡 / 3D 状态 HUD ================= */
  var toggle = document.querySelector('.nav-toggle');
  var navPanel = document.querySelector('.nav-links');
  if (toggle && navPanel) {
    toggle.addEventListener('click', function () {
      var open = navPanel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    navPanel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navPanel.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
  var stageState = document.getElementById('stageState');
  if (stageState) {
    var stateTimer = setInterval(function () {
      var av = document.getElementById('avatar3d');
      if (av && av.classList.contains('is-ready')) { stageState.textContent = '3D · LIVE'; clearInterval(stateTimer); }
    }, 400);
    setTimeout(function () { clearInterval(stateTimer); }, 8000);
  }

  /* ================= 11. 章节刻度：随滚动高亮并联动导航 ================= */
  var railItems = [].slice.call(document.querySelectorAll('.rail-item'));
  var railSections = railItems.map(function (a) { return document.getElementById(a.getAttribute('data-rail')); });
  var lastRail = -2;
  function tickRail() {
    if (!railItems.length) return;
    var probe = window.innerHeight * .42, idx = -1, i;
    for (i = 0; i < railSections.length; i++) {
      var s = railSections[i];
      if (!s) continue;
      var r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { idx = i; break; }
    }
    if (idx === lastRail) return;
    lastRail = idx;
    railItems.forEach(function (a, j) { a.classList.toggle('on', j === idx); });
    var href = idx >= 0 ? '#' + railItems[idx].getAttribute('data-rail') : '';
    navLinks.forEach(function (a) { a.classList.toggle('on', !!href && a.getAttribute('href') === href); });
  }

  /* ================= 12. 滚动视差巨字 ================= */
  var parallaxEls = [].slice.call(document.querySelectorAll('[data-parallax]'));
  function tickParallax() {
    if (!parallaxEls.length) return;
    var vh = window.innerHeight, scale = reduced ? .45 : 1;
    var narrow = window.innerWidth < 720;   // 窄屏不做横向位移，避免撑宽视口
    for (var i = 0; i < parallaxEls.length; i++) {
      var el = parallaxEls[i], r = el.getBoundingClientRect();
      if (narrow) { if (el.style.transform) el.style.transform = ''; continue; }
      if (r.bottom < -240 || r.top > vh + 240) continue;
      var k = (r.top + r.height / 2 - vh / 2) / vh;
      var amp = (+el.getAttribute('data-parallax') || 40) * scale;
      el.style.transform = 'translate3d(' + (k * amp).toFixed(1) + 'px,0,0)';
    }
  }

  /* ================= 13. 个人经历：滚动点亮 + sticky 分组索引 ================= */
  var expItems = [].slice.call(document.querySelectorAll('.exp-item'));
  var expIndexN = document.getElementById('expIndexN');
  var expIndexT = document.getElementById('expIndexT');
  var expIndexBar = document.getElementById('expIndexBar');
  var lastExpIdx = -1;
  var expSec = document.getElementById('experience');
  function tickExp() {
    if (!expItems.length || !expSec) return;
    var sr = expSec.getBoundingClientRect();
    if (sr.bottom < 0 || sr.top > window.innerHeight) return;  // 只在经历区可见时驱动
    var probe = window.innerHeight * .42, idx = 0, i;
    for (i = 0; i < expItems.length; i++) {
      if (expItems[i].getBoundingClientRect().top <= probe) idx = i;
    }
    if (idx === lastExpIdx) return;   // 双向：向下推进、向上回滚都会更新
    lastExpIdx = idx;
    expItems.forEach(function (el, j) { el.classList.toggle('lit', j <= idx); });
    if (expIndexN) expIndexN.textContent = expItems[idx].getAttribute('data-exp');
    if (expIndexT) expIndexT.textContent = expItems[idx].getAttribute('data-title');
    if (expIndexBar) expIndexBar.style.width = ((idx + 1) / expItems.length * 100) + '%';
  }

  /* ================= 14. 经历卡片 3D 倾斜 ================= */
  if (canHover && !reduced) {
    document.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - .5;
        var dy = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateX(' + (-dy * 4).toFixed(2) + 'deg) rotateY(' + (dx * 5).toFixed(2) + 'deg)';
      }, { passive: true });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ================= 15. 邮箱复制反馈 ================= */
  var copyBtn = document.getElementById('copyMail');
  var mailNote = document.getElementById('mailNote');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = '2247024901@qq.com', span = copyBtn.querySelector('span');
      function done(ok) {
        if (mailNote) mailNote.textContent = ok ? '已复制，去粘贴吧' : '已选中，按 Ctrl+C 复制';
        if (span) span.textContent = ok ? '已复制 ✓' : '手动复制';
        if (!ok) {
          // 剪贴板不可用时至少把地址选好，不让按钮变成死路
          try {
            var ml = document.getElementById('mailLink');
            if (ml && window.getSelection) {
              var rg = document.createRange(); rg.selectNodeContents(ml);
              var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg);
            }
          } catch (err) { /* 忽略 */ }
        }
        setTimeout(function () {
          if (mailNote) mailNote.textContent = '点击邮箱可直接写信';
          if (span) span.textContent = '复制邮箱';
        }, 2600);
      }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta); done(ok);
        } catch (err) { done(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
      } else fallback();
    });
  }

  /* ================= 主循环 ================= */
  function loop() {
    tickMask();
    tickCursor();
    tickScroll();
    tickRail();
    tickParallax();
    tickExp();
    tickClock();
    tickPeek();
    tickMagnet();
    tickMarquee();
    if (mask.leaving && performance.now() > mask.leaving) {
      mask.on = false; mask.leaving = 0;
      if (revealLayer) revealLayer.style.clipPath = 'circle(0px at -400px -400px)';
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
