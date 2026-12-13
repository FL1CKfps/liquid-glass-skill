# Optical and motion specification

Apple describes Regular and Clear variants of Liquid Glass. Regular softens its backdrop. Clear lets more of the scene show through, particularly over media. This web implementation takes Clear as its reference. It deliberately omits coloured fills, dimming and diffusion at all transparent levels. For busy areas change the placement, use contrasting foregrounds and local text shadows, or offer Solid.

## Scale

| Level | Name | Suggested use | Displacement multiplier |
|---|---|---|---:|
| 0 | Solid | Accessible opaque surfaces | 0 |
| 1 | Trace | Minimal edge treatment | 0.28 |
| 2 | Soft | Dense interfaces | 0.55 |
| 3 | Clear | Floating navigation and tools | 1 |
| 4 | Prism | Strong displacement over imagery | 1.4 |

This scale belongs to the library. Native APIs control their own optical properties. Check legibility at the highest level and preserve system settings.

## Light

Keep the bar and its selector in separate layers. The bar bends what is behind it. The selector sits above the real icons, text and any other visible pixels. An opaque ancestor, an intervening backdrop filter or a mask can prevent sampling. Check the stacking order while resting, pressed and moving. Hide the lens to inspect the bar independently.

The red and green channels encode signed displacement along a rounded rectangle normal. A precomputed refraction curve uses a glass index of 1.48. The shoulder is bounded by the corner radius, component dimensions and 20 CSS pixels. A moving selector adds gentle magnification across the centre. For panels, leave the interior neutral. Blue stores an edge weight for the local picture fallback.

Use a bright upper highlight, a narrow lower reflection and a contact shadow. Preserve colour in the scene, illustrations, status marks and action icons. Apple prioritizes navigation and floating controls. Extend the treatment sparingly to large surfaces. Nested controls can share the parent lighting.

## Motion

For a press, compress a small control toward 96% in roughly 105 ms. Use less compression on wide cards. Release with a damped spring over about 480 ms. Prefer a single small overshoot to repeated bounce. The supplied easing approximates a second-order system at a damping ratio of 0.63. CSS easing cannot retain gesture velocity across all interruptions. Use the host's physics animator for continuous drag.

For dragging, update the target without resetting velocity. A starting point for unit mass is stiffness 1650 and damping 73 during tracking, then 760 and 34 on release. If numerically integrating, bound elapsed time and subdivide into steps at most 1/240 second. Snap on reduced motion, cancellation or a discontinuous resize. Keep keyboard, focus and pointer capture behaviour independent of the animation.

## Sources

- [SwiftUI Clear glass](https://developer.apple.com/documentation/swiftui/glass/clear)
- [Grouping views with GlassEffectContainer](https://developer.apple.com/documentation/swiftui/glasseffectcontainer)

- [Apple Human Interface Guidelines, Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Meet Liquid Glass, WWDC25](https://developer.apple.com/videos/play/wwdc2025/219/)
- [Get to know the new design system, WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/)
- [Animate with springs, WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)
- [Liquid Glass in the Browser, refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg)
