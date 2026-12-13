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

[Download the standalone skill or offline demo](https://github.com/FL1CKfps/liquid-glass-skill/releases/latest).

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
| 1 · Trace | A slight bend at the perimeter |
| 2 · Soft | Shallow refraction |
| 3 · Clear | Defined rim and an unfiltered centre |
| 4 · Prism | The strongest edge displacement |

Levels 1 through 4 have fully transparent centres, no colour wash and no blur. Choose a more readable foreground over busy scenery. System requests for higher contrast or reduced transparency take priority.

## How it works

The panel renderer uses a rounded displacement map, two SVG filter stages and neutral edge shadows. It calculates one quadrant of the rim, mirrors it and caches repeated shapes. The renderer limits filters to visible surfaces and skips nested panels. A damped spring handles presses and selection changes.

Use [mountLens](skills/liquid-glass/references/web.md#moving-selectors) for an independent slider above real buttons. It adds gentle magnification through the centre and stronger bending around the rim. The bar always has its own material. The lens is transparent to clicks and does not require duplicate labels.

Compatible Chromium browsers can displace the whole composited backdrop, including labels, icons and page content. Other engines can use an SVG filter on the button row and an optional refracted rim sampled from a known local image. Arbitrary scrolling content behind the bar requires live backdrop support. Native integration is covered separately. This is an independent implementation with no affiliation with Apple.

## Guides and checks

- [Web API, React lifecycle and browser fallbacks](skills/liquid-glass/references/web.md)
- [SwiftUI and other native targets](skills/liquid-glass/references/native.md)
- [Optics, springs and sources](skills/liquid-glass/references/design.md)
- [Visual and accessibility checks](skills/liquid-glass/references/testing.md)
- [Contributing](CONTRIBUTING.md) and [release history](CHANGELOG.md)

Run `npm test` for the dependency-free tests. Use the demo for visual and device testing.

[MIT licensed](LICENSE). Include the license when distributing the library.
