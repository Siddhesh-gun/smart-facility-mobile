import { Platform, Vibration } from 'react-native';

// In-app alert listeners
const alertListeners = new Set();
const responseListeners = new Set();

/**
 * Subscribe to new alerts in-app
 */
export function addInAppAlertListener(listener) {
  if (typeof listener === 'function') {
    alertListeners.add(listener);
    return {
      remove: () => alertListeners.delete(listener),
    };
  }
  return { remove: () => {} };
}

/**
 * Initializes notification system safely without crashing Expo Go
 */
export async function initNotificationsAsync() {
  return true;
}

/**
 * Triggers an instant mobile alert notification
 * Plays tactile vibration patterns, notifies in-app listeners, and displays heads-up alert.
 */
export async function sendMobileSystemNotification({
  title = '🚨 Security Alert Detected',
  subtitle = '',
  body = 'New alert event detected.',
  delaySeconds = 0,
  data = {},
  isCritical = false,
} = {}) {
  // 1. Tactile vibration alert on device
  try {
    if (isCritical || title.includes('🔥') || title.toLowerCase().includes('fire') || title.includes('🚨')) {
      Vibration.vibrate([0, 350, 150, 350, 150, 350]);
    } else {
      Vibration.vibrate([0, 200, 100, 200]);
    }
  } catch (_) {}

  // 2. Dispatch to any active in-app listeners (heads-up banner)
  const notificationPayload = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    title,
    subtitle,
    body,
    isCritical,
    data: {
      ...data,
      timestamp: Date.now(),
    },
  };

  alertListeners.forEach((listener) => {
    try {
      listener(notificationPayload);
    } catch (e) {
      console.log('[notifications] In-app listener error:', e?.message);
    }
  });

  return { success: true, notificationId: notificationPayload.id };
}

/**
 * Registers response listener to navigate to the target module when user taps the notification
 * @param {Object} router - Expo Router instance
 */
export function registerNotificationResponseListener(router) {
  const listener = (notification) => {
    try {
      const data = notification?.data;
      if (data && data.route && router && typeof router.push === 'function') {
        router.push({
          pathname: data.route,
          params: data.params || {},
        });
      }
    } catch (navErr) {
      console.log('[notifications] Navigation error on response:', navErr?.message);
    }
  };

  responseListeners.add(listener);
  return {
    remove: () => responseListeners.delete(listener),
  };
}

/**
 * Programmatically triggers a tap response on an alert
 */
export function dispatchNotificationResponse(notification) {
  responseListeners.forEach((listener) => {
    try {
      listener(notification);
    } catch (e) {}
  });
}
