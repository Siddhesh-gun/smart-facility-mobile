import { PermissionsAndroid, Platform, Vibration } from 'react-native';

let Notifications = null;
try {
  Notifications = require('expo-notifications');
} catch (e) {
  console.log('[notifications] expo-notifications load fallback:', e?.message);
}

// Configure foreground notification presentation handler
if (Notifications && typeof Notifications.setNotificationHandler === 'function') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        priority: Notifications.AndroidNotificationPriority?.MAX || 'max',
      }),
    });
  } catch (err) {
    console.log('[notifications] setNotificationHandler error:', err?.message);
  }
}

// In-app alert listeners
const alertListeners = new Set();
const responseListeners = new Set();
let isInitialized = false;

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
 * Initializes notification system safely on Android and iOS:
 * 1. Requests Android 13+ POST_NOTIFICATIONS runtime permission
 * 2. Requests Expo notification permissions
 * 3. Creates Android notification channels for high/max priority heads-up alerts
 */
export async function initNotificationsAsync() {
  if (isInitialized) return true;

  try {
    if (Platform.OS === 'android') {
      // 1. Android 13+ (API 33+) runtime POST_NOTIFICATIONS permission
      if (Platform.Version >= 33) {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );
          console.log('[notifications] POST_NOTIFICATIONS status:', granted);
        } catch (permErr) {
          console.log('[notifications] PermissionsAndroid request error:', permErr?.message);
        }
      }

      // 2. Setup Android Notification Channels with MAX importance
      if (Notifications && typeof Notifications.setNotificationChannelAsync === 'function') {
        try {
          await Notifications.setNotificationChannelAsync('rios_alerts_critical', {
            name: 'Critical Security Alerts',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 350, 150, 350, 150, 350],
            lightColor: '#ef4444',
            sound: 'default',
            enableLights: true,
            enableVibrate: true,
            showBadge: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility?.PUBLIC,
          });

          await Notifications.setNotificationChannelAsync('rios_alerts_default', {
            name: 'General Alerts & Notices',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 100, 250],
            lightColor: '#3b82f6',
            sound: 'default',
            enableLights: true,
            enableVibrate: true,
            showBadge: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility?.PUBLIC,
          });
        } catch (chanErr) {
          console.log('[notifications] Channel creation error:', chanErr?.message);
        }
      }
    }

    // 3. Request Expo notification permissions
    if (Notifications && typeof Notifications.requestPermissionsAsync === 'function') {
      try {
        const { status } = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
          },
        });
        console.log('[notifications] Expo requestPermissionsAsync status:', status);
      } catch (expoPermErr) {
        console.log('[notifications] requestPermissionsAsync error:', expoPermErr?.message);
      }
    }

    isInitialized = true;
    return true;
  } catch (err) {
    console.log('[notifications] initNotificationsAsync error:', err?.message);
    return false;
  }
}

/**
 * Triggers an instant mobile alert notification:
 * - Plays tactile vibration pattern
 * - Displays in-app floating banner for active users
 * - Schedules native Android System Notification (appears in notification tray, lock screen, and drop-down banner)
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

  // 3. Post native system mobile notification (Android NotificationManager)
  let systemNotificationId = null;
  if (Notifications && typeof Notifications.scheduleNotificationAsync === 'function') {
    try {
      // Ensure channel is initialized
      await initNotificationsAsync().catch(() => {});

      const channelId = isCritical ? 'rios_alerts_critical' : 'rios_alerts_default';
      const trigger = delaySeconds > 0 ? { seconds: delaySeconds, channelId } : null;

      systemNotificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          subtitle: subtitle || undefined,
          body,
          data: {
            ...data,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: isCritical
            ? (Notifications.AndroidNotificationPriority?.MAX || 'max')
            : (Notifications.AndroidNotificationPriority?.HIGH || 'high'),
          channelId,
          color: isCritical ? '#ef4444' : '#3b82f6',
        },
        trigger,
      });
    } catch (schedErr) {
      console.log('[notifications] scheduleNotificationAsync error:', schedErr?.message);
    }
  }

  return {
    success: true,
    notificationId: systemNotificationId || notificationPayload.id,
  };
}

/**
 * Registers response listener to navigate to the target module when user taps the notification
 * (handles both in-app banner taps and mobile system notification drawer taps)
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
      console.log('[notifications] Navigation error on in-app response:', navErr?.message);
    }
  };

  responseListeners.add(listener);

  // Hook into native mobile system notification response (user taps notification in Android status bar)
  let nativeResponseSub = null;
  if (Notifications && typeof Notifications.addNotificationResponseReceivedListener === 'function') {
    try {
      nativeResponseSub = Notifications.addNotificationResponseReceivedListener((response) => {
        try {
          const contentData = response?.notification?.request?.content?.data;
          if (contentData && contentData.route && router && typeof router.push === 'function') {
            router.push({
              pathname: contentData.route,
              params: contentData.params || {},
            });
          }
        } catch (nativeNavErr) {
          console.log('[notifications] Navigation error on native notification response:', nativeNavErr?.message);
        }
      });
    } catch (_) {}
  }

  // Check if app was opened directly from a notification while killed
  if (Notifications && typeof Notifications.getLastNotificationResponseAsync === 'function') {
    Notifications.getLastNotificationResponseAsync().then((response) => {
      try {
        const contentData = response?.notification?.request?.content?.data;
        if (contentData && contentData.route && router && typeof router.push === 'function') {
          setTimeout(() => {
            router.push({
              pathname: contentData.route,
              params: contentData.params || {},
            });
          }, 300);
        }
      } catch (_) {}
    }).catch(() => {});
  }

  return {
    remove: () => {
      responseListeners.delete(listener);
      if (nativeResponseSub && typeof nativeResponseSub.remove === 'function') {
        nativeResponseSub.remove();
      }
    },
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
