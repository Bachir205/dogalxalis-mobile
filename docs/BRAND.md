# Brand assets

## What was supplied

Two files, `dogalxalis-icon-light.svg` and `dogalxalis-icon-dark.svg`. They are **not vector drawings**: each one wraps the
same 1536 x 1024 PNG (a brand sheet with the light and dark logo, icons and favicons) and displays only a small window of it,
about 196 x 196 px (light) and 191 x 191 px (dark). Scaling them up only enlarges a small picture, so they are not suitable
as launcher icons. The app assets below were rebuilt from the **larger symbol shown in the two big panels of that sheet**
(about 315 x 305 px), which is the best resolution available in the supplied files.

## What the app uses

| File (`assets/images/`) | Size | Used for |
|---|---|---|
| `logo-light.png`, `logo-dark.png` | 512 | In-app logo (drawer header, About). `AppLogo` picks the one that matches the theme and rounds it. |
| `icon.png` | 1024 | Launcher icon (opaque, light logo) |
| `android-icon-foreground.png` | 1024 | Adaptive icon: symbol on transparency, inside the safe zone (central 66%) |
| `android-icon-background.png` | 1024 | Adaptive icon: flat `#FEFEFE` |
| `android-icon-monochrome.png` | 1024 | Android 13+ themed icon (silhouette) |
| `splash-icon.png`, `splash-icon-dark.png` | 512 | Splash screen, light and dark (flat backgrounds equal to the splash colors) |
| `favicon.png` | 48 | Web favicon (web is not enabled in this project) |

`app.json` must set the splash background to `#FEFEFE` (light) and `#1C1D20` (dark), and the adaptive icon background to `#FEFEFE`.
Apply it with `node scripts/apply-brand-config.js` from the project root (safe to run twice; it keeps every other setting).
`tests/unit/brandAssets.test.ts` fails with an explanation if `app.json` does not have it yet.
Verified by generating the native Android project: all three adaptive layers and both splash variants are produced.

**Where you can see them:** Expo Go shows its own icon and splash screen, so only the in-app logo (drawer, About) is visible
while developing with Expo Go. The launcher icon and splash appear in a real build (`npx expo prebuild` or EAS Build).

## Brand colors (sampled from the logo)

| Color | Hex | Contrast on white | Use |
|---|---|---|---|
| Dark green | `#0B3927` | 12.9 : 1 | Main brand color, text, filled buttons |
| Green | `#4E8E1B` | 4.0 : 1 | Chart bars, accents (large text only on white) |
| Gold | `#F0AB05` | 2.0 : 1 | Accents and fills with dark text on top. **Never as text on white.** |
| Dark background | `#1C1D20` | | Dark logo background and dark splash |

The app theme (`src/theme/colors.ts`) currently uses a slightly different green (`#1F7A4D`, 5.3 : 1 on white). Aligning it with the
logo is optional and has not been done (decision for the developer).

## Replacing the logo with a proper source

If you can export the logo as a real vector (SVG with paths) or a PNG of at least 1024 px, replace the files above keeping the
same names and sizes. No code change is needed. Re-run `npm test`: `tests/unit/brandAssets.test.ts` checks the sizes,
the transparent layers and the `app.json` references.

## Known limitations

- The launcher icon is enlarged about 2.3 times from the supplied picture: slightly soft on very high-density screens.
- `android.package` is still the generated placeholder `com.anonymous.dogalxalismobile`; set your own before a standalone build.
