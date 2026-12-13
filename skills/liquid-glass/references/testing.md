# Acceptance checks

1. Put an asymmetric image or line grid behind the surface. Compare levels 0, 1, 3 and 4. Confirm lines bend near the perimeter while the middle stays stable. Inspect the whole bar with the selector hidden.
2. Scroll text underneath. Ensure labels above regular panels stay sharp. Check a moving lens separately at rest and as it crosses a label or icon. Hide that label and compare the result with and without the lens to isolate its displacement. Verify the centre has zero tint and no blur on all transparent levels. Verify both a dim and a bright region. Target WCAG AA, including 4.5:1 for normal text, 3:1 for large text and 3:1 for control boundaries required for recognition.
3. Check small and wide phones, landscape, desktop and zoomed text. Look for clipped touch highlights, hidden actions, unreadable pills, overlapping save bars and visible horizontal scrolling.
4. Change a selection mid-animation. Rapidly press, release, cancel a drag, double-tap, navigate with a keyboard and resize. Confirm one logical action per activation and an accurate final selection.
5. Test reduced motion, reduced transparency, increased contrast, forced colours and a disabled SVG filter path. The user must be able to reach every control with the effects disabled. Provide a manual opaque setting where OS signals are unavailable.
6. Navigate repeatedly and inspect filter count, detached nodes and idle CPU. Destroy the controller and confirm observers, handlers and generated filters are released.
7. State which surfaces used live displacement, a wallpaper fallback or static material. Record browser versions, actual hardware, viewport sizes and any unverified cases. A successful build or simulated DOM test is insufficient to establish optical quality.
