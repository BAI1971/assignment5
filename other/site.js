/* assignment5 · 交互与动效（原生 JS，无框架）
   1) 主题切换  2) 滚动进度条 / 渐显 / 导航高亮 / 数字计数
   3) 氛围音：Web Audio 现场合成，无外部音频，默认关闭、点击才开启
   4) three.js hero 装饰背景：缓慢旋转的线框多面体 + 点阵，跟随鼠标轻微视差。
      WebGL 不可用时自动降级为静态渐变，不影响任何内容。 */
(function () {
  'use strict'
  var root = document.documentElement

  /* ---------- theme ---------- */
  var THEME_KEY = 'a5-theme'
  try {
    var saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved)
  } catch (e) {}
  function syncThemeBtn() {
    var b = document.querySelector('.theme-btn')
    if (b) b.textContent = root.getAttribute('data-theme') === 'dark' ? '☀' : '☾'
  }
  syncThemeBtn()
  var btn = document.querySelector('.theme-btn')
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', next)
    try { localStorage.setItem(THEME_KEY, next) } catch (e) {}
    syncThemeBtn()
  })

  /* ---------- 滚动进度条 ---------- */
  var bar = document.querySelector('.progress i')
  function progress() {
    if (!bar) return
    var h = document.documentElement.scrollHeight - window.innerHeight
    bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%'
  }
  window.addEventListener('scroll', progress, { passive: true })
  window.addEventListener('resize', progress)
  progress()

  /* ---------- reveal + nav highlight + counters ---------- */
  var reveals = document.querySelectorAll('.reveal')
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      })
    }, { threshold: .12, rootMargin: '0px 0px -40px' })
    reveals.forEach(function (el) { io.observe(el) })
  } else reveals.forEach(function (el) { el.classList.add('in') })
  // 兜底：打印、无头截图或 IntersectionObserver 异常时，内容也不能永久空白
  setTimeout(function () { reveals.forEach(function (el) { el.classList.add('in') }) }, 2600)

  var links = document.querySelectorAll('.nav-links a[href^="#"]')
  if ('IntersectionObserver' in window && links.length) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id) })
      })
    }, { rootMargin: '-40% 0px -55%' })
    document.querySelectorAll('section[id], footer[id]').forEach(function (s) { so.observe(s) })
  }

  function countUp(el) {
    var target = +el.getAttribute('data-count'), dur = 900, t0 = null
    function tick(ts) {
      if (!t0) t0 = ts
      var k = Math.min(1, (ts - t0) / dur)
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)))
      if (k < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  var counters = document.querySelectorAll('[data-count]')
  if ('IntersectionObserver' in window && counters.length) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target) } })
    }, { threshold: .6 })
    counters.forEach(function (el) { co.observe(el) })
  } else counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') })

  /* ---------- three.js decorative background ---------- */
  function decorate() {
    var canvas = document.getElementById('bg3d')
    if (!canvas || typeof window.THREE === 'undefined') return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    var THREE = window.THREE
    var renderer
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }) }
    catch (e) { return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    var scene = new THREE.Scene()
    var camera = new THREE.PerspectiveCamera(48, 1, .1, 100)
    camera.position.set(0, 0, 9)
    var group = new THREE.Group()
    scene.add(group)

    // 线框多面体：只做几何装饰，不是人物形象
    var geo = new THREE.IcosahedronGeometry(3.1, 1)
    var wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0x8fa8ff, transparent: true, opacity: .28 })
    )
    group.add(wire)
    var inner = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.1, 0)),
      new THREE.LineBasicMaterial({ color: 0x4fd6ae, transparent: true, opacity: .22 })
    )
    group.add(inner)

    // 点阵
    var n = 420, pos = new Float32Array(n * 3)
    for (var i = 0; i < n; i++) {
      var r = 3.4 + Math.random() * 4.2
      var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th)
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th)
      pos[i * 3 + 2] = r * Math.cos(ph)
    }
    var pg = new THREE.BufferGeometry()
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    var points = new THREE.Points(pg, new THREE.PointsMaterial({
      color: 0xc9d6ff, size: .036, transparent: true, opacity: .55, sizeAttenuation: true
    }))
    scene.add(points)

    var mx = 0, my = 0
    window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - .5) * .5
      my = (e.clientY / window.innerHeight - .5) * .3
    }, { passive: true })

    function resize() {
      var host = canvas.parentElement
      var w = host.clientWidth, h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    var t = 0
    function loop() {
      t += .0022
      wire.rotation.y = t * 1.4; wire.rotation.x = t * .5
      inner.rotation.y = -t * 2.1; inner.rotation.z = t * .8
      points.rotation.y = t * .5
      group.rotation.y += (mx - group.rotation.y) * .03
      group.rotation.x += (my - group.rotation.x) * .03
      renderer.render(scene, camera)
      requestAnimationFrame(loop)
    }
    loop()
  }
  /* ---------- 氛围音：Web Audio 现场合成，无外部音频文件，默认关闭 ---------- */
  var ambient = null
  function buildAmbient() {
    var AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    var ctx
    try { ctx = new AC() } catch (e) { return null }
    var master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    var pad = ctx.createGain()
    pad.gain.value = 1
    pad.connect(master)
    var lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'; lp.frequency.value = 460; lp.Q.value = .4
    lp.connect(pad)
    // 三个轻微失谐的低频正弦，叠成柔和的和声垫
    ;[[110, .24], [164.81, .13], [220, .07]].forEach(function (pair) {
      var o = ctx.createOscillator(), g = ctx.createGain()
      o.type = 'sine'; o.frequency.value = pair[0]; g.gain.value = pair[1]
      o.connect(g); g.connect(lp); o.start()
    })
    // 极缓慢的音量起伏，像呼吸；调制 pad 而非 master，关闭时能真正静音
    var lfo = ctx.createOscillator(), lfoG = ctx.createGain()
    lfo.frequency.value = .07; lfoG.gain.value = .12
    lfo.connect(lfoG); lfoG.connect(pad.gain); lfo.start()
    // 低通白噪当作空气感
    var len = Math.floor(ctx.sampleRate * 2)
    var buf = ctx.createBuffer(1, len, ctx.sampleRate)
    var data = buf.getChannelData(0)
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * .5
    var noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true
    var nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 300
    var ng = ctx.createGain(); ng.gain.value = .05
    noise.connect(nf); nf.connect(ng); ng.connect(pad); noise.start()
    return { ctx: ctx, master: master }
  }
  function setSound(on) {
    var b = document.querySelector('.sound-btn')
    if (on && !ambient) ambient = buildAmbient()
    if (!ambient) on = false
    else {
      var g = ambient.master.gain, now = ambient.ctx.currentTime
      if (ambient.ctx.state === 'suspended') ambient.ctx.resume()
      g.cancelScheduledValues(now)
      g.setValueAtTime(g.value, now)
      g.linearRampToValueAtTime(on ? .035 : 0, now + (on ? 1.4 : .55))
    }
    if (b) {
      b.setAttribute('aria-pressed', String(!!on))
      b.setAttribute('aria-label', on ? '关闭氛围音' : '开启氛围音')
    }
  }
  var sbtn = document.querySelector('.sound-btn')
  if (sbtn) sbtn.addEventListener('click', function () {
    setSound(sbtn.getAttribute('aria-pressed') !== 'true')
  })

  // three.min.js 与 site.js 同批加载；延后一拍确保全局 THREE 就绪
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate)
  else decorate()
})()
