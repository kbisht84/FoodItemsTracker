import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useNotifications } from './useNotifications';
import type { FoodItem, FoodItemCreate, FoodItemUpdate } from '../lib/api';

export function useFoodItems() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { schedule, cancel } = useNotifications();

  const fetchItems = useCallback(async (includeExpired = true) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<FoodItem[]>(`/api/v1/items?expired=${includeExpired}`);
      setItems(data);
    } catch {
      setError('Failed to load items');
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = useCallback(async (payload: FoodItemCreate): Promise<FoodItem | null> => {
    try {
      const { data } = await api.post<FoodItem>('/api/v1/items', payload);
      const notificationId = await schedule(data);
      if (notificationId) {
        const { data: updated } = await api.patch<FoodItem>(`/api/v1/items/${data.id}`, { notification_id: notificationId });
        setItems((prev) => [...prev, updated]);
        return updated;
      }
      setItems((prev) => [...prev, data]);
      return data;
    } catch {
      setError('Failed to add item');
      return null;
    }
  }, [schedule]);

  const updateItem = useCallback(async (id: number, payload: FoodItemUpdate): Promise<FoodItem | null> => {
    try {
      const current = items.find((i) => i.id === id);
      if (current && payload.expiry_date && payload.expiry_date !== current.expiry_date) {
        await cancel(current.notification_id);
        payload.notification_id = '';
      }
      const { data } = await api.patch<FoodItem>(`/api/v1/items/${id}`, payload);
      if (payload.expiry_date) {
        const notificationId = await schedule(data);
        if (notificationId) {
          const { data: updated } = await api.patch<FoodItem>(`/api/v1/items/${id}`, { notification_id: notificationId });
          setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
          return updated;
        }
      }
      setItems((prev) => prev.map((i) => (i.id === id ? data : i)));
      return data;
    } catch {
      setError('Failed to update item');
      return null;
    }
  }, [items, schedule, cancel]);

  const deleteItem = useCallback(async (id: number): Promise<boolean> => {
    try {
      const item = items.find((i) => i.id === id);
      if (item) await cancel(item.notification_id);
      await api.delete(`/api/v1/items/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
      return true;
    } catch {
      setError('Failed to delete item');
      return false;
    }
  }, [items, cancel]);

  return { items, loading, error, fetchItems, addItem, updateItem, deleteItem };
}
