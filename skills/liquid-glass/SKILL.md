---
name: liquid-glass
description: Design, implement, review and tune Liquid Glass interfaces with untinted clear glass, refractive edges, magnifying selectors, spring gestures, accessible transparency and responsive controls. Use for glass navigation, tab bars, floating toolbars, translucent panels, glass intensity settings, or Apple-inspired UI motion in web and native apps.
license: MIT
metadata:
  version: "1.1.0"
---

# Liquid Glass

Start with the task people are trying to finish. Preserve existing workflows, platform conventions, navigation semantics, branding and saved preferences.

## 1. Inspect the existing interface

- Find the theme, component library, rendering framework, navigation container and its active selector. Check where each samples the backdrop. A parent blur, opaque tint, filter, mask or clipping ancestor can defeat the entire effect.
- Identify the primary action, focus states, light and dark backgrounds, viewport limits and existing accessibility settings. Look for sticky bars that overlap inputs or scroll targets.
- Choose an optical budget. Give the strongest treatment to floating controls and the bar itself. Keep dense text on a calmer sheet. Nested controls can share surface lighting without reblurring the same pixels.

## 2. Choose the implementation

- For web projects, read [the web guide](references/web.md). Copy the CSS, ES module, declarations and license in `assets/` into the project using its normal asset pipeline. There are no package dependencies. Link styles once. Mount one controller per non-overlapping root and destroy it on teardown.
- For native work, read [platform guidance](references/native.md). Prefer the platform material and animation APIs. Match the intent within the project's deployment targets. Do not embed a web view just to render this library.
- For design reviews and other stacks, read [the optical and motion specification](references/design.md). Translate its roles, accessibility priorities, optical properties and motion behaviour to the target stack.

## 3. Build in this order

1. Make the controls usable on opaque surfaces with keyboard focus, descriptive labels and legible text. Keep tap targets near 44 CSS pixels on touch devices.
2. Connect the actual navigation background and its active selector separately. Place a transparent, pointer-free lens above the real labels and icons. Give it a shallow magnifying centre and a stronger curved rim. Keep the bar filter on a separate background layer. Test the bar with the selector hidden.
3. Choose a level from 0 Solid, 1 Trace, 2 Soft, 3 Clear or 4 Prism. Start at 3 unless the existing preference or user specifies otherwise. Offer the scale if requested. Let system accessibility preferences take priority.
4. Keep panels clear through the centre. Remove tint, blur, saturation boosts and coloured gradients from the glass. Refract the perimeter. In moving selectors, bend the actual underlying pixels, including the controls. Use a brighter upper edge, a subdued inner lower edge and a short contact shadow. Keep a reliable fallback for unsupported renderers.
5. Add pressure feedback, retargetable spring motion and a highlight on the pressed edge. Keep actions immediate. Never make someone wait for animation before using the next control.
6. Reuse the shared treatment on sheets, toolbars, fields, segmented controls, dialogs and the actions that need it. Preserve warnings, disabled states and status colours.

## 4. Verify and report

Use [the acceptance checklist](references/testing.md). Run available project checks. Compare the same scene with effects enabled and disabled. Report which devices and rendering paths you actually verified. Explain any fallback or untested behaviour precisely.
