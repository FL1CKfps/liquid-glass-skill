# Web integration

Copy the contents of the adjacent assets folder, including its license. For utility CSS, import the glass styles after the reset and check overrides in the inspector. The library is a light-surface starting point. The host owns the layout, readable foreground colours, safe-area padding, focus styles, contrast and corner radii.

```html
<link rel="stylesheet" href="/glass/liquid-glass.css">
<nav data-lg="bar" aria-label="Sections" style="display:flex;gap:10px;padding:8px;border-radius:32px">
  <a href="#today" data-lg="inset" aria-current="page">Today</a>
  <a href="#saved" data-lg="inset">Saved</a>
</nav>
<script type="module">
  import {mountGlass} from '/glass/liquid-glass.js'
  const glass = mountGlass(document.documentElement, {level:3})
  // On a settings change, call glass.setLevel(0..4).
  // Call glass.destroy() when the view unmounts.
</script>
```

| Attribute | Role |
|---|---|
| `data-lg="bar"` | Floating navigation. Highest priority for live optics. |
| `data-lg="panel"` | Diffused sheet, card or dialog. |
| `data-lg="control"` | Light floating button or segmented track. |
| `data-lg="tint"` | Coloured primary action. Check white label contrast in the host. |
| `data-lg="inset"` | Nested selection, badge or icon well with local light. |
| `data-lg="field"` | Recessed field. Preserve select arrows and validation states. |
| `data-lg-back="before"` | Use with a positioned bar when its lens must sample independently. Put the contents in a positioned sibling above the pseudo-element. |
| `data-lg-segments` | Add to a horizontal group of native buttons. Set exactly one aria-pressed or aria-selected to true in application code. |
| `data-lg-enter` | Spring entry for a newly mounted element. |

## Framework lifecycle

In React, keep the controller on a stable ancestor and separate its lifetime from the level setting.

```tsx
import {useEffect, useRef} from 'react'
import {mountGlass} from './glass/liquid-glass.js'
import './glass/liquid-glass.css'

export function Effects({level = 3}) {
  const controller = useRef<ReturnType<typeof mountGlass> | null>(null)
  useEffect(() => {
    const api = mountGlass(document.documentElement)
    controller.current = api
    return () => { api.destroy(); controller.current = null }
  }, [])
  useEffect(() => { controller.current?.setLevel(level) }, [level])
  return null
}
```

In Vue, mount in onMounted, store the controller in a local variable and call destroy in onBeforeUnmount. In Svelte, return the destroy callback from onMount. In server-rendered apps, run the controller only on the client. Runtime observers discover newly mounted descendants. Shadow roots and iframes need separate integration.

## Rendering paths

The live displacement path requires compatible Chromium backdrop SVG support. The user-agent and CSS checks are conservative heuristics. Inspect the actual rendering. Where unavailable, ordinary blur and specular edges remain. For a fixed, centred cover image use `mountGlass(root,{wallpaper:'/scene.webp',placement:()=>[.5,.5]})`. Placement values are the CSS position percentages divided by 100. Only same-origin images are sampled. This fallback warps the wallpaper, not live scrolling controls. It refreshes after scrolling settles. Changing the image requires remounting.

No text or user DOM snapshot is captured. The module generates PNG maps in memory. Content security policies must allow the chosen assets, fragment filters and data images for live maps. Preserve restrictive policies and use the CSS fallback if needed. Set `data-lg-level="1"` on a parent to use just the CSS without JavaScript.

A maximum of five or ten top-level surfaces receive displacement depending on processor count. Large, nested and offscreen surfaces retain CSS materials. Prefer a single controller. This is an optical enhancement, not a replacement for native semantics, tab state, event handlers or app routing.
