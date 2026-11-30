const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Portrait lock (`orientation: portrait`) makes Play treat
 * `android.hardware.screen.portrait` as required. Mark optional so phones/tablets
 * stay eligible; the app still runs portrait at runtime.
 */
const OPTIONAL_FEATURES = ['android.hardware.screen.portrait'];

function upsertUsesFeature(manifest, name, required) {
  const main = manifest.manifest;
  if (!main) return;
  if (!Array.isArray(main['uses-feature'])) {
    main['uses-feature'] = [];
  }
  const features = main['uses-feature'];
  const idx = features.findIndex((f) => f?.$?.['android:name'] === name);
  const entry = {
    $: {
      'android:name': name,
      'android:required': required ? 'true' : 'false',
    },
  };
  if (idx >= 0) features[idx] = entry;
  else features.push(entry);
}

function withAndroidOptionalHardwareFeatures(config) {
  return withAndroidManifest(config, (cfg) => {
    for (const name of OPTIONAL_FEATURES) {
      upsertUsesFeature(cfg.modResults, name, false);
    }
    return cfg;
  });
}

module.exports = withAndroidOptionalHardwareFeatures;