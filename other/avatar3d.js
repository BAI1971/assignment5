/* assignment5 · 白名睿 Q 版 3D 形象
   纯 three.js 几何建模，不依赖外部模型：拖拽旋转 / 点击挥手 / 双击跳跃 / 视线跟随。
   WebGL 不可用时保留原 2D 形象作为降级。 */
(function () {
  'use strict'
  var host = document.getElementById('avatar3d')
  if (!host || typeof window.THREE === 'undefined') return
  var THREE = window.THREE
  var renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  } catch (e) { return }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputEncoding = THREE.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  host.appendChild(renderer.domElement)

  var scene = new THREE.Scene()
  var camera = new THREE.PerspectiveCamera(32, 1, .1, 100)
  camera.position.set(0, 2.45, 9.8)
  camera.lookAt(0, 2.05, 0)

  // 暖白画布下的灯光：去掉深蓝/蓝绿补光，改用暖灰地面光 + 暖白补光，
  // 让 0xf3c8aa 的自然肤色正确呈现，而不是被冷色压成深棕。
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xc2b5aa, 1.2))
  var key = new THREE.DirectionalLight(0xfff4e8, 1.42)
  key.position.set(-4, 8, 6)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = -5; key.shadow.camera.right = 5
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -3
  scene.add(key)
  var rim = new THREE.DirectionalLight(0xe4e9f2, .5)
  rim.position.set(5, 5, -4); scene.add(rim)
  var fill = new THREE.PointLight(0xffe9d8, .55, 18)
  fill.position.set(-4, 1, 3); scene.add(fill)

  var root = new THREE.Group()
  root.position.y = -.15
  scene.add(root)
  var rig = new THREE.Group(); root.add(rig)

  function material(color, rough) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? .72 : rough, metalness: 0 })
  }
  var skin = material(0xf3c8aa, .82)
  var blush = new THREE.MeshBasicMaterial({ color: 0xea8f8b, transparent: true, opacity: .52 })
  var hoodie = material(0x20242d, .88)
  var hoodieLight = material(0x2b303b, .9)
  var denim = material(0x3d6fa3, .92)
  var denimDark = material(0x315b86, .94)
  var hair = material(0x17191e, .9)
  var shoe = material(0xe8e7e1, .82)
  var sole = material(0xbec3cb, .9)
  var white = new THREE.MeshBasicMaterial({ color: 0xffffff })
  var dark = material(0x25201f, .55)

  function mesh(geo, mat, parent, x, y, z, sx, sy, sz) {
    var m = new THREE.Mesh(geo, mat)
    m.position.set(x || 0, y || 0, z || 0)
    m.scale.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz)
    m.castShadow = true; m.receiveShadow = true
    ;(parent || rig).add(m)
    return m
  }
  function sphere(mat, parent, x, y, z, sx, sy, sz) {
    return mesh(new THREE.SphereGeometry(1, 32, 24), mat, parent, x, y, z, sx, sy, sz)
  }
  function cylinder(mat, parent, x, y, z, rt, rb, h) {
    return mesh(new THREE.CylinderGeometry(rt, rb, h, 28), mat, parent, x, y, z)
  }

  // 舞台与光环
  var stage = new THREE.Group(); scene.add(stage)
  var base = cylinder(material(0x1a1a1a, .5), stage, 0, -.08, 0, 1.65, 1.8, .18)
  base.receiveShadow = true
  var ringMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, side: THREE.DoubleSide })
  var ring = mesh(new THREE.RingGeometry(1.9, 1.925, 80), ringMat, stage, 0, .02, 0)
  ring.rotation.x = -Math.PI / 2
  var ring2 = mesh(new THREE.RingGeometry(2.15, 2.16, 80), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .12, side: THREE.DoubleSide }), stage, 0, .02, 0)
  ring2.rotation.x = -Math.PI / 2

  // 身体：帽衫、帽子、口袋、抽绳
  sphere(hoodie, rig, 0, 2.35, 0, .83, .94, .52)
  sphere(hoodieLight, rig, 0, 2.87, -.35, .65, .5, .35)
  sphere(hoodie, rig, 0, 1.73, .02, .72, .35, .48)
  var pocket = mesh(new THREE.BoxGeometry(.78, .36, .08), hoodieLight, rig, 0, 1.94, .49)
  pocket.rotation.x = -.08
  cylinder(white, rig, -.19, 2.69, .51, .018, .018, .38)
  cylinder(white, rig, .19, 2.69, .51, .018, .018, .38)
  sphere(white, rig, -.19, 2.49, .52, .035, .045, .035)
  sphere(white, rig, .19, 2.49, .52, .035, .045, .035)

  // 腿与鞋
  var legs = []
  ;[-1, 1].forEach(function (side) {
    var leg = new THREE.Group(); leg.position.set(side * .34, 1.56, 0); rig.add(leg); legs.push(leg)
    cylinder(denim, leg, 0, -.48, 0, .28, .25, .96)
    cylinder(denimDark, leg, 0, -.91, .01, .255, .26, .1)
    sphere(shoe, leg, 0, -1.06, .12, .3, .2, .43)
    sphere(sole, leg, 0, -1.19, .13, .31, .07, .44)
    var lace = mesh(new THREE.BoxGeometry(.28, .025, .035), sole, leg, 0, -.93, .39)
    lace.rotation.x = -.25
  })

  // 手臂为独立关节，便于挥手
  var arms = []
  ;[-1, 1].forEach(function (side) {
    var arm = new THREE.Group(); arm.position.set(side * .86, 2.72, 0); rig.add(arm); arms.push(arm)
    arm.rotation.z = side * -.13
    sphere(hoodie, arm, side * .05, -.38, 0, .27, .5, .28)
    sphere(skin, arm, side * .07, -.82, .02, .2, .23, .2)
    sphere(hoodieLight, arm, side * .01, -.66, .01, .275, .12, .28)
  })

  // 头部与面部
  var head = new THREE.Group(); head.position.set(0, 3.72, 0); rig.add(head)
  sphere(skin, head, 0, 0, 0, .94, .96, .83)
  sphere(skin, head, -.91, -.03, 0, .15, .23, .14)
  sphere(skin, head, .91, -.03, 0, .15, .23, .14)

  // 黑发：后脑 + 蓬松发簇，保留原形象的 recognizability
  sphere(hair, head, 0, .31, -.18, .98, .8, .83)
  var tufts = [
    [-.67,.56,.35,.38,.35,.32],[-.28,.78,.38,.43,.34,.35],[.18,.79,.36,.43,.35,.35],
    [.59,.59,.34,.38,.34,.32],[-.83,.24,.18,.24,.36,.3],[.83,.24,.18,.24,.36,.3],
    [-.48,.51,.66,.31,.3,.22],[.02,.62,.69,.35,.28,.23],[.48,.48,.65,.3,.3,.22]
  ]
  tufts.forEach(function (t) { sphere(hair, head, t[0], t[1], t[2], t[3], t[4], t[5]) })
  // 前额碎发
  ;[[-.46,.55,.77,.22,.27,.13],[-.08,.66,.8,.26,.22,.12],[.36,.58,.77,.24,.25,.13]].forEach(function (t) {
    var m = sphere(hair, head, t[0], t[1], t[2], t[3], t[4], t[5]); m.rotation.z = -.25
  })

  var eyes = []
  ;[-1, 1].forEach(function (side) {
    var eye = new THREE.Group(); eye.position.set(side * .34, -.04, .77); head.add(eye); eyes.push(eye)
    sphere(white, eye, 0, 0, 0, .145, .18, .055)
    sphere(dark, eye, 0, -.005, .052, .082, .112, .035)
    sphere(white, eye, -.025, .04, .082, .026, .034, .015)
    sphere(blush, head, side * .55, -.29, .71, .17, .085, .025)
    var brow = mesh(new THREE.BoxGeometry(.23, .037, .035), hair, head, side * .34, .25, .77)
    brow.rotation.z = side * -.07
  })
  // 鼻子与微笑
  sphere(material(0xeab796, .8), head, 0, -.25, .82, .07, .055, .06)
  var smile = new THREE.Group(); smile.position.set(0, -.4, .79); head.add(smile)
  var curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.15, .045, 0), new THREE.Vector3(0, -.09, .02), new THREE.Vector3(.15, .045, 0))
  mesh(new THREE.TubeGeometry(curve, 20, .022, 8, false), dark, smile)

  // 胸前小型身份牌
  var badge = mesh(new THREE.BoxGeometry(.24, .12, .025), material(0x8fa8ff, .5), rig, .38, 2.42, .49)
  badge.rotation.z = -.05

  // 捏捏：记录头部网格的原始顶点，按命中点做局部软胶形变
  var pinchMeshes = []
  head.traverse(function (object) {
    if (!object.isMesh || !object.geometry.attributes.position) return
    // 头部各部件之间不自投影：否则头发会在脸颊上留下深色块，肤色看起来发暗发脏
    object.receiveShadow = false
    var pos = object.geometry.attributes.position
    pinchMeshes.push({ mesh: object, rest: new Float32Array(pos.array), radius: .5 / Math.max(object.scale.x, object.scale.y, object.scale.z) })
  })
  var raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2()
  var pinch = null, pinchAmount = 0, pinchTarget = 0
  function beginPinch(e) {
    var r = host.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    scene.updateMatrixWorld(true)
    raycaster.setFromCamera(ndc, camera)
    var hits = raycaster.intersectObjects(pinchMeshes.map(function (item) { return item.mesh }), false)
    if (!hits.length) return false
    var hit = hits.find(function (candidate) {
      var p = head.worldToLocal(candidate.point.clone())
      return p.z > .3 && p.y > -.6 && p.y < .5
    }) || hits[0]
    var point = head.worldToLocal(hit.point.clone())
    var right = new THREE.Vector3(1, 0, 0).transformDirection(camera.matrixWorld)
    var up = new THREE.Vector3(0, 1, 0).transformDirection(camera.matrixWorld)
    pinchMeshes.forEach(function (item) {
      if (item === pinchMeshes[pinchMeshes.indexOf(hit.object)]) item.active = true
      item.center = item.mesh.worldToLocal(hit.point.clone())
      var localRight = right.clone().transformDirection(item.mesh.matrixWorld.clone().invert())
      var localUp = up.clone().transformDirection(item.mesh.matrixWorld.clone().invert())
      item.direction = localRight.addScaledVector(localUp, 0).normalize()
      item.up = localUp.normalize()
      item.weight = item.mesh === hit.object ? 1 : .45
    })
    pinch = { point: point, startX: e.clientX, startY: e.clientY }
    pinchTarget = .32
    setStatus('软胶捏捏 · 松手回弹')
    return true
  }
  function movePinch(e) {
    if (!pinch) return
    var dx = Math.max(-70, Math.min(70, e.clientX - pinch.startX))
    var dy = Math.max(-70, Math.min(70, e.clientY - pinch.startY))
    pinchTarget = Math.min(.48, .24 + Math.sqrt(dx * dx + dy * dy) * .003)
    pinchMeshes.forEach(function (item) {
      item.dragX = dx * .004 * item.weight
      item.dragY = -dy * .004 * item.weight
    })
  }
  function releasePinch() {
    if (!pinch) return
    pinch = null; pinchTarget = 0
    setStatus('拖拽旋转 · 点击打招呼')
  }
  function deformHead() {
    pinchAmount += (pinchTarget - pinchAmount) * (pinch ? .22 : .12)
    if (pinchAmount < .001 && !pinch) return
    pinchMeshes.forEach(function (item) {
      if (!item.center || !item.direction || !item.up) return
      var pos = item.mesh.geometry.attributes.position, arr = pos.array
      var amount = pinchAmount * item.weight
      var dx = item.dragX || 0, dy = item.dragY || 0
      for (var i = 0; i < arr.length; i += 3) {
        var x = item.rest[i], y = item.rest[i + 1], z = item.rest[i + 2]
        var d = Math.sqrt((x - item.center.x) ** 2 + (y - item.center.y) ** 2 + (z - item.center.z) ** 2)
        var falloff = Math.max(0, 1 - d / item.radius)
        falloff = falloff * falloff * (3 - 2 * falloff)
        var squeeze = amount * falloff
        arr[i] = x + (item.direction.x * dx + item.up.x * dy - x * .13) * falloff * amount * 3
        arr[i + 1] = y + (item.direction.y * dx + item.up.y * dy - y * .13) * falloff * amount * 3
        arr[i + 2] = z + item.direction.z * dx * falloff * amount * 3 - squeeze * .18
      }
      pos.needsUpdate = true
      item.mesh.geometry.computeVertexNormals()
    })
  }

  var pointer = { x: 0, y: 0 }, drag = { active: false, x: 0, y: 0, startX: 0, startY: 0 }
  var targetRotY = -.14, rotY = -.14, targetRotX = 0, rotX = 0
  var waveStart = -10, jumpStart = -10, clock = new THREE.Clock()
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var status = host.parentElement.querySelector('.avatar-status')

  function setStatus(text) { if (status) status.textContent = text }
  function wave() { waveStart = clock.getElapsedTime(); setStatus('你好，我是白名睿') }
  function jump() { jumpStart = clock.getElapsedTime(); setStatus('保持热爱，继续上场') }

  host.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return
    if (beginPinch(e)) {
      drag.active = false
      host.setPointerCapture && host.setPointerCapture(e.pointerId)
      host.classList.add('is-dragging')
      return
    }
    drag.active = true; drag.x = e.clientX; drag.y = e.clientY
    drag.startX = e.clientX; drag.startY = e.clientY
    host.setPointerCapture && host.setPointerCapture(e.pointerId)
    host.classList.add('is-dragging')
  })
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect()
    pointer.x = ((e.clientX - r.left) / r.width - .5) * 2
    pointer.y = ((e.clientY - r.top) / r.height - .5) * 2
    if (pinch) { movePinch(e); return }
    if (!drag.active) return
    targetRotY += (e.clientX - drag.x) * .012
    targetRotX = Math.max(-.22, Math.min(.22, targetRotX + (e.clientY - drag.y) * .004))
    drag.x = e.clientX; drag.y = e.clientY
  })
  function endDrag(e) {
    releasePinch()
    if (!drag.active) { host.classList.remove('is-dragging'); return }
    drag.active = false; host.classList.remove('is-dragging')
    if (e && Math.abs(e.clientX - drag.startX) < 5 && Math.abs(e.clientY - drag.startY) < 5) wave()
  }
  host.addEventListener('pointerup', endDrag)
  host.addEventListener('pointercancel', function () { releasePinch(); drag.active = false; host.classList.remove('is-dragging') })
  host.addEventListener('dblclick', jump)
  host.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wave() }
    if (e.key === 'ArrowLeft') targetRotY -= .25
    if (e.key === 'ArrowRight') targetRotY += .25
  })

  function resize() {
    var w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // 竖屏时稍微拉远，保证全身始终完整
    camera.position.z = camera.aspect < .85 ? 11.2 : 9.8
    camera.updateProjectionMatrix()
  }
  resize()
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host)
  else window.addEventListener('resize', resize)

  function animate() {
    requestAnimationFrame(animate)
    var t = clock.getElapsedTime()
    rotY += (targetRotY - rotY) * .08
    rotX += (targetRotX - rotX) * .08
    if (!drag.active && !reduced) targetRotY += Math.sin(t * .38) * .0007
    root.rotation.y = rotY
    root.rotation.x = rotX

    var waveT = t - waveStart
    var waving = waveT >= 0 && waveT < 2.1
    var right = arms[1]
    var baseZ = -.13
    // 向右外侧抬起，避免手臂穿过头部；摆动幅度只作用于手腕方向
    right.rotation.z += ((waving ? 2.55 + Math.sin(waveT * 13) * .16 : baseZ) - right.rotation.z) * .16
    right.rotation.x += ((waving ? -.22 : 0) - right.rotation.x) * .16
    arms[0].rotation.z += ((waving ? -.3 : .13) - arms[0].rotation.z) * .12

    var jumpT = t - jumpStart
    var jumping = jumpT >= 0 && jumpT < .9
    var jy = jumping ? Math.sin(jumpT / .9 * Math.PI) * .65 : 0
    rig.position.y = jy + (reduced ? 0 : Math.sin(t * 1.8) * .025)
    rig.rotation.z = jumping ? Math.sin(jumpT * 9) * .045 : Math.sin(t * .8) * .012
    head.rotation.y += ((pinch ? 0 : pointer.x * .16) - head.rotation.y) * .06
    head.rotation.x += ((pinch ? 0 : pointer.y * .08) - head.rotation.x) * .06
    head.scale.set(1 + pinchAmount * .22, 1 - pinchAmount * .16, 1 - pinchAmount * .08)
    deformHead()
    eyes.forEach(function (eye) { eye.position.x += ((eye.position.x > 0 ? .34 + pointer.x * .025 : -.34 + pointer.x * .025) - eye.position.x) * .08 })

    ring.rotation.z = t * .12
    ring2.rotation.z = -t * .08
    ringMat.opacity = .22 + Math.sin(t * 1.5) * .06
    renderer.render(scene, camera)
  }
  animate()
  // 便于课堂演示与动作复核：打开 index.html#wave 自动打招呼
  if (location.hash === '#wave') setTimeout(function () { wave(); arms[1].rotation.z = 2.55 }, 500)
  setTimeout(function () {
    host.classList.add('is-ready')
    var fallback = host.parentElement.querySelector('.avatar-fallback')
    if (fallback) fallback.style.opacity = '0'
    setStatus('拖拽脸捏一捏 · 松手回弹')
  }, 350)
})()
