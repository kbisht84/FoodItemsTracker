import * as Notifications from 'expo-notifications';
import { parseISO, subDays } from 'date-fns';
import type { FoodItem } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleForItem(
  item: FoodItem,
  leadDays: number[]
): Promise<string> {
  const ids: string[] = [];
  for (const days of leadDays) {
    const triggerDate = subDays(parseISO(item.expiry_date), days);
    if (triggerDate <= new Date()) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${item.name} expires soon`,
        body: `Expiring in ${days} day${days === 1 ? '' : 's'} — check your pantry`,
        data: { itemId: item.id },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    ids.push(id);
  }
  return ids.join(',');
}

export async function cancelForItem(notificationId: string | null): Promise<void> {
  if (!notificationId) return;
  for (const id of notificationId.split(',').filter(Boolean)) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}
