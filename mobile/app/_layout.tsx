import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { requestPermission } from '../lib/notifications';
import { api } from '../lib/api';
import { scheduleForItem, cancelForItem } from '../lib/notifications';
import { getLeadDays } from '../hooks/useNotifications';
import type { FoodItem } from '../lib/api';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    requestPermission();

    // Deep-link to item detail when user taps a notification
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const itemId = response.notification.request.content.data?.itemId;
      if (itemId) router.push(`/item/${itemId}`);
    });

    // Bootstrap: reschedule notifications for items that lost them (e.g. after reinstall)
    (async () => {
      try {
        const leadDays = await getLeadDays();
        const { data } = await api.get<FoodItem[]>('/api/v1/items/expiring-soon?days=7');
        for (const item of data) {
          if (!item.notification_id) {
            const notificationId = await scheduleForItem(item, leadDays);
            if (notificationId) {
              await api.patch(`/api/v1/items/${item.id}`, { notification_id: notificationId });
            }
          }
        }
      } catch {
        // Non-critical — don't block app startup
      }
    })();

    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="item/new"
          options={{ presentation: 'modal', title: 'Add Item', headerBackTitle: 'Cancel' }}
        />
        <Stack.Screen name="item/[id]" options={{ title: 'Item Detail' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
