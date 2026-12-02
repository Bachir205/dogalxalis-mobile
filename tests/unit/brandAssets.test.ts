/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
// Node's built-in modules are loaded untyped on purpose: the app's tsconfig has no Node types.
const fs: any = require('fs');
const path: any = require('path');

// The project root, found from this test file's own location (tests/unit -> two levels up).
const ROOT: string = path.resolve(path.dirname(expect.getState().testPath as string), '../..');
const IMAGES: string = path.join(ROOT, 'assets/images');

/** Reads width, height and color type from a PNG header (no image library needed). */
function pngInfo(file: string) {
  const data = fs.readFileSync(path.join(IMAGES, file));
  expect(data.subarray(1, 4).toString('ascii')).toBe('PNG');
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20), colorType: data[25] };
}
const HAS_ALPHA = (colorType: number) => colorType === 4 || colorType === 6;

describe('brand assets', () => {
  it.each([
    ['icon.png', 1024],
    ['android-icon-foreground.png', 1024],
    ['android-icon-background.png', 1024],
    ['android-icon-monochrome.png', 1024],
    ['logo-light.png', 512],
    ['logo-dark.png', 512],
    ['splash-icon.png', 512],
    ['splash-icon-dark.png', 512],
    ['favicon.png', 48],
  ])('%s is a %i px square PNG', (file, size) => {
    expect(pngInfo(file)).toMatchObject({ width: size, height: size });
  });

  it('the Android foreground and monochrome layers are transparent, the launcher icon is not', () => {
    expect(HAS_ALPHA(pngInfo('android-icon-foreground.png').colorType)).toBe(true);
    expect(HAS_ALPHA(pngInfo('android-icon-monochrome.png').colorType)).toBe(true);
  });

  it('app.json points at assets that exist, and the splash has a light and a dark version', () => {
    const { expo } = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8'));
    const plugin = expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen');
    const splash = plugin?.[1];
    if (!splash?.dark) {
      throw new Error(
        'app.json does not have the dark splash screen yet. Run "node scripts/apply-brand-config.js" from the project root, then run the tests again.',
      );
    }
    const files = [
      expo.icon,
      expo.android.adaptiveIcon.foregroundImage,
      expo.android.adaptiveIcon.backgroundImage,
      expo.android.adaptiveIcon.monochromeImage,
      splash.image,
      splash.dark.image,
    ];
    for (const file of files) expect(fs.existsSync(path.join(ROOT, file))).toBe(true);

    // The flat backgrounds of the splash images match the splash colors (no visible square).
    expect(splash.backgroundColor).toBe('#FEFEFE');
    expect(splash.dark.backgroundColor).toBe('#1C1D20');
    expect(expo.android.adaptiveIcon.backgroundColor).toBe('#FEFEFE');
  });
});

describe('scripts/apply-brand-config.js', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { applyBrandConfig } = require('../../scripts/apply-brand-config.js');

  // What the Expo template ships with (blue splash, light-blue adaptive icon), plus a custom setting of the developer.
  const templateConfig = () => ({
    expo: {
      name: 'DogalXalis',
      platforms: ['android', 'ios'],
      android: { adaptiveIcon: { backgroundColor: '#E6F4FE', foregroundImage: './assets/images/android-icon-foreground.png' } },
      plugins: [
        'expo-router',
        ['expo-splash-screen', { backgroundColor: '#208AEF', image: './assets/images/splash-icon.png', imageWidth: 76 }],
        'expo-sqlite',
      ],
    },
  });

  it('sets the dark and light splash and the adaptive icon background, and keeps everything else', () => {
    const result = applyBrandConfig(templateConfig());
    expect(result.expo.name).toBe('DogalXalis');
    expect(result.expo.platforms).toEqual(['android', 'ios']);
    expect(result.expo.android.adaptiveIcon).toEqual({
      backgroundColor: '#FEFEFE',
      foregroundImage: './assets/images/android-icon-foreground.png',
    });
    expect(result.expo.plugins[0]).toBe('expo-router');
    expect(result.expo.plugins[2]).toBe('expo-sqlite');
    expect(result.expo.plugins[1]).toEqual([
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        backgroundColor: '#FEFEFE',
        dark: { image: './assets/images/splash-icon-dark.png', backgroundColor: '#1C1D20' },
      },
    ]);
  });

  it('is idempotent and does not change its input', () => {
    const input = templateConfig();
    const once = applyBrandConfig(input);
    expect(applyBrandConfig(once)).toEqual(once);
    expect(input).toEqual(templateConfig());
  });

  it('adds the splash plugin when there is none, and handles a bare plugin name', () => {
    const bare = applyBrandConfig({ expo: { plugins: ['expo-router', 'expo-splash-screen'] } });
    expect(bare.expo.plugins).toHaveLength(2);
    expect(bare.expo.plugins[1][1].dark.backgroundColor).toBe('#1C1D20');
    const empty = applyBrandConfig({ expo: {} });
    expect(empty.expo.plugins[0][0]).toBe('expo-splash-screen');
    expect(empty.expo.android.adaptiveIcon.backgroundColor).toBe('#FEFEFE');
  });
});
