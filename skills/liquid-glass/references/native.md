# Other platforms

Use each platform's native component semantics, focus and safe-area handling. The web runtime in this skill is optional.

## SwiftUI

On iOS 26 and later, adopt system navigation, toolbars and tab bars first. For a custom control, apply the clear glass effect to a plain button and keep a native fallback on older deployment targets.

```swift
import SwiftUI

struct AddControl: View {
    let add: () -> Void
    var body: some View {
        if #available(iOS 26.0, *) {
            Button("Add", systemImage: "plus", action: add)
                .buttonStyle(.plain)
                .padding()
                .glassEffect(.clear.interactive(), in: .capsule)
        } else {
            Button("Add", systemImage: "plus", action: add)
                .buttonStyle(.borderedProminent)
        }
    }
}
```

Group nearby custom shapes with GlassEffectContainer where morphing is appropriate. Apply glass after layout and padding. Respect accessibilityReduceMotion and accessibilityReduceTransparency. Do not duplicate the system effect on a native toolbar. The native material controls its optics. Do not promise a numeric refraction setting that the target API cannot provide.

Read [Applying Liquid Glass to custom views](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views) and confirm the installed SDK and deployment target.

## Jetpack Compose, Flutter and React Native

Use a tested displacement shader on a bounded layer and the native animation primitives. Keep the interior unblurred. If access to the backdrop is unavailable, choose an explicit fallback. Use a spring spec with reduced-motion support. Test on hardware, including input latency and an older device. Avoid repeatedly copying or re-rendering the entire scene. Keep touch targets independent from the shader. Refract underlying labels only for a moving selector.
