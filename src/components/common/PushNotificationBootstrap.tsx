import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import {
  configureForegroundNotificationHandler,
  registerPushTokenAfterAuth,
} from '../../services/pushNotificationsService';
import { useAppStore } from '../../store';

/**
 * Foreground presentation + re-register token when the user is authenticated.
 */
export function PushNotificationBootstrap(): null {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);

  useEffect(() => {
    configureForegroundNotificationHandler();

    const responseSub = Notifications.addNotificationResponseReceivedListener(() => {
      // Deep-link routing can use notification.request.content.data when backend documents types.
    });

    return () => {
      responseSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    void registerPushTokenAfterAuth();
  }, [isAuthenticated]);

  return null;
}