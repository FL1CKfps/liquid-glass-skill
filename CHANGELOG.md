# Release history

## 1.1.0

- Added a clear material with zero tint and zero blur at all transparent levels. Existing numerical preferences keep their positions. Level 1 is now Trace and level 3 is Clear.
- Added `mountLens` and `lensField` for moving selectors. Real text and icons can refract through the lens. The interactive demo includes a selector visibility switch.
- Reduced the live panel filter to two stages, mirrored the edge calculations and cached repeated geometry. Removed continuous pointer tracking for decorative highlights.
- The legacy `data-lg="tint"` role now emphasizes the rim. Apply explicit brand colours in your own theme if needed. The deprecated profile field `blur` remains zero.

## 1.0.0

- Portable Agent Skill, web runtime, TypeScript declarations and native implementation guidance.
- Five optical levels, separate centre and rim rendering, local wallpaper fallback and reduced-motion support.
- Standalone material study, offline HTML builder, installer and automated tests.
