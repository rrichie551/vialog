// RevenueCat: a singleTask main activity can cancel a purchase while the user
// verifies payment in another app. singleTop keeps deep links working.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withSingleTopActivity(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    for (const a of app?.activity ?? []) {
      if (a.$['android:name'] === '.MainActivity') a.$['android:launchMode'] = 'singleTop';
    }
    return cfg;
  });
};
