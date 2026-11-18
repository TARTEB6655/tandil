import apiClient from './api';

export type DevicePushPlatform = 'ios' | 'android';

export interface RegisterDevicePushTokenBody {
  token: string;
  platform: DevicePushPlatform;
  device_id?: string;
}

/** POST /auth/device-token — all roles, Bearer required */
export async function registerDevicePushToken(
  body: RegisterDevicePushTokenBody
): Promise<void> {
  await apiClient.post('/auth/device-token', body);
}

/** DELETE /auth/device-token — Bearer required */
export async function revokeDevicePushToken(token: string): Promise<void> {
  await apiClient.delete('/auth/device-token', { data: { token } });
}