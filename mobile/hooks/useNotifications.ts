import { useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelForItem, requestPermission, scheduleForItem } from '../lib/notifications';
import type { FoodItem } from '../lib/api';

const LEAD_DAYS_KEY = 'notification_lead_days';
const DEFAULT_LEAD_DAYS = [1, 3];

export async function getLeadDays(): Promise<number[]> {
  try {
    const raw = await AsyncStorage.getItem(LEAD_DAYS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_LEAD_DAYS;
  } catch {
    return DEFAULT_LEAD_DAYS;
  }
}

export async function setLeadDays(days: number[]): Promise<void> {
  await AsyncStorage.setItem(LEAD_DAYS_KEY, JSON.stringify(days));
}

export function useNotifications() {
  const schedule = useCallback(async (item: FoodItem): Promise<string> => {
    const granted = await requestPermission();
    if (!granted) return '';
    const leadDays = await getLeadDays();
    return scheduleForItem(item, leadDays);
  }, []);

  const cancel = useCallback(async (notificationId: string | null) => {
    await cancelForItem(notificationId);
  }, []);

  return { schedule, cancel };
}
