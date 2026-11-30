const path = require('path');
const { load: loadEnv } = require('@expo/env');

// Ensure .env is loaded when evaluating app config (Google OAuth, Stripe, etc.)
loadEnv(path.resolve(__dirname));

const appJson = require('./app.json');
const { expo } = appJson;

/** iOS App Store / TestFlight (must be > last approved, e.g. 1.0.4). */
const IOS_APP_VERSION = '1.0.5';
/** Play Store versionName (Android AAB). */
const ANDROID_APP_VERSION = '1.0.3';

/** EAS sets EAS_BUILD_PLATFORM=android|ios during cloud builds. */
const easBuildPlatform = process.env.EAS_BUILD_PLATFORM;
const resolvedExpoVersion =
  easBuildPlatform === 'android'
    ? ANDROID_APP_VERSION
    : easBuildPlatform === 'ios'
      ? IOS_APP_VERSION
      : IOS_APP_VERSION;

// EAS Build sets EAS_BUILD_PROFILE (e.g. 'preview', 'production'). Use it for Sentry environment.
const easBuildProfile = process.env.EAS_BUILD_PROFILE || 'development';
const enableApplePay =
  process.env.EXPO_PUBLIC_ENABLE_APPLE_PAY === 'true' ||
  process.env.EXPO_PUBLIC_ENABLE_APPLE_PAY === '1' ||
  expo.extra?.enableApplePay === true ||
  expo.extra?.enableApplePay === 'true' ||
  expo.extra?.enableApplePay === 1 ||
  expo.extra?.enableApplePay === '1';
const stripeMerchantIdentifier = enableApplePay
  ? process.env.EXPO_PUBLIC_STRIPE_MERCHANT_IDENTIFIER ||
    expo.extra?.stripeMerchantIdentifier ||
    'merchant.com.tandilapp.uae'
  : '';

// Android MapView requires a Google Maps SDK key in the native binary.
// Without it, opening any screen that mounts MapView hard-crashes the app.
const googleMapsAndroidApiKey =
  process.env.GOOGLE_MAPS_API_KEY ||
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
  '';

const DISALLOWED_ANDROID_MEDIA_PERMS = new Set([
  'READ_EXTERNAL_STORAGE',
  'READ_MEDIA_IMAGES',
  'READ_MEDIA_VIDEO',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.READ_MEDIA_IMAGES',
  'android.permission.READ_MEDIA_VIDEO',
]);

const basePlugins = Array.isArray(expo.plugins) ? expo.plugins : [];
const pluginsWithoutStripe = basePlugins.filter((p) => {
  const name = Array.isArray(p) ? p[0] : p;
  return (
    name !== '@stripe/stripe-react-native' &&
    name !== 'sentry-expo' &&
    name !== 'react-native-maps' &&
    name !== 'expo-build-properties' &&
    name !== 'expo-image-picker' &&
    name !== 'expo-notifications'
  );
});
const stripePlugin = [
  '@stripe/stripe-react-native',
  {
    enableGooglePay: true,
    ...(stripeMerchantIdentifier ? { merchantIdentifier: stripeMerchantIdentifier } : {}),
  },
];
const mapsPlugins = googleMapsAndroidApiKey
  ? [
      [
        'react-native-maps',
        {
          androidGoogleMapsApiKey: googleMapsAndroidApiKey,
        },
      ],
    ]
  : [];

module.exports = {
  ...appJson,
  expo: {
    ...expo,
    version: resolvedExpoVersion,
    ios: {
      ...expo.ios,
      buildNumber: '37',
      usesAppleSignIn: true,
      entitlements: {
        ...(expo.ios?.entitlements || {}),
        ...(stripeMerchantIdentifier
          ? { 'com.apple.developer.in-app-payments': [stripeMerchantIdentifier] }
          : {}),
      },
      infoPlist: {
        ...expo.ios?.infoPlist,
        UIBackgroundModes: [
          'remote-notification',
          ...(expo.ios?.infoPlist?.UIBackgroundModes || []).filter(
            (m) => m !== 'remote-notification'
          ),
        ],
        NSLocationWhenInUseUsageDescription:
          'We use your location to auto-fill your delivery address at checkout and show local weather on your dashboard.',
        LSApplicationQueriesSchemes: ['tel', 'mailto', ...(expo.ios?.infoPlist?.LSApplicationQueriesSchemes || [])],
      },
    },
    android: {
      ...expo.android,
      googleServicesFile: './google-services.json',
      // Must be higher than any AAB already uploaded to Play (33, 34 consumed).
      versionCode: 36,
      permissions: [
        ...(expo.android?.permissions || []).filter((p) => !DISALLOWED_ANDROID_MEDIA_PERMS.has(p)),
        'ACCESS_COARSE_LOCATION',
        'ACCESS_FINE_LOCATION',
      ],
      blockedPermissions: [
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
        'android.permission.READ_EXTERNAL_STORAGE',
        ...(expo.android?.blockedPermissions || []).filter(
          (p) => !DISALLOWED_ANDROID_MEDIA_PERMS.has(p)
        ),
      ],
      ...(googleMapsAndroidApiKey
        ? {
            config: {
              ...(expo.android?.config || {}),
              googleMaps: {
                apiKey: googleMapsAndroidApiKey,
              },
            },
          }
        : {}),
    },
    extra: {
      ...expo.extra,
      easBuildProfile,
      enableApplePay,
      // Used by JS to avoid mounting MapView on Android builds that lack a Maps key.
      googleMapsAndroidConfigured: Boolean(googleMapsAndroidApiKey),
      stripePublishableKey:
        process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || expo.extra?.stripePublishableKey || '',
      stripeMerchantIdentifier: enableApplePay ? stripeMerchantIdentifier : '',
      googleClientId:
        process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || expo.extra?.googleClientId || expo.extra?.googleIosClientId || '',
      googleExpoClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID || expo.extra?.googleExpoClientId || '',
      googleIosClientId:
        process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || expo.extra?.googleIosClientId || '',
      googleAndroidClientId:
        process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || expo.extra?.googleAndroidClientId || '',
      googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || expo.extra?.googleWebClientId || '',
      iosAppStoreId: process.env.EXPO_PUBLIC_IOS_APP_STORE_ID || expo.extra?.iosAppStoreId || '',
      shareAppUrl: process.env.EXPO_PUBLIC_SHARE_APP_URL || expo.extra?.shareAppUrl || '',
    },
    plugins: [
      ...pluginsWithoutStripe,
      [
        'expo-build-properties',
        {
          android: {
            compileSdkVersion: 36,
            targetSdkVersion: 36,
            buildToolsVersion: '36.0.0',
            versionName: ANDROID_APP_VERSION,
          },
        },
      ],
      [
        'expo-image-picker',
        {
          photosPermission:
            'Allow access to your photos to upload product and maintenance images.',
          cameraPermission:
            'Allow access to the camera to take photos for your profile, products, and service documentation when you choose that option.',
        },
      ],
      stripePlugin,
      ...mapsPlugins,
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'We use your location to auto-fill your delivery address at checkout and show local weather on your dashboard.',
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/icon.png',
          color: '#EEEADE',
        },
      ],
      'expo-web-browser',
      'expo-apple-authentication',
      'expo-font',
      'expo-video',
      './plugins/withAndroidOptionalHardwareFeatures.js',
    ],
  },
};
