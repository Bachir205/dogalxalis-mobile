/**
 * Writes the brand settings into app.json: the light and dark splash screen and the adaptive
 * icon background. Every other setting is kept, and running it twice changes nothing.
 *
 *   node scripts/apply-brand-config.js
 */
const fs = require('fs');
const path = require('path');

const SPLASH_PLUGIN = 'expo-splash-screen';
const LIGHT_BACKGROUND = '#FEFEFE';
const DARK_BACKGROUND = '#1C1D20';

const SPLASH_SETTINGS = {
  image: './assets/images/splash-icon.png',
  imageWidth: 200,
  backgroundColor: LIGHT_BACKGROUND,
};
const DARK_SPLASH_SETTINGS = {
  image: './assets/images/splash-icon-dark.png',
  backgroundColor: DARK_BACKGROUND,
};

/** A plugin entry is either a bare name or [name, options]. */
function pluginName(entry) {
  return Array.isArray(entry) ? entry[0] : entry;
}

function brandedSplashPlugin(entry) {
  const options = Array.isArray(entry) && entry[1] ? entry[1] : {};
  return [
    SPLASH_PLUGIN,
    {
      ...options,
      ...SPLASH_SETTINGS,
      dark: { ...options.dark, ...DARK_SPLASH_SETTINGS },
    },
  ];
}

/** Returns a new config with the brand settings applied. The input is not changed. */
function applyBrandConfig(config) {
  const result = JSON.parse(JSON.stringify(config));
  const expo = (result.expo = result.expo ?? {});

  expo.android = expo.android ?? {};
  expo.android.adaptiveIcon = { ...expo.android.adaptiveIcon, backgroundColor: LIGHT_BACKGROUND };

  const plugins = (expo.plugins = expo.plugins ?? []);
  const index = plugins.findIndex((entry) => pluginName(entry) === SPLASH_PLUGIN);
  if (index === -1) {
    plugins.push(brandedSplashPlugin(undefined));
  } else {
    plugins[index] = brandedSplashPlugin(plugins[index]);
  }
  return result;
}

function main() {
  const file = path.resolve(__dirname, '..', 'app.json');
  const current = JSON.parse(fs.readFileSync(file, 'utf8'));
  const next = applyBrandConfig(current);
  if (JSON.stringify(next) === JSON.stringify(current)) {
    console.log('app.json already has the brand settings. Nothing to change.');
    return;
  }
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log('app.json updated with the brand splash screen and adaptive icon background.');
}

if (require.main === module) {
  main();
}

module.exports = { applyBrandConfig };
