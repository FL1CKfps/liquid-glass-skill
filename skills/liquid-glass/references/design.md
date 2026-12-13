# Optical and motion specification

## Scale

| Level | Name | Use | Rim depth multiplier | Base diffusion |
|---|---|---|---:|---:|
| 0 | Solid | Maximum clarity | 0 | 0 px |
| 1 | Frost | Softer opaque-looking chrome | 0 | 12 px |
| 2 | Soft | Busy backgrounds | 0.55 | 9 px |
| 3 | Regular | General navigation | 1 | 6 px |
| 4 | Prism | High-contrast imagery and demonstration | 1.4 | 4 px |

The values describe this implementation. They are not Apple API values. Level 4 is stronger optically and can reduce legibility. Apply the user's clarity setting and the OS accessibility override before any creative decision.

## Light

A bar is a separate optical object from its slider. Test both. The web implementation stores a signed displacement vector in red and green and an edge weight in blue. The vector follows the rounded rectangle normal, bends inward at the perimeter and falls to zero before reaching labels. The distance across the rim is bounded by the corner radius, component dimensions and 20 CSS pixels.

The renderer uses the edge weight to composite a sharp displaced perimeter over a diffused centre. Heavy blur after displacement smears the rim. A dense white fill on top can bury it. Never filter foreground type. When the OS cannot sample live content, use a softly tinted fallback with directional highlights. A known local background image can provide the rim in that case.

Apple recommends reserving Liquid Glass for navigation and floating controls. A wider visual treatment is possible by giving content panels a quieter tint, then using only highlights and contact shadows inside. Each additional live layer adds GPU work.

## Motion

For a press, compress a small control toward 96% in roughly 105 ms. Use less compression on wide cards. Release with a damped spring over about 480 ms. Prefer a single small overshoot to repeated bounce. The supplied easing approximates a second-order system at a damping ratio of 0.63. CSS easing cannot retain gesture velocity across all interruptions. Use the host's physics animator for continuous drag.

For dragging, update the target without resetting velocity. A starting point for unit mass is stiffness 1650 and damping 73 during tracking, then 760 and 34 on release. If numerically integrating, bound elapsed time and subdivide into steps at most 1/240 second. Snap on reduced motion, cancellation or a discontinuous resize. Keep keyboard, focus and pointer capture behaviour independent of the animation.

## Sources

- [Apple Human Interface Guidelines, Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Meet Liquid Glass, WWDC25](https://developer.apple.com/videos/play/wwdc2025/219/)
- [Get to know the new design system, WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/)
- [Animate with springs, WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)
- [Liquid Glass in the Browser, refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg)
