# Liquid Glass

[![Checks](https://github.com/FL1CKfps/liquid-glass-skill/actions/workflows/check.yml/badge.svg)](https://github.com/FL1CKfps/liquid-glass-skill/actions/workflows/check.yml)
[![MIT](https://img.shields.io/badge/license-MIT-285bbd)](LICENSE)

A portable [Agent Skill](skills/liquid-glass/SKILL.md) and a small, dependency-free web library for glass navigation, refractive edges and spring interactions. Use the skill with a coding assistant or take the CSS and JavaScript directly.

![Abstract blue and coral waves crossed by fine parallel lines, the optical test scene used in the demo](demo/scene.svg)

**Try it locally** with Node.js 20 or later. No package installation is required.

```sh
git clone https://github.com/FL1CKfps/liquid-glass-skill.git
cd liquid-glass-skill
npm run demo
```

Open [the local demo](http://127.0.0.1:4030). Switch between levels and hide the selector to inspect the navigation bar itself. To make a single offline HTML file, run `npm run bundle` and open `dist/liquid-glass.html`.

## Install the skill

If you use the Skills CLI, run this from your project.

```sh
npx skills add FL1CKfps/liquid-glass-skill --skill liquid-glass
```

For a manual install, copy the complete [liquid-glass folder](skills/liquid-glass) into the skills directory your tool reads. Keep its assets and references together. The included installer does this without replacing existing files. Run it from this checkout and choose **one** destination.

| Tool or workflow | Example |
|---|---|
| Codex and compatible agents | `node scripts/install.js ~/.agents/skills` |
| Claude Code | `node scripts/install.js ~/.claude/skills` |
| Cursor | `node scripts/install.js ~/.cursor/skills` |
| Project-local agents | `node scripts/install.js /path/to/project/.agents/skills` |
| Other editors or chat assistants | Attach or link [SKILL.md](skills/liquid-glass/SKILL.md) and the relevant [references](skills/liquid-glass/references). Give the assistant the assets folder when it needs working web code. |

Restart or reload your coding tool if required. Automatic discovery varies by editor and version. Editors without skill support can still use the files and guidance.

### A prompt to try

> Use the liquid-glass skill to update my existing navigation bar and primary actions. Keep the selector and bar optically independent. Add an intensity setting, preserve keyboard behaviour, and test both normal and reduced-motion modes.

## Use the library directly

Copy [assets](skills/liquid-glass/assets) into your app's public folder as `glass`. The runtime is plain ES modules with optional TypeScript declarations. It uses no analytics, external image providers or framework dependencies.

```html
<link rel="stylesheet" href="/glass/liquid-glass.css">
<nav data-lg="bar" aria-label="Sections" style="padding:16px;border-radius:32px">
  <a href="#home" aria-current="page">Home</a>
  <a href="#library">Library</a>
</nav>
<script type="module">
  import {mountGlass} from '/glass/liquid-glass.js'
  const glass = mountGlass(document.documentElement, {level: 3})
  // Call glass.setLevel(0) for solid surfaces and glass.destroy() on teardown.
</script>
```

| Level | Effect |
|---|---|
| 0 · Solid | Opaque, with no optical displacement |
| 1 · Frost | Diffuse translucent material |
| 2 · Soft | Small displacement with more diffusion |
| 3 · Regular | Defined rim, soft centre and pressure highlights |
| 4 · Prism | More pronounced bending and clearer glass |

The glass works best over an image or pattern. Test over light and dark areas. The library supplies light materials. The application controls typography, contrast, semantic roles and layout.

## How it works

A rounded lens model generates a displacement map. One channel pair describes the bend and a third describes the sharp edge. The renderer mixes that rim with a softer centre while keeping labels outside the filter. A damped spring handles press recovery and horizontal selection changes. The runtime limits live filters to visible surfaces and skips nested ones.

Live SVG backdrop displacement targets compatible Chromium browsers. Safari, Firefox and other engines get CSS materials and an optional refracted rim sampled from a known local wallpaper. That fallback cannot refract arbitrary scrolling content. The native guide covers platform conventions separately. This independent implementation does not include Apple's framework code and has no affiliation with Apple.

## Guides and checks

- [Web API, React lifecycle and browser fallbacks](skills/liquid-glass/references/web.md)
- [SwiftUI and other native targets](skills/liquid-glass/references/native.md)
- [Optics, springs and sources](skills/liquid-glass/references/design.md)
- [Visual and accessibility checks](skills/liquid-glass/references/testing.md)
- [Contributing](CONTRIBUTING.md) and [release history](CHANGELOG.md)

Run `npm test` for the dependency-free tests. Use the demo for visual and device testing.

[MIT licensed](LICENSE). Include the license when distributing the library.
