import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import {
  registerDevicePushToken,
  revokeDevicePushToken,
  type DevicePushPlatform,
} from './devicePushTokenApi';

const STORED_EXPO_PUSH_TOKEN_KEY = 'expo_push_token';

/**
 * One Tandil app, one role session at a time.
 * Token is registered with Bearer auth — backend ties it to the logged-in user/role.
 * Logout DELETEs the token so another role on the same phone does not inherit pushes.
 */

function easProjectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  return extra?.eas?.projectId;
}

async function getOptionalDeviceId(): Promise<string | undefined> {
  try {
    if (Platform.OS === 'ios') {
      const id = await Application.getIosIdForVendorAsync();
      return id?.trim() ? id : undefined;
    }
    const androidId = Application.getAndroidId();
    return androidId?.trim() ? androidId : undefined;
  } catch {
    return undefined;
  }
}

/** Physical device only; iOS + Android (FCM via root google-services.json). */
export function isPushRegistrationSupportedOnDevice(): boolean {
  if (!Device.isDevice) return false;
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function getStoredExpoPushToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORED_EXPO_PUSH_TOKEN_KEY);
  } catch {
    return null;
  }
}

async function persistExpoPushToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORED_EXPO_PUSH_TOKEN_KEY, token);
}

export async function clearStoredExpoPushToken(): Promise<void> {
  await AsyncStorage.removeItem(STORED_EXPO_PUSH_TOKEN_KEY);
}

/** Permission prompt + Expo token (e.g. vendor signup before login). */
export async function prepareExpoPushTokenForSignup(): Promise<{
  token: string;
  platform: DevicePushPlatform;
  device_id?: string;
} | null> {
  if (!isPushRegistrationSupportedOnDevice()) return null;
  const token = await obtainExpoPushToken();
  if (!token) return null;
  const platform = Platform.OS as DevicePushPlatform;
  const device_id = await getOptionalDeviceId();
  await persistExpoPushToken(token);
  return {
    token,
    platform,
    ...(device_id ? { device_id } : {}),
  };
}

async function obtainExpoPushToken(): Promise<string | null> {
  const projectId = easProjectId();
  if (!projectId) {
    console.warn('[push] Missing extra.eas.projectId — cannot get Expo push token.');
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return null;
  }

  const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
  return pushToken.data;
}

/**
 * After login / session restore: permission → Expo token → POST /auth/device-token
 */
export async function registerPushTokenAfterAuth(): Promise<void> {
  if (!isPushRegistrationSupportedOnDevice()) return;

  try {
    const authToken = await AsyncStorage.getItem('auth_token');
    if (!authToken) return;

    const expoToken = await obtainExpoPushToken();
    if (!expoToken) return;

    const platform = Platform.OS as DevicePushPlatform;
    const device_id = await getOptionalDeviceId();

    await registerDevicePushToken({
      token: expoToken,
      platform,
      ...(device_id ? { device_id } : {}),
    });
    await persistExpoPushToken(expoToken);
  } catch (error) {
    console.warn('[push] Register device token failed:', error);
  }
}

/** Call while Bearer token is still valid (before clearing auth). */
export async function revokePushTokenWithBackend(): Promise<void> {
  const stored = await getStoredExpoPushToken();
  if (!stored) return;

  try {
    const authToken = await AsyncStorage.getItem('auth_token');
    if (!authToken) {
      await clearStoredExpoPushToken();
      return;
    }
    await revokeDevicePushToken(stored);
  } catch (error) {
    console.warn('[push] Revoke device token failed:', error);
  } finally {
    await clearStoredExpoPushToken();
  }
}

export function configureForegroundNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}