import { useRouter } from 'expo-router';
import { Bell, ChevronRight, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, Text, View } from 'react-native';
import { startAlertWatcher, stopAlertWatcher } from '../utils/alertWatcher';
import { addInAppAlertListener, initNotificationsAsync, registerNotificationResponseListener } from '../utils/notifications';

/**
 * Global Alert Watcher Component
 * Continuously polls CCTV, Safety, Visitor, Transport, and Assembly feeds.
 * When a new alert is detected, vibrates the phone and renders a floating
 * heads-up notification banner at the top of the mobile screen.
 */
export default function GlobalAlertWatcher() {
  const router = useRouter();
  const [activeAlert, setActiveAlert] = useState(null);
  const slideAnim = useRef(new Animated.Value(-120)).current;
  const dismissTimerRef = useRef(null);

  useEffect(() => {
    let responseSubscription = null;
    let alertSubscription = null;

    initNotificationsAsync().catch(() => {});

    try {
      responseSubscription = registerNotificationResponseListener(router);
    } catch (_) {}

    // Listen for in-app alert dispatches to show the floating heads-up banner
    alertSubscription = addInAppAlertListener((alert) => {
      setActiveAlert(alert);

      // Slide in from top
      Animated.spring(slideAnim, {
        toValue: Platform.OS === 'ios' ? 44 : 28,
        useNativeDriver: true,
        bounciness: 6,
      }).start();

      // Auto dismiss after 6 seconds
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => {
        dismissBanner();
      }, 6000);
    });

    startAlertWatcher().catch(() => {});

    return () => {
      stopAlertWatcher();
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      if (responseSubscription && typeof responseSubscription.remove === 'function') {
        responseSubscription.remove();
      }
      if (alertSubscription && typeof alertSubscription.remove === 'function') {
        alertSubscription.remove();
      }
    };
  }, [router]);

  const dismissBanner = () => {
    Animated.timing(slideAnim, {
      toValue: -140,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setActiveAlert(null);
    });
  };

  const handleBannerPress = () => {
    if (!activeAlert) return;
    const route = activeAlert.data?.route;
    const params = activeAlert.data?.params || {};
    dismissBanner();
    if (route && router && typeof router.push === 'function') {
      try {
        router.push({ pathname: route, params });
      } catch (_) {}
    }
  };

  if (!activeAlert) return null;

  const isCritical = activeAlert.isCritical;
  const bgColor = isCritical ? '#dc2626' : '#1e293b';
  const borderColor = isCritical ? '#ef4444' : '#3b82f6';

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 12,
        right: 12,
        zIndex: 99999,
        elevation: 9999,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <Pressable
        onPress={handleBannerPress}
        style={{
          backgroundColor: bgColor,
          borderColor: borderColor,
          borderWidth: 1.5,
          borderRadius: 16,
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: isCritical ? '#991b1b' : '#0f172a',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <Bell size={20} color={isCritical ? '#fef08a' : '#60a5fa'} />
        </View>

        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={{ color: '#ffffff', fontWeight: '900', fontSize: 13 }} numberOfLines={1}>
            {activeAlert.title || 'Security Alert'}
          </Text>
          {activeAlert.subtitle ? (
            <Text style={{ color: isCritical ? '#fecaca' : '#93c5fd', fontSize: 11, fontWeight: '600', marginTop: 1 }} numberOfLines={1}>
              {activeAlert.subtitle}
            </Text>
          ) : null}
          <Text style={{ color: isCritical ? '#fee2e2' : '#cbd5e1', fontSize: 11, marginTop: 2 }} numberOfLines={2}>
            {activeAlert.body}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <ChevronRight size={18} color="#ffffff" style={{ opacity: 0.8 }} />
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              dismissBanner();
            }}
            hitSlop={12}
            style={{ marginLeft: 6, padding: 4 }}
          >
            <X size={16} color="#ffffff" style={{ opacity: 0.7 }} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}
