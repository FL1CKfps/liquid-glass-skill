// Liquid Glass Skill • MIT. No dependencies, no requests except an optional local wallpaper.
const NS = 'http://www.w3.org/2000/svg'
let sequence = 0
export const profiles = Object.freeze([
  { name: 'Solid', depth: 0, blur: 0 },
  { name: 'Trace', depth: .28, blur: 0 },
  { name: 'Soft', depth: .55, blur: 0 },
  { name: 'Clear', depth: 1, blur: 0 },
  { name: 'Prism', depth: 1.4, blur: 0 }
])

export function levelOf(value) {
  return (typeof value === "string" || typeof value === "number") && /^[0-4]$/.test(String(value)) ? Number(value) : 3
}

// Precompute the travel for a convex shoulder. The bend is symmetric across
// all four rims. Snell's law uses an air-to-glass refractive index of 1.48.
const bend = Float32Array.from({length: 1025}, (_, i) => {
  const x = 1 - i / 1024
  return Math.min(120, 139 * x * Math.tan(Math.asin(x) - Math.asin(x / 1.48)))
})
const neutral = new Uint32Array(new Uint8Array([128,128,0,255]).buffer)[0]

export function opticalField(width, height, radius, resolution = 1) {
  const w = Math.max(1, Math.round(width * resolution))
  const h = Math.max(1, Math.round(height * resolution))
  const pixels = new Uint8ClampedArray(w * h * 4)
  const r = Math.min(radius, width / 2, height / 2)
  const band = Math.min(20, r * .88, height * .26, width * .26)
  new Uint32Array(pixels.buffer).fill(neutral)
  // Traverse just one quadrant. In the straight portion of each side the
  // interior is already neutral, so visit only the first few columns.
  if (band > 0) for (let y = 0; y < Math.ceil(h / 2); y++) {
    const v = (y + .5) * height / h
    const end = v < band ? Math.ceil(w / 2) :
      Math.min(Math.ceil(w / 2), Math.ceil((v < r ? r : band) * w / width))
    const dy = Math.max(0, r - v)
    for (let x = 0; x < end; x++) {
      const u = (x + .5) * width / w
      const dx = Math.max(0, r - u)
      const length = Math.sqrt(dx * dx + dy * dy)
      const inset = length ? r - length : Math.min(u, v)
      if (inset >= band || inset < -1) continue
      const t = Math.max(0, inset / band)
      const strength = bend[Math.round(1024 * t)]
      const ax = Math.round(strength * (length ? dx / length : +(u <= v)))
      const ay = Math.round(strength * (length ? dy / length : +(u > v)))
      const k = (y * w + x) * 4
      const l = (y * w + w - x - 1) * 4
      const m = pixels.length - 4 - l, n = pixels.length - 4 - k
      pixels[k] = pixels[m] = 128 + ax
      pixels[l] = pixels[n] = 128 - ax
      pixels[k+1] = pixels[l+1] = 128 + ay
      pixels[m+1] = pixels[n+1] = 128 - ay
      pixels[k+2] = pixels[l+2] = pixels[m+2] = pixels[n+2] = 255 * (1 - t*t*(3 - 2*t))
    }
  }
  return { w, h, pixels, band, radius:r }
}

function svg(tag, attributes) {
  const el = document.createElementNS(NS, tag)
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value))
  return el
}

function filterFor(data, width, height, depth) {
  const id = 'lg-optic-' + (++sequence)
  const filter = svg('filter', { id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' })
  filter.append(
    svg('feImage', { href: data, x: 0, y: 0, width, height, preserveAspectRatio: 'none', result: 'geometry' }),
    svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'geometry', scale: depth, xChannelSelector: 'R', yChannelSelector: 'G' })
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
  const { w, h, pixels, band } = field
  const data = new Uint8ClampedArray(pixels.length)
  const { width, height, source } = wallpaper
  const zoom = Math.max(innerWidth / width, innerHeight / height)
  const [x, y] = placement
  const x0 = rect.left + (width * zoom - innerWidth) * x
  const y0 = rect.top + (height * zoom - innerHeight) * y
  for (let j = 0; j < h; j++) {
    const margin = Math.ceil(band * h / rect.height)
    const skip = j >= margin && j < h - margin
    const side = Math.ceil(field.radius * w / rect.width)
    for (let i = 0; i < w; i++) {
      if (skip && i === side && side * 2 < w) i = w - side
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

// A moving selector has a shallow convex centre in addition to the bevel.
// The centre of a stationary panel remains flat. This map is made once per size.
export function lensField(width, height, radius) {
  const field = opticalField(width, height, radius)
  const { w, h, pixels, radius:r } = field
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = w / 2 - x - .5, dy = h / 2 - y - .5
    const edgeX = Math.max(0, Math.abs(dx) - w / 2 + r)
    const edgeY = Math.max(0, Math.abs(dy) - h / 2 + r)
    if (edgeX * edgeX + edgeY * edgeY > r * r) continue
    const i = (y * w + x) * 4
    const gain = .32 * (1 - pixels[i+2] / 255)
    pixels[i] += Math.round(Math.max(-13, Math.min(13, dx * gain)))
    pixels[i+1] += Math.round(Math.max(-13, Math.min(13, dy * gain)))
  }
  return field
}

const canDisplaceBackdrop = () => window.CSS?.supports('backdrop-filter', 'url(#lg-check)') &&
  /(?:Chromium|Chrome|Edg|SamsungBrowser)\//.test(navigator.userAgent)

// Position the transparent lens above its real, interactive siblings. When
// backdrop SVG filters aren't supported, move a displacement map over those
// siblings directly. No label copying, canvas text, or duplicate controls.
export function mountLens(surface, content, root = document.documentElement) {
  const live = canDisplaceBackdrop()
  const system = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)')
  const defs = svg('svg', {width:0, height:0, 'aria-hidden':'true', focusable:'false'})
  defs.style.cssText = 'position:absolute;overflow:hidden;pointer-events:none'
  let current = '', map, frame = 0, track = false
  function clear() {
    defs.replaceChildren()
    current = ''
    map = null
    surface.style.removeProperty('--lg-lens-filter')
    delete surface.dataset.lgLens
    content.style.removeProperty('--lg-content-filter')
  }
  function align() {
    if (!map) return
    const lens = surface.getBoundingClientRect(), row = content.getBoundingClientRect()
    map.setAttribute('x', String(lens.left - row.left))
    map.setAttribute('y', String(lens.top - row.top))
    map.setAttribute('width', String(lens.width))
    map.setAttribute('height', String(lens.height))
  }
  function sync() {
    if (map && !frame) frame = requestAnimationFrame(() => {
      frame = 0
      align()
      if (track) sync()
    })
  }
  function update() {
    const level = system.matches ? 0 : levelOf(root.dataset.lgLevel)
    const w = surface.offsetWidth, h = surface.offsetHeight
    if (!level || w < 12 || h < 12 || w*h > 160000) { clear(); return }
    const r = parseFloat(getComputedStyle(surface).borderTopLeftRadius) || h / 2
    const key = [w,h,r,level].join('-')
    if (key === current) { sync(); return }
    clear()
    try {
      const data = encode(lensField(w,h,r))
      if (!data) return
      const filter = filterFor(data, w, h, Math.min(h, 46) * profiles[level].depth)
      if (!live) {
        // Keep the displacement neutral outside the moving image rectangle.
        map = filter.firstElementChild
        map.setAttribute('result','lens')
        filter.setAttribute('x','-10%')
        filter.setAttribute('y','-10%')
        filter.setAttribute('width','120%')
        filter.setAttribute('height','120%')
        filter.prepend(svg('feFlood',{'flood-color':'#808000',result:'neutral'}))
        const merge = svg('feMerge',{result:'geometry'})
        merge.append(svg('feMergeNode',{in:'neutral'}),svg('feMergeNode',{in:'lens'}))
        map.after(merge)
        align()
      }
      defs.append(filter)
      const value = 'url(#' + filter.id + ')'
      if (live) surface.style.setProperty('--lg-lens-filter',value)
      else content.style.setProperty('--lg-content-filter',value)
      surface.dataset.lgLens = live ? 'live' : 'content'
      current = key
    } catch { clear() }
  }
  if (!window.ResizeObserver || !window.CSS?.supports('filter','url(#lg-check)')) return {sync, destroy:clear}
  document.body.append(defs)
  const resize = new ResizeObserver(update)
  resize.observe(surface)
  const changes = new MutationObserver(update)
  changes.observe(root,{attributes:true,attributeFilter:['data-lg-level']})
  const transition = e => {
    if (e.target !== surface || e.propertyName !== 'transform') return
    track = e.type === 'transitionrun'
    sync()
  }
  const events = ['transitionrun','transitionend','transitioncancel']
  if (!live) for (const event of events) surface.addEventListener(event,transition)
  system.addEventListener('change',update)
  update()
  return { sync, destroy() {
    cancelAnimationFrame(frame)
    resize.disconnect()
    changes.disconnect()
    system.removeEventListener('change',update)
    for (const event of events) surface.removeEventListener(event,transition)
    clear()
    defs.remove()
  } }
}

function observeOptics(root, options) {
  if (!window.ResizeObserver || !window.IntersectionObserver) return () => {}
  const system = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)')
  const live = canDisplaceBackdrop()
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
    const density = Math.min(1, Math.sqrt(120000 / (w * h)))
    const old = cache.get(shape)
    const field = old ? old.field : opticalField(w, h, radius, density)
    const band = old?.band ?? field.band
    const depth = Math.min(band * 2.7, 54) * profiles[level].depth
    if (!old && cache.size >= (live ? 24 : 10)) cache.delete(cache.keys().next().value)
    drop(el)
    if (live) {
      const data = old?.data || encode(field)
      if (!data) return
      cache.set(shape, { data, band })
      const filter = filterFor(data, w, h, depth)
      defs.append(filter)
      el.style.setProperty('--lg-filter', 'url(#' + filter.id + ')')
      el.dataset.lgOptic = 'live'
      active.set(el, { key, filter })
    } else if (wallpaper) {
      if (!old) cache.set(shape, {field, band})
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
    const visible = level === 0 || (!live && !wallpaper) ? [] : [...inView]
      .filter(([el]) => el.isConnected && el.offsetWidth >= 32 && el.offsetHeight >= 30 && el.offsetHeight <= 1700 && el.offsetWidth * el.offsetHeight <= 1600000)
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
  // Ignore the renderer's own SVG edits and text updates in input-heavy forms.
  const relevant = node => node.nodeType === 1 && (node.matches(surfaces) || node.querySelector(surfaces))
  const changes = new MutationObserver(records => {
    for (const change of records) {
      if (change.attributeName === 'data-lg-level') { schedule(); continue }
      if (change.type === 'attributes') {
        if (observing.has(change.target) || relevant(change.target)) { scan(); return }
      } else if (change.target !== defs &&
        ([...change.addedNodes].some(relevant) || [...change.removedNodes].some(relevant))) {
        scan()
        return
      }
    }
  })
  changes.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-lg', 'data-lg-level'] })
  const settled = () => { clearTimeout(timer); timer = setTimeout(schedule, 110) }
  if (!live && options.wallpaper) {
    loadWallpaper(options.wallpaper).then(value => { if (!disposed) { wallpaper = value; schedule() } }).catch(() => {})
    // Re-align sampled rims once an entering surface reaches its final place.
    root.addEventListener('animationend', settled)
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
    root.removeEventListener('animationend', settled)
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
  let held, key
  function release() {
    if (held) delete held.dataset.lgHeld
    held = key = null
  }
  function hold(el) {
    if (held) delete held.dataset.lgHeld
    held = el
    if (el) el.dataset.lgHeld = ''
  }
  root.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0) hold(e.target.closest(interactive))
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
