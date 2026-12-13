// Liquid Glass Skill • MIT. No dependencies, no requests except an optional local wallpaper.
const NS = 'http://www.w3.org/2000/svg'
let sequence = 0
export const profiles = Object.freeze([
  { name: 'Solid', depth: 0, blur: 0 },
  { name: 'Frost', depth: 0, blur: 12 },
  { name: 'Soft', depth: .55, blur: 9 },
  { name: 'Regular', depth: 1, blur: 6 },
  { name: 'Prism', depth: 1.4, blur: 4 }
])

export function levelOf(value) {
  return (typeof value === "string" || typeof value === "number") && /^[0-4]$/.test(String(value)) ? Number(value) : 3
}

// A rounded rectangle with a convex shoulder. The map's third channel also
// carries the weight of the sharp edge, independent of diffusion at the centre.
export function opticalField(width, height, radius, resolution = 1) {
  const w = Math.max(1, Math.round(width * resolution))
  const h = Math.max(1, Math.round(height * resolution))
  const pixels = new Uint8ClampedArray(w * h * 4)
  const r = Math.min(radius, width / 2, height / 2)
  const band = Math.min(20, r * .88, height * .26, width * .26)
  for (let y = 0; y < h; y++) {
    const v = (y + .5) * height / h - height / 2
    const b = Math.abs(v) - height / 2 + r
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const u = (x + .5) * width / w - width / 2
      const a = Math.abs(u) - width / 2 + r
      const dx = Math.max(a, 0), dy = Math.max(b, 0)
      const length = Math.sqrt(dx * dx + dy * dy)
      const inset = r - Math.min(0, Math.max(a, b)) - length
      pixels[i] = pixels[i + 1] = 128
      pixels[i + 3] = 255
      if (inset >= band || inset < -1 || band <= 0) continue
      const t = Math.max(0, inset / band)
      const normalX = Math.sign(u) * (length ? dx / length : +(a >= b))
      const normalY = Math.sign(v) * (length ? dy / length : +(b > a))
      // Snell's law for a circular cross section, air to glass (n = 1.48).
      const incidence = Math.asin(1 - t)
      const travel = Math.tan(incidence - Math.asin((1 - t) / 1.48))
      const strength = Math.min(120, 139 * travel * (1 - t))
      pixels[i] -= normalX * strength
      pixels[i + 1] -= normalY * strength
      pixels[i + 2] = 255 * (1 - t * t * (3 - 2 * t))
    }
  }
  return { w, h, pixels, band }
}

function svg(tag, attributes) {
  const el = document.createElementNS(NS, tag)
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value))
  return el
}

function filterFor(data, width, height, depth, blur) {
  const id = 'lg-optic-' + (++sequence)
  const filter = svg('filter', { id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' })
  filter.append(
    svg('feImage', { href: data, x: 0, y: 0, width, height, preserveAspectRatio: 'none', result: 'geometry' }),
    svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'geometry', scale: depth, xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }),
    svg('feColorMatrix', { in: 'geometry', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', result: 'edge' }),
    svg('feComposite', { in: 'bent', in2: 'edge', operator: 'in', result: 'rim' }),
    svg('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, edgeMode: 'duplicate', result: 'soft' }),
    svg('feComposite', { in: 'rim', in2: 'soft', operator: 'over' })
  )
  return filter
}

function encode(field) {
  const canvas = document.createElement('canvas')
  canvas.width = field.w
  canvas.height = field.h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const image = ctx.createImageData(field.w, field.h)
  image.data.set(field.pixels)
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

// Safari and Firefox can't reliably displace a live backdrop. With an explicit
// fixed wallpaper we can still refract the actual picture at each visible rim.
// We never read, copy or rasterize the page's DOM, text, or form values.
function sampleRim(field, rect, wallpaper, placement, depth) {
  const { w, h, pixels } = field
  const data = new Uint8ClampedArray(pixels.length)
  const { width, height, source } = wallpaper
  const zoom = Math.max(innerWidth / width, innerHeight / height)
  const [x, y] = placement
  const x0 = rect.left + (width * zoom - innerWidth) * x
  const y0 = rect.top + (height * zoom - innerHeight) * y
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = 4 * (j * w + i)
      if (!pixels[k + 2]) continue
      const srcX = Math.floor((x0 + (i + .5) * rect.width / w + (pixels[k] - 128) * depth / 255) / zoom)
      const srcY = Math.floor((y0 + (j + .5) * rect.height / h + (pixels[k + 1] - 128) * depth / 255) / zoom)
      if (srcX < 0 || srcX >= width || srcY < 0 || srcY >= height) continue
      const offset = (srcY * width + srcX) * 4
      data[k] = source[offset]
      data[k + 1] = source[offset + 1]
      data[k + 2] = source[offset + 2]
      data[k + 3] = pixels[k + 2] * .7
    }
  }
  return encode({ w, h, pixels: data })
}

async function loadWallpaper(path) {
  const url = new URL(path, document.baseURI)
  if (url.origin !== location.origin) return
  const image = new Image()
  image.src = url.href
  await image.decode()
  const scale = Math.min(1, 1920 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  const width = canvas.width = Math.max(1, Math.round(image.width * scale))
  const height = canvas.height = Math.max(1, Math.round(image.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(image, 0, 0, width, height)
  return { width, height, source: ctx.getImageData(0, 0, width, height).data }
}

function observeOptics(root, options) {
  if (!window.ResizeObserver || !window.IntersectionObserver) return () => {}
  const system = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)')
  const live = window.CSS?.supports('backdrop-filter', 'url(#lg-check)') &&
    /(?:Chromium|Chrome|Edg|SamsungBrowser)\//.test(navigator.userAgent)
  const defs = svg('svg', { 'aria-hidden': 'true', width: 0, height: 0, focusable: 'false' })
  defs.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden'
  if (live) document.body.append(defs)
  const observing = new Set(), inView = new Map(), active = new Map(), cache = new Map()
  const limit = (navigator.hardwareConcurrency || 4) <= 4 ? 5 : 10
  let wallpaper, raf, timer, disposed = false
  const schedule = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(update)
  }
  const resize = new ResizeObserver(schedule)
  const view = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting && observing.has(e.target)) inView.set(e.target, e.intersectionRatio)
      else inView.delete(e.target)
    }
    schedule()
  }, { threshold: [0, .1, .5, 1] })
  function drop(el) {
    active.get(el)?.filter?.remove()
    active.delete(el)
    el.style.removeProperty('--lg-filter')
    el.style.removeProperty('--lg-rim')
    delete el.dataset.lgOptic
  }
  function paint(el, level) {
    const type = el.dataset.lg
    const w = el.offsetWidth, h = el.offsetHeight
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16
    const shape = [w, h, radius].join('-')
    const rect = live ? null : el.getBoundingClientRect()
    const key = [shape, level, type, Math.round(rect?.left || 0), Math.round(rect?.top || 0), rect && innerWidth, rect && innerHeight].join(':')
    if (key === active.get(el)?.key) return
    const density = Math.min(1, Math.sqrt(155000 / (w * h)))
    const old = cache.get(shape)
    const field = !live || !old ? opticalField(w, h, radius, density) : null
    const band = old?.band ?? field.band
    const depth = Math.min(band * 2.7, 54) * profiles[level].depth
    const blur = profiles[level].blur * (type === 'panel' ? 1.65 : type === 'bar' ? 1 : .75)
    drop(el)
    if (live) {
      const data = old?.data || encode(field)
      if (!data) return
      if (cache.size >= 24) cache.delete(cache.keys().next().value)
      cache.set(shape, { data, band })
      const filter = filterFor(data, w, h, depth, blur)
      defs.append(filter)
      el.style.setProperty('--lg-filter', 'url(#' + filter.id + ')')
      el.dataset.lgOptic = 'live'
      active.set(el, { key, filter })
    } else if (wallpaper) {
      const data = sampleRim(field, rect, wallpaper, options.placement?.() ?? [.5, .5], depth)
      if (!data) return
      el.style.setProperty('--lg-rim', 'url("' + data + '")')
      el.dataset.lgOptic = 'wallpaper'
      active.set(el, { key })
    }
  }
  function update() {
    raf = 0
    const level = system.matches ? 0 : levelOf(root.dataset.lgLevel)
    const score = ([el, ratio]) => (el.dataset.lg === 'bar' ? 100 : el.matches('dialog') ? 50 : el.contains(document.activeElement) ? 20 : 0) + ratio
    const visible = level < 2 || (!live && !wallpaper) ? [] : [...inView]
      .filter(([el]) => el.isConnected && el.offsetWidth >= 32 && el.offsetHeight >= 30 && el.offsetHeight <= 1500 && el.offsetWidth * el.offsetHeight <= 1500000)
      .sort((a, b) => score(b) - score(a)).slice(0, limit)
    const selected = new Set(visible.map(([el]) => el))
    for (const el of active.keys()) if (!selected.has(el)) drop(el)
    for (const el of selected) {
      try { paint(el, level) } catch { drop(el) }
    }
  }
  const surfaces = '[data-lg="bar"],[data-lg="panel"],[data-lg="control"],[data-lg="tint"]'
  function scan() {
    const next = new Set([...root.querySelectorAll(surfaces)].filter(el => !el.parentElement?.closest(surfaces)))
    for (const el of observing) if (!next.has(el)) {
      resize.unobserve(el); view.unobserve(el); inView.delete(el); observing.delete(el)
      if (active.has(el)) drop(el)
    }
    for (const el of next) if (!observing.has(el)) {
      observing.add(el); resize.observe(el); view.observe(el)
    }
    schedule()
  }
  const changes = new MutationObserver(scan)
  changes.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-lg', 'data-lg-level'] })
  const settled = () => { clearTimeout(timer); timer = setTimeout(schedule, 110) }
  if (!live && options.wallpaper) {
    loadWallpaper(options.wallpaper).then(value => { if (!disposed) { wallpaper = value; schedule() } }).catch(() => {})
    window.addEventListener('scroll', settled, { passive: true, capture: true })
    window.addEventListener('resize', settled)
  }
  system.addEventListener('change', schedule)
  root.addEventListener('focusin', schedule)
  scan()
  return () => {
    disposed = true
    changes.disconnect(); resize.disconnect(); view.disconnect()
    cancelAnimationFrame(raf); clearTimeout(timer)
    for (const el of active.keys()) drop(el)
    defs.remove()
    root.removeEventListener('focusin', schedule)
    system.removeEventListener('change', schedule)
    window.removeEventListener('scroll', settled, true)
    window.removeEventListener('resize', settled)
  }
}

// Sample the underdamped unit step. The final frame is exact so transforms
// release cleanly and don't leave permanent stacking contexts.
export function spring(count = 36, damping = .63, frequency = 11) {
  const f = Math.sqrt(1 - damping * damping)
  return Array.from({length: count + 1}, (_, i) => {
    if (i === count) return 1
    const t = i * frequency / count
    return 1 - Math.exp(-damping * t) * (Math.cos(f * t) + damping / f * Math.sin(f * t))
  })
}

export function mountGlass(root = document.documentElement, options = {}) {
  const hadLevel = root.getAttribute('data-lg-level')
  const previousSpring = root.style.getPropertyValue('--lg-spring')
  const setLevel = (level) => { root.dataset.lgLevel = levelOf(level).toString() }
  setLevel(options.level ?? hadLevel ?? 3)
  const curve = 'linear(' + spring().map(n => n.toFixed(4)).join(',') + ')'
  if (window.CSS?.supports('animation-timing-function', curve)) root.style.setProperty('--lg-spring', curve)
  const cleanup = observeOptics(root, options)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const {signal} = listeners
  const interactive = 'button:enabled,summary,[data-lg-press],a[href]'
  let last, frame = 0, lit, held, key
  function light() {
    frame = 0
    const el = last.target.closest?.('[data-lg]')
    if (lit && lit !== el) delete lit.dataset.lgLit
    lit = el
    if (!el || !el.isConnected || reduced.matches) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--lg-x', Math.round(last.clientX - rect.left) + 'px')
    el.style.setProperty('--lg-y', Math.round(last.clientY - rect.top) + 'px')
    el.dataset.lgLit = ''
  }
  function point(event) {
    if (reduced.matches || !event.isPrimary) return
    last = event
    if (!frame) frame = requestAnimationFrame(light)
  }
  function release() {
    if (held) delete held.dataset.lgHeld
    if (lit) delete lit.dataset.lgLit
    cancelAnimationFrame(frame)
    held = lit = key = null
    frame = 0
  }
  function hold(el) {
    if (held) delete held.dataset.lgHeld
    held = el
    if (el) el.dataset.lgHeld = ''
  }
  root.addEventListener('pointermove', point, {passive:true, signal})
  root.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0) { hold(e.target.closest(interactive)); point(e) }
  }, {passive:true, signal})
  root.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      key = e.key
      hold(e.target.closest(interactive))
    }
  }, {signal})
  window.addEventListener('keyup', e => { if (key === e.key) release() }, {signal})
  for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type, release, {signal})
  root.addEventListener('pointerleave', release, {signal})
  reduced.addEventListener('change', release, {signal})
  // Keep the moving surface behind the text. Native buttons retain focus.
  root.addEventListener('click', e => {
    const button = e.target.closest('button')
    const strip = button?.closest('[data-lg-segments]')
    if (!strip || reduced.matches) return
    const old = strip.querySelector('button[aria-pressed=true],button[aria-selected=true]')
    if (!old || button === old || button.disabled) return
    const from = old.getBoundingClientRect(), to = button.getBoundingClientRect()
    if (!to.width || Math.abs(to.y - from.y) > 10) return
    button.style.setProperty('--lg-from', (from.x + from.width/2 - to.x - to.width/2) + 'px')
    button.style.setProperty('--lg-stretch', String(from.width / to.width))
    button.dataset.lgSlide = ''
  }, {capture:true,signal})
  root.addEventListener('animationend', e => {
    if (e.animationName === 'lg-slide') delete e.target.dataset.lgSlide
  }, {signal})
  return {
    setLevel,
    destroy() {
      release(); listeners.abort(); cleanup()
      root.querySelectorAll('[data-lg-slide]').forEach(el => delete el.dataset.lgSlide)
      if (hadLevel === null) delete root.dataset.lgLevel
      else root.setAttribute('data-lg-level', hadLevel)
      root.style.setProperty('--lg-spring', previousSpring)
    }
  }
}
